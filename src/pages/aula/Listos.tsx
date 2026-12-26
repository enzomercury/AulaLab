/** Actividades y preguntas ya armadas a partir de los experimentos de la plataforma. */
import { useState } from 'react';
import { preguntas, propuesta, respuesta } from '../../content/banco';
import { CURRICULO } from '../../content/curriculo';
import { programaDe } from '../../content/planificacion';
import { CATALOGO, porId } from '../../lab/catalogo';
import { NOMBRE_GRADO } from '../../lab/tipos';
import { Campo, paraInput, sinTildes, useAccion } from '../../ui';
import type { Borrador, PE } from './Actividades';
import { Unidades, type PropsAula } from './comun';

const TIPO: Record<string, string> = { opcion: 'Opción múltiple', vf: 'Verdadero o falso', abierta: 'Respuesta abierta' };
/** Cada uso lleva identificadores nuevos, para poder sumar dos veces sin que choquen. */
const nuevas = (l: ReturnType<typeof preguntas>): PE[] => l.map(z => ({ ...z.q, id: 'q' + crypto.randomUUID().slice(0, 8), ...(z.clave !== undefined ? { clave: z.clave } : {}) }));
function useFiltro(p: PropsAula) {
  const [prog, setP] = useState(() => programaDe(p.curso.grade, p.curso.subject)), [tema, setT] = useState(''), [b, setB] = useState(''), c = CURRICULO.find(z => z.id === prog), q = sinTildes(b.trim());
  const ids = c ? [...new Set(c.nucleos.filter((_, i) => tema === '' || String(i) === tema).flatMap(n => n.exps))] : CATALOGO.map(e => e.id), l = ids.map(porId).filter(e => !!e).filter(e => !q || sinTildes(`${e.titulo} ${e.tema} ${e.pregunta} ${e.conceptos.join(' ')}`).includes(q));
  return { l, campos: <><div className="dos"><Campo l="Curso">{i => <select id={i} value={prog} onChange={e => { setP(e.target.value); setT(''); }}>{CURRICULO.map(z => <option key={z.id} value={z.id}>{NOMBRE_GRADO[z.grado]} · {z.asignatura}</option>)}<option value="">Todos los experimentos</option></select>}</Campo><Campo l="Tema">{i => <select id={i} value={tema} disabled={!c} onChange={e => setT(e.target.value)}><option value="">Todos los temas</option>{c?.nucleos.map((n, j) => <option key={n.n} value={j}>{n.n}</option>)}</select>}</Campo></div><Campo l="Buscar">{i => <input id={i} type="search" value={b} onChange={e => setB(e.target.value)} />}</Campo></> };
}
export function ElegirExperimento({ p, inicial, asignar, editar }: { p: PropsAula; inicial: string; asignar: (a: Borrador) => Promise<void>; editar: (a: Borrador) => void }) {
  const [id, setId] = useState(inicial), f = useFiltro(p), x = useAccion(), [sin, setSin] = useState<number[]>([]), [d, setD] = useState({ unit_id: '', due_at: null as string | null, published: true }), e = porId(id), l = preguntas(id);
  if (!e) return <div className="formulario">{f.campos}<p className="nota">{f.l.length} {f.l.length === 1 ? 'experimento' : 'experimentos'}. Cada uno trae consigna y cinco preguntas.</p><ul className="lista">{f.l.map(z => <li key={z.id}><div className="entre"><div><b>{z.titulo}</b><br /><small>{z.pregunta}</small></div><button type="button" className="boton suave" aria-label={`Elegir: ${z.titulo}`} onClick={() => { setId(z.id); setSin([]); }}>Elegir</button></div></li>)}</ul></div>;
  const armada = (): Borrador => ({ ...propuesta(id), pe: nuevas(l.filter((_, i) => !sin.includes(i))), ...d, unit_id: d.unit_id || null, rubric: [], attachments: [], max_score: 10, allow_late: true, allow_resubmit: true, group_work: false, is_exam: false });
  return <form className="formulario" onSubmit={z => { z.preventDefault(); x.correr(() => asignar(armada())); }}><div><button type="button" className="texto" onClick={() => setId('')}>← Elegir otro</button></div><div><h3>{e.titulo}</h3><p>{e.pregunta}</p></div>
    <fieldset className="tildar"><legend>Preguntas para los estudiantes</legend><small>Quitá las que no quieras. La respuesta solo la ves vos.</small>{l.map((z, i) => <label key={z.q.id} className="check"><input type="checkbox" checked={!sin.includes(i)} onChange={() => setSin(sin.includes(i) ? sin.filter(k => k !== i) : [...sin, i])} /><span>{z.q.texto}<br /><small>{TIPO[z.q.tipo]}{respuesta(z) && `. Respuesta: ${respuesta(z)}`}</small></span></label>)}</fieldset>
    <div className="dos"><Campo l="Fecha límite (opcional)">{i => <input id={i} type="datetime-local" value={paraInput(d.due_at)} onChange={z => setD({ ...d, due_at: z.target.value ? new Date(z.target.value).toISOString() : null })} />}</Campo>{p.unidades.length > 0 && <Campo l="Carpeta">{i => <Unidades id={i} v={d.unit_id} set={s => setD({ ...d, unit_id: s })} u={p.unidades} />}</Campo>}</div>
    <label className="check"><input type="checkbox" checked={d.published} onChange={z => setD({ ...d, published: z.target.checked })} /><span>Visible para estudiantes ahora</span></label><p className="nota">Vale 10 puntos. Las preguntas cerradas se corrigen solas; las abiertas las corregís vos.</p>{x.avisos}
    <div className="fila"><button className="boton" disabled={x.ocupado}>{x.ocupado ? 'Asignando…' : 'Asignar'}</button><button type="button" className="boton suave" onClick={() => editar(armada())}>Cambiar algo antes</button></div></form>;
}
export function ElegirPreguntas({ p, listo }: { p: PropsAula; listo: (l: PE[]) => void }) {
  const f = useFiltro(p), [sel, setSel] = useState<string[]>([]), [ab, setAb] = useState(false), tocar = (k: string) => setSel(sel.includes(k) ? sel.filter(z => z !== k) : [...sel, k]);
  return <div className="formulario">{f.campos}<label className="check"><input type="checkbox" checked={ab} onChange={e => setAb(e.target.checked)} /><span>Mostrar también preguntas abiertas (casi todas necesitan hacer el experimento)</span></label>
    {f.l.map(e => <fieldset key={e.id} className="tildar"><legend>{e.titulo}</legend>{preguntas(e.id).filter(z => ab || z.q.tipo !== 'abierta').map(z => <label key={z.q.id} className="check"><input type="checkbox" checked={sel.includes(z.q.id)} onChange={() => tocar(z.q.id)} /><span>{z.q.texto}<br /><small>{TIPO[z.q.tipo]}{respuesta(z) && `. Respuesta: ${respuesta(z)}`}</small></span></label>)}</fieldset>)}
    <div className="pie-fijo"><button type="button" className="boton" disabled={!sel.length} onClick={() => listo(nuevas(sel.map(k => preguntas(k.replace(/-\d$/, '')).find(z => z.q.id === k)!)))}>Usar {sel.length} {sel.length === 1 ? 'pregunta' : 'preguntas'}</button></div></div>;
}
