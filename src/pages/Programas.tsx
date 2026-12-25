import { Link, NavLink, useParams } from 'react-router-dom';
import { CONCEPTOS } from '../content/conceptos';
import { CURRICULO } from '../content/curriculo';
import { rutaFicha } from '../content/recursos';
import { INDICE_OFICIAL } from '../content/fuentes';
import { porId } from '../lab/catalogo';
import { NOMBRE_GRADO } from '../lab/tipos';
import { useTitulo } from '../ui';
import { Fuente } from './Biblioteca';
export default function Programas() {
  const { id = 'cfq7' } = useParams(), p = CURRICULO.find(x => x.id === id) ?? CURRICULO[0]; useTitulo('Matriz curricular');
  return <><div className="titulo"><h1>Programas y matriz curricular</h1><p>Qué propone AulaLab para cada núcleo de los programas de la DGES, revisión 2026.</p></div>
    <p className="aviso">Los programas 2026 organizan los contenidos en núcleos y dejan la secuencia en manos de cada docente. «Contenidos» y «En el programa» resumen el <a href={INDICE_OFICIAL} target="_blank" rel="noopener noreferrer">texto oficial</a>; los indicadores, materiales y actividades son propuestas de AulaLab. A diciembre de 2026 no encontramos una revisión publicada para 2027.</p>
    <nav className="chips" aria-label="Programas">{CURRICULO.map(x => <NavLink key={x.id} to={'/programas/' + x.id} className={'boton ' + (x.id === p.id ? '' : 'suave')}>{NOMBRE_GRADO[x.grado]} {x.asignatura.replace('Ciencias Físico-Químicas', 'CFQ').replace('Ciencias y Tecnología / Ciencias de la Vida', 'CT y CV').replace('Ciencias y Tecnología', 'CT').replace('Ciencias de la Vida', 'CV').replace('Ciencias, Arte y Diseño', 'CAD')}</NavLink>)}</nav>
    <div className="titulo"><h2>{p.asignatura}, {NOMBRE_GRADO[p.grado]}</h2><p>{p.eje}. {p.horas}.</p><Fuente id={p.fuente} /></div>
    {p.nucleos.map(n => <section key={n.n} className="panel"><h2>{n.n}</h2><div className="dos"><div className="pila"><h3>Contenidos</h3><ul style={{ margin: 0 }}>{n.contenidos.map(x => <li key={x}><Link to={rutaFicha(p, n, x)}>{x}</Link></li>)}</ul><p><b>En el programa:</b> {n.programa}</p></div>
      <div className="pila"><h3>Experimentos en AulaLab</h3>{n.exps.length ? <ul style={{ margin: 0 }}>{n.exps.map(x => <li key={x}><Link to={'/laboratorio/' + x}>{porId(x)?.titulo}</Link></li>)}</ul> : <p className="nota">Todavía sin simulación. Figura entre los pendientes.</p>}<p><b>Conceptos:</b> {n.conceptos.map((x, i) => <span key={x}>{i > 0 && ', '}<Link to={'/biblioteca/conceptos/' + x}>{CONCEPTOS.find(c => c.id === x)?.n.toLowerCase()}</Link></span>)}</p></div></div>
      <div className="dos"><div className="pila"><h3>Indicadores de logro sugeridos</h3><ul style={{ margin: 0 }}>{n.logros.map(x => <li key={x}>{x}</li>)}</ul></div><div className="pila"><h3>Actividad propuesta</h3><p>{n.actividad}</p><p><b>Materiales para el aula:</b> {n.materiales}</p></div></div></section>)}</>;
}
