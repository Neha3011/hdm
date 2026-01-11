import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Table2,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Play,
  Pause,
  Trash2,
  Database,
  Loader2,
  ChevronRight,
  Rows3,
} from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { tableApi, namespaceApi } from '../services/api';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function TablesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedNamespace, setSelectedNamespace] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [actionTable, setActionTable] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    namespace: 'default',
    columnFamilies: [{ name: 'cf' }],
  });

  const { data: tables, isLoading: loadingTables } = useQuery({
    queryKey: ['tables'],
    queryFn: () => tableApi.list(),
  });

  const { data: namespaces } = useQuery({
    queryKey: ['namespaces'],
    queryFn: namespaceApi.list,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      tableApi.create(formData.name, formData.namespace, formData.columnFamilies),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      setShowCreateModal(false);
      setFormData({ name: '', namespace: 'default', columnFamilies: [{ name: 'cf' }] });
      toast.success('Table created');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const enableMutation = useMutation({
    mutationFn: ({ name, namespace }: { name: string; namespace: string }) =>
      tableApi.enable(name, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table enabled');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const disableMutation = useMutation({
    mutationFn: ({ name, namespace }: { name: string; namespace: string }) =>
      tableApi.disable(name, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table disabled');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const filteredTables = tables?.filter((table) => {
    const matchesSearch = table.name.toLowerCase().includes(search.toLowerCase());
    const matchesNamespace =
      selectedNamespace === 'all' || table.namespace === selectedNamespace;
    return matchesSearch && matchesNamespace;
  });

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a table name');
      return;
    }
    if (formData.columnFamilies.length === 0 || !formData.columnFamilies[0].name) {
      toast.error('Please add at least one column family');
      return;
    }
    createMutation.mutate();
  };

  const addColumnFamily = () => {
    setFormData({
      ...formData,
      columnFamilies: [...formData.columnFamilies, { name: '' }],
    });
  };

  const removeColumnFamily = (index: number) => {
    if (formData.columnFamilies.length <= 1) return;
    setFormData({
      ...formData,
      columnFamilies: formData.columnFamilies.filter((_, i) => i !== index),
    });
  };

  const updateColumnFamily = (index: number, name: string) => {
    const updated = [...formData.columnFamilies];
    updated[index] = { name };
    setFormData({ ...formData, columnFamilies: updated });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1">Tables</h1>
          <p className="text-text-secondary">Manage HBase tables and their schemas</p>
        </div>

        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Table
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tables..."
            className="input pl-9"
          />
        </div>

        <select
          value={selectedNamespace}
          onChange={(e) => setSelectedNamespace(e.target.value)}
          className="input w-auto min-w-[150px]"
        >
          <option value="all">All Namespaces</option>
          {namespaces?.map((ns) => (
            <option key={ns.name} value={ns.name}>
              {ns.name}
            </option>
          ))}
        </select>
      </div>

      {loadingTables ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredTables?.length === 0 ? (
        <EmptyState
          icon={Table2}
          title={search ? 'No tables found' : 'No tables'}
          description={
            search
              ? 'Try a different search term'
              : 'Create your first table to store data'
          }
          action={
            !search && (
              <button onClick={() => setShowCreateModal(true)} className="btn-primary">
                <Plus className="w-4 h-4" />
                Create Table
              </button>
            )
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Table Name</th>
                <th>Namespace</th>
                <th>Column Families</th>
                <th>Status</th>
                <th className="w-20">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filteredTables?.map((table) => (
                  <motion.tr
                    key={`${table.namespace}:${table.name}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="group"
                  >
                    <td>
                      <Link
                        to={`/tables/${table.namespace}/${table.name}`}
                        className="flex items-center gap-2 hover:text-accent-green transition-colors"
                      >
                        <Table2 className="w-4 h-4 text-text-muted" />
                        <span className="font-medium">{table.name}</span>
                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </td>
                    <td>
                      <span className="badge-neutral">{table.namespace}</span>
                    </td>
                    <td>{table.columnFamilyCount}</td>
                    <td>
                      {table.enabled ? (
                        <span className="badge-success">Enabled</span>
                      ) : (
                        <span className="badge-warning">Disabled</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/tables/${table.namespace}/${table.name}/data`}
                          className="btn-icon"
                          title="Browse Data"
                        >
                          <Rows3 className="w-4 h-4" />
                        </Link>
                        {table.enabled ? (
                          <button
                            onClick={() =>
                              disableMutation.mutate({
                                name: table.name,
                                namespace: table.namespace,
                              })
                            }
                            className="btn-icon"
                            title="Disable Table"
                          >
                            <Pause className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              enableMutation.mutate({
                                name: table.name,
                                namespace: table.namespace,
                              })
                            }
                            className="btn-icon"
                            title="Enable Table"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Table"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Table Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="my_table"
                className="input"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Namespace</label>
              <select
                value={formData.namespace}
                onChange={(e) => setFormData({ ...formData, namespace: e.target.value })}
                className="input"
              >
                {namespaces?.map((ns) => (
                  <option key={ns.name} value={ns.name}>
                    {ns.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium">Column Families</label>
              <button
                onClick={addColumnFamily}
                className="text-sm text-accent-green hover:underline"
              >
                + Add Column Family
              </button>
            </div>

            <div className="space-y-2">
              {formData.columnFamilies.map((cf, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cf.name}
                    onChange={(e) => updateColumnFamily(index, e.target.value)}
                    placeholder={`cf${index + 1}`}
                    className="input"
                  />
                  {formData.columnFamilies.length > 1 && (
                    <button
                      onClick={() => removeColumnFamily(index)}
                      className="btn-icon text-status-error"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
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
                'Create Table'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
