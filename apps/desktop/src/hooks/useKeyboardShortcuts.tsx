import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts(additionalShortcuts: ShortcutConfig[] = []) {
  const navigate = useNavigate();

  const defaultShortcuts: ShortcutConfig[] = [
    {
      key: 'd',
      meta: true,
      action: () => navigate('/'),
      description: 'Go to Dashboard',
    },
    {
      key: 'n',
      meta: true,
      action: () => navigate('/namespaces'),
      description: 'Go to Namespaces',
    },
    {
      key: 't',
      meta: true,
      action: () => navigate('/tables'),
      description: 'Go to Tables',
    },
    {
      key: 'r',
      meta: true,
      action: () => navigate('/regions'),
      description: 'Go to Regions',
    },
    {
      key: 's',
      meta: true,
      shift: true,
      action: () => navigate('/snapshots'),
      description: 'Go to Snapshots',
    },
    {
      key: ',',
      meta: true,
      action: () => navigate('/settings'),
      description: 'Open Settings',
    },
    {
      key: 'Escape',
      action: () => {
        // Close any open modals - this will be handled by individual components
        document.dispatchEvent(new CustomEvent('closeModal'));
      },
      description: 'Close Modal',
    },
  ];

  const allShortcuts = [...defaultShortcuts, ...additionalShortcuts];

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        // Allow Escape key even in inputs
        if (event.key !== 'Escape') return;
      }

      for (const shortcut of allShortcuts) {
        const metaMatch = shortcut.meta ? event.metaKey || event.ctrlKey : !event.metaKey && !event.ctrlKey;
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();

        if (metaMatch && shiftMatch && altMatch && keyMatch) {
          event.preventDefault();
          shortcut.action();
          return;
        }
      }
    },
    [allShortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return allShortcuts;
}

// Helper component to show keyboard shortcuts
export function KeyboardShortcutsHelp() {
  const shortcuts = [
    { keys: ['⌘', 'D'], description: 'Dashboard' },
    { keys: ['⌘', 'N'], description: 'Namespaces' },
    { keys: ['⌘', 'T'], description: 'Tables' },
    { keys: ['⌘', 'R'], description: 'Regions' },
    { keys: ['⌘', '⇧', 'S'], description: 'Snapshots' },
    { keys: ['⌘', ','], description: 'Settings' },
    { keys: ['Esc'], description: 'Close Modal' },
  ];

  return (
    <div className="space-y-2">
      <h3 className="font-semibold mb-3">Keyboard Shortcuts</h3>
      {shortcuts.map(({ keys, description }, i) => (
        <div key={i} className="flex items-center justify-between">
          <span className="text-text-secondary">{description}</span>
          <div className="flex gap-1">
            {keys.map((key, j) => (
              <kbd
                key={j}
                className="px-2 py-1 bg-bg-tertiary rounded text-xs font-mono"
              >
                {key}
              </kbd>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
