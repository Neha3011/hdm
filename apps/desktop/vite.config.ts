import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Check if running in web-only mode
const isWebMode = process.argv.includes('dev:web') || process.env.WEB_MODE === 'true';

export default defineConfig(async () => {
  const plugins = [react()];

  // Only load electron plugins when not in web mode and electron is available
  if (!isWebMode) {
    try {
      // Try to require electron to see if it's properly installed
      require.resolve('electron');
      
      const electron = (await import('vite-plugin-electron')).default;
      const renderer = (await import('vite-plugin-electron-renderer')).default;
      
      plugins.push(
        electron([
          {
            entry: 'electron/main.ts',
            vite: {
              build: {
                outDir: 'dist-electron',
                rollupOptions: {
                  external: ['electron']
                }
              }
            }
          },
          {
            entry: 'electron/preload.ts',
            onstart(options) {
              options.reload();
            },
            vite: {
              build: {
                outDir: 'dist-electron'
              }
            }
          }
        ]),
        renderer()
      );
      console.log('✅ Running in Electron mode');
    } catch (e) {
      console.warn('⚠️  Electron not available, running in web mode');
      console.warn('   To fix Electron, run: npm install electron@28 --save-dev --force');
    }
  } else {
    console.log('🌐 Running in web mode');
  }

  return {
    plugins,
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src')
      }
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true
    },
    server: {
      port: 5173,
      strictPort: true
    }
  };
});
