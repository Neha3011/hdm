import { ReactNode, useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Database,
  Table2,
  Layers,
  Camera,
  Settings,
  LogOut,
  Server,
  ChevronLeft,
  ChevronRight,
  Minus,
  Square,
  X,
  Keyboard,
} from 'lucide-react';
import clsx from 'clsx';
import { useConnectionStore } from '../stores/connectionStore';
import { connectionApi } from '../services/api';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/namespaces', icon: Database, label: 'Namespaces' },
  { path: '/tables', icon: Table2, label: 'Tables' },
  { path: '/regions', icon: Layers, label: 'Regions' },
  { path: '/snapshots', icon: Camera, label: 'Snapshots' },
];

export default function Layout({ children }: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const { currentConnection, disconnect } = useConnectionStore();
  const navigate = useNavigate();

  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  useEffect(() => {
    // Check initial maximized state
    window.electronAPI?.isMaximized().then(setIsMaximized);
    
    // Listen for maximize changes
    const cleanup = window.electronAPI?.onMaximized(setIsMaximized);
    return () => cleanup?.();
  }, []);

  const handleDisconnect = async () => {
    try {
      await connectionApi.disconnect();
    } catch (e) {
      // Ignore disconnect errors
    }
    disconnect();
    navigate('/connect');
  };

  return (
    <div className="h-screen flex flex-col bg-bg-primary">
      {/* Title Bar */}
      <header className="drag-region h-12 flex items-center justify-between px-4 border-b border-border bg-bg-secondary/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          {/* macOS traffic lights space */}
          <div className="w-16" />
          
          <div className="flex items-center gap-2 no-drag">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-green to-accent-cyan flex items-center justify-center">
              <Server className="w-4 h-4 text-bg-primary" />
            </div>
            <span className="font-semibold text-sm">HBase Desktop Manager</span>
          </div>
        </div>

        {/* Connection Info */}
        <div className="flex items-center gap-4 no-drag">
          {currentConnection && (
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-status-success animate-pulse-subtle" />
              <span className="text-text-secondary">
                {currentConnection.host}:{currentConnection.port}
              </span>
            </div>
          )}

          {/* Window Controls (for Windows/Linux) */}
          <div className="hidden">
            <button onClick={() => window.electronAPI?.minimizeWindow()} className="btn-icon">
              <Minus className="w-4 h-4" />
            </button>
            <button onClick={() => window.electronAPI?.maximizeWindow()} className="btn-icon">
              <Square className="w-3 h-3" />
            </button>
            <button onClick={() => window.electronAPI?.closeWindow()} className="btn-icon hover:bg-status-error hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? 64 : 220 }}
          transition={{ duration: 0.2 }}
          className="h-full bg-bg-secondary border-r border-border flex flex-col"
        >
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map(({ path, icon: Icon, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  clsx(
                    'sidebar-item',
                    isActive && 'active',
                    collapsed && 'justify-center'
                  )
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </nav>

          <div className="p-3 border-t border-border space-y-1">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                clsx(
                  'sidebar-item',
                  isActive && 'active',
                  collapsed && 'justify-center'
                )
              }
            >
              <Settings className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>Settings</span>}
            </NavLink>
            
            <button
              onClick={handleDisconnect}
              className={clsx(
                'sidebar-item w-full text-status-error hover:bg-status-error/10',
                collapsed && 'justify-center'
              )}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>Disconnect</span>}
            </button>
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-3 border-t border-border text-text-muted hover:text-text-primary transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5 mx-auto" />
            ) : (
              <div className="flex items-center gap-2">
                <ChevronLeft className="w-5 h-5" />
                <span className="text-sm">Collapse</span>
              </div>
            )}
          </button>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
