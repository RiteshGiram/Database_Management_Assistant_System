from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


MongoOperation = Literal[
    "find",
    "aggregate",
    "countDocuments",
    "distinct",
    "insertOne",
    "insertMany",
    "updateOne",
    "updateMany",
    "deleteOne",
    "deleteMany",
]


class CollectionField(BaseModel):
    name: str
    type: Literal["string", "number", "date", "boolean", "objectId", "array", "object"]


class CollectionSchema(BaseModel):
    name: str
    documentCount: int
    fields: list[CollectionField]


class ConnectionRequest(BaseModel):
    connectionString: str = Field(min_length=1)
    databaseName: str = Field(min_length=1)


class ChatRequest(ConnectionRequest):
    prompt: str = Field(min_length=1)
    model: str | None = None
    maxResults: int = Field(default=100, ge=1, le=500)


class ExecuteRequest(ConnectionRequest):
    querySpec: dict[str, Any]
    maxResults: int = Field(default=100, ge=1, le=500)


class QueryResponse(BaseModel):
    ok: bool
    message: str
    generatedQuery: str
    querySpec: dict[str, Any]
    results: list[dict[str, Any]] = Field(default_factory=list)
    rawResult: Any | None = None
    resultCount: int = 0
    status: Literal["executed", "no-results", "write-pending", "error"]
    isDestructive: bool = False
    affectedCount: int = 0
    schemaWarnings: list[str] = Field(default_factory=list)


class ConnectResponse(BaseModel):
    ok: bool
    message: str
    databaseName: str
    collections: list[CollectionSchema]
