import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Loader2 } from 'lucide-react';

interface CellEditorProps {
  family: string;
  qualifier: string;
  value: string;
  onSave: (newValue: string) => Promise<void>;
  onCancel: () => void;
}

export default function CellEditor({ family, qualifier, value, onSave, onCancel }: CellEditorProps) {
  const [editValue, setEditValue] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSave = async () => {
    if (editValue === value) {
      onCancel();
      return;
    }
    
    setSaving(true);
    try {
      await onSave(editValue);
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-2"
    >
      <div className="text-xs text-text-muted">
        {family}:{qualifier}
      </div>
      <textarea
        ref={inputRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={saving}
        rows={3}
        className="input font-mono text-sm resize-none"
        placeholder="Enter value..."
      />
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          disabled={saving}
          className="btn-secondary text-xs px-2 py-1"
        >
          <X className="w-3 h-3" />
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary text-xs px-2 py-1"
        >
          {saving ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Check className="w-3 h-3" />
          )}
          Save
        </button>
      </div>
    </motion.div>
  );
}
