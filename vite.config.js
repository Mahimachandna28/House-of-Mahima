import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = ['index', 'gallery', 'about', 'shop', 'contact'];

// <!-- partial:header --> in any page is replaced by src/partials/header.html
const partials = {
  name: 'html-partials',
  transformIndexHtml: (html) =>
    html.replace(/<!--\s*partial:([\w-]+)\s*-->/g, (_, name) => readFileSync(`${root}src/partials/${name}.html`, 'utf8')),
};

export default defineConfig({
  base: './', // relative paths so the site works from any folder or host
  plugins: [partials],
  build: {
    chunkSizeWarningLimit: 900, // three.js is big; it's gzipped to ~140 kB
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, `${root}${p}.html`])) },
  },
});
