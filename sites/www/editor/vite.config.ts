import { defineConfig } from 'vite';

// Adds the editor to the built site, so its code comes from here and not from a CDN.
export default defineConfig({
  root: 'editor',
  base: './',
  publicDir: false,
  build: {
    outDir: '../dist/admin/editor',
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
    rolldownOptions: { input: 'main.ts', output: { entryFileNames: 'main.js' } },
  },
});
