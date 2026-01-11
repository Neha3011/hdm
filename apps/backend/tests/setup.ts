import { vi } from 'vitest';

// Mock the HBase client
vi.mock('../src/hbase/client.js', () => ({
  hbaseClient: {
    isConnected: vi.fn(() => false),
    connect: vi.fn(),
    disconnect: vi.fn(),
    testConnection: vi.fn(),
    listNamespaces: vi.fn(),
    createNamespace: vi.fn(),
    dropNamespace: vi.fn(),
    listTables: vi.fn(),
    describeTable: vi.fn(),
    createTable: vi.fn(),
    dropTable: vi.fn(),
    enableTable: vi.fn(),
    disableTable: vi.fn(),
    truncateTable: vi.fn(),
    compactTable: vi.fn(),
    flushTable: vi.fn(),
    scan: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    deleteRow: vi.fn(),
    listSnapshots: vi.fn(),
    createSnapshot: vi.fn(),
    restoreSnapshot: vi.fn(),
    cloneSnapshot: vi.fn(),
    deleteSnapshot: vi.fn(),
    getClusterInfo: vi.fn(),
    getRegions: vi.fn(),
    splitRegion: vi.fn()
  }
}));

// Mock logger
vi.mock('../src/utils/logger.js', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn()
  }
}));
