import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { existsSync } from 'fs';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Check if running in web-only mode - check npm_lifecycle_event for the actual script name
const scriptName = process.env.npm_lifecycle_event || '';
const isWebMode = scriptName === 'dev:web' || process.env.WEB_MODE === 'true';

// Check if Electron binary exists
function isElectronInstalled(): boolean {
  try {
    const electronPath = require.resolve('electron');
    const electronDir = resolve(electronPath, '..');
    // Check for the actual binary
    const distPath = resolve(electronDir, 'dist');
    return existsSync(distPath);
  } catch {
    return false;
  }
}

export default defineConfig(async () => {
  const plugins = [react()];
  const electronAvailable = isElectronInstalled();

  // Only load electron plugins when not in web mode and electron is available
  if (!isWebMode && electronAvailable) {
    try {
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
                outDir: 'dist-electron',
                rollupOptions: {
                  external: ['electron'],
                  output: {
                    format: 'cjs'
                  }
                }
              }
            }
          }
        ]),
        renderer()
      );
      console.log('✅ Running in Electron mode');
    } catch (e) {
      console.warn('⚠️  Failed to load Electron plugins:', e);
    }
  } else if (!isWebMode && !electronAvailable) {
    console.warn('⚠️  Electron not available, running in web mode');
    console.warn('   To fix Electron, run: pnpm install in the desktop directory');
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
