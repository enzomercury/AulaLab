import { beforeEach, describe, expect, it } from 'vitest';
import { caseroPorId } from '../src/content/caseros';
import { CURRICULO } from '../src/content/curriculo';
import { FUENTES } from '../src/content/fuentes';
import { consigna, proyectoPorId, PROYECTOS } from '../src/content/proyectos';
import { porId } from '../src/lab/catalogo';
import { abrir, aCuaderno, borrar, categoria, guardar, hechas, leer, marcar, nuevo, palabras, PASOS } from '../src/lib/taller';
const c = (id: string, v: Record<string, number>) => { const k = proyectoPorId(id)!.calc!; return k.salida({ ...Object.fromEntries(k.campos.map(f => [f.k, f.def])), ...v }).map(x => x.v); };
describe('proyectos', () => {
  it('ids únicos y ningún enlace roto', () => { expect(new Set(PROYECTOS.map(p => p.id)).size).toBe(PROYECTOS.length); for (const p of PROYECTOS) { for (const e of p.etapas) { for (const x of e.exps ?? []) expect(porId(x), `${p.id}: ${x}`).toBeTruthy(); for (const x of e.caseros ?? []) expect(caseroPorId(x), `${p.id}: ${x}`).toBeTruthy(); } for (const f of p.fuentes) expect(FUENTES[f], `${p.id}: ${f}`).toBeTruthy(); for (const d of p.datos) if (d.f) expect(p.fuentes, `${p.id}: ${d.l}`).toContain(d.f); } });
  it('cada proyecto se apoya en un núcleo que existe en el programa de sus grados', () => { for (const p of PROYECTOS) { const g = p.programa.map(([a, n]) => { const x = CURRICULO.find(q => q.id === a)!; expect(x.nucleos.map(q => q.n), p.id).toContain(n); return x.grado; }); expect([...new Set(g)].sort(), p.id).toEqual([...p.grados].sort()); } });
  it('hay al menos uno por grado', () => { for (const g of ['7', '8', '9', 'E1', 'E2', 'E3']) expect(PROYECTOS.some(p => p.grados.includes(g as any)), g).toBe(true); });
  it('ninguno depende de una sola localidad', () => { for (const p of PROYECTOS) { expect(p.lugar.ejemplos.length, p.id).toBeGreaterThanOrEqual(4); expect(p.t + p.resumen + p.etapas.map(e => e.hacer.join(' ')).join(' '), p.id).not.toMatch(/Artigas|Montevideo|Salto|Rivera/); } });
  it('todas las rúbricas suman 12 y todos avisan un cuidado', () => { for (const p of PROYECTOS) { expect(p.rubrica.reduce((s, r) => s + r.puntos, 0), p.id).toBe(12); expect(p.cuidado.length, p.id).toBeGreaterThan(60); expect(p.taller.columnas.length).toBeGreaterThan(1); } });
  it('la consigna entra en una actividad', () => { for (const p of PROYECTOS) { const t = consigna(p, 'https://x.uy'); expect(t.length).toBeLessThan(20000); expect(t).toContain(`(https://x.uy/proyectos/${p.id})`); } });
});
describe('calculadoras', () => {
  it('lluvia: 200 m² por 100 mm por 0,9 son 18.000 L', () => { const r = c('lluvia', {}); expect(r[0]).toBeCloseTo(18000, 6); expect(r[1]).toBeCloseTo(18, 6); expect(r[2]).toBe(90); });
  it('cruce: 30 m en 2,4 s son 45 km/h, y el frenado crece con el cuadrado', () => { const r = c('cruce', {}) as number[]; expect(r[0]).toBeCloseTo(45, 9); expect(r[2]).toBeCloseTo(12.5 ** 2 / (2 * 0.7 * 9.8), 9); expect((c('cruce', { t: 1.2 })[2] as number) / r[2]).toBeCloseTo(4, 9); });
  it('cruce: da lo mismo que el experimento de frenado', () => { const e = porId('distancia-frenado')!, x = e.calc({ v: 45, tr: 1, p: 'seco' }, 0), r = c('cruce', {}); expect(Math.abs((r[3] as number) - x.d)).toBeLessThan(0.05); });
  it('energía: 2.000 W una hora por día son 60 kWh por mes', () => { expect(c('energia', {})[0]).toBeCloseTo(60, 9); expect(c('energia', {})[1]).toBe('falta el precio'); expect(c('energia', { c: 10 })[1]).toBeCloseTo(600, 9); });
  it('agua: los bordes del objetivo cuentan como adentro', () => { expect(c('agua', { ph: 8.5, o: 5, n: 45 }).every(x => String(x).startsWith('✓'))).toBe(true); expect(c('agua', { ph: 8.6, o: 4.9, n: 46 }).every(x => String(x).startsWith('✗'))).toBe(true); });
  it('solar: 10 kWp con 4,4 kWh/m² y 0,75 dan 12.045 kWh por año', () => { const r = c('solar', { i: 120450, t: 10 }); expect(r[0]).toBeCloseTo(12045, 6); expect(r[1]).toBeCloseTo(40.15, 6); expect(r[2]).toBeCloseTo(1, 9); });
});
describe('taller', () => {
  beforeEach(() => { const m = new Map<string, string>(); (globalThis as any).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; });
  it('empieza con lo propio del proyecto y no pide datos personales', () => { const t = nuevo('salones'); expect(t.grado).toBe('8'); expect(t.tabla.columnas).toEqual(proyectoPorId('salones')!.taller.columnas); expect(Object.keys(nuevo())).not.toEqual(expect.arrayContaining(['integrantes'])); });
  it('guarda cada trabajo por separado y lo borra', () => { guardar('lluvia', { ...nuevo('lluvia'), pregunta: 'A' }); guardar('', { ...nuevo(), pregunta: 'B' }); expect(abrir('lluvia')!.pregunta).toBe('A'); expect(abrir('')!.pregunta).toBe('B'); borrar('lluvia'); expect(abrir('lluvia')).toBeNull(); expect(abrir('')!.pregunta).toBe('B'); marcar('lluvia', ['e0']); expect(hechas('lluvia')).toEqual(['e0']); });
  it('sin almacenamiento avisa en vez de romperse', () => { (globalThis as any).localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } }; expect(guardar('', nuevo())).toBe(false); expect(abrir('')).toBeNull(); });
  it('un archivo ajeno se rechaza o se limpia', () => { for (const x of [null, 3, [], {}, { a: 1 }]) expect(() => leer(x)).toThrow(); const t = leer({ titulo: 'T', otro: 'x', tabla: { columnas: ['a', 'b'], filas: [[1], 'no', ['2', '3', '4']] }, grafico: { x: 9, y: -1 } }) as any; expect(t.otro).toBeUndefined(); expect(t.tabla.filas).toEqual([['1', ''], ['2', '3']]); expect(t.grafico).toEqual({ x: 0, y: 1 }); });
  it('los controles distinguen una pregunta buscable de una investigable', () => { const v = (q: string) => PASOS[0].ver({ ...nuevo(), pregunta: q, lugar: 'patio' }).map(x => x.ok); expect(v('¿Qué es la lluvia y para qué sirve?')).toEqual([true, false, true]); expect(v('¿Cuánta agua junta el techo del gimnasio?')).toEqual([true, true, true]); expect(v('')).toEqual([false, false, true]); });
  it('el resumen se pasa a las 251 palabras', () => { const v = (n: number) => PASOS[5].ver({ ...nuevo(), titulo: 'T', resumen: 'a '.repeat(n) })[1].ok; expect(v(250)).toBe(true); expect(v(251)).toBe(false); expect(palabras('  uno  dos ')).toBe(2); });
  it('categorías del reglamento y paso al cuaderno', () => { expect([categoria('9'), categoria('E1'), categoria('')]).toEqual(['Churrinche', 'Chajá', '']); const d = aCuaderno({ ...nuevo(), pregunta: 'P', tabla: { columnas: ['x', 'y'], filas: [['1,5', 'hola'], ['', '']] } }); expect(d.tabla!.filas).toEqual([[1.5, 'hola']]); expect(d.hipotesis).toBe('Pregunta: P'); });
});
