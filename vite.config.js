import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative paths so the site works from any folder or host
  build: { chunkSizeWarningLimit: 900 }, // three.js is big; it's gzipped to ~140 kB
});
