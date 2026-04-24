import { create } from 'zustand';
import type { ChatMessage, Collection, ConnectionState, QueryHistoryItem } from '@/types/dbmas';
import { askDatabase, connectToMongo, executeMongoQuery } from '@/lib/api';

interface DBMASStore {
  connection: ConnectionState;
  setConnectionString: (s: string) => void;
  setDatabaseName: (s: string) => void;
  connect: () => Promise<void>;
  disconnect: () => void;

  collections: Collection[];

  messages: ChatMessage[];
  isProcessing: boolean;
  sendMessage: (content: string) => Promise<void>;
  confirmDestructive: (messageId: string) => Promise<void>;
  cancelDestructive: (messageId: string) => void;

  queryHistory: QueryHistoryItem[];

  sidebarOpen: boolean;
  queryPanelOpen: boolean;
  currentQuery: string | null;
  toggleSidebar: () => void;
  toggleQueryPanel: () => void;
  setCurrentQuery: (q: string | null) => void;
  prefillChat: string;
  setPrefillChat: (s: string) => void;
}

export const useDBMASStore = create<DBMASStore>((set, get) => ({
  connection: {
    connectionString: '',
    databaseName: '',
    isConnected: false,
    isConnecting: false,
  },

  setConnectionString: (s) =>
    set((state) => ({ connection: { ...state.connection, connectionString: s } })),

  setDatabaseName: (s) =>
    set((state) => ({ connection: { ...state.connection, databaseName: s } })),

  connect: async () => {
    set((state) => ({ connection: { ...state.connection, isConnecting: true } }));
    const { connection } = get();

    try {
      const response = await connectToMongo({
        connectionString: connection.connectionString,
        databaseName: connection.databaseName,
      });

      set((state) => ({
        connection: { ...state.connection, isConnected: true, isConnecting: false },
        collections: response.collections,
      }));
    } catch (error) {
      set((state) => ({ connection: { ...state.connection, isConnecting: false } }));
      throw error;
    }
  },

  disconnect: () =>
    set({
      connection: { connectionString: '', databaseName: '', isConnected: false, isConnecting: false },
      collections: [],
      messages: [],
      queryHistory: [],
      currentQuery: null,
    }),

  collections: [],
  messages: [],
  isProcessing: false,
  queryHistory: [],

  sendMessage: async (content: string) => {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    set((state) => ({
      messages: [...state.messages, userMsg],
      isProcessing: true,
    }));

    try {
      const { connection } = get();
      const response = await askDatabase({
        connectionString: connection.connectionString,
        databaseName: connection.databaseName,
        prompt: content,
      });

      set({ currentQuery: response.generatedQuery });

      const isPendingWrite = response.status === 'write-pending';
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        query: response.generatedQuery,
        querySpec: response.querySpec,
        results: isPendingWrite ? undefined : response.results,
        rawResult: response.rawResult,
        schemaWarnings: response.schemaWarnings,
        status: isPendingWrite
          ? 'destructive-pending'
          : response.status === 'executed'
            ? 'executed'
            : response.status === 'no-results'
              ? 'no-results'
              : 'error',
        isDestructive: response.isDestructive || isPendingWrite,
        affectedCount: response.affectedCount,
      };

      set((state) => ({
        messages: [...state.messages, assistantMsg],
        isProcessing: false,
      }));

      if (!isPendingWrite) {
        const historyItem: QueryHistoryItem = {
          id: crypto.randomUUID(),
          naturalLanguage: content,
          generatedQuery: response.generatedQuery,
          timestamp: new Date(),
          resultCount: response.resultCount,
          status: response.status === 'executed' ? 'success' : 'no-results',
          querySpec: response.querySpec,
        };
        set((state) => ({ queryHistory: [historyItem, ...state.queryHistory] }));
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Query failed.';
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: message,
        timestamp: new Date(),
        status: 'error',
      };

      set((state) => ({
        messages: [...state.messages, assistantMsg],
        isProcessing: false,
      }));

      const historyItem: QueryHistoryItem = {
        id: crypto.randomUUID(),
        naturalLanguage: content,
        generatedQuery: '',
        timestamp: new Date(),
        resultCount: 0,
        status: 'error',
      };
      set((state) => ({ queryHistory: [historyItem, ...state.queryHistory] }));
    }
  },

  confirmDestructive: async (messageId: string) => {
    const msg = get().messages.find((m) => m.id === messageId);
    const { connection } = get();

    if (!msg?.querySpec) {
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === messageId ? { ...m, status: 'error' as const, content: 'No executable query was attached.' } : m
        ),
      }));
      return;
    }

    set({ isProcessing: true });

    try {
      const response = await executeMongoQuery({
        connectionString: connection.connectionString,
        databaseName: connection.databaseName,
        querySpec: msg.querySpec,
      });

      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === messageId
            ? {
                ...m,
                status: 'executed' as const,
                content: response.message,
                results: response.results,
                rawResult: response.rawResult,
                schemaWarnings: response.schemaWarnings,
                affectedCount: response.affectedCount,
              }
            : m
        ),
        isProcessing: false,
      }));

      const historyItem: QueryHistoryItem = {
        id: crypto.randomUUID(),
        naturalLanguage: '(confirmed write operation)',
        generatedQuery: response.generatedQuery,
        timestamp: new Date(),
        resultCount: response.resultCount,
        status: 'success',
        querySpec: response.querySpec,
      };
      set((state) => ({ queryHistory: [historyItem, ...state.queryHistory] }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Execution failed.';
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === messageId ? { ...m, status: 'error' as const, content: message } : m
        ),
        isProcessing: false,
      }));
    }
  },

  cancelDestructive: (messageId: string) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId
          ? { ...m, status: 'no-results' as const, content: 'Operation cancelled by user.' }
          : m
      ),
    }));
  },

  sidebarOpen: true,
  queryPanelOpen: true,
  currentQuery: null,
  prefillChat: '',

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleQueryPanel: () => set((state) => ({ queryPanelOpen: !state.queryPanelOpen })),
  setCurrentQuery: (q) => set({ currentQuery: q }),
  setPrefillChat: (s) => set({ prefillChat: s }),
}));
