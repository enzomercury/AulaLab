/** Acceso de visita: una clase con código, sin cuenta y sin pedir datos. */
import { Link, useParams } from 'react-router-dom';
import { Ico } from '../iconos';
import { porId } from '../lab/catalogo';
import { NOMBRE_GRADO } from '../lab/tipos';
import { api, ES_DEMO } from '../lib/api';
import type { Archivo } from '../lib/tipos';
import { Cargando, fechaHora, Md, urlSegura, useAccion, useDatos, useTitulo, Vacio, limpiarBorradores } from '../ui';
import { CLASES, Preguntas } from './aula/Actividades';
import { TIPOS } from './aula/Secciones';
import { ASIGNATURAS } from './Aulas';
import { PedirCodigo } from './PedirCodigo';
import { Portada } from './Publicaciones';

function Archivo1({ a, codigo }: { a: Archivo; codigo: string }) {
  const x = useAccion(); return <><button type="button" className="boton suave" disabled={x.ocupado} onClick={() => { const w = window.open('', '_blank'); if (w) w.opener = null; x.correr(async () => { try { const u = await (await api()).enlaceVisita(codigo, a.path); if (w) w.location.href = u; else location.href = u; } catch (e) { w?.close(); throw e; } }); }}>{x.ocupado ? 'Abriendo…' : `Abrir ${a.name}`}</button>{x.error && <span className="chip mal">{x.error}</span>}</>;
}
const Sim = ({ id }: { id: string | null }) => id && porId(id) ? <Link className="boton fuerte" to={'/laboratorio/' + id}>Abrir «{porId(id)!.titulo}»</Link> : null;
export default function Clase() {
  const { codigo = '' } = useParams(), x = useAccion(), cod = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const d = useDatos(async () => cod ? { v: await (await api()).visita(cod) } : { v: null }, [cod]), v = d.datos?.v; useTitulo(v?.title ?? 'Entrar con código');
  if (cod && d.cargando) return <Cargando t={ES_DEMO ? 'Preparando la demostración. La primera vez descarga unos 16 MB…' : 'Abriendo la clase…'} />;
  if (!v) return <div className="estrecho tarj"><h1>Entrar con código</h1><p>Escribí el código de visita que te dio tu docente. No hace falta cuenta y no te pedimos ningún dato.</p>{d.error ? <p className="aviso mal">{d.error}</p> : cod && <p className="aviso mal" role="alert">Ese código no abre ninguna clase. Revisalo o preguntale a tu docente si el acceso sigue abierto.</p>}<PedirCodigo />
    <p className="nota">¿Tu docente te pidió que te registres y entregues trabajos? Ese es otro código: <Link to="/aulas">usalo desde tu cuenta</Link>.</p></div>;
  const grupos = [...v.units, null];
  return <><Portada id={cod} asignatura={v.subject}><h1>{v.title}</h1><p>{[NOMBRE_GRADO[v.grade as keyof typeof NOMBRE_GRADO], ASIGNATURAS[v.subject], v.group_name, v.school_year].filter(Boolean).join(' · ')}</p></Portada>
    <p className="aviso no-imprimir"><b>Estás de visita.</b> No tenés cuenta y no guardamos quién sos. Lo que midas en el laboratorio queda solo en este equipo: para entregarlo, usá «Informe para imprimir» dentro del experimento.</p>
    <div className="tablero"><div className="pila">{v.description && <section className="tarj"><Md>{v.description}</Md></section>}
      {!v.materials.length && !v.activities.length && <Vacio>Tu docente todavía no publicó nada en esta clase.</Vacio>}
      {grupos.map(g => { const m = v.materials.filter(q => (q.unit_id ?? null) === (g?.id ?? null)), a = v.activities.filter(q => (q.unit_id ?? null) === (g?.id ?? null)); if (!m.length && !a.length) return null; const n = m.length + a.length, l = <>
        {a.map(q => <article key={q.id} className="ficha-v"><span className="cuadro" style={{ background: '#b3401c' }}><Ico n={q.experiment_id ? 'matraz' : 'lista'} /></span><div className="pila"><div><span className="chip">{CLASES[q.kind]}</span></div><h3>{q.title}</h3>{q.due_at && <small>Fecha: {fechaHora(q.due_at)}</small>}{q.instructions && <Md>{q.instructions}</Md>}{q.questions.length > 0 && <details><summary>Ver las {q.questions.length} preguntas</summary><div className="pila"><Preguntas q={q.questions} r={{}} /><p className="nota">Respondé en tu cuaderno o en la hoja que te pida tu docente.</p></div></details>}<div className="fila"><Sim id={q.experiment_id} />{q.attachments.map(f => <Archivo1 key={f.path} a={f} codigo={cod} />)}</div></div></article>)}
        {m.map(q => <article key={q.id} className="ficha-v"><span className="cuadro" style={{ background: '#1b7f5c' }}><Ico n={q.kind === 'simulacion' ? 'matraz' : 'carpeta'} /></span><div className="pila"><div><span className="chip">{TIPOS[q.kind]}</span></div><h3>{q.title}</h3>{q.body && <Md>{q.body}</Md>}<div className="fila"><Sim id={q.experiment_id} />{urlSegura(q.url) && <a className="boton suave" href={urlSegura(q.url)} target="_blank" rel="noopener noreferrer">Abrir enlace</a>}{q.file_path && <Archivo1 a={{ path: q.file_path, name: q.file_name ?? 'archivo' }} codigo={cod} />}</div></div></article>)}</>;
        return g ? <details key={g.id} name="carpetas" className="carpeta"><summary><Ico n="carpeta" t={26} /><h2>{g.title}</h2><small>{n === 1 ? '1 elemento' : `${n} elementos`}</small><i aria-hidden /></summary><div className="pila">{g.description && <p className="nota">{g.description}</p>}{l}</div></details> : <section key="x" className="tarj">{v.units.length > 0 && <h2>Sueltos</h2>}{l}</section>; })}</div>
      <aside className="pila"><section className="tarj"><h2><Ico n="matraz" />Laboratorio</h2><p>Todos los experimentos funcionan sin cuenta.</p><Link className="boton" to={'/laboratorio?grado=' + v.grade}>Experimentos de {NOMBRE_GRADO[v.grade as keyof typeof NOMBRE_GRADO]}</Link><Link className="boton suave" to="/laboratorio/3d">Laboratorios 3D</Link><Link className="boton suave" to={'/caseros?grado=' + v.grade}>Para hacer en casa</Link><Link className="boton suave" to="/recursos">Recursos</Link></section>
        <section className="tarj"><h2><Ico n="calendario" />Fechas</h2>{v.events.length ? <ul className="lista">{v.events.map((e, i) => <li key={i}><b>{e.title}</b><small>{fechaHora(e.starts_at)}</small>{e.notes && <p>{e.notes}</p>}</li>)}</ul> : <p className="nota">Nada agendado por ahora.</p>}</section>
        <section className="tarj"><h2>¿Equipo compartido?</h2><p className="nota">Al terminar, borrá las mediciones y las investigaciones que quedaron guardadas en este equipo.</p><button className="boton suave" onClick={() => x.correr(async () => limpiarBorradores(), 'Listo, no queda nada.')}>Borrar mis mediciones</button>{x.avisos}</section></aside></div></>;
}
