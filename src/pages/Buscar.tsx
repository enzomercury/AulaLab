import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CONCEPTOS } from '../content/conceptos';
import { CURRICULO } from '../content/curriculo';
import { rutaFicha } from '../content/recursos';
import { ELEMENTOS } from '../content/elementos';
import { FUENTES } from '../content/fuentes';
import { INSTRUMENTOS } from '../content/instrumentos';
import { SUSTANCIAS } from '../content/sustancias';
import { CASEROS } from '../content/caseros';
import { PROYECTOS } from '../content/proyectos';
import { CATALOGO, porId } from '../lab/catalogo';
import { NOMBRE_GRADO } from '../lab/tipos';
import { api, ES_DEMO } from '../lib/api';
import { useSesion } from '../lib/sesion';
import type { Articulo, Material } from '../lib/tipos';
import { sinTildes, useDatos, useTitulo } from '../ui';
interface Item { tipo: string; t: string; d: string; u: string; a: string; g: string[]; f: string; x: string }
const ASIG: Record<string, string> = { fisica: 'Física', quimica: 'Química', biologia: 'Biología', general: 'Ciencias en general' };
const FIJOS: Item[] = [
  ...PROYECTOS.map(p => ({ tipo: 'Proyecto', t: p.t, d: p.resumen, u: '/proyectos/' + p.id, a: p.programa[0][0].startsWith('qui') ? 'quimica' : p.programa[0][0].startsWith('fis') ? 'fisica' : 'general', g: p.grados as string[], f: p.fuentes[0], x: 'investigación ' + p.producto + ' ' + p.etapas.map(e => e.hacer.join(' ')).join(' ') })),
  { tipo: 'Proyecto', t: 'Taller de investigación', d: 'De la pregunta al póster, paso a paso.', u: '/proyectos/taller', a: 'general', g: [], f: 'clubes', x: 'clubes de ciencia feria hipótesis variables resumen método' },
  ...CASEROS.map(c => ({ tipo: 'Experimento casero', t: c.t, d: c.pregunta, u: '/caseros/' + c.id, a: porId(c.exp)?.area ?? 'general', g: c.grados as string[], f: '', x: c.materiales.join(' ') + ' ' + c.porque })),
  ...CATALOGO.map(e => ({ tipo: 'Experimento', t: e.titulo, d: e.pregunta, u: '/laboratorio/' + e.id, a: e.area, g: e.grados as string[], f: e.fuentes[0], x: e.tema + ' ' + e.conceptos.join(' ') })),
  ...CONCEPTOS.map(c => ({ tipo: 'Concepto', t: c.n, d: c.d + (c.f ? ` ${c.f}` : ''), u: '/biblioteca/conceptos/' + c.id, a: c.a, g: c.g, f: c.src, x: (c.f ?? '') + ' ' + (c.u ?? '') })),
  ...INSTRUMENTOS.map(i => ({ tipo: 'Instrumento', t: i.n, d: i.fn, u: '/biblioteca/instrumentos/' + i.id, a: 'general', g: [], f: '', x: i.d + i.car })),
  ...SUSTANCIAS.map(s => ({ tipo: 'Sustancia', t: s.n, d: `${s.f}. ${s.uso}`, u: '/biblioteca/sustancias/' + s.id, a: 'quimica', g: [], f: 'pubchem', x: s.f + ' ' + s.tipo })),
  ...ELEMENTOS.map(e => ({ tipo: 'Elemento', t: `${e.n} (${e.s})`, d: `Z = ${e.z}, masa atómica ${e.m}.`, u: '/tabla-periodica?z=' + e.z, a: 'quimica', g: [], f: 'iupac', x: e.s })),
  ...CURRICULO.flatMap(p => p.nucleos.flatMap(n => n.contenidos.map(c => ({ tipo: 'Ficha de estudio', t: `${c} (${NOMBRE_GRADO[p.grado]})`, d: `${p.asignatura}. ${n.n}.`, u: rutaFicha(p, n, c), a: p.id.startsWith('qui') ? 'quimica' : p.id.startsWith('fis') ? 'fisica' : 'general', g: [p.grado], f: p.fuente, x: 'ficha lectura actividad' })))),
  ...CURRICULO.flatMap(p => p.nucleos.map(n => ({ tipo: 'Contenido del programa', t: `${n.n} (${NOMBRE_GRADO[p.grado]})`, d: n.contenidos.join(', ') + '.', u: '/programas/' + p.id, a: p.id.startsWith('qui') ? 'quimica' : p.id.startsWith('fis') ? 'fisica' : 'general', g: [p.grado], f: p.fuente, x: p.asignatura }))),
];
export function buscar(items: Item[], q: string) {
  const w = sinTildes(q).split(/\s+/).filter(x => x && !['de', 'la', 'el', 'los', 'las', 'del', 'y', 'en', 'que'].includes(x)); if (!w.length) return [];
  return items.map(i => { const t = sinTildes(i.t), d = sinTildes(i.d), x = sinTildes(i.x); let p = 0; for (const s of w) { const k = t.split(/[^a-z0-9]+/).includes(s) ? 12 : t.startsWith(s) ? 9 : t.includes(s) ? 6 : d.includes(s) ? 3 : x.includes(s) ? 1 : -1; if (k < 0) return { i, p: 0 }; p += k; } return { i, p: p + (t === w.join(' ') ? 10 : 0) }; }).filter(r => r.p > 0).sort((a, b) => b.p - a.p).map(r => r.i);
}
export default function Buscar() {
  const [p, setP] = useSearchParams(), q = p.get('q') ?? '', { perfil } = useSesion(), [tipo, setTipo] = useState(''), [a, setA] = useState(''), [g, setG] = useState(''); useTitulo(q ? `Buscar: ${q}` : 'Buscar');
  const base = useDatos<Item[]>(async () => { if (ES_DEMO && !perfil) return []; const b = await api(), l = await b.leer<Articulo>('library_articles', { eq: { published: true } }), m = perfil ? await b.leer<Material>('materials') : [];
    return [...l.map(x => ({ tipo: 'Artículo', t: x.title, d: x.topic || x.body.slice(0, 140), u: '/biblioteca/articulos/' + x.id, a: 'general', g: x.grades, f: 'Procedencia: ' + x.source, x: x.body })), ...m.map(x => ({ tipo: 'Material de tus aulas', t: x.title, d: x.body.slice(0, 140), u: `/aulas/${x.course_id}/materiales`, a: 'general', g: [], f: 'Cargado en el aula', x: x.body + x.kind }))]; }, [perfil?.id]);
  const todos = useMemo(() => buscar([...FIJOS, ...(base.datos ?? [])], q), [q, base.datos]), r = todos.filter(i => (!tipo || i.tipo === tipo) && (!a || i.a === a) && (!g || i.g.includes(g)));
  return <><div className="titulo"><h1>Buscar</h1><p>Conceptos, fórmulas, sustancias, elementos, instrumentos, experimentos, programas y los materiales de tus aulas.</p></div>
    <input type="search" autoFocus value={q} onChange={e => setP(e.target.value ? { q: e.target.value } : {}, { replace: true })} aria-label="Buscar" placeholder="Probá con densidad, H2O, bureta o Kepler" />
    {q && <><div className="filtros"><select aria-label="Tipo" value={tipo} onChange={e => setTipo(e.target.value)}><option value="">Todo tipo de resultado</option>{[...new Set(todos.map(x => x.tipo))].map(x => <option key={x}>{x}</option>)}</select><select aria-label="Asignatura" value={a} onChange={e => setA(e.target.value)}><option value="">Todas las asignaturas</option>{Object.entries(ASIG).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><select aria-label="Grado" value={g} onChange={e => setG(e.target.value)}><option value="">Todos los grados</option>{['7', '8', '9', 'E1', 'E2', 'E3'].map(x => <option key={x} value={x}>{NOMBRE_GRADO[x]}</option>)}</select></div>
      <p className="nota" role="status">{r.length} {r.length === 1 ? 'resultado' : 'resultados'}</p>{r.length ? <ul className="lista panel">{r.slice(0, 60).map((i, k) => <li key={k}><div className="entre"><h3><Link to={i.u}>{i.t}</Link></h3><span className="chips"><span className="chip suave">{i.tipo}</span>{i.a !== 'general' && <span className="chip">{ASIG[i.a]}</span>}</span></div><p>{i.d}</p>{i.f && <small>{FUENTES[i.f] ? 'Fuente: ' + FUENTES[i.f].t : i.f}</small>}</li>)}</ul> : <p className="vacio">No encontramos «{q}». Probá con otra palabra o con la fórmula.</p>}</>}</>;
}
