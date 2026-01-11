import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  Play,
  Save,
  RotateCcw,
  ChevronDown,
  Filter,
  Code,
} from 'lucide-react';
import clsx from 'clsx';
import type { ScanFilter, CompareOperator, FilterType } from '@hdm/shared';

interface QueryBuilderProps {
  onExecute: (filters: QueryFilter[]) => void;
  onSave?: (name: string, filters: QueryFilter[]) => void;
  columnFamilies?: string[];
}

export interface QueryFilter {
  id: string;
  type: FilterType;
  operator: CompareOperator;
  value: string;
  family?: string;
  qualifier?: string;
  enabled: boolean;
}

const filterTypes: { value: FilterType; label: string; description: string }[] = [
  { value: 'PrefixFilter', label: 'Row Prefix', description: 'Match rows starting with a prefix' },
  { value: 'RowFilter', label: 'Row Key', description: 'Filter by row key pattern' },
  { value: 'SingleColumnValueFilter', label: 'Column Value', description: 'Filter by column value' },
  { value: 'ValueFilter', label: 'Any Value', description: 'Filter any cell value' },
  { value: 'QualifierFilter', label: 'Qualifier', description: 'Filter by column qualifier' },
  { value: 'FamilyFilter', label: 'Family', description: 'Filter by column family' },
  { value: 'TimestampsFilter', label: 'Timestamp', description: 'Filter by timestamp' },
  { value: 'PageFilter', label: 'Page Size', description: 'Limit results per region' },
  { value: 'FirstKeyOnlyFilter', label: 'First Key Only', description: 'Return only first cell per row' },
  { value: 'KeyOnlyFilter', label: 'Key Only', description: 'Return only row keys' },
];

const operators: { value: CompareOperator; label: string; symbol: string }[] = [
  { value: 'EQUAL', label: 'Equals', symbol: '=' },
  { value: 'NOT_EQUAL', label: 'Not Equals', symbol: '≠' },
  { value: 'GREATER', label: 'Greater Than', symbol: '>' },
  { value: 'GREATER_OR_EQUAL', label: 'Greater or Equal', symbol: '≥' },
  { value: 'LESS', label: 'Less Than', symbol: '<' },
  { value: 'LESS_OR_EQUAL', label: 'Less or Equal', symbol: '≤' },
];

let filterId = 0;

export default function QueryBuilder({ onExecute, onSave, columnFamilies = [] }: QueryBuilderProps) {
  const [filters, setFilters] = useState<QueryFilter[]>([]);
  const [showCode, setShowCode] = useState(false);
  const [combineWith, setCombineWith] = useState<'AND' | 'OR'>('AND');

  const addFilter = () => {
    setFilters([
      ...filters,
      {
        id: `filter_${++filterId}`,
        type: 'PrefixFilter',
        operator: 'EQUAL',
        value: '',
        enabled: true,
      },
    ]);
  };

  const updateFilter = (id: string, updates: Partial<QueryFilter>) => {
    setFilters(filters.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter((f) => f.id !== id));
  };

  const toggleFilter = (id: string) => {
    setFilters(filters.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  const clearAll = () => {
    setFilters([]);
  };

  const executeQuery = () => {
    const activeFilters = filters.filter((f) => f.enabled && f.value);
    onExecute(activeFilters);
  };

  const generateFilterString = (): string => {
    const activeFilters = filters.filter((f) => f.enabled && f.value);
    if (activeFilters.length === 0) return 'scan "table"';

    const filterStrings = activeFilters.map((f) => {
      switch (f.type) {
        case 'PrefixFilter':
          return `PrefixFilter('${f.value}')`;
        case 'RowFilter':
          return `RowFilter(${f.operator}, 'binary:${f.value}')`;
        case 'SingleColumnValueFilter':
          return `SingleColumnValueFilter('${f.family}', '${f.qualifier}', ${f.operator}, 'binary:${f.value}')`;
        case 'ValueFilter':
          return `ValueFilter(${f.operator}, 'binary:${f.value}')`;
        case 'QualifierFilter':
          return `QualifierFilter(${f.operator}, 'binary:${f.value}')`;
        case 'PageFilter':
          return `PageFilter(${f.value})`;
        case 'FirstKeyOnlyFilter':
          return 'FirstKeyOnlyFilter()';
        case 'KeyOnlyFilter':
          return 'KeyOnlyFilter()';
        default:
          return `${f.type}('${f.value}')`;
      }
    });

    if (filterStrings.length === 1) {
      return `scan "table", {FILTER => "${filterStrings[0]}"}`;
    }

    const combined = filterStrings.join(` ${combineWith} `);
    return `scan "table", {FILTER => "${combined}"}`;
  };

  const needsColumnInfo = (type: FilterType) => type === 'SingleColumnValueFilter';
  const needsOperator = (type: FilterType) =>
    !['PrefixFilter', 'PageFilter', 'FirstKeyOnlyFilter', 'KeyOnlyFilter', 'TimestampsFilter'].includes(type);
  const needsValue = (type: FilterType) =>
    !['FirstKeyOnlyFilter', 'KeyOnlyFilter'].includes(type);

  return (
    <div className="card">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-accent-cyan" />
          <h2 className="font-semibold">Query Builder</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCode(!showCode)}
            className={clsx('btn-icon', showCode && 'bg-bg-tertiary')}
            title="Show HBase Shell Command"
          >
            <Code className="w-4 h-4" />
          </button>
          <button onClick={clearAll} className="btn-icon" title="Clear All">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Filters List */}
        <AnimatePresence mode="popLayout">
          {filters.map((filter, index) => (
            <motion.div
              key={filter.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap items-center gap-3 p-3 bg-bg-tertiary rounded-lg"
            >
              {/* Enable/Disable Toggle */}
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={filter.enabled}
                  onChange={() => toggleFilter(filter.id)}
                  className="sr-only peer"
                />
                <div className="w-8 h-5 bg-bg-elevated rounded-full peer peer-checked:bg-accent-green/50 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-3"></div>
              </label>

              {/* Combine Operator (show after first filter) */}
              {index > 0 && (
                <select
                  value={combineWith}
                  onChange={(e) => setCombineWith(e.target.value as 'AND' | 'OR')}
                  className="input-sm w-16 text-xs"
                >
                  <option value="AND">AND</option>
                  <option value="OR">OR</option>
                </select>
              )}

              {/* Filter Type */}
              <select
                value={filter.type}
                onChange={(e) => updateFilter(filter.id, { type: e.target.value as FilterType })}
                disabled={!filter.enabled}
                className="input-sm w-44"
              >
                {filterTypes.map((ft) => (
                  <option key={ft.value} value={ft.value}>
                    {ft.label}
                  </option>
                ))}
              </select>

              {/* Column Family & Qualifier (for SingleColumnValueFilter) */}
              {needsColumnInfo(filter.type) && (
                <>
                  <select
                    value={filter.family || ''}
                    onChange={(e) => updateFilter(filter.id, { family: e.target.value })}
                    disabled={!filter.enabled}
                    className="input-sm w-28"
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
                    value={filter.qualifier || ''}
                    onChange={(e) => updateFilter(filter.id, { qualifier: e.target.value })}
                    disabled={!filter.enabled}
                    placeholder="Qualifier"
                    className="input-sm w-28"
                  />
                </>
              )}

              {/* Operator */}
              {needsOperator(filter.type) && (
                <select
                  value={filter.operator}
                  onChange={(e) =>
                    updateFilter(filter.id, { operator: e.target.value as CompareOperator })
                  }
                  disabled={!filter.enabled}
                  className="input-sm w-32"
                >
                  {operators.map((op) => (
                    <option key={op.value} value={op.value}>
                      {op.symbol} {op.label}
                    </option>
                  ))}
                </select>
              )}

              {/* Value */}
              {needsValue(filter.type) && (
                <input
                  type="text"
                  value={filter.value}
                  onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                  disabled={!filter.enabled}
                  placeholder={filter.type === 'PageFilter' ? 'Limit' : 'Value'}
                  className="input-sm flex-1 min-w-[120px]"
                />
              )}

              {/* Remove Button */}
              <button
                onClick={() => removeFilter(filter.id)}
                className="btn-icon text-status-error ml-auto"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Filter Button */}
        <button
          onClick={addFilter}
          className="w-full p-3 border-2 border-dashed border-border rounded-lg text-text-secondary hover:text-text-primary hover:border-border-light transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Filter
        </button>

        {/* HBase Shell Preview */}
        <AnimatePresence>
          {showCode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-3 bg-bg-primary rounded-lg border border-border">
                <div className="text-xs text-text-muted mb-2">HBase Shell Command</div>
                <code className="text-sm font-mono text-accent-green break-all">
                  {generateFilterString()}
                </code>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Execute Button */}
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={executeQuery} className="btn-primary">
            <Play className="w-4 h-4" />
            Execute Query
          </button>
        </div>
      </div>
    </div>
  );
}
