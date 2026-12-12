process.env.NODE_ENV = 'production';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  mode: 'production',
  base: './',
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    outDir: 'static-app',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.resolve(import.meta.dirname, 'src/main.tsx'),
      output: {
        entryFileNames: 'app.js',
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: (assetInfo) =>
          assetInfo.name?.endsWith('.css') ? 'app.css' : 'assets/[name][extname]',
        inlineDynamicImports: true,
      },
    },
  },
});
