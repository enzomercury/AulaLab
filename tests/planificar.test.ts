import { describe, expect, it } from 'vitest';
import { BANCO, preguntas, propuesta } from '../src/content/banco';
import { CURRICULO } from '../src/content/curriculo';
import { alternarNucleo, elegirPrograma, expsDe, fundamentacion, objetivos, programaDe, repartir, repartirTodo, secuenciaSugerida, tituloPlan, vacio, type TipoPlan } from '../src/content/planificacion';
import { CATALOGO } from '../src/lab/catalogo';
import { aDiez, baja, deEntrega, mesDe, promedio } from '../src/lib/libreta';

describe('banco de preguntas', () => {
  it('cubre todos los experimentos y ninguno de más', () => { expect(Object.keys(BANCO).sort()).toEqual(CATALOGO.map(e => e.id).sort()); });
  it.each(CATALOGO.map(e => e.id))('%s: opciones distintas, clave válida y no repite el reto', id => {
    const l = preguntas(id), e = CATALOGO.find(x => x.id === id)!; expect(l).toHaveLength(5);
    expect(new Set(l[0].q.opciones).size).toBe(3); expect(l[0].q.opciones![l[0].clave as number]).toBe(BANCO[id][1]);
    expect(new Set(l.map(x => x.q.texto)).size).toBe(5); for (const x of l) { expect(x.q.texto.trim().length).toBeGreaterThan(9); expect(x.q.texto).not.toBe(e.reto?.q); }
    expect(typeof l[1].clave).toBe('boolean'); expect(typeof l[2].clave).toBe('boolean'); expect(propuesta(id).title!.length).toBeLessThanOrEqual(200);
  });
  it('la correcta no cae siempre en el mismo lugar', () => { const c = [0, 0, 0]; for (const e of CATALOGO) c[preguntas(e.id)[0].clave as number]++; expect(Math.min(...c)).toBeGreaterThan(15); });
});
describe('planificación', () => {
  it('encuentra el programa del aula', () => { expect(programaDe('9', 'quimica')).toMatch(/^qui/); expect(programaDe('9', 'fisica')).toMatch(/^fis/); expect(programaDe('7', 'cfq')).toMatch(/^cfq/); });
  it.each(CURRICULO.map(p => p.id))('%s: se arma en los cuatro tipos', id => {
    for (const t of ['anual', 'unidad', 'tema', 'clase'] as TipoPlan[]) {
      let d = vacio(t, {}, id); expect(d.nucleos.length).toBeGreaterThan(0); for (const n of d.nucleos) { expect(n.desde).toBeGreaterThanOrEqual(3); expect(n.hasta).toBeLessThanOrEqual(12); expect(n.hasta).toBeGreaterThanOrEqual(n.desde); }
      d = { ...d, exps: expsDe(d).slice(0, 2) }; expect(objetivos(t, d).length).toBeGreaterThan(3); expect(fundamentacion(t, d)).not.toMatch(/undefined|««/);
      const s = secuenciaSugerida(t, d); expect(s.length).toBeGreaterThan(1); expect(JSON.stringify(s)).not.toContain('undefined'); if (t === 'clase') expect(s.reduce((a, x) => a + Number(x.min), 0)).toBe(80);
    }
  });
  it('reparte todo el año sin huecos y saca los experimentos de la unidad que se quita', () => {
    const p = CURRICULO.find(x => x.nucleos.length > 2)!, n = repartir(p.nucleos.map((x, i) => ({ i, contenidos: x.contenidos, desde: 3, hasta: 3 }))); expect(n[0].desde).toBe(3); expect(n.at(-1)!.hasta).toBe(11);
    n.slice(1).forEach((x, i) => expect(x.desde - n[i].hasta).toBeLessThanOrEqual(1));
    const d0 = elegirPrograma('unidad', vacio('unidad', {}, p.id), p.id), d = alternarNucleo('unidad', { ...d0, exps: expsDe(d0) }, 0); expect(d.nucleos).toEqual([]); expect(d.exps).toEqual([]);
  });
});
describe('temas propios', () => {
  it('entran en la fundamentación, la secuencia y el reparto, aun sin nada del programa', () => {
    const d0 = vacio('tema', {}, 'fis9'), d = { ...d0, nucleos: [], propios: [{ n: 'Óptica', contenidos: ['Lentes', 'Telescopios'], desde: 3, hasta: 11 }] };
    expect(fundamentacion('tema', d)).toContain('«Óptica»'); expect(fundamentacion('tema', d)).not.toMatch(/forma parte de/); expect(tituloPlan('tema', d)).toBe('Tema: Lentes'); expect(JSON.stringify(secuenciaSugerida('tema', d))).toContain('Telescopios');
    const a = repartirTodo({ ...vacio('anual', {}, 'fis9'), propios: d.propios }); expect(a.propios).toHaveLength(1); expect(a.nucleos).toHaveLength(2); expect(a.nucleos[0].desde).toBe(3); expect(a.propios[0].hasta).toBe(11); expect(fundamentacion('anual', a)).toContain('Se suma «Óptica»');
  });
  it('un experimento sumado aparte no se pierde al cambiar de unidad', () => { const d = { ...vacio('unidad', {}, 'fis9'), exps: ['prisma'] }; expect(alternarNucleo('unidad', d, 0).exps).toEqual(['prisma']); });
});
describe('libreta', () => {
  it('lleva el puntaje a la escala de 1 a 10', () => { expect([aDiez(12, 12), aDiez(6, 12), aDiez(0, 10), aDiez(7, 10)]).toEqual([10, 5, 1, 7]); });
  it('distingue lo hecho, lo que falta y lo que todavía está en plazo', () => {
    const a = { due_at: '2027-04-10T12:00:00Z', max_score: 10 }, antes = +new Date('2027-04-01'), luego = +new Date('2027-04-20');
    expect(deEntrega(a, undefined, antes).done).toBe(null); expect(deEntrega(a, undefined, luego).done).toBe(false);
    expect(deEntrega(a, { status: 'entregada', score: null }, luego)).toEqual({ done: true, score: null }); expect(deEntrega(a, { status: 'corregida', score: 8 }, luego)).toEqual({ done: true, score: 8 });
  });
  it('marca como insuficiente de 1 a 4', () => { expect([1, 2, 3, 4, 5, 10, null].map(baja)).toEqual([true, true, true, true, false, false, false]); expect([baja(4.4), baja(4.6)]).toEqual([true, false]); });
  it('promedia solo lo que tiene nota y ubica el verano en marzo', () => { expect(promedio([8, null, 6])).toBe(7); expect(promedio([null])).toBe(null); expect(mesDe({ due_at: null, created_at: '2027-02-15T12:00:00Z' })).toBe(3); expect(mesDe({ due_at: '2027-08-15T12:00:00Z', created_at: '2027-02-15T12:00:00Z' })).toBe(8); });
});
