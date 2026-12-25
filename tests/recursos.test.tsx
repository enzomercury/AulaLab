import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { caseroPorId } from '../src/content/caseros';
import { CURRICULO } from '../src/content/curriculo';
import { fichasDe, rutaFicha, TOTAL_FICHAS } from '../src/content/recursos';
import { abierta, LIBROS, phet } from '../src/content/recursos/biblio';
import { DIBUJOS, simulacion } from '../src/content/recursos/dibujos';
import { porId } from '../src/lab/catalogo';
import { Md } from '../src/ui';

for (const p of CURRICULO) test(`${p.id}: una ficha completa por cada contenido del programa`, async () => {
  const F = await fichasDe(p.id), c = p.nucleos.flatMap(n => n.contenidos); expect(F.map(f => f.c)).toEqual(c); expect(new Set(c).size).toBe(c.length);
  for (const f of F) {
    const k = `${p.id} / ${f.c}`; expect(f.lee.join(' ').split(/\s+/).length, k).toBeGreaterThan(90); expect(f.def.length, k).toBeGreaterThanOrEqual(2); expect(f.pr.length, k).toBeGreaterThanOrEqual(3); expect(f.act.p.length, k).toBeGreaterThanOrEqual(3); expect(f.doc.length, k).toBeGreaterThan(40);
    expect(f.d.startsWith('sim:') ? simulacion(f.d) : DIBUJOS[f.d], `${k}: dibujo ${f.d}`).toBeTruthy(); expect(f.pie, k).toMatch(/\.$/);
    for (const x of f.exps ?? []) expect(porId(x), `${k}: ${x}`).toBeTruthy(); if (f.casero) expect(caseroPorId(f.casero), `${k}: ${f.casero}`).toBeTruthy();
    expect(f.b.length + f.o.length, k).toBeGreaterThanOrEqual(2); for (const b of f.b) expect(LIBROS[b]?.p.split(' '), `${k}: ${b}`).toContain(p.id);
    for (const o of f.o) expect(abierta(o), `${k}: ${o}`).toBeTruthy(); for (const x of f.ph ?? []) expect(phet(x), `${k}: ${x}`).toBeTruthy();
    const h = renderToStaticMarkup(<>{[...f.lee, ...f.ej, f.doc].map((x, i) => <Md key={i}>{x}</Md>)}</>); expect(h.replace(/<[^>]+>/g, ''), k).not.toMatch(/\*\*|undefined|NaN/);
  }
});
test('cada ficha tiene una dirección propia', () => { const r = CURRICULO.flatMap(p => p.nucleos.flatMap(n => [rutaFicha(p, n), ...n.contenidos.map(c => rutaFicha(p, n, c))])); expect(new Set(r).size).toBe(r.length); expect(TOTAL_FICHAS).toBeGreaterThan(150); });
test('los dibujos no tienen coordenadas rotas', () => { for (const [k, f] of Object.entries(DIBUJOS)) expect(renderToStaticMarkup(<svg>{f()}</svg>), k).not.toMatch(/NaN|undefined|Infinity/); });
