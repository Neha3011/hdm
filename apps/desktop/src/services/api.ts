import type {
  HBaseConnectionConfig,
  ClusterInfo,
  Namespace,
  TableDescriptor,
  TableSummary,
  HBaseRow,
  ScanResponse,
  RegionInfo,
  SnapshotInfo,
  ApiResponse,
  ResponseMeta,
} from '@hdm/shared';

const API_BASE = 'http://localhost:3001/api';

class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`;
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const json = await response.json();

  if (!response.ok) {
    const error = json.error || { code: 'UNKNOWN', message: 'Unknown error' };
    throw new ApiError(
      response.status,
      error.code,
      error.message,
      error.details
    );
  }

  return json;
}

// Connection API
export const connectionApi = {
  test: async (config: HBaseConnectionConfig) => {
    const res = await fetchApi<{ success: boolean; message: string; version?: string }>(
      '/connections/test',
      {
        method: 'POST',
        body: JSON.stringify(config),
      }
    );
    return res.data;
  },

  connect: async (config: HBaseConnectionConfig) => {
    const res = await fetchApi<{ connected: boolean }>('/connections/connect', {
      method: 'POST',
      body: JSON.stringify(config),
    });
    return res.data;
  },

  disconnect: async () => {
    const res = await fetchApi<{ connected: boolean }>('/connections/disconnect', {
      method: 'POST',
    });
    return res.data;
  },

  getStatus: async () => {
    const res = await fetchApi<{ connected: boolean }>('/connections/status');
    return res.data;
  },
};

// Cluster API
export const clusterApi = {
  getStatus: async () => {
    const res = await fetchApi<ClusterInfo>('/cluster/status');
    return res.data;
  },

  getRegionServers: async () => {
    const res = await fetchApi<ClusterInfo['regionServers']>('/cluster/region-servers');
    return res.data;
  },
};

// Namespace API
export const namespaceApi = {
  list: async () => {
    const res = await fetchApi<Namespace[]>('/namespaces');
    return res.data;
  },

  create: async (name: string, properties?: Record<string, string>) => {
    const res = await fetchApi<Namespace>('/namespaces', {
      method: 'POST',
      body: JSON.stringify({ name, properties }),
    });
    return res.data;
  },

  delete: async (name: string) => {
    const res = await fetchApi<{ deleted: boolean }>(`/namespaces/${name}`, {
      method: 'DELETE',
    });
    return res.data;
  },
};

// Table API
export const tableApi = {
  list: async (namespace?: string) => {
    const params = namespace ? `?namespace=${namespace}` : '';
    const res = await fetchApi<TableSummary[]>(`/tables${params}`);
    return res.data;
  },

  get: async (name: string, namespace: string = 'default') => {
    const res = await fetchApi<TableDescriptor>(
      `/tables/${name}?namespace=${namespace}`
    );
    return res.data;
  },

  create: async (
    name: string,
    namespace: string,
    columnFamilies: { name: string; [key: string]: unknown }[]
  ) => {
    const res = await fetchApi<{ name: string; namespace: string; created: boolean }>(
      '/tables',
      {
        method: 'POST',
        body: JSON.stringify({ name, namespace, columnFamilies }),
      }
    );
    return res.data;
  },

  enable: async (name: string, namespace: string = 'default') => {
    const res = await fetchApi<{ enabled: boolean }>(
      `/tables/${name}/enable?namespace=${namespace}`,
      { method: 'PUT' }
    );
    return res.data;
  },

  disable: async (name: string, namespace: string = 'default') => {
    const res = await fetchApi<{ disabled: boolean }>(
      `/tables/${name}/disable?namespace=${namespace}`,
      { method: 'PUT' }
    );
    return res.data;
  },

  delete: async (name: string, namespace: string = 'default') => {
    const res = await fetchApi<{ deleted: boolean }>(
      `/tables/${name}?namespace=${namespace}`,
      { method: 'DELETE' }
    );
    return res.data;
  },

  truncate: async (name: string, namespace: string = 'default') => {
    const res = await fetchApi<{ truncated: boolean }>(
      `/tables/${name}/truncate?namespace=${namespace}`,
      { method: 'POST' }
    );
    return res.data;
  },

  compact: async (name: string, namespace: string = 'default', major: boolean = false) => {
    const res = await fetchApi<{ compactionStarted: boolean; type: string }>(
      `/tables/${name}/compact?namespace=${namespace}&major=${major}`,
      { method: 'POST' }
    );
    return res.data;
  },

  flush: async (name: string, namespace: string = 'default') => {
    const res = await fetchApi<{ flushed: boolean }>(
      `/tables/${name}/flush?namespace=${namespace}`,
      { method: 'POST' }
    );
    return res.data;
  },
};

// Data API
export const dataApi = {
  scan: async (
    tableName: string,
    namespace: string = 'default',
    options: {
      startRow?: string;
      stopRow?: string;
      limit?: number;
      cursor?: string;
    } = {}
  ): Promise<{ rows: HBaseRow[]; meta?: ResponseMeta }> => {
    const params = new URLSearchParams();
    params.set('namespace', namespace);
    if (options.startRow) params.set('startRow', options.startRow);
    if (options.stopRow) params.set('stopRow', options.stopRow);
    if (options.limit) params.set('limit', options.limit.toString());
    if (options.cursor) params.set('cursor', options.cursor);

    const res = await fetchApi<HBaseRow[]>(`/data/${tableName}/scan?${params}`);
    return { rows: res.data, meta: res.meta };
  },

  getRow: async (tableName: string, rowKey: string, namespace: string = 'default') => {
    const res = await fetchApi<HBaseRow>(
      `/data/${tableName}/rows/${encodeURIComponent(rowKey)}?namespace=${namespace}`
    );
    return res.data;
  },

  putRow: async (
    tableName: string,
    rowKey: string,
    cells: { family: string; qualifier: string; value: string }[],
    namespace: string = 'default'
  ) => {
    const res = await fetchApi<{ rowKey: string; cellCount: number; created: boolean }>(
      `/data/${tableName}/rows?namespace=${namespace}`,
      {
        method: 'POST',
        body: JSON.stringify({ rowKey, cells }),
      }
    );
    return res.data;
  },

  deleteRow: async (tableName: string, rowKey: string, namespace: string = 'default') => {
    const res = await fetchApi<{ rowKey: string; deleted: boolean }>(
      `/data/${tableName}/rows/${encodeURIComponent(rowKey)}?namespace=${namespace}`,
      { method: 'DELETE' }
    );
    return res.data;
  },
};

// Region API
export const regionApi = {
  getTableRegions: async (tableName: string, namespace: string = 'default') => {
    const res = await fetchApi<RegionInfo[]>(
      `/regions/table/${tableName}?namespace=${namespace}`
    );
    return res.data;
  },

  split: async (regionId: string, splitPoint?: string) => {
    const res = await fetchApi<{ regionId: string; split: boolean }>(
      `/regions/${regionId}/split`,
      {
        method: 'POST',
        body: JSON.stringify({ splitPoint }),
      }
    );
    return res.data;
  },
};

// Snapshot API
export const snapshotApi = {
  list: async () => {
    const res = await fetchApi<SnapshotInfo[]>('/snapshots');
    return res.data;
  },

  create: async (name: string, table: string) => {
    const res = await fetchApi<{ name: string; table: string; created: boolean }>(
      '/snapshots',
      {
        method: 'POST',
        body: JSON.stringify({ name, table }),
      }
    );
    return res.data;
  },

  restore: async (name: string) => {
    const res = await fetchApi<{ name: string; restored: boolean }>(
      `/snapshots/${name}/restore`,
      { method: 'POST' }
    );
    return res.data;
  },

  clone: async (snapshotName: string, targetTable: string) => {
    const res = await fetchApi<{ snapshotName: string; targetTable: string; cloned: boolean }>(
      `/snapshots/${snapshotName}/clone`,
      {
        method: 'POST',
        body: JSON.stringify({ targetTable }),
      }
    );
    return res.data;
  },

  delete: async (name: string) => {
    const res = await fetchApi<{ deleted: boolean }>(`/snapshots/${name}`, {
      method: 'DELETE',
    });
    return res.data;
  },
};

export { ApiError };
