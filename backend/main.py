from __future__ import annotations

import os
from contextlib import contextmanager
from typing import Iterator

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError

from app.llm import generate_query_spec
from app.models import ChatRequest, ConnectResponse, ConnectionRequest, ExecuteRequest, QueryResponse
from app.mongo_agent_tool import (
    DESTRUCTIVE_OPERATIONS,
    WRITE_OPERATIONS,
    MongoDBAgentTool,
    MongoToolError,
    normalize_spec,
    render_mql,
)

load_dotenv()

app = FastAPI(title="DBMAS MongoDB Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, bool | str]:
    return {"ok": True, "service": "dbmas-backend"}


@app.post("/api/connect", response_model=ConnectResponse)
def connect(request: ConnectionRequest) -> ConnectResponse:
    try:
        with mongo_tool(request) as tool:
            collections = tool.inspect_schema()
        return ConnectResponse(
            ok=True,
            message=f"Connected to {request.databaseName}.",
            databaseName=request.databaseName,
            collections=collections,
        )
    except Exception as exc:
        raise api_error(exc)


@app.post("/api/chat", response_model=QueryResponse)
def chat(request: ChatRequest) -> QueryResponse:
    try:
        with mongo_tool(request) as tool:
            collections = tool.inspect_schema()
            query_spec = generate_query_spec(
                prompt=request.prompt,
                database_name=request.databaseName,
                collections=collections,
                model=request.model,
                max_results=request.maxResults,
            )
            query_spec = normalize_spec(query_spec, request.databaseName, request.maxResults)
            generated_query = render_mql(query_spec)
            operation = query_spec["operation"]

            if operation in WRITE_OPERATIONS:
                query_spec, schema_warnings = tool.prepare(query_spec, request.maxResults)
                affected_count = tool.estimate_affected_count(query_spec, request.maxResults)
                label = "destructive" if operation in DESTRUCTIVE_OPERATIONS else "write"
                return QueryResponse(
                    ok=True,
                    message=f"Generated a schema-checked {label} query. Confirm to execute it.",
                    generatedQuery=generated_query,
                    querySpec=query_spec,
                    status="write-pending",
                    isDestructive=True,
                    affectedCount=affected_count,
                    schemaWarnings=schema_warnings,
                )

            execution = tool.execute(query_spec, request.maxResults)
            result_count = int(execution["resultCount"])
            return QueryResponse(
                ok=True,
                message=result_message(result_count),
                generatedQuery=generated_query,
                querySpec=execution["querySpec"],
                results=execution["results"],
                rawResult=execution["rawResult"],
                resultCount=result_count,
                status="executed" if result_count else "no-results",
                schemaWarnings=execution["schemaWarnings"],
            )
    except Exception as exc:
        raise api_error(exc)


@app.post("/api/execute", response_model=QueryResponse)
def execute(request: ExecuteRequest) -> QueryResponse:
    try:
        with mongo_tool(request) as tool:
            query_spec = normalize_spec(request.querySpec, request.databaseName, request.maxResults)
            execution = tool.execute(query_spec, request.maxResults)
            result_count = int(execution["resultCount"])
            return QueryResponse(
                ok=True,
                message=write_result_message(query_spec["operation"], execution["rawResult"], result_count),
                generatedQuery=render_mql(query_spec),
                querySpec=execution["querySpec"],
                results=execution["results"],
                rawResult=execution["rawResult"],
                resultCount=result_count,
                status="executed" if result_count else "no-results",
                isDestructive=query_spec["operation"] in WRITE_OPERATIONS,
                affectedCount=result_count,
                schemaWarnings=execution["schemaWarnings"],
            )
    except Exception as exc:
        raise api_error(exc)


@contextmanager
def mongo_tool(request: ConnectionRequest) -> Iterator[MongoDBAgentTool]:
    tool = MongoDBAgentTool(request.connectionString, request.databaseName)
    try:
        yield tool
    finally:
        tool.close()


def result_message(count: int) -> str:
    if count == 0:
        return "Query executed but returned no results."
    if count == 1:
        return "Found 1 document. Here is the result:"
    return f"Found {count} documents. Here are the results:"


def write_result_message(operation: str, raw_result: object, result_count: int) -> str:
    if operation.startswith("insert"):
        return "Insert completed successfully."
    if operation.startswith("update"):
        return "Update completed successfully."
    if operation.startswith("delete"):
        return "Delete completed successfully."
    return result_message(result_count)


def api_error(exc: Exception) -> HTTPException:
    if isinstance(exc, HTTPException):
        return exc

    status_code = 400 if isinstance(exc, (MongoToolError, ValueError)) else 502
    if isinstance(exc, PyMongoError):
        status_code = 502

    message = sanitize_error(str(exc) or exc.__class__.__name__)
    return HTTPException(status_code=status_code, detail=message)


def sanitize_error(message: str) -> str:
    safe = message
    if "mongodb://" in safe or "mongodb+srv://" in safe:
        safe = safe.replace(os.getenv("MONGO_PASSWORD", ""), "<password>")
    return safe[:1000]
