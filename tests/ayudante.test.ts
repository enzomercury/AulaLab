import { expect, test } from 'vitest';
import { cargarPropias } from '../src/content/ayudante';
import { caseroDe } from '../src/content/caseros';
import { comparar, crear, plano, type Situacion } from '../src/lib/ayudante';
import { CATALOGO, porId } from '../src/lab/catalogo';
import { inicial, type Experimento } from '../src/lab/tipos';

const P = await cargarPropias(), sit = (e: Experimento, x: Partial<Situacion> = {}): Situacion => ({ v: inicial(e), t: 0, filas: [], hechos: [], modo: 'guiado', max: 0, ...x });
const de = (id: string) => crear(porId(id)!, P[id], caseroDe(id));

test('los 93 experimentos tienen su propio ayudante, y no hay preguntas huérfanas', () => {
  expect(Object.keys(P).sort()).toEqual(CATALOGO.map(e => e.id).sort());
  for (const [k, l] of Object.entries(P)) { expect(l.length, k).toBeGreaterThanOrEqual(3); expect(new Set(l.map(q => q[0])).size, k).toBe(l.length); for (const [q, c, , r] of l) { expect(q, k).toMatch(/^¿.+\?$/); expect(c, k).toBeTruthy(); expect(r.length, k + q).toBeGreaterThan(15); } }
});
test('cada pregunta, sin tildes ni signos o dicha con sus palabras clave, encuentra su respuesta', () => {
  const mal: string[] = [];
  for (const e of CATALOGO) { const a = crear(e, P[e.id], caseroDe(e.id)); for (const [q, claves, , r] of P[e.id]) for (const t of [plano(q).replace(/[¿?]/g, ''), 'che ' + q.slice(1, -1), claves.split(' ').slice(0, 2).join(' ') + ' ' + plano(q).replace(/[¿?]/g, '').split(' ').slice(-3).join(' ')]) { const z = a.preguntar(t, sit(e)); if (z.mas !== r && z.r !== r) mal.push(`${e.id}: «${t}» → ${z.tipo}: ${z.r.slice(0, 60)}`); } }
  expect(mal).toEqual([]);
});
test('¿qué hago ahora? sigue el procedimiento de cada experimento', () => {
  for (const e of CATALOGO) { const a = crear(e, P[e.id]); expect(a.preguntar('que hago ahora', sit(e)).r, e.id).toContain(e.guia[0].t); if (e.guia.length > 1) expect(a.preguntar('¿Y ahora qué?', sit(e, { hechos: [true] })).r, e.id).toContain(e.guia[1].t); expect(a.preguntar('ayuda', sit(e, { hechos: e.guia.map(() => true) })).r, e.id).toContain('Ya hiciste todos'); }
});
test('lo ajeno al experimento se rechaza y ofrece preguntas propias', () => {
  for (const e of CATALOGO) { const a = crear(e, P[e.id], caseroDe(e.id)); for (const q of ['¿Quién ganó el mundial de fútbol?', 'contame un chiste', 'recomendame una película', 'quien fue Artigas', 'asdf qwerty']) { const z = a.preguntar(q, sit(e)); expect(z.tipo, `${e.id}: ${q} → ${z.r}`).toBe('fuera'); expect(z.sugerencias!.length).toBeGreaterThan(1); } }
});
test('decantación, como se pidió', () => {
  const a = de('decantacion'), s = sit(porId('decantacion')!);
  expect(a.preguntar('por que el aceite queda arriba', s).r).toContain('0,92');
  const l = a.preguntar('cuando cierro la llave', s); expect(l.tipo).toBe('pista'); expect(l.r).not.toContain('80 mL'); expect(l.mas).toContain('80 mL');
  expect(a.preguntar('cuando cierro la canilla', s).mas).toBe(l.mas); expect(a.preguntar('para que sirve el detergente', s).mas).toContain('emulsión');
});
test('comparar lecturas nunca muestra valores rotos', () => {
  for (const e of CATALOGO) for (const c of e.controles) for (const t of [0, e.tiempo ? e.tiempo.max(inicial(e)) / 2 : 0]) expect(comparar(e, c, sit(e, { t })), `${e.id}/${c.k}`).not.toMatch(/NaN|undefined|Infinity|\[object/);
});
test('el desafío no se resuelve por el ayudante', () => { for (const e of CATALOGO) expect(crear(e, P[e.id]).preguntar('¿cuál es la respuesta correcta del desafío?', sit(e)).r, e.id).not.toContain(e.reto.porque); });
