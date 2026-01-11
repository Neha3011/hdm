import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Table2,
  Plus,
  Trash2,
  RefreshCw,
  ChevronRight,
  Search,
  Loader2,
  Eye,
  Download,
  Upload,
  Filter,
  X,
  ChevronDown,
  Edit3,
} from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { dataApi, tableApi } from '../services/api';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import QueryBuilder, { QueryFilter } from '../components/QueryBuilder';
import ExportDialog from '../components/ExportDialog';
import ImportDialog, { ImportRow } from '../components/ImportDialog';
import DataFormatToggle, { DataFormat, formatValue } from '../components/DataFormatToggle';
import type { HBaseRow, HBaseCell } from '@hdm/shared';

export default function DataBrowserPage() {
  const { namespace = 'default', name = '' } = useParams();
  const queryClient = useQueryClient();
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [selectedRow, setSelectedRow] = useState<HBaseRow | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQueryBuilder, setShowQueryBuilder] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [searchKey, setSearchKey] = useState('');
  const [activeFilters, setActiveFilters] = useState<QueryFilter[]>([]);
  const [dataFormat, setDataFormat] = useState<DataFormat>('string');
  const [editingCell, setEditingCell] = useState<{ rowKey: string; family: string; qualifier: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [formData, setFormData] = useState({
    rowKey: '',
    cells: [{ family: '', qualifier: '', value: '' }],
  });

  const { data: table } = useQuery({
    queryKey: ['table', namespace, name],
    queryFn: () => tableApi.get(name, namespace),
  });

  const {
    data: scanData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['scan', namespace, name, searchKey, activeFilters],
    queryFn: () =>
      dataApi.scan(name, namespace, {
        startRow: searchKey || undefined,
        limit: 100,
      }),
  });

  const putMutation = useMutation({
    mutationFn: () =>
      dataApi.putRow(
        name,
        formData.rowKey,
        formData.cells.filter((c) => c.family && c.qualifier),
        namespace
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scan', namespace, name] });
      setShowAddModal(false);
      setFormData({ rowKey: '', cells: [{ family: '', qualifier: '', value: '' }] });
      toast.success('Row added');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (rowKey: string) => dataApi.deleteRow(name, rowKey, namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scan', namespace, name] });
      toast.success('Row deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const bulkPutMutation = useMutation({
    mutationFn: async (rows: ImportRow[]) => {
      for (const row of rows) {
        await dataApi.putRow(name, row.rowKey, row.cells, namespace);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scan', namespace, name] });
      toast.success('Data imported successfully');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateCellMutation = useMutation({
    mutationFn: ({ rowKey, family, qualifier, value }: { rowKey: string; family: string; qualifier: string; value: string }) =>
      dataApi.putRow(name, rowKey, [{ family, qualifier, value }], namespace),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scan', namespace, name] });
      setEditingCell(null);
      setEditValue('');
      toast.success('Cell updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const toggleRow = (rowKey: string) => {
    const next = new Set(expandedRows);
    if (next.has(rowKey)) {
      next.delete(rowKey);
    } else {
      next.add(rowKey);
    }
    setExpandedRows(next);
  };

  const addCell = () => {
    setFormData({
      ...formData,
      cells: [...formData.cells, { family: '', qualifier: '', value: '' }],
    });
  };

  const removeCell = (index: number) => {
    if (formData.cells.length <= 1) return;
    setFormData({
      ...formData,
      cells: formData.cells.filter((_, i) => i !== index),
    });
  };

  const updateCell = (index: number, field: string, value: string) => {
    const updated = [...formData.cells];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, cells: updated });
  };

  const handleAdd = () => {
    if (!formData.rowKey.trim()) {
      toast.error('Please enter a row key');
      return;
    }
    if (!formData.cells[0].family || !formData.cells[0].qualifier) {
      toast.error('Please add at least one cell');
      return;
    }
    putMutation.mutate();
  };

  const handleQueryExecute = (filters: QueryFilter[]) => {
    setActiveFilters(filters);
    // For now, we just track filters - in a real implementation,
    // these would be sent to the backend
    toast.success(`Query executed with ${filters.length} filters`);
    refetch();
  };

  const handleImport = async (rows: ImportRow[]) => {
    await bulkPutMutation.mutateAsync(rows);
  };

  const groupCellsByFamily = (cells: HBaseCell[]): Record<string, HBaseCell[]> => {
    return cells.reduce((acc, cell) => {
      if (!acc[cell.family]) acc[cell.family] = [];
      acc[cell.family].push(cell);
      return acc;
    }, {} as Record<string, HBaseCell[]>);
  };

  const columnFamilies = table?.columnFamilies.map((cf) => cf.name) || [];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 pb-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Link to={`/tables/${namespace}/${name}`} className="btn-icon">
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <Table2 className="w-5 h-5 text-accent-green" />
                <h1 className="text-xl font-bold">Data Browser</h1>
              </div>
              <p className="text-text-secondary text-sm mt-0.5">
                {namespace}:{name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowQueryBuilder(!showQueryBuilder)}
              className={clsx('btn-secondary', showQueryBuilder && 'bg-accent-cyan/10 border-accent-cyan/50')}
            >
              <Filter className="w-4 h-4" />
              Query Builder
              <ChevronDown className={clsx('w-4 h-4 transition-transform', showQueryBuilder && 'rotate-180')} />
            </button>
            <button onClick={() => setShowExportDialog(true)} className="btn-secondary">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button onClick={() => setShowImportDialog(true)} className="btn-secondary">
              <Upload className="w-4 h-4" />
              Import
            </button>
            <button onClick={() => refetch()} className="btn-icon">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Add Row
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={searchKey}
              onChange={(e) => setSearchKey(e.target.value)}
              placeholder="Search by row key prefix..."
              className="input pl-9"
            />
          </div>

          <div className="flex items-center gap-3">
            <DataFormatToggle format={dataFormat} onChange={setDataFormat} />
            
            <div className="text-sm text-text-secondary">
              {scanData?.rows.length || 0} rows
              {scanData?.meta?.hasMore && '+'}
            </div>

            {activeFilters.length > 0 && (
              <div className="flex items-center gap-1 px-2 py-1 bg-accent-cyan/10 rounded-lg">
                <Filter className="w-3 h-3 text-accent-cyan" />
                <span className="text-xs text-accent-cyan">{activeFilters.length} filters</span>
                <button
                  onClick={() => setActiveFilters([])}
                  className="ml-1 hover:text-text-primary"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Query Builder Panel */}
      <AnimatePresence>
        {showQueryBuilder && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-border overflow-hidden"
          >
            <div className="p-4">
              <QueryBuilder
                onExecute={handleQueryExecute}
                columnFamilies={columnFamilies}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6 pt-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : scanData?.rows.length === 0 ? (
          <EmptyState
            icon={Table2}
            title="No data"
            description="This table is empty or no rows match your search"
            action={
              <button onClick={() => setShowAddModal(true)} className="btn-primary">
                <Plus className="w-4 h-4" />
                Add Row
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {scanData?.rows.map((row) => {
                const isExpanded = expandedRows.has(row.rowKey);
                const groupedCells = groupCellsByFamily(row.cells);

                return (
                  <motion.div
                    key={row.rowKey}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="card overflow-hidden"
                  >
                    {/* Row Header */}
                    <div
                      onClick={() => toggleRow(row.rowKey)}
                      className="flex items-center justify-between px-4 py-3 bg-bg-tertiary cursor-pointer hover:bg-bg-elevated transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <motion.div
                          animate={{ rotate: isExpanded ? 90 : 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          <ChevronRight className="w-4 h-4 text-text-muted" />
                        </motion.div>
                        <span className="font-mono font-medium">{row.rowKey}</span>
                        <span className="text-xs text-text-muted">
                          {row.cells.length} cells
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRow(row);
                          }}
                          className="btn-icon"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Delete this row?')) {
                              deleteMutation.mutate(row.rowKey);
                            }
                          }}
                          className="btn-icon text-status-error"
                          title="Delete Row"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Row Content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 space-y-4">
                            {Object.entries(groupedCells).map(([family, cells]) => (
                              <div key={family}>
                                <h4 className="text-sm font-semibold text-text-secondary mb-2">
                                  {family}
                                </h4>
                                <div className="grid gap-2">
                                  {cells.map((cell, idx) => {
                                    const isEditing = editingCell?.rowKey === row.rowKey && 
                                                     editingCell?.family === cell.family && 
                                                     editingCell?.qualifier === cell.qualifier;
                                    
                                    return (
                                      <div
                                        key={idx}
                                        className="flex items-start gap-4 p-2 bg-bg-tertiary rounded-lg text-sm group"
                                      >
                                        <span className="text-text-muted min-w-[100px] font-mono pt-0.5">
                                          {cell.qualifier}
                                        </span>
                                        
                                        {isEditing ? (
                                          <div className="flex-1 flex flex-col gap-2">
                                            <textarea
                                              value={editValue}
                                              onChange={(e) => setEditValue(e.target.value)}
                                              className="input font-mono text-sm resize-none"
                                              rows={3}
                                              autoFocus
                                            />
                                            <div className="flex gap-2">
                                              <button
                                                onClick={() => {
                                                  updateCellMutation.mutate({
                                                    rowKey: row.rowKey,
                                                    family: cell.family,
                                                    qualifier: cell.qualifier,
                                                    value: editValue,
                                                  });
                                                }}
                                                disabled={updateCellMutation.isPending}
                                                className="btn-primary text-xs px-2 py-1"
                                              >
                                                {updateCellMutation.isPending ? (
                                                  <Loader2 className="w-3 h-3 animate-spin" />
                                                ) : (
                                                  'Save'
                                                )}
                                              </button>
                                              <button
                                                onClick={() => setEditingCell(null)}
                                                className="btn-secondary text-xs px-2 py-1"
                                              >
                                                Cancel
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <>
                                            <span className="flex-1 font-mono break-all whitespace-pre-wrap">
                                              {formatValue(cell.value, dataFormat)}
                                            </span>
                                            <button
                                              onClick={() => {
                                                setEditingCell({
                                                  rowKey: row.rowKey,
                                                  family: cell.family,
                                                  qualifier: cell.qualifier,
                                                });
                                                setEditValue(cell.value);
                                              }}
                                              className="btn-icon opacity-0 group-hover:opacity-100"
                                              title="Edit Cell"
                                            >
                                              <Edit3 className="w-3 h-3" />
                                            </button>
                                          </>
                                        )}
                                        
                                        <span className="text-xs text-text-muted pt-0.5">
                                          {new Date(cell.timestamp).toLocaleString()}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add Row Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Row"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Row Key</label>
            <input
              type="text"
              value={formData.rowKey}
              onChange={(e) => setFormData({ ...formData, rowKey: e.target.value })}
              placeholder="my_row_key"
              className="input font-mono"
              autoFocus
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium">Cells</label>
              <button
                onClick={addCell}
                className="text-sm text-accent-green hover:underline"
              >
                + Add Cell
              </button>
            </div>

            <div className="space-y-2">
              {formData.cells.map((cell, index) => (
                <div key={index} className="flex items-center gap-2">
                  <select
                    value={cell.family}
                    onChange={(e) => updateCell(index, 'family', e.target.value)}
                    className="input w-32"
                  >
                    <option value="">Family</option>
                    {columnFamilies.map((cf) => (
                      <option key={cf} value={cf}>
                        {cf}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={cell.qualifier}
                    onChange={(e) => updateCell(index, 'qualifier', e.target.value)}
                    placeholder="Qualifier"
                    className="input w-32"
                  />
                  <input
                    type="text"
                    value={cell.value}
                    onChange={(e) => updateCell(index, 'value', e.target.value)}
                    placeholder="Value"
                    className="input flex-1"
                  />
                  {formData.cells.length > 1 && (
                    <button
                      onClick={() => removeCell(index)}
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
            <button onClick={() => setShowAddModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={putMutation.isPending}
              className="btn-primary"
            >
              {putMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Add Row'
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* Row Detail Modal */}
      <Modal
        isOpen={!!selectedRow}
        onClose={() => setSelectedRow(null)}
        title={`Row: ${selectedRow?.rowKey}`}
        size="lg"
      >
        {selectedRow && (
          <div className="space-y-4 max-h-[60vh] overflow-auto">
            {Object.entries(groupCellsByFamily(selectedRow.cells)).map(
              ([family, cells]) => (
                <div key={family}>
                  <h4 className="font-semibold mb-2">{family}</h4>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-text-muted">
                        <th className="pb-2">Qualifier</th>
                        <th className="pb-2">Value</th>
                        <th className="pb-2">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono">
                      {cells.map((cell, idx) => (
                        <tr key={idx} className="border-t border-border">
                          <td className="py-2 text-text-secondary">
                            {cell.qualifier}
                          </td>
                          <td className="py-2 break-all">{cell.value}</td>
                          <td className="py-2 text-text-muted text-xs">
                            {new Date(cell.timestamp).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        )}
      </Modal>

      {/* Export Dialog */}
      <ExportDialog
        isOpen={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        tableName={`${namespace}:${name}`}
        rows={scanData?.rows || []}
      />

      {/* Import Dialog */}
      <ImportDialog
        isOpen={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        tableName={`${namespace}:${name}`}
        columnFamilies={columnFamilies}
        onImport={handleImport}
      />
    </div>
  );
}
