import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Layers, Search, Filter, Server, Split, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { tableApi, regionApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function RegionsPage() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const { data: tables, isLoading: loadingTables } = useQuery({
    queryKey: ['tables'],
    queryFn: () => tableApi.list(),
  });

  const { data: regions, isLoading: loadingRegions } = useQuery({
    queryKey: ['regions', selectedTable],
    queryFn: () => {
      if (!selectedTable) return [];
      const [ns, name] = selectedTable.includes(':')
        ? selectedTable.split(':')
        : ['default', selectedTable];
      return regionApi.getTableRegions(name, ns);
    },
    enabled: !!selectedTable,
  });

  const isLoading = loadingTables || (selectedTable && loadingRegions);

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold mb-1">Regions</h1>
        <p className="text-text-secondary">View and manage table regions</p>
      </div>

      {/* Table Selector */}
      <div className="flex items-center gap-4">
        <select
          value={selectedTable || ''}
          onChange={(e) => setSelectedTable(e.target.value || null)}
          className="input w-auto min-w-[250px]"
        >
          <option value="">Select a table...</option>
          {tables?.map((t) => (
            <option key={`${t.namespace}:${t.name}`} value={`${t.namespace}:${t.name}`}>
              {t.namespace}:{t.name}
            </option>
          ))}
        </select>

        {selectedTable && regions && (
          <div className="text-sm text-text-secondary">
            {regions.length} regions
          </div>
        )}
      </div>

      {!selectedTable ? (
        <EmptyState
          icon={Layers}
          title="Select a table"
          description="Choose a table from the dropdown to view its regions"
        />
      ) : isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : regions?.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No regions"
          description="This table has no regions"
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Region ID</th>
                <th>Start Key</th>
                <th>End Key</th>
                <th>Server</th>
                <th>State</th>
                <th>Store Files</th>
                <th>Size</th>
                <th>Locality</th>
              </tr>
            </thead>
            <tbody>
              {regions?.map((region) => (
                <motion.tr
                  key={region.regionId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <td className="mono text-xs">{region.regionId.slice(-16)}</td>
                  <td className="mono">{region.startKey || '(start)'}</td>
                  <td className="mono">{region.endKey || '(end)'}</td>
                  <td className="text-sm">
                    <div className="flex items-center gap-2">
                      <Server className="w-3 h-3 text-text-muted" />
                      {region.server.split(':')[0]}
                    </div>
                  </td>
                  <td>
                    <span
                      className={clsx(
                        'badge',
                        region.state === 'OPEN' && 'badge-success',
                        region.state === 'SPLITTING' && 'badge-warning',
                        region.state === 'CLOSED' && 'badge-neutral',
                        region.state === 'OFFLINE' && 'badge-error'
                      )}
                    >
                      {region.state}
                    </span>
                  </td>
                  <td>{region.storeFiles}</td>
                  <td>{region.storeFileSizeMB} MB</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                        <div
                          className={clsx(
                            'h-full rounded-full',
                            region.localityPercent > 80
                              ? 'bg-status-success'
                              : region.localityPercent > 50
                              ? 'bg-status-warning'
                              : 'bg-status-error'
                          )}
                          style={{ width: `${region.localityPercent}%` }}
                        />
                      </div>
                      <span className="text-xs text-text-muted">
                        {Math.round(region.localityPercent)}%
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
