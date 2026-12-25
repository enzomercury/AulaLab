import { Link, useSearchParams } from 'react-router-dom';
import { useDeshabilitados } from '../App';
import { CATALOGO, PENDIENTES } from '../lab/catalogo';
import { NOMBRE_AREA, NOMBRE_GRADO } from '../lab/tipos';
import { sinTildes, useTitulo } from '../ui';
import { Tarjeta } from './Inicio';
export default function Laboratorio() {
  useTitulo('Laboratorio'); const [p, setP] = useSearchParams(), des = useDeshabilitados();
  const g = p.get('grado') ?? '', a = p.get('area') ?? '', tm = p.get('tema') ?? '', q = p.get('q') ?? '', poner = (k: string, v: string) => { v ? p.set(k, v) : p.delete(k); if (k === 'area' || k === 'grado') p.delete('tema'); setP(p, { replace: true }); };
  const base = CATALOGO.filter(e => (!g || e.grados.includes(g as any)) && (!a || e.area === a)), temas = [...new Set(base.map(e => e.tema))].sort();
  const res = base.filter(e => (!tm || e.tema === tm) && (!q || sinTildes([e.titulo, e.pregunta, e.tema].join(' ')).includes(sinTildes(q))));
  return <><div className="titulo"><h1>Laboratorio</h1><p>Cada experimento resuelve un modelo científico verificable: si cambiás una variable, cambia el resultado.</p></div>
    <div className="dos"><Link className="puerta" to="/laboratorio/3d"><b>Laboratorios 3D</b><span>Química, Física y Biología: caminá por la sala, usá los instrumentos y cumplí misiones.</span></Link><Link className="puerta" to="/laboratorio/mesa"><b>Mesa libre</b><span>Combiná reactivos y seguí masa, temperatura, pH y conductividad.</span></Link><Link className="puerta" to="/caseros"><b>Para hacer en casa</b><span>Experimentos caseros paso a paso: un pluviómetro, una cámara oscura, un filtro de agua.</span></Link><Link className="puerta" to="/recursos"><b>Recursos</b><span>Proyectos de investigación y fichas de estudio de cada programa, para guardar en PDF.</span></Link></div>
    <button className="desliza" onClick={() => document.getElementById('lista-exp')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>Deslizá para conocer los {CATALOGO.length} experimentos <span aria-hidden>↓</span></button>
    <div className="filtros" id="lista-exp"><input type="search" value={q} onChange={e => poner('q', e.target.value)} placeholder="Filtrar por nombre o tema" aria-label="Filtrar" /><select aria-label="Grado" value={g} onChange={e => poner('grado', e.target.value)}><option value="">Todos los grados</option>{['7', '8', '9', 'E1', 'E2', 'E3'].map(x => <option key={x} value={x}>{NOMBRE_GRADO[x]}</option>)}</select>
      <select aria-label="Área" value={a} onChange={e => poner('area', e.target.value)}><option value="">Todas las áreas</option>{Object.entries(NOMBRE_AREA).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><select aria-label="Tema" value={tm} onChange={e => poner('tema', e.target.value)}><option value="">Todos los temas</option>{temas.map(x => <option key={x}>{x}</option>)}</select></div>
    <p className="nota" role="status">{res.length} {res.length === 1 ? 'experimento' : 'experimentos'}</p>
    {res.length ? <div className="tarjetas">{res.map(e => <Tarjeta key={e.id} e={e} nota={des[e.id]} />)}</div> : <p className="vacio">Ningún experimento coincide. Probá con menos filtros.</p>}
    {PENDIENTES.length > 0 && <details className="panel"><summary><b>Lo que todavía falta</b> ({PENDIENTES.length} temas pendientes)</summary><ul className="lista">{PENDIENTES.map(x => <li key={x.titulo}><div className="entre"><b>{x.titulo}</b><span className="chips">{x.grados.map(y => <span key={y} className="chip suave">{NOMBRE_GRADO[y]}</span>)}<span className="chip ojo">{x.estado}</span></span></div><small>{x.nota}</small></li>)}</ul></details>}</>;
}
