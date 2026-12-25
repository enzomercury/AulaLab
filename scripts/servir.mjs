// Sirve dist/ como Cloudflare Pages: mismas cabeceras (incluida la CSP) y todas las rutas a index.html.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const raiz = new URL('../dist', import.meta.url).pathname, puerto = Number(process.env.PORT ?? 4173);
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.data': 'application/octet-stream', '.tar.gz': 'application/gzip' };
const cab = Object.fromEntries((await readFile(join(raiz, '_headers'), 'utf8')).split('\n').filter(l => /^ {2}\S/.test(l)).slice(0, 6).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); let f = join(raiz, p), b;
  try { b = await readFile(f); } catch { f = join(raiz, 'index.html'); b = await readFile(f); }
  r.writeHead(200, { ...cab, 'Content-Type': tipos[extname(f)] ?? 'application/octet-stream' }); r.end(b);
}).listen(puerto, () => console.log('http://localhost:' + puerto));
