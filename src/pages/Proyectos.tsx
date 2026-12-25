import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { caseroPorId } from '../content/caseros';
import { CURRICULO } from '../content/curriculo';
import { FUENTES } from '../content/fuentes';
import { DibujoProyecto, proyectoPorId, PROYECTOS, type Calculadora } from '../content/proyectos';
import { porId } from '../lab/catalogo';
import { NOMBRE_GRADO, num } from '../lab/tipos';
import { abrir, hechas, marcar } from '../lib/taller';
import { Campo, Rico, useTitulo } from '../ui';

export default function Proyectos() { const { id } = useParams(); return id ? <Uno id={id} key={id} /> : <Lista />; }
function Lista() {
  useTitulo('Proyectos'); const [q, setQ] = useSearchParams(), g = q.get('grado') ?? '', l = PROYECTOS.filter(p => !g || p.grados.includes(g as any));
  return <><div className="titulo"><p className="migas"><Link to="/recursos">Recursos</Link></p><h1>Proyectos</h1><p>Investigaciones de varias semanas sobre problemas reales. La pregunta es la misma en todo el país; el lugar, los datos y la respuesta los ponen ustedes.</p></div>
    <Link className="puerta" to="/proyectos/taller"><b>Taller de investigación</b><span>¿Tenés una pregunta propia? Te acompaña paso a paso, desde la idea hasta el póster.</span></Link>
    <div className="filtros"><select aria-label="Grado" value={g} onChange={e => setQ(e.target.value ? { grado: e.target.value } : {}, { replace: true })}><option value="">Todos los grados</option>{['7', '8', '9', 'E1', 'E2', 'E3'].map(x => <option key={x} value={x}>{NOMBRE_GRADO[x]}</option>)}</select></div>
    <div className="tarjetas">{l.map(p => <Link key={p.id} className="tarjeta" to={'/proyectos/' + p.id}><DibujoProyecto p={p} /><div className="cuerpo"><h3>{p.t}</h3><p>{p.resumen}</p><div className="chips">{p.grados.map(x => <span key={x} className="chip">{NOMBRE_GRADO[x]}</span>)}<span className="chip suave">{p.semanas}</span></div></div></Link>)}</div></>;
}
const mostrar = (v: number | string) => typeof v === 'number' ? num(v, Math.abs(v) >= 100 ? 0 : 1) : v;
function Calcular({ c }: { c: Calculadora }) {
  const [t, setT] = useState<Record<string, string>>(() => Object.fromEntries(c.campos.map(f => [f.k, f.def ? String(f.def).replace('.', ',') : '']))), [lista, setL] = useState<[string, number][]>([]), [n, setN] = useState('');
  const v: Record<string, number> = {}, mal: Record<string, string> = {};
  for (const f of c.campos) { const s = t[f.k].trim(), x = s === '' && f.def === 0 ? 0 : s === '' ? NaN : Number(s.replace(',', '.')); v[f.k] = x; if (!(x >= f.min && x <= f.max)) mal[f.k] = `Escribí un número entre ${num(f.min, 2)} y ${num(f.max, 2)}.`; }
  const r = Object.keys(mal).length ? null : c.salida(v), k = c.lista;
  return <section className="panel pila calcula"><h2>{c.t}</h2><p className="formula">{c.formula}</p>
    <div className="calc-campos">{c.campos.map(f => <Campo key={f.k} l={f.l + (f.u ? ` (${f.u})` : '')} ayuda={mal[f.k] ? <b className="error-campo">{mal[f.k]}</b> : f.ayuda}>{i => <input id={i} inputMode="decimal" value={t[f.k]} aria-invalid={!!mal[f.k]} onChange={e => setT({ ...t, [f.k]: e.target.value })} />}</Campo>)}</div>
    <dl className="calc-res" aria-live="polite">{r ? r.map(x => <div key={x.l}><dt>{x.l}</dt><dd>{mostrar(x.v)}{x.u && <small> {x.u}</small>}</dd></div>) : <div><dt>Resultado</dt><dd>Revisá los datos</dd></div>}</dl>
    {k && <><div className="calc-sumar no-imprimir"><Campo l={`Nombre del ${k.cosa}`}>{i => <input id={i} maxLength={40} value={n} onChange={e => setN(e.target.value)} placeholder="Por ejemplo, calefón" />}</Campo><button type="button" className="boton suave" disabled={!r || !n.trim()} onClick={() => { setL([...lista, [n.trim(), Number(r![k.suma].v)]]); setN(''); }}>Sumar a la lista</button></div>
      {lista.length > 0 && <div className="tabla"><table><thead><tr><th>{k.cosa[0].toUpperCase() + k.cosa.slice(1)}</th><th>{r?.[k.suma].u ?? 'Valor'}</th><th>Parte del total</th><th /></tr></thead><tbody>{lista.map(([a, b], i) => { const s = lista.reduce((z, y) => z + y[1], 0); return <tr key={i}><td>{a}</td><td className="n">{mostrar(b)}</td><td className="n">{s ? num(b / s * 100, 0) : 0} %</td><td><button type="button" className="texto peligro" aria-label={`Quitar ${a}`} onClick={() => setL(lista.filter((_, j) => j !== i))}>Quitar</button></td></tr>; })}<tr><td><b>Total</b></td><td className="n"><b>{mostrar(lista.reduce((z, y) => z + y[1], 0))}</b></td><td /><td /></tr></tbody></table></div>}</>}
    <p className="nota">{c.nota}</p></section>;
}
const Exp = ({ e, c }: { e?: string[]; c?: string[] }) => e?.length || c?.length ? <p className="chips no-imprimir">{e?.map(x => <Link key={x} className="chip" to={'/laboratorio/' + x}>{porId(x)?.titulo}</Link>)}{c?.map(x => <Link key={x} className="chip suave" to={'/caseros/' + x}>En casa: {caseroPorId(x)?.t}</Link>)}</p> : null;
function Uno({ id }: { id: string }) {
  const p = proyectoPorId(id); useTitulo(p?.t ?? 'Proyecto'); const [h, setH] = useState(() => hechas(id));
  if (!p) return <div className="titulo"><h1>No encontramos ese proyecto</h1><p><Link to="/proyectos">Ver todos los proyectos</Link></p></div>;
  const marca = (k: string) => { const l = h.includes(k) ? h.filter(x => x !== k) : [...h, k]; setH(l); marcar(id, l); }, seguir = !!abrir(id), d = p.docente, listas = p.etapas.filter((_, i) => h.includes('e' + i)).length;
  return <article className="casero proyecto pila"><header className="casero-cab"><DibujoProyecto p={p} /><div><p className="migas"><Link to="/recursos">Recursos</Link> / <Link to="/proyectos">Proyectos</Link></p><h1>{p.t}</h1><p className="pregunta">{p.resumen}</p><p className="chips">{p.grados.map(x => <span key={x} className="chip">{NOMBRE_GRADO[x]}</span>)}<span className="chip suave">{p.semanas}</span></p><p><b>Al final:</b> {p.producto}.</p><div className="fila no-imprimir"><Link className="boton" to={'/proyectos/taller/' + id}>{seguir ? 'Seguir mi investigación' : 'Empezar mi investigación'}</Link><button className="boton suave" onClick={() => print()}>Imprimir la guía</button></div></div></header>
    <section className="panel lugar"><h2>Llevalo a tu lugar</h2><p>Antes de empezar, decidan en grupo:</p><ul>{p.lugar.preguntas.map(x => <li key={x}>{x}</li>)}</ul><h3>Algunas formas de encararlo</h3><dl className="fallas">{p.lugar.ejemplos.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></section>
    <div className="aviso alerta"><b>Cuidado.</b> <Rico t={p.cuidado} /></div>
    <section className="pila"><div className="entre"><h2>Etapas</h2><p className="nota no-imprimir" role="status">{listas} de {p.etapas.length} terminadas</p></div>
      {p.etapas.map((e, i) => <section key={e.t} className={'panel etapa' + (h.includes('e' + i) ? ' hecho' : '')}><div className="entre"><h3>{i + 1}. {e.t}</h3><span className="chip suave">{e.dura}</span></div><ol>{e.hacer.map(x => <li key={x}><Rico t={x} /></li>)}</ol><Exp e={e.exps} c={e.caseros} /><p><b>Lo que queda hecho:</b> {e.evidencia}</p><label className="check no-imprimir"><input type="checkbox" checked={h.includes('e' + i)} onChange={() => marca('e' + i)} aria-label={`Etapa ${i + 1} terminada`} /><span>Etapa terminada</span></label></section>)}</section>
    <section className="panel"><h2>Datos para empezar</h2><div className="tabla"><table><tbody>{p.datos.map(x => <tr key={x.l}><td>{x.l}</td><td><b>{x.v}</b>{x.f && <><br /><a href={'#f-' + x.f}><small>Ver la fuente</small></a></>}</td></tr>)}</tbody></table></div></section>
    {p.calc && <Calcular c={p.calc} />}
    <section className="panel"><h2>Para discutir</h2><ul>{p.debate.map(x => <li key={x}>{x}</li>)}</ul></section>
    <section className="panel"><h2>Cómo se evalúa</h2><div className="tabla"><table><thead><tr><th>Criterio</th><th>Qué se espera</th><th>Puntos</th></tr></thead><tbody>{p.rubrica.map(r => <tr key={r.criterio}><td><b>{r.criterio}</b></td><td>{r.descripcion}</td><td className="n">{r.puntos}</td></tr>)}<tr><td><b>Total</b></td><td /><td className="n"><b>{p.rubrica.reduce((s, r) => s + r.puntos, 0)}</b></td></tr></tbody></table></div></section>
    <details className="panel"><summary><b>Guía docente</b></summary><div className="pila">
      <div><h3>Programa</h3><ul>{p.programa.map(([a, n]) => { const c = CURRICULO.find(x => x.id === a)!; return <li key={a + n}><Link to={'/programas/' + a}>{c.asignatura}, {NOMBRE_GRADO[c.grado]}</Link>: {n}</li>; })}</ul></div>
      <div><h3>Qué aprenden a hacer</h3><ul>{d.logros.map(x => <li key={x}>{x}</li>)}</ul></div>
      <dl className="fallas"><div><dt>Conviene saber antes</dt><dd>{d.antes}</dd></div><div><dt>Versión más simple</dt><dd>{d.simple}</dd></div><div><dt>Versión con más desafío</dt><dd>{d.desafio}</dd></div><div><dt>Si faltan materiales o no se puede salir</dt><dd>{d.sin}</dd></div><div><dt>Para trabajar con otras asignaturas</dt><dd>{d.puente}</dd></div></dl>
      <p><b>Para asignarlo:</b> en tu aula, entrá a Actividades y tocá “Asignar un proyecto”. La consigna y la rúbrica ya vienen cargadas y las podés cambiar.</p></div></details>
    <section className="panel"><h2>Fuentes</h2><ul>{p.fuentes.map(f => <li key={f} id={'f-' + f}>{FUENTES[f].u ? <a href={FUENTES[f].u} target="_blank" rel="noopener">{FUENTES[f].t}</a> : FUENTES[f].t}</li>)}</ul></section></article>;
}
