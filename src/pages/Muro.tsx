import { Link } from 'react-router-dom';
import { INSIGNIAS, insignia, Medalla } from '../content/insignias';
import { Avatar, colorDe, Ico } from '../iconos';
import { api } from '../lib/api';
import { useSesion } from '../lib/sesion';
import type { Curso, Entrega, Miembro } from '../lib/tipos';
import { Cargando, useDatos, useTitulo } from '../ui';
import { Agenda, leerMuro, Muro, proximas, Redactar } from './Publicaciones';

export default function Inicio() {
  useTitulo('Inicio'); const { perfil, docente } = useSesion(), yo = perfil!;
  const d = useDatos(async () => {
    const b = await api(), [c, m] = await Promise.all([b.leer<Curso>('courses', { eq: { archived: false } }), b.leer<Miembro>('course_members', { eq: { user_id: yo.id } })]), doy = new Set(m.filter(x => x.role === 'teacher').map(x => x.course_id)), mios = c.filter(x => m.some(y => y.course_id === x.id));
    const [muro, ent] = await Promise.all([leerMuro(mios.map(x => x.id)), doy.size ? b.leer<Entrega>('submissions', { in: { course_id: [...doy] }, eq: { status: 'entregada' }, limite: 200 }) : b.leer<Entrega>('submissions', {})]);
    return { c: mios, doy, muro, ent, cur: Object.fromEntries(mios.map(x => [x.id, x])) };
  }, [yo.id]);
  if (d.error) return <p className="aviso mal">{d.error}</p>; if (!d.datos) return <Cargando />;
  const { c, doy, muro, ent, cur } = d.datos, enseña = c.filter(x => doy.has(x.id)), prox = proximas(muro, 20).filter(q => !q.id || doy.has(q.c) || !ent.some(e => e.activity_id === q.id && e.status !== 'rehacer')).slice(0, 6), mias = muro.insignias.filter(i => i.student_id === yo.id && insignia(i.badge));
  const porCorregir = muro.actividades.map(a => ({ a, n: new Set(ent.filter(e => e.activity_id === a.id && e.status === 'entregada' && doy.has(e.course_id)).map(e => e.student_id)).size })).filter(x => x.n);
  return <div className="tablero"><h1 className="oculto">Inicio</h1><div className="pila">
    <section className="saludo"><Avatar id={yo.id} n={yo.display_name} t={58} /><div><h2>Hola, {yo.display_name.split(' ')[0]}</h2><p>{docente ? 'Esto es lo que pasa en tus aulas.' : 'Esto es lo nuevo de tus clases.'}</p></div><Link className="boton fuerte" to="/laboratorio">Ir al laboratorio</Link></section>
    {yo.role === 'teacher' && !docente && <p className="aviso alerta">{yo.teacher_status === 'rejected' ? 'La administración no pudo verificar tu cuenta docente. Escribile para revisarlo.' : 'Tu cuenta docente está en espera de verificación. Cuando la aprueben vas a poder crear aulas.'}</p>}
    {enseña.length > 0 && <Redactar cursos={enseña} autor={yo} listo={d.recargar} />}
    <Muro d={muro} cursos={cur} yo={yo} docenteEn={x => doy.has(x)} recargar={d.recargar} vacio={c.length ? 'Todavía no hay publicaciones en tus aulas.' : docente ? <>Todavía no tenés aulas. <Link to="/aulas">Creá la primera</Link> y compartí el código con tu grupo.</> : <>Todavía no estás en ningún aula. <Link to="/aulas">Sumate con el código</Link> que te dio tu docente.</>} /></div>
    <aside className="pila">{c.length > 0 && <section className="tarj"><h2><Ico n="aulas" />Mis aulas</h2><ul className="accesos">{c.map(x => <li key={x.id}><Link to={'/aulas/' + x.id}><span className="cuadro" style={{ background: colorDe(x.id) }}>{x.title[0]}</span><span>{x.title}<small>{doy.has(x.id) ? 'Docente a cargo' : x.group_name || 'Estudiante'}</small></span></Link></li>)}</ul></section>}
      {porCorregir.length > 0 && <section className="tarj"><h2><Ico n="examen" />Para corregir</h2><ul className="accesos">{porCorregir.map(({ a, n }) => <li key={a.id}><Link to={`/aulas/${a.course_id}/actividades/${a.id}`}><span className="cuadro num">{n}</span><span>{a.title}<small>{cur[a.course_id]?.title}</small></span></Link></li>)}</ul></section>}
      <section className="tarj"><h2><Ico n="calendario" />Próximas fechas</h2><Agenda l={prox} cursos={c.length > 1 ? cur : undefined} /></section>
      {yo.role === 'student' && <section className="tarj"><h2><Ico n="medalla" />Mis insignias</h2>{mias.length ? <><div className="medallero">{mias.slice(0, 6).map(i => <span key={i.id} title={insignia(i.badge)!.n}><Medalla id={i.badge} t={52} /><small>{insignia(i.badge)!.n}</small></span>)}</div><Link to="/perfil#insignias">Ver todas</Link></> : <><div className="medallero apagado">{INSIGNIAS.slice(0, 3).map(i => <span key={i.id}><Medalla id={i.id} t={46} /></span>)}</div><p className="nota">Tu docente puede reconocer cómo trabajás: una buena pregunta, una medición cuidada, una mano a otra persona.</p></>}</section>}</aside></div>;
}
