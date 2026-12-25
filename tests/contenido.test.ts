import { describe, expect, it } from 'vitest';
import { CATALOGO, porId } from '../src/lab/catalogo';
import { CONCEPTOS } from '../src/content/conceptos';
import { CURRICULO } from '../src/content/curriculo';
import { FUENTES } from '../src/content/fuentes';
import { INSTRUMENTOS, instrumento } from '../src/content/instrumentos';
import { pictograma } from '../src/content/pictogramas';
import { SUSTANCIAS } from '../src/content/sustancias';
const faltan = (ids: string[], ok: (i: string) => unknown) => [...new Set(ids.filter(i => !ok(i)))];
const con = (i: string) => CONCEPTOS.some(c => c.id === i);
describe('contenido sin referencias rotas', () => {
  it('experimentos → instrumentos y fuentes', () => {
    expect(faltan(CATALOGO.flatMap(e => e.instrumentos), instrumento)).toEqual([]);
    expect(faltan(CATALOGO.flatMap(e => e.fuentes), i => FUENTES[i])).toEqual([]);
  });
  it('conceptos y sustancias → experimentos, fuentes y pictogramas', () => {
    expect(faltan(CONCEPTOS.flatMap(c => c.exps), porId)).toEqual([]); expect(faltan(CONCEPTOS.map(c => c.src), i => FUENTES[i])).toEqual([]);
    expect(faltan(SUSTANCIAS.flatMap(s => s.exps), porId)).toEqual([]); expect(faltan(SUSTANCIAS.flatMap(s => s.sga), pictograma)).toEqual([]);
  });
  it('matriz curricular → experimentos, conceptos y programa', () => {
    const n = CURRICULO.flatMap(p => p.nucleos);
    expect(faltan(n.flatMap(x => x.exps), porId)).toEqual([]); expect(faltan(n.flatMap(x => x.conceptos), con)).toEqual([]);
    expect(faltan(CURRICULO.map(p => p.fuente), i => FUENTES[i])).toEqual([]);
  });
  it('todo experimento del programa figura en la matriz, en alguno de sus grados', () => {
    const f = CATALOGO.filter(e => e.caracter === 'programa' && !CURRICULO.some(p => e.grados.includes(p.grado as any) && p.nucleos.some(n => n.exps.includes(e.id)))).map(e => e.id);
    expect(f).toEqual([]);
  });
  it('identificadores únicos', () => { for (const l of [CATALOGO, INSTRUMENTOS, CONCEPTOS, SUSTANCIAS]) expect(new Set(l.map(x => x.id)).size).toBe(l.length); });
});
