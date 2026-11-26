import { defineConfig } from 'vite';

export default defineConfig({
  build: { chunkSizeWarningLimit: 900 }, // three.js is big; it's gzipped to ~140 kB
});
