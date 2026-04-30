/**
 * Bundles the content script + React UI as a single ES module (inlineDynamicImports).
 * Chrome MV3 loads this as a module content script (see manifest "type": "module").
 */
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    emptyOutDir: true,
    outDir: 'dist',
    rollupOptions: {
      input: path.resolve(__dirname, 'src/content/index.ts'),
      output: {
        format: 'es',
        entryFileNames: 'content.js',
        assetFileNames: 'assets/[name][extname]',
        inlineDynamicImports: true,
      },
    },
  },
});
