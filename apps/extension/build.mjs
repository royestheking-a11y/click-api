import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function runBuild() {
  console.log('Building Extension...');

  // 1. Build Popup & Shared Assets (index.html, react code, manifest)
  console.log('Building Popup...');
  await build({
    plugins: [react()],
    build: {
      outDir: 'dist',
      emptyOutDir: true, // Only empty before the first build
      rollupOptions: {
        input: {
          popup: resolve(__dirname, 'index.html'),
        }
      }
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      }
    }
  });

  // 2. Build Background Service Worker
  console.log('Building Background Script...');
  await build({
    build: {
      outDir: 'dist',
      emptyOutDir: false, // Do not wipe previous builds
      lib: {
        entry: resolve(__dirname, 'src/background/index.ts'),
        formats: ['es'],
        fileName: () => 'background.js'
      }
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      }
    }
  });

  // 3. Build Content Script
  console.log('Building Content Script...');
  await build({
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      lib: {
        entry: resolve(__dirname, 'src/content/index.ts'),
        formats: ['iife'],
        name: 'ContentScript',
        fileName: () => 'content.js'
      }
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      }
    }
  });

  // 4. Build Recorder Content Script
  console.log('Building Recorder Script...');
  await build({
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      lib: {
        entry: resolve(__dirname, 'src/content/recorder.ts'),
        formats: ['iife'],
        name: 'RecorderScript',
        fileName: () => 'recorder.js'
      }
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      }
    }
  });

  console.log('Extension build completed successfully! Load the "dist" folder in Chrome.');
}

runBuild().catch((e) => {
  console.error('Build failed', e);
  process.exit(1);
});
