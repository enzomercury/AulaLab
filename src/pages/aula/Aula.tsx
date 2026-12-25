import { useEffect } from 'react';
import { Navigate, NavLink, useParams } from 'react-router-dom';
import { NOMBRE_GRADO } from '../../lab/tipos';
import { api } from '../../lib/api';
import { useSesion } from '../../lib/sesion';
import type { Curso, Miembro, Perfil, Unidad } from '../../lib/tipos';
import { Cargando, useDatos, useTitulo, Vacio } from '../../ui';
import { ASIGNATURAS } from '../Aulas';
import type { PropsAula } from './comun';
import { Actividades } from './Actividades';
import { Foros } from './Foros';
import { Ajustes, Calendario, Integrantes, Materiales, Novedades } from './Secciones';
import { Calificaciones, Seguimiento } from './Seguimiento';
const TABS: [string, string, boolean?][] = [['novedades', 'Novedades'], ['materiales', 'Materiales'], ['actividades', 'Actividades'], ['experimentos', 'Experimentos'], ['evaluaciones', 'Evaluaciones'], ['calendario', 'Calendario'], ['foros', 'Foros'], ['integrantes', 'Integrantes'], ['calificaciones', 'Calificaciones'], ['seguimiento', 'Seguimiento', true], ['ajustes', 'Ajustes', true]];
export default function Aula() {
  const { id, tab = 'novedades', sub } = useParams(), { perfil } = useSesion();
  const d = useDatos(async () => { const b = await api(), eq = { course_id: id }, [c, u, m] = await Promise.all([b.leer<Curso>('courses', { eq: { id } }), b.leer<Unidad>('units', { eq, orden: 'position' }), b.leer<Miembro>('course_members', { eq })]); const p = m.length ? await b.leer<Perfil>('profiles', { in: { id: m.map(x => x.user_id) } }) : []; return { c: c[0], u, m, p: Object.fromEntries(p.map(x => [x.id, x])) }; }, [id]);
  useEffect(() => { document.querySelector('.pestanas .active')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [tab, !d.datos]); // eslint-disable-line
  useTitulo(d.datos?.c ? `${d.datos.c.title}: ${TABS.find(t => t[0] === tab)?.[1] ?? ''}` : 'Aula');
  if (d.cargando && !d.datos) return <Cargando />; if (d.error) return <p className="aviso mal">{d.error.includes('uuid') ? 'Esa aula no existe.' : d.error}</p>; if (!d.datos?.c) return <Vacio>Esa aula no existe o no formás parte de ella.</Vacio>;
  const { c, u, m, p } = d.datos, doc = perfil!.role !== 'student' && m.some(x => x.user_id === perfil!.id && x.role === 'teacher'), props: PropsAula = { curso: c, soyDocente: doc, yo: perfil!, unidades: u, miembros: m, perfiles: p, recargar: d.recargar, sub }, t = TABS.find(x => x[0] === tab);
  if (!t || (t[2] && !doc)) return <Navigate to={`/aulas/${id}`} replace />;
  return <><div className="titulo no-imprimir"><h1>{c.title}</h1><p className="nota">{[NOMBRE_GRADO[c.grade], ASIGNATURAS[c.subject], c.group_name, c.center, c.school_year].filter(Boolean).join(' · ')}{c.archived && ' · Archivada'}</p></div>
    <nav className="pestanas no-imprimir" aria-label="Secciones del aula">{TABS.filter(x => !x[2] || doc).map(([k, l]) => <NavLink key={k} to={`/aulas/${id}/${k}`} className={k === tab ? 'active' : ''}>{l}</NavLink>)}</nav>
    {tab === 'novedades' ? <Novedades {...props} /> : tab === 'materiales' ? <Materiales {...props} /> : ['actividades', 'experimentos', 'evaluaciones'].includes(tab) ? <Actividades key={tab + (sub ?? '')} {...props} vista={tab as any} /> : tab === 'calendario' ? <Calendario {...props} /> : tab === 'foros' ? <Foros key={sub} {...props} /> : tab === 'integrantes' ? <Integrantes {...props} /> : tab === 'calificaciones' ? <Calificaciones {...props} /> : tab === 'seguimiento' ? <Seguimiento {...props} /> : <Ajustes {...props} />}</>;
}
