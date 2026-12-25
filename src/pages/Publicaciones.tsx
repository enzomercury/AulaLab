/** Muro: novedades, consignas, materiales e insignias en orden cronológico. Lo comparten el inicio y cada aula. */
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { insignia, Medalla } from '../content/insignias';
import { Avatar, colorDe, Ico, type NombreIcono } from '../iconos';
import { api } from '../lib/api';
import type { Actividad, Aviso, Curso, Evento, InsigniaDada, Material, Perfil } from '../lib/tipos';
import { Campo, Confirmar, fechaHora, Md, useAccion, Vacio } from '../ui';

/** `null` si la base todavía no tiene insignias: el resto de la página sigue funcionando. */
export const leerInsignias = async (eq: Record<string, any> = {}, en?: Record<string, any[]>) => { try { return await (await api()).leer<InsigniaDada>('course_badges', { eq, in: en, orden: 'created_at', desc: true, limite: 300 }); } catch { return null; } };
export interface DatosMuro { avisos: Aviso[]; actividades: Actividad[]; materiales: Material[]; eventos: Evento[]; insignias: InsigniaDada[]; perfiles: Record<string, Perfil> }
export async function leerMuro(cursos: string[]): Promise<DatosMuro> {
  const b = await api(), en = { course_id: cursos }, r = { in: en, orden: 'created_at', desc: true, limite: 40 };
  if (!cursos.length) return { avisos: [], actividades: [], materiales: [], eventos: [], insignias: [], perfiles: {} };
  const [avisos, actividades, materiales, eventos, ins] = await Promise.all([b.leer<Aviso>('announcements', r), b.leer<Actividad>('activities', { ...r, limite: 200 }), b.leer<Material>('materials', r), b.leer<Evento>('events', { in: en, orden: 'starts_at', desc: true, limite: 200 }), leerInsignias({}, en)]);
  const insignias = ins ?? [], ids = [...new Set([...avisos.map(a => a.author_id), ...insignias.flatMap(i => [i.student_id, i.author_id])].filter(Boolean))];
  const pf = ids.length ? await b.leer<Perfil>('profiles', { in: { id: ids } }) : [];
  return { avisos, actividades: actividades.filter(a => a.published), materiales: materiales.filter(m => m.published), eventos, insignias, perfiles: Object.fromEntries(pf.map(p => [p.id, p])) };
}
export const proximas = (d: DatosMuro, n = 6) => [...d.actividades.filter(a => a.due_at).map(a => ({ f: a.due_at!, t: a.title, c: a.course_id, id: a.id, u: `/aulas/${a.course_id}/actividades/${a.id}` })), ...d.eventos.map(e => ({ f: e.starts_at, t: e.title, c: e.course_id, id: '', u: `/aulas/${e.course_id}/calendario` }))].filter(q => +new Date(q.f) > Date.now()).sort((a, b) => a.f.localeCompare(b.f)).slice(0, n);
export const Agenda = ({ l, cursos }: { l: ReturnType<typeof proximas>; cursos?: Record<string, Curso> }) => l.length ? <ul className="agenda">{l.map((q, i) => { const d = new Date(q.f); return <li key={i}><span className="hoja" aria-hidden><b>{d.getDate()}</b>{d.toLocaleDateString('es-UY', { month: 'short' }).replace('.', '')}</span><span><Link to={q.u}>{q.t}</Link><small>{fechaHora(q.f)}{cursos && ` · ${cursos[q.c]?.title ?? ''}`}</small></span></li>; })}</ul> : <p className="nota">Nada agendado por ahora.</p>;

export function Redactar({ cursos, autor, listo }: { cursos: Curso[]; autor: Perfil; listo: () => Promise<unknown> }) {
  const x = useAccion(), [t, setT] = useState(''), [c, setC] = useState(cursos[0].id), una = cursos.length === 1;
  return <form className="tarj redactar" onSubmit={e => { e.preventDefault(); x.correr(async () => { await (await api()).crear('announcements', { course_id: una ? cursos[0].id : c, author_id: autor.id, body: t }); setT(''); await listo(); }, 'Publicado.'); }}>
    <div className="redactar-t"><Avatar id={autor.id} n={autor.display_name} /><Campo l="Publicar una novedad" ayuda="Podés usar **negrita**, listas con guion y enlaces.">{i => <textarea id={i} rows={2} required maxLength={6000} value={t} onChange={e => setT(e.target.value)} placeholder="¿Qué quieren compartir hoy con el grupo?" />}</Campo></div>
    {x.avisos}<div className="entre">{una ? <span /> : <select aria-label="Aula" style={{ width: 'auto', maxWidth: '100%' }} value={c} onChange={e => setC(e.target.value)}>{cursos.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}</select>}<button className="boton" disabled={x.ocupado}>Publicar</button></div></form>;
}
const Pub = ({ quien, icono, color, fecha, curso, children, pie }: { quien: ReactNode; icono: ReactNode; color?: string; fecha: string; curso?: Curso; children: ReactNode; pie?: ReactNode }) => <article className="tarj pub"><header>{color ? <span className="cuadro" style={{ background: color }}>{icono}</span> : icono}<div><p>{quien}</p><small>{curso && <><Link to={`/aulas/${curso.id}`}>{curso.title}</Link> · </>}{fechaHora(fecha)}</small></div></header>{children}{pie && <footer className="fila">{pie}</footer>}</article>;

export function Muro({ d, cursos, yo, docenteEn, recargar, vacio }: { d: DatosMuro; cursos?: Record<string, Curso>; yo: Perfil; docenteEn: (curso: string) => boolean; recargar: () => Promise<unknown>; vacio: ReactNode }) {
  const [n, setN] = useState(12), de = (id: string | null) => id ? d.perfiles[id]?.display_name ?? 'Persona que ya no está en el aula' : 'Cuenta eliminada', cur = (c: string) => cursos?.[c];
  const chapa = (n: NombreIcono) => <Ico n={n} t={24} />;
  const todo: { f: string; e: ReactNode }[] = [
    ...d.avisos.map(a => ({ f: a.created_at, e: <Pub key={a.id} icono={<Avatar id={a.author_id ?? ''} n={de(a.author_id)} />} quien={<><b>{de(a.author_id)}</b> <span className="chip">Docente</span></>} fecha={a.created_at} curso={cur(a.course_id)} pie={docenteEn(a.course_id) && <Confirmar pregunta="Se borra esta novedad para todo el grupo." si="Eliminar novedad" hacer={async () => { await (await api()).borrar('announcements', { id: a.id }); await recargar(); }}>Eliminar</Confirmar>}><Md>{a.body}</Md></Pub> })),
    ...d.actividades.map(a => ({ f: a.created_at, e: <Pub key={a.id} color="#b3401c" icono={chapa(a.experiment_id ? 'matraz' : a.is_exam ? 'examen' : 'lista')} quien={a.is_exam ? 'Nueva evaluación' : a.experiment_id ? 'Nuevo experimento para hacer' : 'Nueva actividad'} fecha={a.created_at} curso={cur(a.course_id)}><Link className="destacado" to={`/aulas/${a.course_id}/actividades/${a.id}`}><b>{a.title}</b><small>{a.due_at ? `Se entrega el ${fechaHora(a.due_at)}` : 'Sin fecha límite'}</small></Link></Pub> })),
    ...d.materiales.map(m => ({ f: m.created_at, e: <Pub key={m.id} color="#1b7f5c" icono={chapa(m.kind === 'simulacion' ? 'matraz' : 'carpeta')} quien="Nuevo material" fecha={m.created_at} curso={cur(m.course_id)}><Link className="destacado" to={m.kind === 'simulacion' && m.experiment_id ? '/laboratorio/' + m.experiment_id : `/aulas/${m.course_id}/materiales`}><b>{m.title}</b></Link></Pub> })),
    ...d.insignias.filter(i => insignia(i.badge) && (i.visible || i.student_id === yo.id)).map(i => { const z = insignia(i.badge)!, mia = i.student_id === yo.id; return { f: i.created_at, e: <Pub key={i.id} icono={<Avatar id={i.student_id} n={de(i.student_id)} />} quien={mia ? <b>¡Recibiste una insignia!</b> : <><b>{de(i.student_id)}</b> recibió una insignia</>} fecha={i.created_at} curso={cur(i.course_id)}><div className="premio"><Medalla id={i.badge} t={72} /><div><h3>{z.n}</h3><p>{i.note || `Se entrega a quien ${z.d[0].toLowerCase()}${z.d.slice(1)}`}</p>{mia && !i.visible && <small>Solo la ven vos y tu docente.</small>}</div></div></Pub> }; }),
  ].sort((a, b) => b.f.localeCompare(a.f));
  return <>{todo.length ? todo.slice(0, n).map(t => t.e) : <Vacio>{vacio}</Vacio>}{todo.length > n && <button className="boton suave" onClick={() => setN(n + 12)}>Ver más publicaciones</button>}</>;
}
/** Portada de color de un aula, con un dibujo según la asignatura. */
const DIBUJO: Record<string, ReactNode> = {
  fisica: <path d="M0 80c20 0 20-50 40-50s20 50 40 50 20-50 40-50 20 50 40 50 20-50 40-50 20 50 40 50M0 105c20 0 20-50 40-50s20 50 40 50 20-50 40-50 20 50 40 50 20-50 40-50 20 50 40 50" />,
  quimica: <path d="M60 20l26 15v30L60 80 34 65V35zM112 20l26 15v30l-26 15-26-15V35zM164 20l26 15v30l-26 15-26-15V35zM86 65l26 15v30M138 65v0M190 35l24-14" />,
  astronomia: <><circle cx="130" cy="60" r="14" /><ellipse cx="130" cy="60" rx="48" ry="18" transform="rotate(-18 130 60)" /><ellipse cx="130" cy="60" rx="86" ry="34" transform="rotate(-18 130 60)" /><circle cx="50" cy="80" r="6" /><circle cx="176" cy="46" r="4" /></>,
  cfq: <><path d="M120 10h34M126 10v34L96 100q-4 10 8 10h66q12 0 8-10L148 44V10M108 78h58" /><circle cx="136" cy="92" r="5" /><circle cx="150" cy="64" r="4" /><ellipse cx="44" cy="62" rx="40" ry="15" transform="rotate(30 44 62)" /><ellipse cx="44" cy="62" rx="40" ry="15" transform="rotate(-30 44 62)" /><circle cx="44" cy="62" r="4" /></>,
};
export const Portada = ({ id, asignatura, children }: { id: string; asignatura: string; children?: ReactNode }) => <div className="banda" style={{ background: colorDe(id) }}><svg viewBox="0 0 220 120" preserveAspectRatio="xMaxYMid slice" aria-hidden fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">{DIBUJO[asignatura] ?? DIBUJO.cfq}</svg><div className="banda-t">{children}</div></div>;
