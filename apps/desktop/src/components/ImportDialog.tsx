import { useState, useRef } from 'react';
import { Upload, FileJson, FileSpreadsheet, Loader2, Check, AlertCircle } from 'lucide-react';
import Modal from './Modal';

interface ImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  tableName: string;
  columnFamilies: string[];
  onImport: (rows: ImportRow[]) => Promise<void>;
}

export interface ImportRow {
  rowKey: string;
  cells: { family: string; qualifier: string; value: string }[];
}

export default function ImportDialog({
  isOpen,
  onClose,
  tableName,
  columnFamilies,
  onImport,
}: ImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ImportRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError(null);
    setParsedData([]);

    try {
      const content = await selectedFile.text();
      const isJson = selectedFile.name.endsWith('.json');

      if (isJson) {
        parseJSON(content);
      } else {
        parseCSV(content);
      }
    } catch (err) {
      setError('Failed to read file');
    }
  };

  const parseJSON = (content: string) => {
    try {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error('JSON must be an array of objects');
      }

      const rows: ImportRow[] = data.map((item, index) => {
        const rowKey = item._rowKey || item.rowKey || `row_${index}`;
        const cells: ImportRow['cells'] = [];

        Object.entries(item).forEach(([key, value]) => {
          if (key === '_rowKey' || key === 'rowKey') return;

          // Parse family:qualifier format
          const [family, qualifier] = key.includes(':') ? key.split(':') : [columnFamilies[0], key];
          
          // Handle value objects with timestamps
          const cellValue = typeof value === 'object' && value !== null && 'value' in value
            ? String((value as { value: unknown }).value)
            : String(value);

          cells.push({ family, qualifier, value: cellValue });
        });

        return { rowKey, cells };
      });

      setParsedData(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON format');
    }
  };

  const parseCSV = (content: string) => {
    try {
      const lines = content.trim().split('\n');
      if (lines.length < 2) {
        throw new Error('CSV must have header and at least one data row');
      }

      const headers = parseCSVLine(lines[0]);
      const rowKeyIndex = headers.findIndex(
        (h) => h.toLowerCase() === 'rowkey' || h.toLowerCase() === '_rowkey'
      );

      if (rowKeyIndex === -1) {
        throw new Error('CSV must have a "rowKey" column');
      }

      const rows: ImportRow[] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        if (values.length !== headers.length) continue;

        const rowKey = values[rowKeyIndex];
        const cells: ImportRow['cells'] = [];

        headers.forEach((header, index) => {
          if (index === rowKeyIndex || header.startsWith('_')) return;
          if (!values[index]) return;

          const [family, qualifier] = header.includes(':')
            ? header.split(':')
            : [columnFamilies[0], header];

          cells.push({ family, qualifier, value: values[index] });
        });

        if (rowKey && cells.length > 0) {
          rows.push({ rowKey, cells });
        }
      }

      setParsedData(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid CSV format');
    }
  };

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  };

  const handleImport = async () => {
    if (parsedData.length === 0) return;

    setImporting(true);
    setError(null);

    try {
      await onImport(parsedData);
      setImported(true);
      setTimeout(() => {
        onClose();
        resetState();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const resetState = () => {
    setFile(null);
    setParsedData([]);
    setError(null);
    setImporting(false);
    setImported(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Data" size="lg">
      <div className="space-y-4">
        <div className="text-sm text-text-secondary">
          Import data into <span className="font-mono">{tableName}</span>
        </div>

        {/* File Drop Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-border-light hover:bg-bg-tertiary/50 transition-all"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleFileSelect}
            className="hidden"
          />

          <Upload className="w-10 h-10 mx-auto mb-3 text-text-muted" />
          <div className="font-medium mb-1">
            {file ? file.name : 'Click to select file'}
          </div>
          <div className="text-sm text-text-muted">Supports JSON and CSV formats</div>
        </div>

        {/* Supported Formats */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-bg-tertiary rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileJson className="w-4 h-4 text-accent-cyan" />
              <span className="font-medium">JSON Format</span>
            </div>
            <code className="text-xs text-text-muted block">
              {'[{"_rowKey": "key", "cf:col": "val"}]'}
            </code>
          </div>
          <div className="p-3 bg-bg-tertiary rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileSpreadsheet className="w-4 h-4 text-accent-green" />
              <span className="font-medium">CSV Format</span>
            </div>
            <code className="text-xs text-text-muted block">rowKey,cf:col1,cf:col2</code>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-status-error/10 border border-status-error/20 rounded-lg text-status-error">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Parsed Data Preview */}
        {parsedData.length > 0 && (
          <div className="p-3 bg-bg-tertiary rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm">Preview</span>
              <span className="badge-success">{parsedData.length} rows parsed</span>
            </div>
            <div className="max-h-32 overflow-auto text-xs font-mono">
              {parsedData.slice(0, 5).map((row, i) => (
                <div key={i} className="py-1 border-b border-border last:border-0">
                  <span className="text-accent-green">{row.rowKey}</span>
                  <span className="text-text-muted">
                    {' → '}
                    {row.cells.length} cells
                  </span>
                </div>
              ))}
              {parsedData.length > 5 && (
                <div className="py-1 text-text-muted">
                  ... and {parsedData.length - 5} more rows
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={handleClose} className="btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={parsedData.length === 0 || importing || imported}
            className="btn-primary"
          >
            {imported ? (
              <>
                <Check className="w-4 h-4" />
                Imported!
              </>
            ) : importing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Import {parsedData.length} Rows
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
