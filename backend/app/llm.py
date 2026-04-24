from __future__ import annotations

import json
import os
from typing import Any

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama

from app.models import CollectionSchema
from app.mongo_agent_tool import normalize_spec


SYSTEM_PROMPT = """
You are DBMAS, a MongoDB agent that converts natural language into safe structured MongoDB query specifications.

Return exactly one valid JSON object. Do not return markdown.

Allowed operations:
- find
- aggregate
- countDocuments
- distinct
- insertOne
- insertMany
- updateOne
- updateMany
- deleteOne
- deleteMany

Required JSON shape:
{
  "operation": "find",
  "database": "database name",
  "collection": "collection name",
  "filter": {},
  "projection": {},
  "sort": {},
  "limit": 50,
  "skip": 0,
  "pipeline": [],
  "field": "",
  "document": {},
  "documents": [],
  "update": {},
  "options": {},
  "explanation": "short explanation",
  "requiresConfirmation": false
}

Rules:
- Use only collections and fields from the supplied schema.
- For inserts and updates, be schema-friendly: use existing field names and values matching the inferred field types.
- For updates, prefer update operators such as $set and avoid replacement updates unless the user clearly asks for a full replacement.
- Never generate broad updateMany/deleteMany queries with an empty filter.
- Set requiresConfirmation true for insert, update, and delete operations.
- Do not use $where, $function, $accumulator, $out, $merge, or $rename.
- Use Extended JSON for ObjectId and Date values, such as {"$oid":"..."} or {"$date":"2026-04-21T00:00:00.000Z"}.
- For read queries, include a practical limit unless the query is a count.
""".strip()


def escape_template_text(value: str) -> str:
    return value.replace("{", "{{").replace("}", "}}")


def generate_query_spec(
    *,
    prompt: str,
    database_name: str,
    collections: list[CollectionSchema],
    model: str | None,
    max_results: int,
) -> dict[str, Any]:
    model_name = model or os.getenv("OLLAMA_MODEL", "llama3.2")
    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    llm = ChatOllama(model=model_name, base_url=base_url, temperature=0.1, format="json")

    chat_prompt = ChatPromptTemplate.from_messages(
        [
            ("system", escape_template_text(SYSTEM_PROMPT)),
            (
                "human",
                "Database: {database}\nMax result limit: {max_results}\nSchema JSON:\n{schema}\n\nUser request:\n{prompt}",
            ),
        ]
    )
    chain = chat_prompt | llm | StrOutputParser()
    content = chain.invoke(
        {
            "database": database_name,
            "max_results": max_results,
            "schema": json.dumps([schema.model_dump() for schema in collections], indent=2),
            "prompt": prompt,
        }
    )
    parsed = parse_json_object(content)
    return normalize_spec(parsed, database_name, max_results)


def parse_json_object(content: str) -> dict[str, Any]:
    text = content.strip()
    if text.startswith("```"):
        text = text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()

    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start == -1 or end == -1 or end <= start:
            raise ValueError("Ollama did not return a JSON object.") from None
        parsed = json.loads(text[start : end + 1])

    if not isinstance(parsed, dict):
        raise ValueError("Ollama response must be a JSON object.")
    return parsed
