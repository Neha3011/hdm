import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

// Polyfill electronAPI for web mode
if (!window.electronAPI) {
  window.electronAPI = {
    getVersion: async () => '0.1.0 (web)',
    getPlatform: async () => 'browser' as NodeJS.Platform,
    minimizeWindow: async () => {},
    maximizeWindow: async () => {},
    closeWindow: async () => {},
    isMaximized: async () => false,
    onMaximized: () => () => {},
  };
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a24',
              color: '#f8fafc',
              border: '1px solid #2d2d3d',
            },
            success: {
              iconTheme: {
                primary: '#4ade80',
                secondary: '#0a0a0f',
              },
            },
            error: {
              iconTheme: {
                primary: '#f87171',
                secondary: '#0a0a0f',
              },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
