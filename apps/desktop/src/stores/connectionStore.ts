import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HBaseConnectionConfig } from '@hdm/shared';

interface ConnectionState {
  isConnected: boolean;
  currentConnection: HBaseConnectionConfig | null;
  savedConnections: HBaseConnectionConfig[];
  
  // Actions
  connect: (config: HBaseConnectionConfig) => void;
  disconnect: () => void;
  addConnection: (config: HBaseConnectionConfig) => void;
  removeConnection: (id: string) => void;
  updateConnection: (id: string, config: Partial<HBaseConnectionConfig>) => void;
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set, get) => ({
      isConnected: false,
      currentConnection: null,
      savedConnections: [
        {
          id: 'default-local',
          name: 'Local HBase',
          host: 'localhost',
          port: 9090,
          protocol: 'thrift',
        },
      ],

      connect: (config) => {
        set({ isConnected: true, currentConnection: config });
      },

      disconnect: () => {
        set({ isConnected: false, currentConnection: null });
      },

      addConnection: (config) => {
        const { savedConnections } = get();
        set({ savedConnections: [...savedConnections, config] });
      },

      removeConnection: (id) => {
        const { savedConnections } = get();
        set({ savedConnections: savedConnections.filter((c) => c.id !== id) });
      },

      updateConnection: (id, config) => {
        const { savedConnections } = get();
        set({
          savedConnections: savedConnections.map((c) =>
            c.id === id ? { ...c, ...config } : c
          ),
        });
      },
    }),
    {
      name: 'hdm-connection-storage',
      partialize: (state) => ({
        savedConnections: state.savedConnections,
      }),
    }
  )
);
