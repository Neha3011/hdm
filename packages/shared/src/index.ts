// HBase Desktop Manager - Shared Types & Utilities

// ============================================
// Connection Types
// ============================================

export interface HBaseConnectionConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  protocol: 'thrift' | 'rest';
  zookeeperQuorum?: string;
  zookeeperPort?: number;
}

export interface ConnectionStatus {
  connected: boolean;
  error?: string;
  lastConnected?: string;
  version?: string;
}

// ============================================
// Cluster Types
// ============================================

export interface ClusterInfo {
  master: MasterInfo;
  regionServers: RegionServerInfo[];
  backupMasters: string[];
  clusterStatus: 'active' | 'degraded' | 'offline';
}

export interface MasterInfo {
  hostname: string;
  port: number;
  startTime: number;
  infoPort: number;
}

export interface RegionServerInfo {
  hostname: string;
  port: number;
  startTime: number;
  requestsPerSecond: number;
  numberOfRegions: number;
  heapSizeMB: number;
  maxHeapSizeMB: number;
}

// ============================================
// Namespace Types
// ============================================

export interface Namespace {
  name: string;
  properties: Record<string, string>;
  tableCount?: number;
}

export interface CreateNamespaceRequest {
  name: string;
  properties?: Record<string, string>;
}

// ============================================
// Table Types
// ============================================

export interface TableDescriptor {
  name: string;
  namespace: string;
  columnFamilies: ColumnFamilyDescriptor[];
  enabled: boolean;
  regionCount?: number;
  properties?: Record<string, string>;
}

export interface ColumnFamilyDescriptor {
  name: string;
  maxVersions: number;
  minVersions: number;
  ttl: number; // seconds, -1 for forever
  blockSize: number;
  compression: CompressionType;
  bloomFilter: BloomFilterType;
  inMemory: boolean;
  blockCacheEnabled: boolean;
}

export type CompressionType = 'NONE' | 'GZ' | 'LZO' | 'LZ4' | 'SNAPPY' | 'ZSTD';
export type BloomFilterType = 'NONE' | 'ROW' | 'ROWCOL';

export interface CreateTableRequest {
  name: string;
  namespace?: string;
  columnFamilies: Partial<ColumnFamilyDescriptor>[];
  splitKeys?: string[];
}

export interface TableSummary {
  name: string;
  namespace: string;
  enabled: boolean;
  columnFamilyCount: number;
}

// ============================================
// Data Types
// ============================================

export interface HBaseCell {
  family: string;
  qualifier: string;
  value: string;
  timestamp: number;
  type: 'Put' | 'Delete' | 'DeleteColumn' | 'DeleteFamily';
}

export interface HBaseRow {
  rowKey: string;
  cells: HBaseCell[];
}

export interface ScanRequest {
  tableName: string;
  startRow?: string;
  stopRow?: string;
  limit?: number;
  cursor?: string;
  columns?: string[]; // format: "family:qualifier"
  filter?: ScanFilter;
  timeRange?: TimeRange;
  reversed?: boolean;
  caching?: number;
}

export interface ScanResponse {
  rows: HBaseRow[];
  cursor?: string;
  hasMore: boolean;
  scannedCount: number;
}

export interface TimeRange {
  minTimestamp: number;
  maxTimestamp: number;
}

export interface PutRequest {
  tableName: string;
  rowKey: string;
  cells: Omit<HBaseCell, 'timestamp' | 'type'>[];
}

export interface GetRequest {
  tableName: string;
  rowKey: string;
  columns?: string[];
  maxVersions?: number;
  timeRange?: TimeRange;
}

export interface DeleteRequest {
  tableName: string;
  rowKey: string;
  cells?: { family: string; qualifier?: string }[];
  timestamp?: number;
}

// ============================================
// Filter Types
// ============================================

export type FilterType =
  | 'RowFilter'
  | 'FamilyFilter'
  | 'QualifierFilter'
  | 'ValueFilter'
  | 'SingleColumnValueFilter'
  | 'PrefixFilter'
  | 'PageFilter'
  | 'ColumnPaginationFilter'
  | 'TimestampsFilter'
  | 'FirstKeyOnlyFilter'
  | 'KeyOnlyFilter';

export type CompareOperator =
  | 'EQUAL'
  | 'NOT_EQUAL'
  | 'GREATER'
  | 'GREATER_OR_EQUAL'
  | 'LESS'
  | 'LESS_OR_EQUAL';

export interface ScanFilter {
  type: FilterType;
  operator?: CompareOperator;
  value?: string;
  family?: string;
  qualifier?: string;
  comparator?: 'binary' | 'binaryprefix' | 'regexstring' | 'substring';
  filterIfMissing?: boolean;
  latestVersionOnly?: boolean;
  children?: ScanFilter[]; // for FilterList
  combineOperator?: 'AND' | 'OR';
}

// ============================================
// Region Types
// ============================================

export interface RegionInfo {
  regionId: string;
  tableName: string;
  startKey: string;
  endKey: string;
  server: string;
  replicaId: number;
  state: RegionState;
  localityPercent: number;
  storeFiles: number;
  storeFileSizeMB: number;
  memStoreSizeMB: number;
}

export type RegionState =
  | 'OFFLINE'
  | 'OPENING'
  | 'OPEN'
  | 'CLOSING'
  | 'CLOSED'
  | 'SPLITTING'
  | 'SPLIT'
  | 'FAILED_OPEN'
  | 'FAILED_CLOSE'
  | 'MERGING'
  | 'MERGED';

// ============================================
// Snapshot Types
// ============================================

export interface SnapshotInfo {
  name: string;
  table: string;
  createdAt: number;
  type: 'FLUSH' | 'SKIPFLUSH';
  owner?: string;
  ttl?: number;
  version?: number;
}

export interface CreateSnapshotRequest {
  name: string;
  table: string;
  type?: 'FLUSH' | 'SKIPFLUSH';
}

export interface RestoreSnapshotRequest {
  snapshotName: string;
  targetTable?: string; // if different from original
}

export interface CloneSnapshotRequest {
  snapshotName: string;
  targetTable: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  data: T;
  meta?: ResponseMeta;
}

export interface ResponseMeta {
  cursor?: string;
  hasMore?: boolean;
  total?: number;
  executionTimeMs?: number;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ============================================
// Utility Types
// ============================================

export type DataFormat = 'string' | 'hex' | 'json' | 'base64' | 'binary';

export interface QueryHistoryItem {
  id: string;
  tableName: string;
  query: ScanRequest;
  executedAt: string;
  resultCount?: number;
  name?: string;
}

// ============================================
// Utility Functions
// ============================================

export function parseTableName(fullName: string): { namespace: string; table: string } {
  const parts = fullName.split(':');
  if (parts.length === 2) {
    return { namespace: parts[0], table: parts[1] };
  }
  return { namespace: 'default', table: fullName };
}

export function formatTableName(namespace: string, table: string): string {
  if (namespace === 'default') {
    return table;
  }
  return `${namespace}:${table}`;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toISOString();
}
