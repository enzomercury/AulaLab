import { describe, expect, it } from 'vitest';
import { CATALOGO } from '../src/lab/catalogo';
import { inicial, type Fila, type Vars } from '../src/lab/tipos';

/** Combinaciones exactas que pide la consigna y que el barrido general no recorre. */
const EXACTOS: Record<string, Vars[]> = {
  'construir-atomo': [{ p: 8, n: 8, e: 8 }, { p: 17, n: 18, e: 17 }, { p: 17, n: 20, e: 17 }, { p: 11, n: 12, e: 10 }, { p: 17, n: 18, e: 18 }],
  'movimiento-rectilineo': [{ a: 0 }, { a: 1 }], oersted: [{ I: 0 }],
  'fases-luna': [0, 7.5, 15, 22].map(d => ({ d })), 'duracion-dia': ['artigas', 'montevideo', 'quito', 'ushuaia'].map(c => ({ c, n: 172 })),
  'laberinto-luz': [{ n: '1', a1: 153 }, { n: '2', a1: 126, a2: 129 }, { n: '3', a1: 143, a2: 159, a3: 179 }], pecera: [{ pe: 8, aire: true, com: 2 }], 'tamiz-o-filtro': [{ mu: 'arena', malla: 0.1 }], periscopio: [{ a1: 45, a2: 45 }], 'imagen-espejo': [{ H: 1.7, L: 0.85, b: 0.8 }],
  titulacion: [{ Vb: 20.01 }], 'osmosis-papa': [{ sal: 9 }], decantacion: [{ sal: 80, Vb: 60 }], 'camara-oscura': [{ d: 25, L: 25 }], 'calibre-volumen': ['largo', 'ancho', 'alto'].map(dp => ({ dp, ab: 10 })), 'microscopio-optico': [{ ob: '4', z: 60 }, { ob: '10', z: 62 }, { ob: '40', z: 62 }],
  'panel-solar': [172, 355].flatMap(n => [0, 10, 20, 30, 40, 50, 60].map(b => ({ n, b }))),
};
/** Cada paso con comprobación automática tiene que poder cumplirse con los controles del experimento. */
describe('pasos de guía alcanzables', () => {
  let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const e of CATALOGO) it(e.id, () => {
    const cumplidos = new Set<number>(), filas: Fila[] = [], pend = e.guia.map((p, i) => [p, i] as const).filter(p => p[0].ok);
    const probar = (v: Vars, f: number) => { const t = e.tiempo ? Math.round(e.tiempo.max(v) * f * 100) / 100 : 0, c = e.calc(v, t), fila: Fila = { t }; for (const k of e.controles) if (!k.si || k.si(v)) fila[k.k] = v[k.k]; for (const l of e.lecturas) fila[l.k] = c[l.k]; filas.push(fila); for (const [p, i] of pend) if (!cumplidos.has(i) && p.ok!({ v, t, filas })) cumplidos.add(i); };
    const valores = (k: (typeof e.controles)[number]) => k.t === 'num' ? Array.from({ length: 12 }, (_, i) => { const n = Math.round((k.max - k.min) / k.paso); return +(k.min + Math.round(n * i / 11) * k.paso).toFixed(6); }) : k.t === 'si' ? [true, false] : k.ops.map(o => o[0]);
    const v0 = inicial(e), tiempos = e.tiempo ? [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1] : [0];
    for (const f of tiempos) probar(v0, f);
    for (const k of e.controles) for (const x of valores(k)) for (const f of tiempos) probar({ ...v0, [k.k]: x }, f);
    for (const x of EXACTOS[e.id] ?? []) for (const f of tiempos) probar({ ...v0, ...x }, f);
    if (e.id === 'balancear-ecuaciones') for (const r of valores(e.controles[0])) for (let n = 0; n < 6 ** 4; n++) { const v = { e: r, a: n % 6 + 1, b: Math.floor(n / 6) % 6 + 1, c: Math.floor(n / 36) % 6 + 1, d: Math.floor(n / 216) + 1 }; if (e.calc(v, 0).res === 'balanceada') probar(v, 0); }
    for (let i = 0; i < 1500 && cumplidos.size < pend.length; i++) { const v: Vars = { ...v0 }; for (const k of e.controles) if (azar() < 0.6) { const o = valores(k); v[k.k] = o[Math.floor(azar() * o.length)]; } probar(v, azar()); }
    expect(pend.filter(p => !cumplidos.has(p[1])).map(p => p[0].t)).toEqual([]);
  });
});
