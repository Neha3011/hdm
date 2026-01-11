import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Server,
  Database,
  Table2,
  Layers,
  Activity,
  HardDrive,
  Clock,
  AlertCircle,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { clusterApi, namespaceApi, tableApi, snapshotApi } from '../services/api';
import { formatBytes } from '@hdm/shared';

export default function DashboardPage() {
  const { data: cluster, isLoading: loadingCluster } = useQuery({
    queryKey: ['cluster'],
    queryFn: clusterApi.getStatus,
  });

  const { data: namespaces, isLoading: loadingNamespaces } = useQuery({
    queryKey: ['namespaces'],
    queryFn: namespaceApi.list,
  });

  const { data: tables, isLoading: loadingTables } = useQuery({
    queryKey: ['tables'],
    queryFn: () => tableApi.list(),
  });

  const { data: snapshots, isLoading: loadingSnapshots } = useQuery({
    queryKey: ['snapshots'],
    queryFn: snapshotApi.list,
  });

  const isLoading = loadingCluster || loadingNamespaces || loadingTables || loadingSnapshots;

  // Calculate total regions and metrics
  const totalRegions = cluster?.regionServers.reduce((acc, rs) => acc + rs.numberOfRegions, 0) || 0;
  const totalRequests = cluster?.regionServers.reduce((acc, rs) => acc + rs.requestsPerSecond, 0) || 0;
  const totalHeap = cluster?.regionServers.reduce((acc, rs) => acc + rs.heapSizeMB, 0) || 0;
  const maxHeap = cluster?.regionServers.reduce((acc, rs) => acc + rs.maxHeapSizeMB, 0) || 0;

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-text-secondary">Cluster overview and statistics</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Server}
              label="Region Servers"
              value={cluster?.regionServers.length || 0}
              subtext={cluster?.clusterStatus === 'active' ? 'All healthy' : 'Degraded'}
              color="green"
            />
            <StatCard
              icon={Database}
              label="Namespaces"
              value={namespaces?.length || 0}
              color="cyan"
            />
            <StatCard
              icon={Table2}
              label="Tables"
              value={tables?.length || 0}
              subtext={`${tables?.filter(t => t.enabled).length || 0} enabled`}
              color="purple"
            />
            <StatCard
              icon={Layers}
              label="Total Regions"
              value={totalRegions}
              color="amber"
            />
          </div>

          {/* Cluster Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Master Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-5"
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Server className="w-5 h-5 text-accent-green" />
                Master Server
              </h2>
              
              {cluster?.master && (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Hostname</span>
                    <span className="mono">{cluster.master.hostname}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Port</span>
                    <span className="mono">{cluster.master.port}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Info Port</span>
                    <span className="mono">{cluster.master.infoPort}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Uptime</span>
                    <span className="mono">
                      {Math.floor((Date.now() - cluster.master.startTime) / 86400000)}d
                    </span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Cluster Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-5"
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-accent-cyan" />
                Cluster Metrics
              </h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-text-secondary text-sm">Requests/sec</span>
                    <span className="text-sm font-medium">{totalRequests.toLocaleString()}</span>
                  </div>
                  <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((totalRequests / 5000) * 100, 100)}%` }}
                      className="h-full bg-gradient-to-r from-accent-green to-accent-cyan"
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-text-secondary text-sm">Heap Usage</span>
                    <span className="text-sm font-medium">
                      {formatBytes(totalHeap * 1024 * 1024)} / {formatBytes(maxHeap * 1024 * 1024)}
                    </span>
                  </div>
                  <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(totalHeap / maxHeap) * 100}%` }}
                      className="h-full bg-gradient-to-r from-accent-amber to-accent-purple"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <span className="text-text-secondary">Backup Masters</span>
                  <span className="badge-success">
                    {cluster?.backupMasters.length || 0} available
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card p-5"
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-accent-purple" />
                Quick Stats
              </h2>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-bg-tertiary rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-text-muted" />
                    <span className="text-text-secondary text-sm">Snapshots</span>
                  </div>
                  <span className="font-semibold">{snapshots?.length || 0}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-bg-tertiary rounded-lg">
                  <div className="flex items-center gap-2">
                    <Table2 className="w-4 h-4 text-text-muted" />
                    <span className="text-text-secondary text-sm">Disabled Tables</span>
                  </div>
                  <span className="font-semibold">
                    {tables?.filter(t => !t.enabled).length || 0}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-bg-tertiary rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-text-muted" />
                    <span className="text-text-secondary text-sm">Dead Servers</span>
                  </div>
                  <span className="font-semibold text-status-success">0</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Region Servers Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-lg font-semibold">Region Servers</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hostname</th>
                    <th>Port</th>
                    <th>Regions</th>
                    <th>Requests/sec</th>
                    <th>Heap</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cluster?.regionServers.map((rs) => (
                    <tr key={rs.hostname}>
                      <td className="mono">{rs.hostname}</td>
                      <td className="mono">{rs.port}</td>
                      <td>{rs.numberOfRegions}</td>
                      <td>{rs.requestsPerSecond.toLocaleString()}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent-green"
                              style={{ width: `${(rs.heapSizeMB / rs.maxHeapSizeMB) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-text-secondary">
                            {Math.round((rs.heapSizeMB / rs.maxHeapSizeMB) * 100)}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="badge-success">Online</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
