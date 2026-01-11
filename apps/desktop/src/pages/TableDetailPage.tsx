import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Table2,
  Play,
  Pause,
  Trash2,
  RefreshCw,
  Rows3,
  Layers,
  Archive,
  Loader2,
  Database,
  Zap,
  Eraser,
} from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { tableApi, regionApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function TableDetailPage() {
  const { namespace = 'default', name = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: table, isLoading } = useQuery({
    queryKey: ['table', namespace, name],
    queryFn: () => tableApi.get(name, namespace),
  });

  const { data: regions } = useQuery({
    queryKey: ['regions', namespace, name],
    queryFn: () => regionApi.getTableRegions(name, namespace),
  });

  const enableMutation = useMutation({
    mutationFn: () => tableApi.enable(name, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['table', namespace, name] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table enabled');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const disableMutation = useMutation({
    mutationFn: () => tableApi.disable(name, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['table', namespace, name] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table disabled');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const compactMutation = useMutation({
    mutationFn: (major: boolean) => tableApi.compact(name, namespace, major),
    onSuccess: (_, major) => {
      toast.success(`${major ? 'Major' : 'Minor'} compaction started`);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const flushMutation = useMutation({
    mutationFn: () => tableApi.flush(name, namespace),
    onSuccess: () => toast.success('Table flushed'),
    onError: (error: Error) => toast.error(error.message),
  });

  const truncateMutation = useMutation({
    mutationFn: () => tableApi.truncate(name, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scan', namespace, name] });
      toast.success('Table truncated - all data deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => tableApi.delete(name, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table deleted');
      navigate('/tables');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!table) {
    return (
      <div className="p-6">
        <div className="text-center py-20">
          <h2 className="text-xl font-semibold mb-2">Table not found</h2>
          <p className="text-text-secondary mb-4">
            The table "{namespace}:{name}" does not exist
          </p>
          <Link to="/tables" className="btn-primary">
            Back to Tables
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/tables" className="btn-icon">
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div>
            <div className="flex items-center gap-3">
              <Table2 className="w-6 h-6 text-accent-green" />
              <h1 className="text-2xl font-bold">{table.name}</h1>
              {table.enabled ? (
                <span className="badge-success">Enabled</span>
              ) : (
                <span className="badge-warning">Disabled</span>
              )}
            </div>
            <p className="text-text-secondary mt-1">
              Namespace: {table.namespace}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/tables/${namespace}/${name}/data`}
            className="btn-primary"
          >
            <Rows3 className="w-4 h-4" />
            Browse Data
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-green/10 flex items-center justify-center">
              <Database className="w-5 h-5 text-accent-green" />
            </div>
            <div>
              <div className="text-2xl font-bold">{table.columnFamilies.length}</div>
              <div className="text-sm text-text-secondary">Column Families</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center">
              <Layers className="w-5 h-5 text-accent-cyan" />
            </div>
            <div>
              <div className="text-2xl font-bold">{regions?.length || 0}</div>
              <div className="text-sm text-text-secondary">Regions</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-purple/10 flex items-center justify-center">
              <Archive className="w-5 h-5 text-accent-purple" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {regions?.reduce((acc, r) => acc + r.storeFiles, 0) || 0}
              </div>
              <div className="text-sm text-text-secondary">Store Files</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-amber/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-accent-amber" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {regions?.reduce((acc, r) => acc + r.storeFileSizeMB, 0) || 0} MB
              </div>
              <div className="text-sm text-text-secondary">Data Size</div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column Families */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 card"
        >
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-lg font-semibold">Column Families</h2>
          </div>

          <div className="divide-y divide-border">
            {table.columnFamilies.map((cf) => (
              <div key={cf.name} className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold mono">{cf.name}</h3>
                  <span className="badge-info">{cf.compression}</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-text-muted mb-1">Max Versions</div>
                    <div className="font-medium">{cf.maxVersions}</div>
                  </div>
                  <div>
                    <div className="text-text-muted mb-1">TTL</div>
                    <div className="font-medium">
                      {cf.ttl === -1 ? 'Forever' : `${cf.ttl}s`}
                    </div>
                  </div>
                  <div>
                    <div className="text-text-muted mb-1">Block Size</div>
                    <div className="font-medium">{cf.blockSize / 1024} KB</div>
                  </div>
                  <div>
                    <div className="text-text-muted mb-1">Bloom Filter</div>
                    <div className="font-medium">{cf.bloomFilter}</div>
                  </div>
                </div>

                <div className="flex gap-4 mt-3">
                  <span
                    className={clsx(
                      'text-xs',
                      cf.inMemory ? 'text-status-success' : 'text-text-muted'
                    )}
                  >
                    {cf.inMemory ? '✓' : '○'} In Memory
                  </span>
                  <span
                    className={clsx(
                      'text-xs',
                      cf.blockCacheEnabled ? 'text-status-success' : 'text-text-muted'
                    )}
                  >
                    {cf.blockCacheEnabled ? '✓' : '○'} Block Cache
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-lg font-semibold">Table Actions</h2>
          </div>

          <div className="p-5 space-y-3">
            {table.enabled ? (
              <button
                onClick={() => disableMutation.mutate()}
                disabled={disableMutation.isPending}
                className="btn-secondary w-full justify-start"
              >
                {disableMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
                Disable Table
              </button>
            ) : (
              <button
                onClick={() => enableMutation.mutate()}
                disabled={enableMutation.isPending}
                className="btn-secondary w-full justify-start"
              >
                {enableMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Enable Table
              </button>
            )}

            <button
              onClick={() => flushMutation.mutate()}
              disabled={flushMutation.isPending || !table.enabled}
              className="btn-secondary w-full justify-start"
            >
              {flushMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Flush Table
            </button>

            <button
              onClick={() => compactMutation.mutate(false)}
              disabled={compactMutation.isPending || !table.enabled}
              className="btn-secondary w-full justify-start"
            >
              {compactMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Archive className="w-4 h-4" />
              )}
              Minor Compaction
            </button>

            <button
              onClick={() => compactMutation.mutate(true)}
              disabled={compactMutation.isPending || !table.enabled}
              className="btn-secondary w-full justify-start"
            >
              {compactMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Archive className="w-4 h-4" />
              )}
              Major Compaction
            </button>

            <div className="border-t border-border pt-3 mt-3 space-y-3">
              <button
                onClick={() => {
                  if (confirm('This will delete ALL data in the table. Are you sure?')) {
                    truncateMutation.mutate();
                  }
                }}
                disabled={truncateMutation.isPending}
                className="btn-danger w-full justify-start"
              >
                {truncateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Eraser className="w-4 h-4" />
                )}
                Truncate Table
              </button>

              <button
                onClick={() => {
                  if (table.enabled) {
                    toast.error('Disable the table first');
                    return;
                  }
                  if (confirm('Are you sure you want to delete this table?')) {
                    deleteMutation.mutate();
                  }
                }}
                disabled={deleteMutation.isPending}
                className="btn-danger w-full justify-start"
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Delete Table
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
