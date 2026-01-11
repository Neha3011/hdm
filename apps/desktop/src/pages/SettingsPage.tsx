import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  Monitor,
  Palette,
  Code,
  Info,
  ExternalLink,
  Moon,
  Sun,
  Check,
  Keyboard,
} from 'lucide-react';
import clsx from 'clsx';
import { KeyboardShortcutsHelp } from '../hooks/useKeyboardShortcuts';

type Theme = 'dark' | 'light' | 'system';

// Get the effective theme based on selection
function getEffectiveTheme(theme: Theme): 'dark' | 'light' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme;
}

// Apply theme to document
function applyTheme(theme: Theme) {
  const effectiveTheme = getEffectiveTheme(theme);
  const root = document.documentElement;
  
  console.log('Applying theme:', theme, '→ effective:', effectiveTheme);
  
  root.classList.remove('dark', 'light');
  root.classList.add(effectiveTheme);
  
  // Save to localStorage
  localStorage.setItem('hdm-theme', theme);
  
  console.log('Current HTML classes:', root.className);
}

export default function SettingsPage() {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Load saved theme from localStorage
    const saved = localStorage.getItem('hdm-theme') as Theme | null;
    return saved || 'dark';
  });
  const [monoFont, setMonoFont] = useState(() => {
    return localStorage.getItem('hdm-mono-font') || 'JetBrains Mono';
  });
  const [appVersion, setAppVersion] = useState('0.1.0');

  // Apply theme on mount and when changed
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
  }, []);

  // Apply theme on initial load
  useEffect(() => {
    applyTheme(theme);
  }, []);

  // Listen for system theme changes when "system" is selected
  useEffect(() => {
    if (theme !== 'system') return;
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('system');
    
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme]);

  // Save mono font preference
  const handleMonoFontChange = (font: string) => {
    setMonoFont(font);
    localStorage.setItem('hdm-mono-font', font);
    document.documentElement.style.setProperty('--font-mono', font);
  };

  useEffect(() => {
    window.electronAPI?.getVersion().then(setAppVersion);
  }, []);

  const themes: { value: Theme; label: string; icon: typeof Moon }[] = [
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  const monoFonts = ['JetBrains Mono', 'Fira Code', 'Source Code Pro', 'Consolas'];

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold mb-1">Settings</h1>
        <p className="text-text-secondary">Configure your preferences</p>
        {/* Debug: show current theme */}
        <div className="text-xs mt-2 space-y-1">
          <p className="text-accent-amber">
            Debug: Selected = "{theme}" | HTML class = "{typeof document !== 'undefined' ? document.documentElement.className : 'N/A'}"
          </p>
          <div className="flex gap-2">
            <span className="px-2 py-1 rounded" style={{ backgroundColor: 'var(--color-bg-primary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}>
              CSS Var Test
            </span>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Palette className="w-5 h-5 text-accent-green" />
          <h2 className="font-semibold">Appearance</h2>
        </div>

        <div className="p-5 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-3">Theme</label>
            <div className="flex gap-3">
              {themes.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={clsx(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    theme === value
                      ? 'border-accent-green bg-accent-green/10'
                      : 'border-border hover:border-border-light'
                  )}
                >
                  <Icon
                    className={clsx(
                      'w-6 h-6 mx-auto mb-2',
                      theme === value ? 'text-accent-green' : 'text-text-secondary'
                    )}
                  />
                  <div
                    className={clsx(
                      'text-sm font-medium',
                      theme === value ? 'text-accent-green' : 'text-text-secondary'
                    )}
                  >
                    {label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Monospace Font</label>
            <div className="grid grid-cols-2 gap-2">
              {monoFonts.map((font) => (
                <button
                  key={font}
                  onClick={() => handleMonoFontChange(font)}
                  className={clsx(
                    'p-3 rounded-lg border text-left transition-all flex items-center justify-between',
                    monoFont === font
                      ? 'border-accent-green bg-accent-green/10'
                      : 'border-border hover:border-border-light'
                  )}
                >
                  <span
                    className="text-sm"
                    style={{ fontFamily: font }}
                  >
                    {font}
                  </span>
                  {monoFont === font && (
                    <Check className="w-4 h-4 text-accent-green" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Data Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Code className="w-5 h-5 text-accent-cyan" />
          <h2 className="font-semibold">Data Display</h2>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Default Data Format</div>
              <div className="text-sm text-text-secondary">
                How to display cell values by default
              </div>
            </div>
            <select className="input w-auto">
              <option>String</option>
              <option>Hexadecimal</option>
              <option>Base64</option>
              <option>JSON</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Rows Per Page</div>
              <div className="text-sm text-text-secondary">
                Number of rows to load in data browser
              </div>
            </div>
            <select className="input w-auto">
              <option>50</option>
              <option>100</option>
              <option>200</option>
              <option>500</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Show Timestamps</div>
              <div className="text-sm text-text-secondary">
                Display cell timestamps in data view
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-bg-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-green"></div>
            </label>
          </div>
        </div>
      </motion.div>

      {/* Keyboard Shortcuts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Keyboard className="w-5 h-5 text-accent-amber" />
          <h2 className="font-semibold">Keyboard Shortcuts</h2>
        </div>

        <div className="p-5">
          <KeyboardShortcutsHelp />
        </div>
      </motion.div>

      {/* About */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
      >
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Info className="w-5 h-5 text-accent-purple" />
          <h2 className="font-semibold">About</h2>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">HBase Desktop Manager</div>
              <div className="text-sm text-text-secondary">Version {appVersion}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-green to-accent-cyan flex items-center justify-center">
              <Settings className="w-6 h-6 text-bg-primary" />
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-2">
            <a
              href="https://hbase.apache.org/book.html"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-tertiary transition-colors"
            >
              <span>HBase Documentation</span>
              <ExternalLink className="w-4 h-4 text-text-muted" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-tertiary transition-colors"
            >
              <span>Source Code</span>
              <ExternalLink className="w-4 h-4 text-text-muted" />
            </a>
            <a
              href="https://github.com/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-tertiary transition-colors"
            >
              <span>Report Issue</span>
              <ExternalLink className="w-4 h-4 text-text-muted" />
            </a>
          </div>

          <div className="pt-4 border-t border-border text-center text-sm text-text-muted">
            Made with ❤️ for the HBase community
          </div>
        </div>
      </motion.div>
    </div>
  );
}
