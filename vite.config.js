import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = ['index', 'gallery', 'about', 'shop', 'contact', 'account'];

// <!-- partial:header --> in any page is replaced by src/partials/header.html
const partials = {
  name: 'html-partials',
  transformIndexHtml: (html) =>
    html.replace(/<!--\s*partial:([\w-]+)\s*-->/g, (_, name) => readFileSync(`${root}src/partials/${name}.html`, 'utf8')),
};

// `npm run dev`: answer /api/* with the Vercel functions in /api (Web Request → Response),
// so accounts can be tried locally with MONGODB_URI set in the shell
const api = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url.startsWith('/api/')) return next();
      const path = req.url.split('?')[0].replace(/\/$/, '');
      try {
        const mod = await server.ssrLoadModule(`${root}${path.slice(1)}.js`);
        if (!mod.default?.fetch) return (res.statusCode = 404), res.end();
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const request = new Request(`http://localhost${req.url}`, {
          method: req.method,
          headers: req.headers,
          body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
        });
        const r = await mod.default.fetch(request);
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await r.arrayBuffer()));
      } catch (e) {
        if (e?.code === 'ERR_LOAD_URL' || /Failed to load url/.test(e?.message)) return (res.statusCode = 404), res.end();
        next(e);
      }
    });
  },
};

export default defineConfig({
  base: './', // relative paths so the site works from any folder or host
  plugins: [partials, api],
  build: {
    chunkSizeWarningLimit: 900, // three.js is big; it's gzipped to ~140 kB
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, `${root}${p}.html`])) },
  },
});
