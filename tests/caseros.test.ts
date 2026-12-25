import { describe, expect, it } from 'vitest';
import { CASEROS } from '../src/content/caseros';
import { porId } from '../src/lab/catalogo';
import { inicial } from '../src/lab/tipos';
import { ALTO } from '../src/lab/exps/lluvia';
describe('experimentos caseros', () => {
  it('ids únicos y simulación enlazada existente', () => { expect(new Set(CASEROS.map(c => c.id)).size).toBe(CASEROS.length); for (const c of CASEROS) if (c.exp) expect(porId(c.exp), c.id).toBeTruthy(); });
  it('ninguno pide fuego, enchufes, alcohol ni productos de limpieza', () => { for (const c of CASEROS) expect([...c.materiales, ...c.pasos].join(' '), c.id).not.toMatch(/f[óo]sforo|encendedor|vela|fuego|horno|hornalla|hervi|enchuf|alcohol|lavandina|hipoclorito|amon[ií]aco|soda c[áa]ustica|agua oxigenada|acetona|nafta/i); });
  it('todos avisan un cuidado, y si hay que cortar o perforar piden ayuda adulta', () => { for (const c of CASEROS) { expect(c.cuidado.length, c.id).toBeGreaterThan(20); if (/botella justo|botella por|cortá una ventana|agujerito en el centro del fondo/.test(c.pasos.join(' '))) expect(c.adulto, c.id).toBeTruthy(); } });
});
describe('pluviómetro', () => {
  const e = porId('pluviometro')!, c = (v: object, t: number) => e.calc({ ...inicial(e), ...v }, t);
  it('con lados rectos la altura es la lluvia, sea cual sea el ancho', () => { for (const d of [4, 8, 16]) expect(c({ d, int: 10 }, 2).altura).toBeCloseTo(20, 9); expect(c({ d: 16 }, 2).vol / c({ d: 8 }, 2).vol).toBeCloseTo(4, 9); });
  it('volumen sobre área de la boca da la lluvia, también con embudo', () => { const r = c({ forma: 'embudo', d: 8, b: 16, int: 10 }, 2); expect(r.altura).toBeCloseTo(80, 9); expect(r.vol * 10 / (Math.PI * 64)).toBeCloseTo(20, 9); });
  it('1 mm es 1 litro por m², y lleno no pasa del borde', () => { expect(c({ A: 50, int: 10 }, 1).techo).toBeCloseTo(500, 9); const r = c({ forma: 'embudo', d: 4, b: 20, int: 30 }, 3); expect(r.altura).toBe(ALTO); expect(r.desborda).toBe(true); });
});
