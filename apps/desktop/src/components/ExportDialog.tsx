import { useState } from 'react';
import { Download, FileJson, FileSpreadsheet, Loader2, Check } from 'lucide-react';
import Modal from './Modal';
import type { HBaseRow } from '@hdm/shared';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  tableName: string;
  rows: HBaseRow[];
}

type ExportFormat = 'json' | 'csv';

export default function ExportDialog({ isOpen, onClose, tableName, rows }: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>('json');
  const [includeTimestamps, setIncludeTimestamps] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const exportData = () => {
    setExporting(true);

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === 'json') {
      const data = rows.map((row) => {
        const rowData: Record<string, unknown> = { _rowKey: row.rowKey };
        row.cells.forEach((cell) => {
          const key = `${cell.family}:${cell.qualifier}`;
          if (includeTimestamps) {
            rowData[key] = { value: cell.value, timestamp: cell.timestamp };
          } else {
            rowData[key] = cell.value;
          }
        });
        return rowData;
      });
      content = JSON.stringify(data, null, 2);
      filename = `${tableName}_export.json`;
      mimeType = 'application/json';
    } else {
      // CSV format
      // Get all unique column keys
      const allColumns = new Set<string>();
      rows.forEach((row) => {
        row.cells.forEach((cell) => {
          allColumns.add(`${cell.family}:${cell.qualifier}`);
        });
      });
      const columns = ['rowKey', ...Array.from(allColumns).sort()];
      if (includeTimestamps) {
        columns.push('_timestamps');
      }

      // Build CSV
      const csvRows: string[] = [columns.join(',')];
      rows.forEach((row) => {
        const values: string[] = [escapeCSV(row.rowKey)];
        const cellMap = new Map(row.cells.map((c) => [`${c.family}:${c.qualifier}`, c]));
        
        columns.slice(1).forEach((col) => {
          if (col === '_timestamps') {
            const timestamps = row.cells.map((c) => `${c.family}:${c.qualifier}=${c.timestamp}`);
            values.push(escapeCSV(timestamps.join(';')));
          } else {
            const cell = cellMap.get(col);
            values.push(escapeCSV(cell?.value || ''));
          }
        });
        csvRows.push(values.join(','));
      });
      content = csvRows.join('\n');
      filename = `${tableName}_export.csv`;
      mimeType = 'text/csv';
    }

    // Create and download file
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExporting(false);
    setExported(true);
    setTimeout(() => {
      setExported(false);
      onClose();
    }, 1500);
  };

  const escapeCSV = (value: string): string => {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Data">
      <div className="space-y-4">
        <div className="text-sm text-text-secondary">
          Export {rows.length} rows from <span className="font-mono">{tableName}</span>
        </div>

        {/* Format Selection */}
        <div>
          <label className="block text-sm font-medium mb-3">Format</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setFormat('json')}
              className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                format === 'json'
                  ? 'border-accent-green bg-accent-green/10'
                  : 'border-border hover:border-border-light'
              }`}
            >
              <FileJson
                className={`w-8 h-8 ${format === 'json' ? 'text-accent-green' : 'text-text-secondary'}`}
              />
              <div className="font-medium">JSON</div>
              <div className="text-xs text-text-muted">Structured data format</div>
            </button>

            <button
              onClick={() => setFormat('csv')}
              className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                format === 'csv'
                  ? 'border-accent-green bg-accent-green/10'
                  : 'border-border hover:border-border-light'
              }`}
            >
              <FileSpreadsheet
                className={`w-8 h-8 ${format === 'csv' ? 'text-accent-green' : 'text-text-secondary'}`}
              />
              <div className="font-medium">CSV</div>
              <div className="text-xs text-text-muted">Spreadsheet compatible</div>
            </button>
          </div>
        </div>

        {/* Options */}
        <div className="flex items-center justify-between p-3 bg-bg-tertiary rounded-lg">
          <div>
            <div className="font-medium text-sm">Include Timestamps</div>
            <div className="text-xs text-text-muted">Add cell timestamps to export</div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={includeTimestamps}
              onChange={(e) => setIncludeTimestamps(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-bg-elevated rounded-full peer peer-checked:bg-accent-green after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"></div>
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={exportData}
            disabled={exporting || exported}
            className="btn-primary"
          >
            {exported ? (
              <>
                <Check className="w-4 h-4" />
                Exported!
              </>
            ) : exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
