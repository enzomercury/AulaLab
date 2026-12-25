import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Logo } from '../App';
import { caseroPorId } from '../content/caseros';
import { CURRICULO, type Nucleo, type Programa } from '../content/curriculo';
import { FUENTES, type Fuente } from '../content/fuentes';
import { fichasDe, nucleo, programa, rutaFicha, TOTAL_FICHAS } from '../content/recursos';
import { abierta, libro, LIBROS, phet, type Ref } from '../content/recursos/biblio';
import type { Ficha } from '../content/recursos/tipos';
import { porId } from '../lab/catalogo';
import { NOMBRE_GRADO } from '../lab/tipos';
import { Cargando, Md, Rico, sinTildes, useDatos, useTitulo } from '../ui';

const Dibujo = lazy(() => import('../content/recursos/dibujos').then(m => ({ default: m.Dibujo })));
const GRADOS = ['7', '8', '9', 'E1', 'E2', 'E3'];
/** Materiales de otros autores con licencia abierta o de descarga libre. */
const LIBRES = ['nase', 'uy-practicas', 'uy-espejos', 'uy-dulce', 'uy-normas', 'uy-distancias'];
const Enlace = ({ r, n }: { r: Ref | Fuente; n?: string }) => <>{r.u ? <a href={r.u} target="_blank" rel="noopener noreferrer">{r.t}</a> : r.t}{(n ?? r.n) && <small> {n ?? r.n}</small>}</>;

export default function Recursos() {
  const { prog, nuc, cont } = useParams(), p = programa(prog), n = nucleo(p, nuc);
  if (!prog) return <Indice />;
  if (!p || !n || (cont && !n.contenidos.some(c => rutaFicha(p, n, c).endsWith('/' + cont)))) return <div className="titulo"><h1>No encontramos ese recurso</h1><p><Link to="/recursos">Ver todos los recursos</Link></p></div>;
  return <Hojas key={prog + nuc + (cont ?? '')} p={p} n={n} c={n.contenidos.find(c => cont && rutaFicha(p, n, c).endsWith('/' + cont))} />;
}

function Indice() {
  useTitulo('Recursos'); const [q, setQ] = useState(''), w = sinTildes(q).split(/\s+/).filter(Boolean), si = (s: string) => { const x = sinTildes(s); return w.every(y => x.includes(y)); };
  const hallados = w.length ? CURRICULO.flatMap(p => p.nucleos.flatMap(n => n.contenidos.filter(c => si(`${c} ${n.n} ${p.asignatura}`)).map(c => ({ p, n, c })))) : [];
  return <><div className="titulo"><h1>Recursos</h1><p>Proyectos y fichas de estudio para dar clase o para repasar. Hay una ficha por cada contenido de los programas, de 7.º a 3.º EMS.</p></div>
    <Link className="puerta" to="/proyectos"><b>Proyectos</b><span>Investigaciones de varias semanas para hacer en tu localidad, y un taller que acompaña de la pregunta al póster.</span></Link>
    <section className="pila"><div className="titulo"><h2>Fichas por grado</h2><p>{TOTAL_FICHAS} fichas con lectura, conceptos, imagen, ejemplo resuelto, actividad, preguntas y fuentes. Se guardan en PDF o se imprimen, en versión para estudiantes o para docentes.</p></div>
      <input type="search" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar un contenido" placeholder="Buscar un contenido: densidad, circuitos, eclipses…" />
      {w.length > 0 ? <div className="panel"><p className="nota" role="status">{hallados.length} {hallados.length === 1 ? 'ficha' : 'fichas'}</p>{hallados.length ? <ul className="hallados">{hallados.slice(0, 60).map(({ p, n, c }) => <li key={p.id + n.n + c}><Link to={rutaFicha(p, n, c)}>{c}</Link><small>{NOMBRE_GRADO[p.grado]}, {p.asignatura}. {n.n}</small></li>)}</ul> : <p>Ningún contenido coincide. Probá con una sola palabra.</p>}</div>
        : GRADOS.map(g => { const l = CURRICULO.filter(p => p.grado === g), una = l.length === 1; return <details key={g} className="panel grado"><summary><h3>{NOMBRE_GRADO[g]}</h3><span>{l.map(p => p.asignatura).join(' · ')}</span></summary>
          {l.map(p => una ? <Nucleos key={p.id} p={p} /> : <details key={p.id} className="asignatura"><summary><h4>{p.asignatura}</h4></summary><Nucleos p={p} /></details>)}</details>; })}</section>
    <section className="panel pila"><h2>Materiales libres de otros autores</h2><p>Se pueden bajar y usar en clase citando a sus autores. Son complementarios: las fichas de arriba no dependen de ellos.</p>
      <ul className="libres">{LIBRES.map(k => <li key={k}><Enlace r={FUENTES[k]} /></li>)}{Object.entries(LIBROS).filter(([, l]) => l.u).map(([k, l]) => <li key={k}><Enlace r={l} n="Descarga gratuita" /></li>)}
        <li><Enlace r={{ t: 'OpenStax. Física universitaria (3 volúmenes) y Química 2ed, en español.', u: 'https://openstax.org/subjects/science', n: 'CC BY 4.0' }} /></li><li><Enlace r={{ t: 'PhET. Simulaciones interactivas en español. Universidad de Colorado Boulder.', u: 'https://phet.colorado.edu/es/', n: 'Uso gratuito' }} /></li></ul></section></>;
}
const Nucleos = ({ p }: { p: Programa }) => <div className="nucleos">{p.nucleos.map(n => <details key={n.n}><summary><h5>{n.n}</h5><small>{n.contenidos.length} {n.contenidos.length === 1 ? 'ficha' : 'fichas'}</small></summary><ul>{n.contenidos.map(c => <li key={c}><Link to={rutaFicha(p, n, c)}>{c}</Link></li>)}</ul><p><Link to={rutaFicha(p, n)}>Todas las fichas de esta unidad, para imprimir juntas</Link></p></details>)}
  <p className="nota">Contenidos del <a href={FUENTES[p.fuente].u} target="_blank" rel="noopener noreferrer">programa oficial 2026</a>. <Link to={'/programas/' + p.id}>Ver la matriz curricular</Link></p></div>;

const PARTES = [['lee', 'Lectura'], ['def', 'Conceptos'], ['dib', 'Imagen'], ['ej', 'Ejemplo resuelto'], ['act', 'Actividad'], ['pr', 'Preguntas']] as const;
type Parte = (typeof PARTES)[number][0];
/** Se mantiene mientras se recorren fichas; no se guarda. */
let pref = { docente: false, sin: [] as Parte[] };

function Hojas({ p, n, c }: { p: Programa; n: Nucleo; c?: string }) {
  useTitulo(`${c ?? n.n}, ${NOMBRE_GRADO[p.grado]}`);
  const d = useDatos(() => fichasDe(p.id), [p.id]), [o, setO] = useState(pref), [copiado, setCopiado] = useState(''), poner = (x: Partial<typeof pref>) => setO(pref = { ...o, ...x });
  const l = (d.datos ?? []).filter(f => c ? f.c === c : n.contenidos.includes(f.c)), i = c ? n.contenidos.indexOf(c) : -1, copiar = async () => { try { await navigator.clipboard.writeText(location.href); setCopiado('Enlace copiado.'); } catch { setCopiado('No se pudo copiar. Copialo de la barra del navegador.'); } };
  return <div className="recursos pila"><div className="titulo no-imprimir"><p className="migas"><Link to="/recursos">Recursos</Link> / {NOMBRE_GRADO[p.grado]}, {p.asignatura}{c && <> / <Link to={rutaFicha(p, n)}>{n.n}</Link></>}</p>{!c && <><h1>{n.n}</h1><p>Las {n.contenidos.length} fichas de esta unidad, una detrás de otra. Cada una empieza en una página nueva al imprimir.</p></>}</div>
    <section className="panel op-recurso no-imprimir" aria-label="Opciones de la ficha"><div className="fila"><fieldset className="segmento"><legend>Versión</legend>{[[false, 'Estudiante'], [true, 'Docente']].map(([k, t]) => <label key={String(k)}><input type="radio" name="version" checked={o.docente === k} onChange={() => poner({ docente: k as boolean })} /><span>{t as string}</span></label>)}</fieldset>
      <fieldset className="partes-recurso"><legend>Qué incluir</legend>{PARTES.map(([k, t]) => <label key={k} className="check"><input type="checkbox" checked={!o.sin.includes(k)} onChange={e => poner({ sin: e.target.checked ? o.sin.filter(x => x !== k) : [...o.sin, k] })} /><span>{t}</span></label>)}</fieldset></div>
      <div className="fila"><button type="button" className="boton" disabled={!l.length} onClick={() => print()}>Guardar en PDF o imprimir</button><button type="button" className="boton suave" onClick={copiar}>Copiar enlace</button><span role="status">{copiado}</span></div>
      <p className="nota">Para el PDF, elegí “Guardar como PDF” donde dice impresora o destino.{o.docente && ' Las respuestas no están protegidas: cualquiera que entre a esta página puede elegir la versión docente.'}</p></section>
    {d.error ? <p className="aviso mal">No se pudo abrir la ficha. Revisá la conexión y recargá la página.</p> : d.cargando ? <Cargando /> : l.map(f => <Hoja key={f.c} f={f} p={p} n={n} sola={!!c} docente={o.docente} ver={k => !o.sin.includes(k)} />)}
    {c && <nav className="entre no-imprimir" aria-label="Otras fichas de la unidad">{i > 0 ? <Link to={rutaFicha(p, n, n.contenidos[i - 1])}>← {n.contenidos[i - 1]}</Link> : <span />}{i < n.contenidos.length - 1 ? <Link to={rutaFicha(p, n, n.contenidos[i + 1])}>{n.contenidos[i + 1]} →</Link> : <span />}</nav>}</div>;
}
const Renglones = ({ n = 2 }: { n?: number }) => <div className="renglones" aria-hidden>{Array.from({ length: n }, (_, i) => <span key={i} />)}</div>;

function Hoja({ f, p, n, docente, ver, sola }: { f: Ficha; p: Programa; n: Nucleo; docente: boolean; sola: boolean; ver: (k: Parte) => boolean }) {
  const H = sola ? 'h1' : 'h2', S = sola ? 'h2' : 'h3', libros = f.b.map(libro).filter(Boolean) as Ref[], abiertas = f.o.map(abierta).filter(Boolean) as Ref[], ph = (f.ph ?? []).map(phet).filter(Boolean) as Ref[], cas = f.casero ? caseroPorId(f.casero) : undefined;
  return <article className="hoja-recurso"><header><p>{p.asignatura}, {NOMBRE_GRADO[p.grado]}. {n.n}</p><H>{f.c}</H>{docente ? <p className="version">Versión docente</p> : <p className="datos-hoja solo-papel" aria-hidden><span>Nombre</span><span>Grupo</span><span>Fecha</span></p>}</header>
    {ver('lee') && <section className="lectura"><S>Para leer</S>{f.lee.map((x, i) => <Md key={i}>{x}</Md>)}</section>}
    {ver('dib') && <figure><Suspense fallback={<Cargando t="Cargando la imagen…" />}><Dibujo d={f.d} titulo={f.pie} /></Suspense><figcaption>{f.pie} <span>Imagen: AulaLab.</span></figcaption></figure>}
    {ver('def') && <section><S>Conceptos</S><dl>{f.def.map(([a, b]) => <div key={a}><dt><Rico t={a} /></dt><dd><Rico t={b} /></dd></div>)}</dl></section>}
    {ver('ej') && <section className="ejemplo"><S>Ejemplo resuelto</S><Md>{f.ej[0]}</Md><div className="solucion"><Md>{f.ej[1]}</Md></div></section>}
    {ver('act') && <section className="actividad"><S>Actividad: {f.act.t}</S>{f.act.m && <p><b>Materiales:</b> {f.act.m}</p>}<ol>{f.act.p.map(x => <li key={x}><Rico t={x} /></li>)}</ol>{!docente && <Renglones n={3} />}</section>}
    {ver('pr') && <section className="preguntas"><S>Preguntas</S><ol>{f.pr.map(([a, b]) => <li key={a}><Rico t={a} />{docente ? <p className="respuesta"><b>Respuesta orientativa:</b> <Rico t={b} /></p> : <Renglones />}</li>)}</ol></section>}
    {docente && <section className="nota-docente"><S>Para tener en cuenta en clase</S><Md>{f.doc}</Md></section>}
    {(f.exps?.length || cas || ph.length > 0) && <section className="seguir"><S>Para experimentar</S><ul>{f.exps?.map(x => <li key={x}>En AulaLab: <Link to={'/laboratorio/' + x}>{porId(x)?.titulo}</Link></li>)}{cas && <li>En casa: <Link to={'/caseros/' + f.casero}>{cas.t}</Link></li>}{ph.map(x => <li key={x.u}>En PhET: <Enlace r={x} /></li>)}</ul></section>}
    <section className="fuentes-ficha"><S>Fuentes</S><ul><li><Enlace r={FUENTES[p.fuente]} /></li>{libros.map(x => <li key={x.t}><Enlace r={x} /></li>)}{abiertas.map(x => <li key={x.t}><Enlace r={x} /></li>)}</ul>
      <p>Texto e imágenes propios de AulaLab. Los libros figuran en la bibliografía del programa oficial y sirven para profundizar; no se los cita textualmente.</p></section>
    <footer className="marca-recurso"><Logo /><span>Desarrollado por erdevs.com</span></footer></article>;
}
