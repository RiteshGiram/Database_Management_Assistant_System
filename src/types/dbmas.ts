export interface CollectionField {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'objectId' | 'array' | 'object';
}

export interface Collection {
  name: string;
  documentCount: number;
  fields: CollectionField[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  query?: string;
  querySpec?: MongoQuerySpec;
  results?: Record<string, unknown>[];
  rawResult?: unknown;
  schemaWarnings?: string[];
  status?: 'executed' | 'no-results' | 'error' | 'destructive-pending';
  isDestructive?: boolean;
  affectedCount?: number;
}

export interface QueryHistoryItem {
  id: string;
  naturalLanguage: string;
  generatedQuery: string;
  timestamp: Date;
  resultCount: number;
  status: 'success' | 'error' | 'no-results';
  querySpec?: MongoQuerySpec;
}

export interface ConnectionState {
  connectionString: string;
  databaseName: string;
  isConnected: boolean;
  isConnecting: boolean;
}

export interface MongoQuerySpec {
  operation?: string;
  database?: string;
  collection?: string;
  filter?: Record<string, unknown>;
  projection?: Record<string, unknown>;
  sort?: Record<string, unknown>;
  limit?: number;
  skip?: number;
  pipeline?: unknown[];
  field?: string;
  document?: Record<string, unknown>;
  documents?: Record<string, unknown>[];
  update?: Record<string, unknown>;
  options?: Record<string, unknown>;
  explanation?: string;
  requiresConfirmation?: boolean;
  [key: string]: unknown;
}
