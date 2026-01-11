import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Server,
  Plus,
  Trash2,
  Check,
  Loader2,
  Database,
  Edit3,
} from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { v4 as uuid } from 'uuid';
import { useConnectionStore } from '../stores/connectionStore';
import { connectionApi } from '../services/api';
import Modal from '../components/Modal';
import type { HBaseConnectionConfig } from '@hdm/shared';

export default function ConnectionPage() {
  const navigate = useNavigate();
  const { savedConnections, addConnection, removeConnection, connect } = useConnectionStore();
  const [connecting, setConnecting] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingConnection, setEditingConnection] = useState<HBaseConnectionConfig | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    host: 'localhost',
    port: '9090',
    protocol: 'thrift' as const,
  });

  const handleTestConnection = async (config: HBaseConnectionConfig) => {
    setTesting(config.id);
    try {
      const result = await connectionApi.test(config);
      if (result.success) {
        toast.success(`Connection successful! HBase version: ${result.version}`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Connection test failed');
    } finally {
      setTesting(null);
    }
  };

  const handleConnect = async (config: HBaseConnectionConfig) => {
    setConnecting(config.id);
    try {
      await connectionApi.connect(config);
      connect(config);
      toast.success('Connected to HBase');
      navigate('/');
    } catch (error) {
      toast.error('Failed to connect');
    } finally {
      setConnecting(null);
    }
  };

  const handleAddConnection = () => {
    if (!formData.name || !formData.host || !formData.port) {
      toast.error('Please fill in all fields');
      return;
    }

    const newConnection: HBaseConnectionConfig = {
      id: uuid(),
      name: formData.name,
      host: formData.host,
      port: parseInt(formData.port),
      protocol: formData.protocol,
    };

    addConnection(newConnection);
    setShowAddModal(false);
    setFormData({ name: '', host: 'localhost', port: '9090', protocol: 'thrift' });
    toast.success('Connection added');
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Header */}
      <header className="drag-region h-12 flex items-center justify-center border-b border-border bg-bg-secondary/50">
        <div className="flex items-center gap-2 no-drag">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-green to-accent-cyan flex items-center justify-center">
            <Database className="w-5 h-5 text-bg-primary" />
          </div>
          <span className="font-bold text-lg">HBase Desktop Manager</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Connect to <span className="text-gradient">HBase</span>
            </h1>
            <p className="text-text-secondary">
              Select a saved connection or add a new one
            </p>
          </div>

          {/* Connection List */}
          <div className="space-y-3 mb-6">
            <AnimatePresence mode="popLayout">
              {savedConnections.map((conn, index) => (
                <motion.div
                  key={conn.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className="card p-4 flex items-center gap-4 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-bg-tertiary flex items-center justify-center">
                    <Server className="w-6 h-6 text-accent-green" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{conn.name}</div>
                    <div className="text-sm text-text-secondary truncate">
                      {conn.host}:{conn.port} • {conn.protocol.toUpperCase()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTestConnection(conn)}
                      disabled={testing === conn.id}
                      className="btn-secondary text-sm px-3 py-1.5"
                    >
                      {testing === conn.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Test'
                      )}
                    </button>

                    <button
                      onClick={() => handleConnect(conn)}
                      disabled={connecting === conn.id}
                      className="btn-primary text-sm px-3 py-1.5"
                    >
                      {connecting === conn.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          Connect
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => removeConnection(conn.id)}
                      className="btn-icon opacity-0 group-hover:opacity-100 text-status-error"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Add Connection Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full card-hover p-4 flex items-center justify-center gap-2 border-dashed"
          >
            <Plus className="w-5 h-5" />
            <span>Add New Connection</span>
          </button>
        </motion.div>
      </main>

      {/* Add Connection Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Connection"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="My HBase Cluster"
              className="input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Host</label>
              <input
                type="text"
                value={formData.host}
                onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                placeholder="localhost"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Port</label>
              <input
                type="number"
                value={formData.port}
                onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                placeholder="9090"
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Protocol</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="protocol"
                  checked={formData.protocol === 'thrift'}
                  onChange={() => setFormData({ ...formData, protocol: 'thrift' })}
                  className="text-accent-green"
                />
                <span>Thrift</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="protocol"
                  checked={formData.protocol === 'rest'}
                  onChange={() => setFormData({ ...formData, protocol: 'rest' })}
                  className="text-accent-green"
                />
                <span>REST</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowAddModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button onClick={handleAddConnection} className="btn-primary">
              Add Connection
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
