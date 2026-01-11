import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Plus,
  Trash2,
  RotateCcw,
  Copy,
  Loader2,
  Clock,
  Table2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { snapshotApi, tableApi } from '../services/api';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function SnapshotsPage() {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCloneModal, setShowCloneModal] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', table: '' });
  const [cloneTarget, setCloneTarget] = useState('');

  const { data: snapshots, isLoading } = useQuery({
    queryKey: ['snapshots'],
    queryFn: snapshotApi.list,
  });

  const { data: tables } = useQuery({
    queryKey: ['tables'],
    queryFn: () => tableApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: () => snapshotApi.create(formData.name, formData.table),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['snapshots'] });
      setShowCreateModal(false);
      setFormData({ name: '', table: '' });
      toast.success('Snapshot created');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const restoreMutation = useMutation({
    mutationFn: (name: string) => snapshotApi.restore(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Snapshot restored');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const cloneMutation = useMutation({
    mutationFn: ({ name, target }: { name: string; target: string }) =>
      snapshotApi.clone(name, target),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      setShowCloneModal(null);
      setCloneTarget('');
      toast.success('Snapshot cloned to new table');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (name: string) => snapshotApi.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['snapshots'] });
      toast.success('Snapshot deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const handleCreate = () => {
    if (!formData.name.trim() || !formData.table) {
      toast.error('Please fill in all fields');
      return;
    }
    createMutation.mutate();
  };

  const handleClone = () => {
    if (!cloneTarget.trim() || !showCloneModal) {
      toast.error('Please enter a target table name');
      return;
    }
    cloneMutation.mutate({ name: showCloneModal, target: cloneTarget });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / 86400000);
    if (days > 0) return `${days}d ago`;
    const hours = Math.floor(diff / 3600000);
    if (hours > 0) return `${hours}h ago`;
    const mins = Math.floor(diff / 60000);
    return `${mins}m ago`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1">Snapshots</h1>
          <p className="text-text-secondary">Create and manage table snapshots</p>
        </div>

        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Snapshot
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : snapshots?.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No snapshots"
          description="Create a snapshot to backup your table data"
          action={
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Create Snapshot
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {snapshots?.map((snapshot, index) => (
              <motion.div
                key={snapshot.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className="card p-5 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-accent-purple/10 flex items-center justify-center">
                    <Camera className="w-6 h-6 text-accent-purple" />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        if (confirm('Restore this snapshot? This will overwrite the current table data.')) {
                          restoreMutation.mutate(snapshot.name);
                        }
                      }}
                      disabled={restoreMutation.isPending}
                      className="btn-icon"
                      title="Restore"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowCloneModal(snapshot.name)}
                      className="btn-icon"
                      title="Clone to New Table"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete this snapshot?')) {
                          deleteMutation.mutate(snapshot.name);
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      className="btn-icon opacity-0 group-hover:opacity-100 text-status-error"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-1 truncate" title={snapshot.name}>
                  {snapshot.name}
                </h3>

                <div className="flex items-center gap-2 text-sm text-text-secondary mb-3">
                  <Table2 className="w-4 h-4" />
                  <span className="truncate">{snapshot.table}</span>
                </div>

                <div className="flex items-center gap-4 text-xs text-text-muted pt-3 border-t border-border">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {getTimeAgo(snapshot.createdAt)}
                  </div>
                  <div className="badge-neutral text-xs">{snapshot.type}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Snapshot"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Snapshot Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="my_snapshot_20240115"
              className="input"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Source Table</label>
            <select
              value={formData.table}
              onChange={(e) => setFormData({ ...formData, table: e.target.value })}
              className="input"
            >
              <option value="">Select a table...</option>
              {tables?.map((t) => (
                <option
                  key={`${t.namespace}:${t.name}`}
                  value={`${t.namespace}:${t.name}`}
                >
                  {t.namespace}:{t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowCreateModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={createMutation.isPending}
              className="btn-primary"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Create Snapshot'
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* Clone Modal */}
      <Modal
        isOpen={!!showCloneModal}
        onClose={() => setShowCloneModal(null)}
        title="Clone Snapshot"
      >
        <div className="space-y-4">
          <p className="text-text-secondary">
            Clone snapshot <strong>{showCloneModal}</strong> to a new table
          </p>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Target Table Name
            </label>
            <input
              type="text"
              value={cloneTarget}
              onChange={(e) => setCloneTarget(e.target.value)}
              placeholder="new_table_name"
              className="input"
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowCloneModal(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleClone}
              disabled={cloneMutation.isPending}
              className="btn-primary"
            >
              {cloneMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Clone Snapshot'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
