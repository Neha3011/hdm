import clsx from 'clsx';

export type DataFormat = 'string' | 'hex' | 'json' | 'base64';

interface DataFormatToggleProps {
  format: DataFormat;
  onChange: (format: DataFormat) => void;
}

const formats: { value: DataFormat; label: string }[] = [
  { value: 'string', label: 'String' },
  { value: 'hex', label: 'Hex' },
  { value: 'json', label: 'JSON' },
  { value: 'base64', label: 'Base64' },
];

export default function DataFormatToggle({ format, onChange }: DataFormatToggleProps) {
  return (
    <div className="flex rounded-lg bg-bg-tertiary p-0.5">
      {formats.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={clsx(
            'px-2 py-1 text-xs font-medium rounded-md transition-all',
            format === value
              ? 'bg-bg-secondary text-text-primary shadow-sm'
              : 'text-text-muted hover:text-text-secondary'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Utility functions for format conversion
export function formatValue(value: string, format: DataFormat): string {
  try {
    switch (format) {
      case 'string':
        return value;
      
      case 'hex':
        // Convert string to hex
        return Array.from(value)
          .map((char) => char.charCodeAt(0).toString(16).padStart(2, '0'))
          .join(' ');
      
      case 'json':
        // Try to parse and pretty print JSON
        try {
          const parsed = JSON.parse(value);
          return JSON.stringify(parsed, null, 2);
        } catch {
          return value; // Return as-is if not valid JSON
        }
      
      case 'base64':
        // Convert to base64
        try {
          return btoa(value);
        } catch {
          return value;
        }
      
      default:
        return value;
    }
  } catch {
    return value;
  }
}

export function isValidJson(value: string): boolean {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}
