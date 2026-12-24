#!/usr/bin/env node
// Serve the static export the way GitHub Pages does: under /map-explora/.
// next.config.ts sets basePath '/map-explora' for production builds, so every
// asset URL in out/ carries that prefix. Serving out/ at the site root makes the
// stylesheets 404 and every page render unstyled.
// Usage: node scripts/serve-export.mjs [port]   (default 3000)
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';

const BASE = '/map-explora';
const port = Number(process.argv[2] || 3000);
const root = resolve('out');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

if (!existsSync(root)) {
  console.error('No out/ directory. Run `npm run build` first.');
  process.exit(1);
}

function fileFor(pathname) {
  const target = resolve(join(root, pathname.slice(BASE.length) || '/'));
  if (target !== root && !target.startsWith(root + sep)) return null;
  if (existsSync(target) && statSync(target).isDirectory()) return join(target, 'index.html');
  return target;
}

createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (pathname === BASE) {
    res.writeHead(301, { location: BASE + '/' });
    return res.end();
  }
  let file = pathname.startsWith(BASE + '/') ? fileFor(pathname) : null;
  let status = 200;
  if (!file || !existsSync(file)) {
    file = join(root, '404.html');
    status = 404;
  }
  res.writeHead(status, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => {
  console.log(`Serving out/ at http://127.0.0.1:${port}${BASE}/`);
});
