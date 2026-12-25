import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { NOMBRE_GRADO } from '../lab/tipos';
import { api } from '../lib/api';
import { useSesion } from '../lib/sesion';
import type { Curso, Miembro } from '../lib/tipos';
import { Campo, Cargando, Modal, useAccion, useDatos, useTitulo, Vacio } from '../ui';
export const ASIGNATURAS: Record<string, string> = { cfq: 'Ciencias Físico-Químicas', fisica: 'Física', quimica: 'Química', astronomia: 'Astronomía', otra: 'Otra' };
export function FormCurso({ c, guardar, boton }: { c?: Curso; guardar: (d: any) => Promise<unknown>; boton: string }) {
  const x = useAccion(), [d, setD] = useState({ title: c?.title ?? '', center: c?.center ?? '', grade: c?.grade ?? '7', group_name: c?.group_name ?? '', subject: c?.subject ?? 'cfq', school_year: c?.school_year ?? new Date().getFullYear(), description: c?.description ?? '' }), p = (k: string) => (e: any) => setD({ ...d, [k]: k === 'school_year' ? Number(e.target.value) : e.target.value });
  return <form className="formulario" onSubmit={e => { e.preventDefault(); x.correr(() => guardar(d), 'Guardado.'); }}><Campo l="Nombre del aula">{i => <input id={i} required minLength={2} maxLength={120} value={d.title} onChange={p('title')} placeholder="Física 9.º 3" />}</Campo>
    <div className="dos"><Campo l="Grado">{i => <select id={i} value={d.grade} onChange={p('grade')}>{Object.entries(NOMBRE_GRADO).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}</Campo><Campo l="Grupo">{i => <input id={i} maxLength={40} value={d.group_name} onChange={p('group_name')} />}</Campo><Campo l="Asignatura">{i => <select id={i} value={d.subject} onChange={p('subject')}>{Object.entries(ASIGNATURAS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}</Campo><Campo l="Año lectivo">{i => <input id={i} type="number" min={2020} max={2100} value={d.school_year} onChange={p('school_year')} />}</Campo></div>
    <Campo l="Centro educativo">{i => <input id={i} maxLength={120} value={d.center} onChange={p('center')} />}</Campo><Campo l="Descripción">{i => <textarea id={i} rows={3} maxLength={4000} value={d.description} onChange={p('description')} />}</Campo>{x.avisos}<button className="boton" disabled={x.ocupado}>{boton}</button></form>;
}
export default function Aulas() {
  useTitulo('Aulas'); const { perfil, docente } = useSesion(), nav = useNavigate(), x = useAccion(), [nuevo, setN] = useState(false), [cod, setC] = useState(''), [viejas, setV] = useState(false);
  const d = useDatos(async () => { const b = await api(), [c, m] = await Promise.all([b.leer<Curso>('courses', { orden: 'school_year', desc: true }), b.leer<Miembro>('course_members', { eq: { user_id: perfil!.id } })]); return { c, m }; }, [perfil!.id]);
  const unir = () => x.correr(async () => { const r = await (await api()).rpc('join_course', { p_code: cod }); if (!r) throw new Error('Ese código no corresponde a un aula abierta. Revisalo; después de diez intentos hay que esperar diez minutos.'); nav('/aulas/' + r); });
  const lista = d.datos?.c.filter(c => c.archived === viejas) ?? [];
  return <><div className="entre"><h1>Mis aulas</h1>{docente && <button className="boton" onClick={() => setN(true)}>Crear aula</button>}</div>
    {perfil!.role === 'teacher' && !docente && <p className="aviso alerta">{perfil!.teacher_status === 'rejected' ? 'La administración no pudo verificar tu cuenta docente. Escribile para revisarlo.' : 'Tu cuenta docente está en espera de verificación. Cuando la aprueben vas a poder crear aulas.'}</p>}
    <form className="buscador" style={{ maxWidth: 520 }} onSubmit={e => { e.preventDefault(); unir(); }}><input aria-label="Código del aula" value={cod} onChange={e => setC(e.target.value)} placeholder="Código que te dio tu docente" required minLength={6} autoCapitalize="characters" autoComplete="off" /><button className="boton suave" disabled={x.ocupado}>Unirme</button></form>{x.avisos}
    {d.cargando ? <Cargando /> : d.error ? <p className="aviso mal">{d.error}</p> : lista.length ? <div className="cursos">{lista.map(c => <Link key={c.id} className="curso" to={'/aulas/' + c.id}><div className="chips"><span className="chip">{NOMBRE_GRADO[c.grade]}</span><span className="chip suave">{ASIGNATURAS[c.subject] ?? c.subject}</span></div><h2>{c.title}</h2><p className="nota">{[c.center, c.group_name, c.school_year].filter(Boolean).join(' · ')}</p><small>{d.datos!.m.find(m => m.course_id === c.id)?.role === 'teacher' ? 'Docente a cargo' : 'Estudiante'}</small></Link>)}</div> : <Vacio>{viejas ? 'No hay aulas archivadas.' : docente ? 'Todavía no creaste aulas. Empezá con «Crear aula»: después compartís el código con tu grupo.' : 'Todavía no estás en ningún aula. Pedile el código a tu docente.'}</Vacio>}
    <button className="texto" style={{ justifySelf: 'start' }} onClick={() => setV(!viejas)}>{viejas ? 'Ver aulas activas' : 'Ver aulas archivadas'}</button>
    <Modal abierto={nuevo} cerrar={() => setN(false)} titulo="Crear aula"><FormCurso boton="Crear aula" guardar={async p => { const c = await (await api()).rpc<string>('create_course', { p }); nav('/aulas/' + c); }} /></Modal></>;
}
