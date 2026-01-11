import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Plus, Trash2, FolderOpen, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { namespaceApi, tableApi } from '../services/api';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function NamespacesPage() {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: namespaces, isLoading } = useQuery({
    queryKey: ['namespaces'],
    queryFn: namespaceApi.list,
  });

  const { data: tables } = useQuery({
    queryKey: ['tables'],
    queryFn: () => tableApi.list(),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => namespaceApi.create(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['namespaces'] });
      setShowCreateModal(false);
      setNewName('');
      toast.success('Namespace created');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (name: string) => namespaceApi.delete(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['namespaces'] });
      setDeletingId(null);
      toast.success('Namespace deleted');
    },
    onError: (error: Error) => {
      setDeletingId(null);
      toast.error(error.message);
    },
  });

  const getTableCount = (namespace: string) => {
    return tables?.filter((t) => t.namespace === namespace).length || 0;
  };

  const handleCreate = () => {
    if (!newName.trim()) {
      toast.error('Please enter a namespace name');
      return;
    }
    createMutation.mutate(newName.trim());
  };

  const handleDelete = (name: string) => {
    if (name === 'default' || name === 'hbase') {
      toast.error('Cannot delete system namespace');
      return;
    }
    if (getTableCount(name) > 0) {
      toast.error('Cannot delete namespace with tables');
      return;
    }
    setDeletingId(name);
    deleteMutation.mutate(name);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1">Namespaces</h1>
          <p className="text-text-secondary">Manage HBase namespaces</p>
        </div>
        
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Namespace
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : namespaces?.length === 0 ? (
        <EmptyState
          icon={Database}
          title="No namespaces"
          description="Create your first namespace to organize your tables"
          action={
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Create Namespace
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {namespaces?.map((ns, index) => (
              <motion.div
                key={ns.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className="card p-5 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-accent-cyan/10 flex items-center justify-center">
                    <FolderOpen className="w-6 h-6 text-accent-cyan" />
                  </div>
                  
                  {ns.name !== 'default' && ns.name !== 'hbase' && (
                    <button
                      onClick={() => handleDelete(ns.name)}
                      disabled={deletingId === ns.name || getTableCount(ns.name) > 0}
                      className="btn-icon opacity-0 group-hover:opacity-100 text-status-error disabled:opacity-50"
                    >
                      {deletingId === ns.name ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>

                <h3 className="text-lg font-semibold mb-1">{ns.name}</h3>
                <p className="text-text-secondary text-sm mb-3">
                  {getTableCount(ns.name)} tables
                </p>

                {Object.keys(ns.properties).length > 0 && (
                  <div className="pt-3 border-t border-border">
                    <div className="text-xs text-text-muted mb-2">Properties</div>
                    <div className="space-y-1">
                      {Object.entries(ns.properties).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-text-secondary">{key}</span>
                          <span className="mono">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Namespace"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="my_namespace"
              className="input"
              autoFocus
            />
            <p className="text-xs text-text-muted mt-1.5">
              Use lowercase letters, numbers, and underscores only
            </p>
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
                'Create'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
