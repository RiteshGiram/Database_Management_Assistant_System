import type { Collection, QueryHistoryItem, ChatMessage } from '@/types/dbmas';

export const mockCollections: Collection[] = [
  {
    name: 'users',
    documentCount: 1247,
    fields: [
      { name: '_id', type: 'objectId' },
      { name: 'name', type: 'string' },
      { name: 'email', type: 'string' },
      { name: 'age', type: 'number' },
      { name: 'isActive', type: 'boolean' },
      { name: 'createdAt', type: 'date' },
      { name: 'tags', type: 'array' },
    ],
  },
  {
    name: 'orders',
    documentCount: 5832,
    fields: [
      { name: '_id', type: 'objectId' },
      { name: 'userId', type: 'objectId' },
      { name: 'total', type: 'number' },
      { name: 'status', type: 'string' },
      { name: 'items', type: 'array' },
      { name: 'createdAt', type: 'date' },
    ],
  },
  {
    name: 'products',
    documentCount: 342,
    fields: [
      { name: '_id', type: 'objectId' },
      { name: 'name', type: 'string' },
      { name: 'price', type: 'number' },
      { name: 'category', type: 'string' },
      { name: 'inStock', type: 'boolean' },
      { name: 'metadata', type: 'object' },
    ],
  },
  {
    name: 'sessions',
    documentCount: 89201,
    fields: [
      { name: '_id', type: 'objectId' },
      { name: 'userId', type: 'objectId' },
      { name: 'token', type: 'string' },
      { name: 'expiresAt', type: 'date' },
      { name: 'isValid', type: 'boolean' },
    ],
  },
  {
    name: 'logs',
    documentCount: 423891,
    fields: [
      { name: '_id', type: 'objectId' },
      { name: 'level', type: 'string' },
      { name: 'message', type: 'string' },
      { name: 'timestamp', type: 'date' },
      { name: 'meta', type: 'object' },
    ],
  },
];

export const mockUserResults = [
  { _id: '64a1b2c3d4e5f6a7b8c9d0e1', name: 'Alice Chen', email: 'alice@example.com', age: 29, isActive: true, createdAt: '2024-01-15' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e2', name: 'Bob Smith', email: 'bob@example.com', age: 34, isActive: true, createdAt: '2024-02-20' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e3', name: 'Carol Wu', email: 'carol@example.com', age: 27, isActive: false, createdAt: '2024-03-10' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e4', name: 'David Park', email: 'david@example.com', age: 41, isActive: true, createdAt: '2024-01-05' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e5', name: 'Eve Johnson', email: 'eve@example.com', age: 31, isActive: true, createdAt: '2024-04-18' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e6', name: 'Frank Lee', email: 'frank@example.com', age: 25, isActive: false, createdAt: '2024-05-22' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e7', name: 'Grace Kim', email: 'grace@example.com', age: 38, isActive: true, createdAt: '2024-06-01' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e8', name: 'Hank Brown', email: 'hank@example.com', age: 45, isActive: true, createdAt: '2024-02-14' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0e9', name: 'Iris Patel', email: 'iris@example.com', age: 33, isActive: false, createdAt: '2024-07-09' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0ea', name: 'Jack Wilson', email: 'jack@example.com', age: 28, isActive: true, createdAt: '2024-03-25' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0eb', name: 'Karen Davis', email: 'karen@example.com', age: 36, isActive: true, createdAt: '2024-08-11' },
  { _id: '64a1b2c3d4e5f6a7b8c9d0ec', name: 'Leo Garcia', email: 'leo@example.com', age: 30, isActive: false, createdAt: '2024-04-02' },
];

export const mockOrderResults = [
  { _id: 'ord001', userId: '64a1b2c3d4e5f6a7b8c9d0e1', total: 149.99, status: 'completed', createdAt: '2024-08-01' },
  { _id: 'ord002', userId: '64a1b2c3d4e5f6a7b8c9d0e2', total: 89.50, status: 'pending', createdAt: '2024-08-02' },
  { _id: 'ord003', userId: '64a1b2c3d4e5f6a7b8c9d0e3', total: 234.00, status: 'completed', createdAt: '2024-08-03' },
  { _id: 'ord004', userId: '64a1b2c3d4e5f6a7b8c9d0e4', total: 56.75, status: 'cancelled', createdAt: '2024-08-04' },
  { _id: 'ord005', userId: '64a1b2c3d4e5f6a7b8c9d0e5', total: 312.25, status: 'completed', createdAt: '2024-08-05' },
];

export function generateMockQuery(naturalLanguage: string): { query: string; results: Record<string, unknown>[]; isDestructive: boolean; affectedCount?: number } {
  const lower = naturalLanguage.toLowerCase();

  if (lower.includes('delete') || lower.includes('remove') || lower.includes('drop')) {
    const count = Math.floor(Math.random() * 50) + 1;
    return {
      query: lower.includes('drop')
        ? `db.${extractCollection(lower)}.drop()`
        : `db.${extractCollection(lower)}.deleteMany(${JSON.stringify(extractFilter(lower), null, 2)})`,
      results: [],
      isDestructive: true,
      affectedCount: count,
    };
  }

  if (lower.includes('user')) {
    return {
      query: `db.users.find(${JSON.stringify(extractFilter(lower), null, 2)})`,
      results: mockUserResults,
      isDestructive: false,
    };
  }

  if (lower.includes('order')) {
    return {
      query: `db.orders.find(${JSON.stringify(extractFilter(lower), null, 2)})`,
      results: mockOrderResults,
      isDestructive: false,
    };
  }

  if (lower.includes('product')) {
    return {
      query: `db.products.find({})`,
      results: [
        { _id: 'prod001', name: 'Wireless Keyboard', price: 79.99, category: 'Electronics', inStock: true },
        { _id: 'prod002', name: 'USB-C Hub', price: 45.00, category: 'Electronics', inStock: true },
        { _id: 'prod003', name: 'Monitor Stand', price: 129.99, category: 'Furniture', inStock: false },
      ],
      isDestructive: false,
    };
  }

  return {
    query: `db.${extractCollection(lower)}.find({})`,
    results: mockUserResults.slice(0, 5),
    isDestructive: false,
  };
}

function extractCollection(text: string): string {
  const collections = ['users', 'orders', 'products', 'sessions', 'logs'];
  for (const col of collections) {
    if (text.includes(col)) return col;
  }
  return 'collection';
}

function extractFilter(text: string): Record<string, unknown> {
  if (text.includes('active')) return { isActive: true };
  if (text.includes('inactive')) return { isActive: false };
  if (text.includes('completed')) return { status: 'completed' };
  if (text.includes('pending')) return { status: 'pending' };
  return {};
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
