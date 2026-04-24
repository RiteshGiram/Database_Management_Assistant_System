from __future__ import annotations

import json
import os
from collections import defaultdict
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from bson import ObjectId, json_util
from langchain_core.tools import StructuredTool
from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

from app.models import CollectionField, CollectionSchema


READ_OPERATIONS = {"find", "aggregate", "countDocuments", "distinct"}
WRITE_OPERATIONS = {"insertOne", "insertMany", "updateOne", "updateMany", "deleteOne", "deleteMany"}
ALLOWED_OPERATIONS = READ_OPERATIONS | WRITE_OPERATIONS
DESTRUCTIVE_OPERATIONS = {"updateOne", "updateMany", "deleteOne", "deleteMany"}
PROHIBITED_KEYS = {"$where", "$function", "$accumulator", "$out", "$merge", "$rename"}


class MongoToolError(ValueError):
    pass


class MongoDBAgentTool:
    """MongoDB tool layer used by the API and exposed as LangChain tools."""

    def __init__(self, connection_string: str, database_name: str):
        self.connection_string = connection_string
        self.database_name = database_name
        self.client = MongoClient(connection_string, serverSelectionTimeoutMS=8000)
        self.db: Database = self.client[database_name]
        self.sample_size = int(os.getenv("MONGO_SAMPLE_SIZE", "20"))

    def close(self) -> None:
        self.client.close()

    def ping(self) -> None:
        self.client.admin.command("ping")

    def inspect_schema(self) -> list[CollectionSchema]:
        self.ping()
        schemas: list[CollectionSchema] = []

        for name in sorted(self.db.list_collection_names()):
            collection = self.db[name]
            count = self._safe_count(collection)
            samples = list(collection.find({}).limit(self.sample_size))
            field_types = infer_field_types(samples)
            fields = [
                CollectionField(name=field_name, type=choose_schema_type(types))
                for field_name, types in sorted(field_types.items())
            ]
            schemas.append(CollectionSchema(name=name, documentCount=count, fields=fields))

        return schemas

    def execute(self, query_spec: dict[str, Any], max_results: int = 100) -> dict[str, Any]:
        spec, warnings = self.prepare(query_spec, max_results)
        collection = self.db[spec["collection"]]
        operation = spec["operation"]

        if operation == "find":
            cursor = collection.find(spec["filter"], spec.get("projection") or None)
            if spec["sort"]:
                cursor = cursor.sort(list(spec["sort"].items()))
            if spec["skip"]:
                cursor = cursor.skip(spec["skip"])
            docs = list(cursor.limit(spec["limit"]))
            return result_payload(spec, docs, warnings)

        if operation == "aggregate":
            pipeline = list(spec["pipeline"])
            if not any("$limit" in stage for stage in pipeline if isinstance(stage, dict)):
                pipeline.append({"$limit": spec["limit"]})
            docs = list(collection.aggregate(pipeline, **spec["options"]))
            return result_payload(spec, docs, warnings)

        if operation == "countDocuments":
            count = collection.count_documents(spec["filter"], **spec["options"])
            return result_payload(spec, [{"count": count}], warnings, raw=count)

        if operation == "distinct":
            values = collection.distinct(spec["field"], spec["filter"], **spec["options"])
            docs = [{"value": value} for value in values[: spec["limit"]]]
            return result_payload(spec, docs, warnings, raw=values)

        if operation == "insertOne":
            raw = collection.insert_one(spec["document"])
            return result_payload(spec, [{"insertedId": raw.inserted_id}], warnings, raw=raw.raw_result)

        if operation == "insertMany":
            raw = collection.insert_many(spec["documents"])
            return result_payload(spec, [{"insertedIds": raw.inserted_ids}], warnings, raw=raw.inserted_ids)

        if operation == "updateOne":
            raw = collection.update_one(spec["filter"], spec["update"], **spec["options"])
            return write_result_payload(spec, raw, warnings)

        if operation == "updateMany":
            raw = collection.update_many(spec["filter"], spec["update"], **spec["options"])
            return write_result_payload(spec, raw, warnings)

        if operation == "deleteOne":
            raw = collection.delete_one(spec["filter"])
            return result_payload(spec, [{"deletedCount": raw.deleted_count}], warnings, raw=raw.raw_result)

        if operation == "deleteMany":
            raw = collection.delete_many(spec["filter"])
            return result_payload(spec, [{"deletedCount": raw.deleted_count}], warnings, raw=raw.raw_result)

        raise MongoToolError(f"Unsupported operation: {operation}")

    def prepare(self, query_spec: dict[str, Any], max_results: int = 100) -> tuple[dict[str, Any], list[str]]:
        spec = normalize_spec(query_spec, self.database_name, max_results)
        schema_map = {schema.name: schema for schema in self.inspect_schema()}
        warnings = validate_schema_friendly(spec, schema_map)
        return spec, warnings

    def estimate_affected_count(self, query_spec: dict[str, Any], max_results: int = 100) -> int:
        spec = normalize_spec(query_spec, self.database_name, max_results)
        operation = spec["operation"]

        if operation in {"deleteOne", "updateOne"}:
            return min(1, self.db[spec["collection"]].count_documents(spec["filter"]))
        if operation in {"deleteMany", "updateMany"}:
            return self.db[spec["collection"]].count_documents(spec["filter"])
        if operation == "insertOne":
            return 1
        if operation == "insertMany":
            return len(spec["documents"])
        return 0

    def as_langchain_tools(self) -> list[StructuredTool]:
        return [
            StructuredTool.from_function(
                name="inspect_mongodb_schema",
                description="Inspect MongoDB collections, document counts, and inferred field types.",
                func=lambda: [schema.model_dump() for schema in self.inspect_schema()],
            ),
            StructuredTool.from_function(
                name="execute_mongodb_query",
                description="Execute a validated structured MongoDB query specification.",
                func=lambda query_spec: self.execute(query_spec),
            ),
        ]

    def _safe_count(self, collection: Collection) -> int:
        try:
            return int(collection.estimated_document_count())
        except Exception:
            return int(collection.count_documents({}))


def normalize_spec(query_spec: dict[str, Any], database_name: str, max_results: int) -> dict[str, Any]:
    spec = from_ejson(query_spec)
    if not isinstance(spec, dict):
        raise MongoToolError("Generated query must be a JSON object.")

    operation = str(spec.get("operation", "")).strip()
    if operation not in ALLOWED_OPERATIONS:
        raise MongoToolError(f"Unsupported MongoDB operation: {operation}")

    collection = str(spec.get("collection", "")).strip()
    if not collection:
        raise MongoToolError("Generated query is missing a collection name.")

    if find_prohibited_key(spec):
        raise MongoToolError("Generated query contains a prohibited MongoDB operator.")

    limit = clamp_int(spec.get("limit"), 50, 1, max_results)
    normalized = {
        "operation": operation,
        "database": str(spec.get("database") or database_name),
        "collection": collection,
        "filter": spec.get("filter") if isinstance(spec.get("filter"), dict) else {},
        "projection": spec.get("projection") if isinstance(spec.get("projection"), dict) else {},
        "sort": spec.get("sort") if isinstance(spec.get("sort"), dict) else {},
        "limit": limit,
        "skip": clamp_int(spec.get("skip"), 0, 0, 100_000),
        "pipeline": spec.get("pipeline") if isinstance(spec.get("pipeline"), list) else [],
        "field": str(spec.get("field") or ""),
        "document": spec.get("document") if isinstance(spec.get("document"), dict) else {},
        "documents": spec.get("documents") if isinstance(spec.get("documents"), list) else [],
        "update": spec.get("update") if isinstance(spec.get("update"), dict) else {},
        "options": spec.get("options") if isinstance(spec.get("options"), dict) else {},
        "explanation": str(spec.get("explanation") or ""),
        "requiresConfirmation": bool(spec.get("requiresConfirmation")) or operation in WRITE_OPERATIONS,
    }

    if operation == "aggregate" and not normalized["pipeline"]:
        raise MongoToolError("Aggregate operation requires a pipeline.")
    if operation == "distinct" and not normalized["field"]:
        raise MongoToolError("Distinct operation requires a field name.")
    if operation == "insertOne" and not normalized["document"]:
        raise MongoToolError("insertOne requires a document.")
    if operation == "insertMany" and not normalized["documents"]:
        raise MongoToolError("insertMany requires at least one document.")
    if operation in {"updateOne", "updateMany"} and not normalized["update"]:
        raise MongoToolError(f"{operation} requires an update document.")
    if operation in {"deleteMany", "updateMany"} and not normalized["filter"]:
        raise MongoToolError(f"{operation} requires a non-empty filter.")

    return normalized


def validate_schema_friendly(spec: dict[str, Any], schema_map: dict[str, CollectionSchema]) -> list[str]:
    if spec["operation"] not in WRITE_OPERATIONS:
        return []

    schema = schema_map.get(spec["collection"])
    if not schema or not schema.fields:
        return [f"No sampled schema was found for {spec['collection']}; write validation is permissive."]

    known_types = {field.name: field.type for field in schema.fields}
    warnings: list[str] = []

    if spec["operation"] == "insertOne":
        validate_document_against_schema(spec["document"], known_types, warnings)
    elif spec["operation"] == "insertMany":
        for index, document in enumerate(spec["documents"]):
            validate_document_against_schema(document, known_types, warnings, prefix=f"documents[{index}]")
    elif spec["operation"] in {"updateOne", "updateMany"}:
        validate_update_against_schema(spec["update"], known_types, warnings)

    return warnings


def validate_document_against_schema(
    document: dict[str, Any],
    known_types: dict[str, str],
    warnings: list[str],
    prefix: str = "document",
) -> None:
    for field, value in flatten_document(document).items():
        if field == "_id":
            continue
        if field not in known_types:
            raise MongoToolError(f"{prefix}.{field} is not present in the sampled schema.")
        actual = infer_value_type(value)
        expected = known_types[field]
        if actual != "object" and expected != actual:
            raise MongoToolError(f"{prefix}.{field} should be {expected}, got {actual}.")


def validate_update_against_schema(update: dict[str, Any], known_types: dict[str, str], warnings: list[str]) -> None:
    operator_keys = [key for key in update if key.startswith("$")]

    if not operator_keys:
        validate_document_against_schema(update, known_types, warnings, prefix="replacement")
        return

    for operator, payload in update.items():
        if operator not in {"$set", "$setOnInsert", "$inc", "$unset", "$push", "$addToSet"}:
            raise MongoToolError(f"Update operator {operator} is not enabled for schema-friendly writes.")
        if not isinstance(payload, dict):
            raise MongoToolError(f"Update operator {operator} must contain an object.")

        for field, value in payload.items():
            if field not in known_types:
                raise MongoToolError(f"update.{field} is not present in the sampled schema.")
            expected = known_types[field]
            actual = infer_value_type(value)

            if operator == "$inc" and expected != "number":
                raise MongoToolError(f"update.{field} cannot use $inc because schema type is {expected}.")
            if operator in {"$push", "$addToSet"} and expected != "array":
                raise MongoToolError(f"update.{field} cannot use {operator} because schema type is {expected}.")
            if operator in {"$set", "$setOnInsert"} and actual != "object" and expected != actual:
                raise MongoToolError(f"update.{field} should be {expected}, got {actual}.")


def infer_field_types(documents: list[dict[str, Any]]) -> dict[str, set[str]]:
    fields: dict[str, set[str]] = defaultdict(set)
    for document in documents:
        for field, value in flatten_document(document).items():
            fields[field].add(infer_value_type(value))
    return fields


def flatten_document(document: dict[str, Any], prefix: str = "", depth: int = 0) -> dict[str, Any]:
    flattened: dict[str, Any] = {}
    for key, value in document.items():
        path = f"{prefix}.{key}" if prefix else key
        flattened[path] = value
        if isinstance(value, dict) and depth < 1:
            flattened.update(flatten_document(value, path, depth + 1))
    return flattened


def choose_schema_type(types: set[str]) -> str:
    if not types:
        return "object"
    if len(types) == 1:
        return next(iter(types))
    if "object" in types:
        return "object"
    if "array" in types:
        return "array"
    if "string" in types:
        return "string"
    return sorted(types)[0]


def infer_value_type(value: Any) -> str:
    if isinstance(value, ObjectId):
        return "objectId"
    if isinstance(value, (datetime, date)):
        return "date"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, (int, float, Decimal)) and not isinstance(value, bool):
        return "number"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list):
        return "array"
    return "object"


def result_payload(
    spec: dict[str, Any],
    results: list[Any],
    warnings: list[str],
    raw: Any | None = None,
) -> dict[str, Any]:
    return {
        "querySpec": to_jsonable(spec),
        "results": to_jsonable(results),
        "rawResult": to_jsonable(raw if raw is not None else results),
        "resultCount": len(results),
        "schemaWarnings": warnings,
    }


def write_result_payload(spec: dict[str, Any], raw: Any, warnings: list[str]) -> dict[str, Any]:
    result = {
        "matchedCount": raw.matched_count,
        "modifiedCount": raw.modified_count,
        "upsertedId": raw.upserted_id,
    }
    return result_payload(spec, [result], warnings, raw=raw.raw_result)


def to_jsonable(value: Any) -> Any:
    return json.loads(json_util.dumps(value))


def from_ejson(value: Any) -> Any:
    return json_util.loads(json.dumps(value))


def find_prohibited_key(value: Any) -> str | None:
    if isinstance(value, list):
        for item in value:
            found = find_prohibited_key(item)
            if found:
                return found
    elif isinstance(value, dict):
        for key, child in value.items():
            if key in PROHIBITED_KEYS:
                return key
            found = find_prohibited_key(child)
            if found:
                return found
    return None


def clamp_int(value: Any, default: int, minimum: int, maximum: int) -> int:
    try:
        number = int(value)
    except (TypeError, ValueError):
        number = default
    return max(minimum, min(number, maximum))


def render_mql(spec: dict[str, Any]) -> str:
    collection = spec["collection"]
    operation = spec["operation"]

    if operation == "find":
        query = f"db.{collection}.find({json.dumps(to_jsonable(spec['filter']), indent=2)}"
        if spec["projection"]:
            query += f", {json.dumps(to_jsonable(spec['projection']), indent=2)}"
        query += ")"
        if spec["sort"]:
            query += f".sort({json.dumps(to_jsonable(spec['sort']), indent=2)})"
        if spec["skip"]:
            query += f".skip({spec['skip']})"
        return f"{query}.limit({spec['limit']})"

    if operation == "aggregate":
        return f"db.{collection}.aggregate({json.dumps(to_jsonable(spec['pipeline']), indent=2)})"
    if operation == "countDocuments":
        return f"db.{collection}.countDocuments({json.dumps(to_jsonable(spec['filter']), indent=2)})"
    if operation == "distinct":
        return f"db.{collection}.distinct({json.dumps(spec['field'])}, {json.dumps(to_jsonable(spec['filter']), indent=2)})"
    if operation == "insertOne":
        return f"db.{collection}.insertOne({json.dumps(to_jsonable(spec['document']), indent=2)})"
    if operation == "insertMany":
        return f"db.{collection}.insertMany({json.dumps(to_jsonable(spec['documents']), indent=2)})"
    if operation in {"updateOne", "updateMany"}:
        return (
            f"db.{collection}.{operation}("
            f"{json.dumps(to_jsonable(spec['filter']), indent=2)}, "
            f"{json.dumps(to_jsonable(spec['update']), indent=2)})"
        )
    if operation in {"deleteOne", "deleteMany"}:
        return f"db.{collection}.{operation}({json.dumps(to_jsonable(spec['filter']), indent=2)})"
    return json.dumps(to_jsonable(spec), indent=2)
