import type {
  HBaseConnectionConfig,
  ClusterInfo,
  Namespace,
  TableDescriptor,
  TableSummary,
  HBaseRow,
  ScanRequest,
  ScanResponse,
  RegionInfo,
  SnapshotInfo,
  ColumnFamilyDescriptor
} from '@hdm/shared';
import { logger } from '../utils/logger.js';

/**
 * HBase Client - Mock Implementation
 * 
 * In production, this would connect to HBase via:
 * - Thrift2 protocol (recommended)
 * - REST API
 * - Java bridge
 * 
 * For now, we provide a mock implementation that simulates HBase operations
 * to demonstrate the UI and API structure.
 */

class HBaseClient {
  private connected = false;
  private config: HBaseConnectionConfig | null = null;
  
  // Mock data storage
  private mockNamespaces: Map<string, Namespace> = new Map([
    ['default', { name: 'default', properties: {}, tableCount: 2 }],
    ['analytics', { name: 'analytics', properties: { owner: 'data-team' }, tableCount: 1 }]
  ]);
  
  private mockTables: Map<string, TableDescriptor> = new Map([
    ['default:users', {
      name: 'users',
      namespace: 'default',
      enabled: true,
      regionCount: 4,
      columnFamilies: [
        {
          name: 'info',
          maxVersions: 3,
          minVersions: 0,
          ttl: -1,
          blockSize: 65536,
          compression: 'SNAPPY',
          bloomFilter: 'ROW',
          inMemory: false,
          blockCacheEnabled: true
        },
        {
          name: 'metadata',
          maxVersions: 1,
          minVersions: 0,
          ttl: 86400,
          blockSize: 65536,
          compression: 'GZ',
          bloomFilter: 'ROWCOL',
          inMemory: false,
          blockCacheEnabled: true
        }
      ]
    }],
    ['default:events', {
      name: 'events',
      namespace: 'default',
      enabled: true,
      regionCount: 8,
      columnFamilies: [
        {
          name: 'data',
          maxVersions: 1,
          minVersions: 0,
          ttl: 604800,
          blockSize: 131072,
          compression: 'LZ4',
          bloomFilter: 'ROW',
          inMemory: false,
          blockCacheEnabled: true
        }
      ]
    }],
    ['analytics:metrics', {
      name: 'metrics',
      namespace: 'analytics',
      enabled: true,
      regionCount: 16,
      columnFamilies: [
        {
          name: 'hourly',
          maxVersions: 24,
          minVersions: 0,
          ttl: 2592000,
          blockSize: 65536,
          compression: 'ZSTD',
          bloomFilter: 'ROW',
          inMemory: true,
          blockCacheEnabled: true
        },
        {
          name: 'daily',
          maxVersions: 365,
          minVersions: 0,
          ttl: -1,
          blockSize: 65536,
          compression: 'ZSTD',
          bloomFilter: 'ROW',
          inMemory: false,
          blockCacheEnabled: true
        }
      ]
    }]
  ]);

  private mockData: Map<string, HBaseRow[]> = new Map([
    ['default:users', [
      {
        rowKey: 'user001',
        cells: [
          { family: 'info', qualifier: 'name', value: 'John Doe', timestamp: Date.now(), type: 'Put' },
          { family: 'info', qualifier: 'email', value: 'john@example.com', timestamp: Date.now(), type: 'Put' },
          { family: 'info', qualifier: 'age', value: '32', timestamp: Date.now(), type: 'Put' },
          { family: 'metadata', qualifier: 'created', value: '2024-01-15', timestamp: Date.now(), type: 'Put' }
        ]
      },
      {
        rowKey: 'user002',
        cells: [
          { family: 'info', qualifier: 'name', value: 'Jane Smith', timestamp: Date.now(), type: 'Put' },
          { family: 'info', qualifier: 'email', value: 'jane@example.com', timestamp: Date.now(), type: 'Put' },
          { family: 'info', qualifier: 'age', value: '28', timestamp: Date.now(), type: 'Put' }
        ]
      },
      {
        rowKey: 'user003',
        cells: [
          { family: 'info', qualifier: 'name', value: 'Bob Wilson', timestamp: Date.now(), type: 'Put' },
          { family: 'info', qualifier: 'email', value: 'bob@example.com', timestamp: Date.now(), type: 'Put' }
        ]
      }
    ]],
    ['default:events', [
      {
        rowKey: 'evt_2024011501',
        cells: [
          { family: 'data', qualifier: 'type', value: 'page_view', timestamp: Date.now(), type: 'Put' },
          { family: 'data', qualifier: 'user_id', value: 'user001', timestamp: Date.now(), type: 'Put' },
          { family: 'data', qualifier: 'page', value: '/home', timestamp: Date.now(), type: 'Put' }
        ]
      },
      {
        rowKey: 'evt_2024011502',
        cells: [
          { family: 'data', qualifier: 'type', value: 'click', timestamp: Date.now(), type: 'Put' },
          { family: 'data', qualifier: 'user_id', value: 'user002', timestamp: Date.now(), type: 'Put' },
          { family: 'data', qualifier: 'element', value: 'button#signup', timestamp: Date.now(), type: 'Put' }
        ]
      }
    ]]
  ]);

  private mockSnapshots: SnapshotInfo[] = [
    {
      name: 'users_backup_20240115',
      table: 'default:users',
      createdAt: Date.now() - 86400000,
      type: 'FLUSH',
      owner: 'admin'
    }
  ];

  async connect(config: HBaseConnectionConfig): Promise<boolean> {
    logger.info(`Connecting to HBase at ${config.host}:${config.port}`);
    
    // Simulate connection delay
    await this.delay(500);
    
    this.config = config;
    this.connected = true;
    logger.info('Connected to HBase (mock)');
    return true;
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    this.config = null;
    logger.info('Disconnected from HBase');
  }

  async testConnection(config: HBaseConnectionConfig): Promise<{ success: boolean; message: string; version?: string }> {
    await this.delay(300);
    
    // Simulate connection test
    if (config.host && config.port) {
      return {
        success: true,
        message: 'Connection successful',
        version: '2.5.7'
      };
    }
    
    return {
      success: false,
      message: 'Invalid connection parameters'
    };
  }

  isConnected(): boolean {
    return this.connected;
  }

  // Cluster Operations
  async getClusterInfo(): Promise<ClusterInfo> {
    this.ensureConnected();
    await this.delay(200);
    
    return {
      master: {
        hostname: this.config?.host || 'localhost',
        port: 16000,
        startTime: Date.now() - 86400000 * 7,
        infoPort: 16010
      },
      regionServers: [
        {
          hostname: 'rs1.hbase.local',
          port: 16020,
          startTime: Date.now() - 86400000 * 7,
          requestsPerSecond: 1250,
          numberOfRegions: 42,
          heapSizeMB: 8192,
          maxHeapSizeMB: 16384
        },
        {
          hostname: 'rs2.hbase.local',
          port: 16020,
          startTime: Date.now() - 86400000 * 5,
          requestsPerSecond: 980,
          numberOfRegions: 38,
          heapSizeMB: 7645,
          maxHeapSizeMB: 16384
        },
        {
          hostname: 'rs3.hbase.local',
          port: 16020,
          startTime: Date.now() - 86400000 * 3,
          requestsPerSecond: 1100,
          numberOfRegions: 40,
          heapSizeMB: 9012,
          maxHeapSizeMB: 16384
        }
      ],
      backupMasters: ['backup1.hbase.local', 'backup2.hbase.local'],
      clusterStatus: 'active'
    };
  }

  // Namespace Operations
  async listNamespaces(): Promise<Namespace[]> {
    this.ensureConnected();
    await this.delay(100);
    return Array.from(this.mockNamespaces.values());
  }

  async createNamespace(name: string, properties?: Record<string, string>): Promise<void> {
    this.ensureConnected();
    await this.delay(200);
    
    if (this.mockNamespaces.has(name)) {
      throw new Error(`NamespaceExistsException: Namespace '${name}' already exists`);
    }
    
    this.mockNamespaces.set(name, { name, properties: properties || {}, tableCount: 0 });
    logger.info(`Created namespace: ${name}`);
  }

  async dropNamespace(name: string): Promise<void> {
    this.ensureConnected();
    await this.delay(200);
    
    if (!this.mockNamespaces.has(name)) {
      throw new Error(`NamespaceNotFoundException: Namespace '${name}' does not exist`);
    }
    
    if (name === 'default' || name === 'hbase') {
      throw new Error('Cannot drop system namespace');
    }
    
    this.mockNamespaces.delete(name);
    logger.info(`Dropped namespace: ${name}`);
  }

  // Table Operations
  async listTables(namespace?: string): Promise<TableSummary[]> {
    this.ensureConnected();
    await this.delay(100);
    
    const tables = Array.from(this.mockTables.values())
      .filter(t => !namespace || t.namespace === namespace)
      .map(t => ({
        name: t.name,
        namespace: t.namespace,
        enabled: t.enabled,
        columnFamilyCount: t.columnFamilies.length
      }));
    
    return tables;
  }

  async describeTable(tableName: string): Promise<TableDescriptor> {
    this.ensureConnected();
    await this.delay(100);
    
    const table = this.mockTables.get(tableName);
    if (!table) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    return table;
  }

  async createTable(
    name: string,
    namespace: string,
    columnFamilies: Partial<ColumnFamilyDescriptor>[]
  ): Promise<void> {
    this.ensureConnected();
    await this.delay(300);
    
    const fullName = namespace === 'default' ? `default:${name}` : `${namespace}:${name}`;
    
    if (this.mockTables.has(fullName)) {
      throw new Error(`TableExistsException: Table '${fullName}' already exists`);
    }
    
    const defaultCF: ColumnFamilyDescriptor = {
      name: 'cf',
      maxVersions: 3,
      minVersions: 0,
      ttl: -1,
      blockSize: 65536,
      compression: 'NONE',
      bloomFilter: 'ROW',
      inMemory: false,
      blockCacheEnabled: true
    };
    
    const cfs = columnFamilies.map(cf => ({
      ...defaultCF,
      ...cf,
      name: cf.name || 'cf'
    }));
    
    this.mockTables.set(fullName, {
      name,
      namespace,
      enabled: true,
      regionCount: 1,
      columnFamilies: cfs
    });
    
    this.mockData.set(fullName, []);
    logger.info(`Created table: ${fullName}`);
  }

  async dropTable(tableName: string): Promise<void> {
    this.ensureConnected();
    await this.delay(200);
    
    if (!this.mockTables.has(tableName)) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    const table = this.mockTables.get(tableName)!;
    if (table.enabled) {
      throw new Error('TableNotDisabledException: Table must be disabled before dropping');
    }
    
    this.mockTables.delete(tableName);
    this.mockData.delete(tableName);
    logger.info(`Dropped table: ${tableName}`);
  }

  async enableTable(tableName: string): Promise<void> {
    this.ensureConnected();
    await this.delay(200);
    
    const table = this.mockTables.get(tableName);
    if (!table) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    table.enabled = true;
    logger.info(`Enabled table: ${tableName}`);
  }

  async disableTable(tableName: string): Promise<void> {
    this.ensureConnected();
    await this.delay(200);
    
    const table = this.mockTables.get(tableName);
    if (!table) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    table.enabled = false;
    logger.info(`Disabled table: ${tableName}`);
  }

  async truncateTable(tableName: string): Promise<void> {
    this.ensureConnected();
    await this.delay(500);
    
    if (!this.mockTables.has(tableName)) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    this.mockData.set(tableName, []);
    logger.info(`Truncated table: ${tableName}`);
  }

  // Data Operations
  async scan(request: ScanRequest): Promise<ScanResponse> {
    this.ensureConnected();
    await this.delay(150);
    
    const rows = this.mockData.get(request.tableName) || [];
    let filtered = [...rows];
    
    // Apply start/stop row filters
    if (request.startRow) {
      filtered = filtered.filter(r => r.rowKey >= request.startRow!);
    }
    if (request.stopRow) {
      filtered = filtered.filter(r => r.rowKey < request.stopRow!);
    }
    
    // Apply limit
    const limit = request.limit || 100;
    const hasMore = filtered.length > limit;
    const result = filtered.slice(0, limit);
    
    return {
      rows: result,
      hasMore,
      scannedCount: result.length,
      cursor: hasMore ? result[result.length - 1]?.rowKey : undefined
    };
  }

  async get(tableName: string, rowKey: string): Promise<HBaseRow | null> {
    this.ensureConnected();
    await this.delay(50);
    
    const rows = this.mockData.get(tableName) || [];
    return rows.find(r => r.rowKey === rowKey) || null;
  }

  async put(tableName: string, rowKey: string, cells: Array<{ family: string; qualifier: string; value: string }>): Promise<void> {
    this.ensureConnected();
    await this.delay(100);
    
    if (!this.mockTables.has(tableName)) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    const rows = this.mockData.get(tableName) || [];
    const existingRow = rows.find(r => r.rowKey === rowKey);
    
    const newCells = cells.map(c => ({
      ...c,
      timestamp: Date.now(),
      type: 'Put' as const
    }));
    
    if (existingRow) {
      // Update existing row
      for (const cell of newCells) {
        const existing = existingRow.cells.find(
          c => c.family === cell.family && c.qualifier === cell.qualifier
        );
        if (existing) {
          existing.value = cell.value;
          existing.timestamp = cell.timestamp;
        } else {
          existingRow.cells.push(cell);
        }
      }
    } else {
      // New row
      rows.push({ rowKey, cells: newCells });
      this.mockData.set(tableName, rows);
    }
    
    logger.info(`Put row: ${tableName}/${rowKey}`);
  }

  async deleteRow(tableName: string, rowKey: string): Promise<void> {
    this.ensureConnected();
    await this.delay(100);
    
    const rows = this.mockData.get(tableName) || [];
    const index = rows.findIndex(r => r.rowKey === rowKey);
    
    if (index !== -1) {
      rows.splice(index, 1);
      logger.info(`Deleted row: ${tableName}/${rowKey}`);
    }
  }

  // Region Operations
  async getRegions(tableName: string): Promise<RegionInfo[]> {
    this.ensureConnected();
    await this.delay(200);
    
    const table = this.mockTables.get(tableName);
    if (!table) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    const regionCount = table.regionCount || 4;
    const regions: RegionInfo[] = [];
    
    for (let i = 0; i < regionCount; i++) {
      regions.push({
        regionId: `${tableName}_${i.toString().padStart(16, '0')}`,
        tableName,
        startKey: i === 0 ? '' : `key_${i * 1000}`,
        endKey: i === regionCount - 1 ? '' : `key_${(i + 1) * 1000}`,
        server: `rs${(i % 3) + 1}.hbase.local:16020`,
        replicaId: 0,
        state: 'OPEN',
        localityPercent: 85 + Math.random() * 15,
        storeFiles: Math.floor(Math.random() * 10) + 1,
        storeFileSizeMB: Math.floor(Math.random() * 500) + 50,
        memStoreSizeMB: Math.floor(Math.random() * 50)
      });
    }
    
    return regions;
  }

  async splitRegion(regionId: string, splitPoint?: string): Promise<void> {
    this.ensureConnected();
    await this.delay(500);
    logger.info(`Split region: ${regionId} at ${splitPoint || 'auto'}`);
  }

  async compactTable(tableName: string, major: boolean = false): Promise<void> {
    this.ensureConnected();
    await this.delay(1000);
    logger.info(`${major ? 'Major' : 'Minor'} compaction on: ${tableName}`);
  }

  async flushTable(tableName: string): Promise<void> {
    this.ensureConnected();
    await this.delay(500);
    logger.info(`Flushed table: ${tableName}`);
  }

  // Snapshot Operations
  async listSnapshots(): Promise<SnapshotInfo[]> {
    this.ensureConnected();
    await this.delay(100);
    return [...this.mockSnapshots];
  }

  async createSnapshot(name: string, tableName: string): Promise<void> {
    this.ensureConnected();
    await this.delay(500);
    
    if (!this.mockTables.has(tableName)) {
      throw new Error(`TableNotFoundException: Table '${tableName}' does not exist`);
    }
    
    this.mockSnapshots.push({
      name,
      table: tableName,
      createdAt: Date.now(),
      type: 'FLUSH',
      owner: 'admin'
    });
    
    logger.info(`Created snapshot: ${name} of ${tableName}`);
  }

  async deleteSnapshot(name: string): Promise<void> {
    this.ensureConnected();
    await this.delay(200);
    
    const index = this.mockSnapshots.findIndex(s => s.name === name);
    if (index === -1) {
      throw new Error(`SnapshotNotFoundException: Snapshot '${name}' does not exist`);
    }
    
    this.mockSnapshots.splice(index, 1);
    logger.info(`Deleted snapshot: ${name}`);
  }

  async restoreSnapshot(name: string): Promise<void> {
    this.ensureConnected();
    await this.delay(1000);
    logger.info(`Restored snapshot: ${name}`);
  }

  async cloneSnapshot(snapshotName: string, targetTable: string): Promise<void> {
    this.ensureConnected();
    await this.delay(500);
    logger.info(`Cloned snapshot ${snapshotName} to ${targetTable}`);
  }

  // Utility methods
  private ensureConnected(): void {
    if (!this.connected) {
      throw new Error('Not connected to HBase');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const hbaseClient = new HBaseClient();
