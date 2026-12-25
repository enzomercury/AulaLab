// Genera los íconos PNG de la PWA a partir de public/icono.svg.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = await readFile('public/icono.svg', 'utf8'), b = await chromium.launch(), p = await b.newPage();
for (const t of [192, 512]) { await p.setViewportSize({ width: t, height: t }); await p.setContent(`<body style="margin:0;background:#0a5fa3">${svg.replace('<svg ', `<svg style="display:block" width="${t}" height="${t}" `)}</body>`); await p.screenshot({ path: `public/icono-${t}.png` }); }
await b.close();
