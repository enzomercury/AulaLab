import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, useParams } from 'react-router-dom';
import { NOMBRE_GRADO } from '../../lab/tipos';
import { api } from '../../lib/api';
import { useSesion } from '../../lib/sesion';
import type { Curso, Miembro, Perfil, Unidad } from '../../lib/tipos';
import { Cargando, useDatos, useTitulo, Vacio } from '../../ui';
import { ASIGNATURAS } from '../Aulas';
import { Ico, type NombreIcono } from '../../iconos';
import { Portada } from '../Publicaciones';
import { Insignias } from './Insignias';
import type { PropsAula } from './comun';
import { Actividades } from './Actividades';
import { Foros } from './Foros';
import { Ajustes, Calendario, Integrantes, Materiales, Novedades } from './Secciones';
import { Libreta } from './Libreta';
import { Planificar } from './Planificar';
import { Calificaciones } from './Seguimiento';
const TABS: [string, string, boolean?][] = [['novedades', 'Novedades'], ['planificar', 'Planificar', true], ['materiales', 'Materiales'], ['actividades', 'Actividades'], ['experimentos', 'Experimentos'], ['evaluaciones', 'Evaluaciones'], ['calendario', 'Calendario'], ['foros', 'Foros'], ['insignias', 'Insignias'], ['integrantes', 'Integrantes'], ['calificaciones', 'Calificaciones'], ['seguimiento', 'Libreta', true], ['ajustes', 'Ajustes', true]];
const ICONO: Record<string, NombreIcono> = { novedades: 'megafono', planificar: 'cuaderno', materiales: 'carpeta', actividades: 'lista', experimentos: 'matraz', evaluaciones: 'examen', calendario: 'calendario', foros: 'foro', insignias: 'medalla', integrantes: 'personas', calificaciones: 'escudo', seguimiento: 'libro', ajustes: 'engranaje' };
export default function Aula() {
  const { id, tab = 'novedades', sub } = useParams(), { perfil } = useSesion(), [menu, setMenu] = useState(false), boton = useRef<HTMLButtonElement>(null);
  const d = useDatos(async () => { const b = await api(), eq = { course_id: id }, [c, u, m] = await Promise.all([b.leer<Curso>('courses', { eq: { id } }), b.leer<Unidad>('units', { eq, orden: 'position' }), b.leer<Miembro>('course_members', { eq })]); const p = m.length ? await b.leer<Perfil>('profiles', { in: { id: m.map(x => x.user_id) } }) : []; return { c: c[0], u, m, p: Object.fromEntries(p.map(x => [x.id, x])) }; }, [id]);
  useEffect(() => setMenu(false), [id, tab, sub]);
  useTitulo(d.datos?.c ? `${d.datos.c.title}: ${TABS.find(t => t[0] === tab)?.[1] ?? ''}` : 'Aula');
  if (d.cargando && !d.datos) return <Cargando />; if (d.error) return <p className="aviso mal">{d.error.includes('uuid') ? 'Esa aula no existe.' : d.error}</p>; if (!d.datos?.c) return <Vacio>Esa aula no existe o no formás parte de ella.</Vacio>;
  const { c, u, m, p } = d.datos, doc = perfil!.role !== 'student' && m.some(x => x.user_id === perfil!.id && x.role === 'teacher'), props: PropsAula = { curso: c, soyDocente: doc, yo: perfil!, unidades: u, miembros: m, perfiles: p, recargar: d.recargar, sub }, t = TABS.find(x => x[0] === tab);
  if (!t || (t[2] && !doc)) return <Navigate to={`/aulas/${id}`} replace />;
  return <><div className="no-imprimir"><Portada id={c.id} asignatura={c.subject}><p><Link to="/aulas">Mis aulas</Link></p><h1>{c.title}</h1><p>{[NOMBRE_GRADO[c.grade], ASIGNATURAS[c.subject], c.group_name, c.center, c.school_year].filter(Boolean).join(' · ')}{c.archived && ' · Archivada'}</p></Portada></div>
    <nav className={'secciones no-imprimir' + (menu ? ' abierto' : '')} aria-label="Secciones del aula" onKeyDown={e => { if (e.key === 'Escape' && menu) { setMenu(false); boton.current?.focus(); } }}>
      <button ref={boton} type="button" className="abre-secciones" aria-expanded={menu} aria-controls="secciones-aula" onClick={() => setMenu(!menu)}><Ico n={ICONO[tab]} t={21} /><b>{t[1]}</b><span>{menu ? 'Cerrar' : 'Ver secciones'}<i aria-hidden /></span></button>
      <div id="secciones-aula" className="pestanas">{TABS.filter(x => !x[2] || doc).map(([k, l]) => <NavLink key={k} to={`/aulas/${id}/${k}`} onClick={() => setMenu(false)} className={k === tab ? 'active' : ''}><Ico n={ICONO[k]} t={19} />{l}</NavLink>)}</div></nav>
    {tab === 'novedades' ? <Novedades {...props} /> : tab === 'materiales' ? <Materiales {...props} /> : ['actividades', 'experimentos', 'evaluaciones'].includes(tab) ? <Actividades key={tab + (sub ?? '')} {...props} vista={tab as any} /> : tab === 'calendario' ? <Calendario {...props} /> : tab === 'foros' ? <Foros key={sub} {...props} /> : tab === 'insignias' ? <Insignias {...props} /> : tab === 'integrantes' ? <Integrantes {...props} /> : tab === 'calificaciones' ? <Calificaciones {...props} /> : tab === 'seguimiento' ? <Libreta {...props} /> : tab === 'planificar' ? <Planificar {...props} /> : <Ajustes {...props} />}</>;
}
