import type { Collection, MongoQuerySpec } from '@/types/dbmas';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export interface ConnectPayload {
  connectionString: string;
  databaseName: string;
}

export interface ChatPayload extends ConnectPayload {
  prompt: string;
  model?: string;
  maxResults?: number;
}

export interface ExecutePayload extends ConnectPayload {
  querySpec: MongoQuerySpec;
  maxResults?: number;
}

export interface QueryApiResponse {
  ok: boolean;
  message: string;
  generatedQuery: string;
  querySpec: MongoQuerySpec;
  results: Record<string, unknown>[];
  rawResult?: unknown;
  resultCount: number;
  status: 'executed' | 'no-results' | 'write-pending' | 'error';
  isDestructive: boolean;
  affectedCount: number;
  schemaWarnings: string[];
}

export async function connectToMongo(payload: ConnectPayload): Promise<{
  ok: boolean;
  message: string;
  databaseName: string;
  collections: Collection[];
}> {
  return request('/api/connect', payload);
}

export async function askDatabase(payload: ChatPayload): Promise<QueryApiResponse> {
  return request('/api/chat', payload);
}

export async function executeMongoQuery(payload: ExecutePayload): Promise<QueryApiResponse> {
  return request('/api/execute', payload);
}

async function request<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = typeof payload.detail === 'string' ? payload.detail : 'Request failed';
    throw new Error(detail);
  }

  return payload as T;
}
