import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useSesion } from '../lib/sesion';
import type { DatosCuaderno, Tabla } from '../lib/tipos';
import { FUENTES } from '../content/fuentes';
import { Dibujo, instrumento } from '../content/instrumentos';
import { Informe } from '../pages/Cuaderno';
import { aCSV, Campo, descargar, Md, useAccion } from '../ui';
import { AyudanteUI } from './Ayudante';
import { Grafico } from './Grafico';
import { caseroDe } from '../content/caseros';
import { EN_3D } from '../lab3d/ids';
import { ajustar, decimales, inicial, lectura, NOMBRE_AREA, NOMBRE_GRADO, medir, num, redondear, reinicia, type Control, type Experimento, type Fila, type Vars } from './tipos';

export type Modo = 'aprender' | 'guiado' | 'libre';
const MODOS: [Modo, string, string][] = [['aprender', 'Aprender', 'Ideas clave y un desafío'], ['guiado', 'Experimento guiado', 'Hipótesis, pasos y conclusión'], ['libre', 'Exploración libre', 'Vos decidís qué investigar']];

export function ControlUI({ c, v, set }: { c: Control; v: any; set: (x: any) => void }) {
  const id = 'c-' + c.k;
  if (c.t === 'num') {
    const poner = (x: number) => set(redondear(Math.min(c.max, Math.max(c.min, x)), c.paso));
    return <div className="control"><label htmlFor={id}>{c.l}</label><div className="deslizador"><button type="button" onClick={() => poner(v - c.paso)} disabled={v <= c.min} aria-label={`Bajar ${c.l}`}>−</button>
      <input id={id} type="range" min={c.min} max={c.max} step={c.paso} value={v} onChange={e => poner(+e.target.value)} aria-valuetext={`${num(v, 4)} ${c.u ?? ''}`} style={{ '--p': `${(v - c.min) / (c.max - c.min) * 100}%` } as any} />
      <button type="button" onClick={() => poner(v + c.paso)} disabled={v >= c.max} aria-label={`Subir ${c.l}`}>+</button><output htmlFor={id}>{num(v, Math.max(decimales(c.paso), 0))}{c.u && <small> {c.u}</small>}</output></div>{c.saltos && <div className="saltos">{c.saltos.map(([l, x]) => <button key={l} type="button" onClick={() => poner(v + x)} disabled={v >= c.max}>{l}</button>)}</div>}{c.ayuda && <small>{c.ayuda}</small>}</div>;
  }
  if (c.t === 'si') return <label className="interruptor"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /><span aria-hidden />{c.l}</label>;
  if (c.ops.length <= 4 && c.ops.every(o => o[1].length < 22)) return <fieldset className="opciones"><legend>{c.l}</legend>{c.ops.map(([k, l]) => <label key={k}><input type="radio" name={id} checked={v === k} onChange={() => set(k)} /><span>{l}</span></label>)}</fieldset>;
  return <div className="control"><label htmlFor={id}>{c.l}</label><select id={id} value={v} onChange={e => set(e.target.value)}>{c.ops.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>{c.ayuda && <small>{c.ayuda}</small>}</div>;
}

/** Columnas del registro: variables, tiempo y lecturas. */
export function columnas(e: Experimento) {
  return [...(e.tiempo ? [{ k: 't', l: e.tiempo.u.startsWith('(') ? e.tiempo.u.slice(1, -1) : `t (${e.tiempo.u})`, n: true, res: 0.01 }] : []),
    ...e.controles.map(c => ({ k: c.k, l: c.l + (c.t === 'num' && c.u ? ` (${c.u})` : ''), n: c.t === 'num', res: c.t === 'num' ? c.paso : 1, c })),
    ...e.lecturas.map(l => ({ k: l.k, l: l.l + (l.u ? ` (${l.u})` : ''), n: l.res !== undefined || l.ruido !== undefined, res: l.res ?? 0.01 }))] as { k: string; l: string; n: boolean; res: number; c?: Control }[];
}
const celda = (c: ReturnType<typeof columnas>[number], x: any): string | number => c.c?.t === 'op' ? c.c.ops.find(o => o[0] === x)?.[1] ?? '' : c.c?.t === 'si' ? (x ? 'sí' : 'no') : typeof x === 'number' && !isFinite(x) ? '—' : x ?? '';
interface Borrador { filas: Fila[]; hip: string; obs: string; con: string }

export function SimShell({ e }: { e: Experimento }) {
  const [params, setParams] = useSearchParams(), nav = useNavigate(), { perfil } = useSesion(), x = useAccion();
  const actividad = params.get('actividad'), aula = params.get('aula'), modo = (MODOS.some(m => m[0] === params.get('modo')) ? params.get('modo') : 'aprender') as Modo;
  const casa = caseroDe(e.id), clave = 'aulalab-exp-' + e.id, [informe, setInforme] = useState(false), [autor, setAutor] = useState('');
  const [v, setV] = useState<Vars>(() => inicial(e)), [t, setT] = useState(0), [andando, setA] = useState(false);
  const [b, setB] = useState<Borrador>(() => { try { return { filas: [], hip: '', obs: '', con: '', ...JSON.parse(localStorage.getItem(clave) ?? '{}') }; } catch { return { filas: [], hip: '', obs: '', con: '' }; } });
  const [hechos, setHechos] = useState<boolean[]>([]), [resp, setResp] = useState<number | null>(null), [idea, setIdea] = useState(0);
  const cols = useMemo(() => columnas(e), [e]);
  const usadas = cols.filter(c => b.filas.some(f => f[c.k] !== undefined && f[c.k] !== ''));
  const numericas = cols.filter(c => b.filas.length ? b.filas.some(f => typeof f[c.k] === 'number') : c.n);
  const [ejes, setEjes] = useState({ x: e.grafico?.x ?? '', y: e.grafico?.y ?? '' });
  const max = e.tiempo?.max(v) ?? 0, tt = Math.min(t, max || 0), c = useMemo(() => e.calc(v, tt), [e, v, tt]);
  useEffect(() => { try { localStorage.setItem(clave, JSON.stringify(b)); } catch { /* almacenamiento lleno o bloqueado */ } }, [b, clave]);
  const vr = useRef(v); vr.current = v;
  useEffect(() => {
    if (!andando || !e.tiempo) return; let id = 0, a = performance.now();
    const f = (n: number) => { const d = Math.max(0, Math.min(0.1, (n - a) / 1000)); a = n; setT(s => { const m = e.tiempo!.max(vr.current), z = s + d * e.tiempo!.vel(vr.current); if (z >= m) { setA(false); return m; } return z; }); id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [andando, e]);
  const set = (k: string, val: any) => { val = ajustar(e, k, val); if (v[k] === val) return; setV(o => ({ ...o, [k]: val })); if (reinicia(e, k)) { setT(0); setA(false); } };
  // Un paso logrado queda marcado aunque después se borren datos.
  useEffect(() => { setHechos(h => { const n = e.guia.map((p, i) => !!h[i] || !!p.ok?.({ v, t: tt, filas: b.filas })); return n.some((q, i) => q !== !!h[i]) ? n : h; }); }, [v, tt, b.filas, e]);
  const registrar = () => {
    const f = medir(e, v, tt, c);
    setB(o => ({ ...o, filas: [...o.filas, f] }));
  };
  const tabla = (): Tabla => ({ columnas: usadas.map(q => q.l), filas: b.filas.map(f => usadas.map(q => celda(q, f[q.k]))) });
  const datos = (): DatosCuaderno => {
    const ix = usadas.findIndex(q => q.k === ejes.x), iy = usadas.findIndex(q => q.k === ejes.y);
    return { modalidad: MODOS.find(m => m[0] === modo)![1], hipotesis: b.hip, observaciones: b.obs, conclusiones: b.con, materiales: [...e.instrumentos.map(i => instrumento(i)?.n ?? i), ...(e.materiales ?? [])].join(', '), tabla: tabla(), ...(ix >= 0 && iy >= 0 ? { grafico: { x: ix, y: iy } } : {}) };
  };
  const guardar = async () => {
    const data = datos();
    const s = (await (await api()).sesion())!, r = await (await api()).crear<{ id: string }>('notebook_entries', { user_id: s.id, title: e.titulo, experiment_id: e.id, data });
    nav(actividad && aula ? `/aulas/${aula}/actividades/${actividad}?registro=${r.id}` : `/cuaderno/${r.id}`);
  };
  const quitarModo = (m: Modo) => { params.set('modo', m); setParams(params, { replace: true }); };
  const siguiente = hechos.findIndex((h, i) => !h && e.guia[i]?.ok);

  if (informe) return <article className="pila"><div className="tarj no-imprimir"><h1>Informe para imprimir</h1><p>En la ventana de impresión también podés elegir «Guardar como PDF» y entregarlo por donde te indique tu docente. El nombre que escribas no se guarda ni se envía.</p><Campo l="Nombre y grupo">{id => <input id={id} maxLength={120} value={autor} onChange={q => setAutor(q.target.value)} autoComplete="off" />}</Campo><div className="fila"><button className="boton" onClick={() => print()}>Imprimir o guardar como PDF</button><button className="boton suave" onClick={() => setInforme(false)}>Volver al experimento</button></div></div><div className="tarj hoja-informe"><h2>{e.titulo}</h2><p className="nota">{e.pregunta}</p>{autor && <p><b>{autor}</b></p>}<Informe d={datos()} /></div></article>;
  return <article className={'sim modo-' + modo}>
    <header className="sim-cab"><p className="migas"><Link to="/laboratorio">Laboratorio</Link> / {NOMBRE_AREA[e.area]}</p><h1>{e.titulo}</h1><p className="pregunta">{e.pregunta}</p>{casa && <p><Link to={'/caseros/' + casa.id}>Hacelo en tu casa: {casa.t}</Link></p>}
      <p className="chips">{e.grados.map(g => <span key={g} className="chip">{NOMBRE_GRADO[g]}</span>)}<span className="chip suave">{e.tema}</span>{e.caracter === 'complementario' && <span className="chip suave">Complementario al programa</span>}{EN_3D.includes(e.id) && <Link className="chip" to={'/laboratorio/3d?estacion=' + e.id}>Ver en 3D</Link>}</p></header>
    <div className="modos" role="tablist" aria-label="Modalidad">{MODOS.map(([k, l, d]) => <button key={k} role="tab" aria-selected={modo === k} onClick={() => quitarModo(k)}><b>{l}</b><small>{d}</small></button>)}</div>
    {actividad && <p className="aviso">Estás trabajando para una actividad del aula. Cuando termines, guardá en el cuaderno: se vincula solo a tu entrega.</p>}

    {modo === 'aprender' && <section className="ideas" aria-label="Ideas clave"><div className="idea"><span className="paso">{idea + 1}/{e.conceptos.length}</span><Md>{e.conceptos[idea]}</Md></div><div className="fila"><button className="boton suave" disabled={!idea} onClick={() => setIdea(idea - 1)}>Anterior</button><button className="boton suave" disabled={idea === e.conceptos.length - 1} onClick={() => setIdea(idea + 1)}>Siguiente idea</button></div></section>}
    {modo === 'guiado' && <section className="panel"><Campo l="Tu hipótesis, antes de experimentar" ayuda="No importa si después resulta equivocada: compararla con los datos es parte del trabajo.">{id => <textarea id={id} rows={2} value={b.hip} onChange={q => setB({ ...b, hip: q.target.value })} placeholder="Creo que… porque…" />}</Campo></section>}

    <div className="banco">
      <div className="visor"><e.Escena v={v} t={tt} c={c} set={set} andando={andando} />
        {e.tiempo && <div className="tiempo"><button className="boton" onClick={() => { if (tt >= max) setT(0); setA(!andando); }}>{andando ? 'Pausar' : tt >= max ? 'Repetir' : tt > 0 ? 'Seguir' : 'Iniciar'}</button><button className="boton suave" onClick={() => { setA(false); setT(0); }} disabled={!tt}>Reiniciar</button>
          <input type="range" min={0} max={max} step={max / 200} value={tt} onChange={q => { setA(false); setT(+q.target.value); }} aria-label={`Avance del tiempo, en ${e.tiempo.u}`} style={{ '--p': `${tt / max * 100}%` } as any} /><output>{lectura(tt, max > 50 ? 1 : max > 5 ? 0.1 : 0.01)} <small>{e.tiempo.u}</small></output></div>}
      </div>
      <aside className="mandos">
        <h2>Variables</h2>{e.controles.filter(q => !q.si || q.si(v)).map(q => <ControlUI key={q.k} c={q} v={v[q.k]} set={val => set(q.k, val)} />)}
        <h2>Lecturas</h2><dl className="lecturas">{e.lecturas.map(l => <div key={l.k}><dt>{l.l}</dt><dd>{lectura(c[l.k], l.res)}{l.u && typeof c[l.k] === 'number' && <small> {l.u}</small>}</dd></div>)}</dl>
        <div className="fila"><button className="boton fuerte" onClick={registrar}>Registrar medición</button><button className="boton suave" onClick={() => { setV(inicial(e)); setT(0); setA(false); }}>Valores iniciales</button></div>
      </aside>
    </div>

    <AyudanteUI key={e.id} e={e} s={{ v, t: tt, filas: b.filas, hechos, modo, max }} />

    {modo === 'guiado' && <section className="panel"><h2>Procedimiento</h2><ol className="guia">{e.guia.map((p, i) => <li key={i} className={hechos[i] ? 'hecho' : i === siguiente ? 'actual' : ''}>{p.ok ? <span className="marca" aria-label={hechos[i] ? 'Hecho' : 'Pendiente'}>{hechos[i] ? '✓' : i + 1}</span> : <input type="checkbox" className="marca" checked={!!hechos[i]} onChange={() => setHechos(h => e.guia.map((_, j) => j === i ? !h[i] : !!h[j]))} aria-label="Marcar como hecho" />}<p>{p.t}</p></li>)}</ol></section>}

    {(modo !== 'aprender' || b.filas.length > 0) && <section className="panel" aria-label="Registro de datos"><div className="entre"><h2>Registro de datos</h2><div className="fila">{b.filas.length > 0 && <><button className="texto" onClick={() => descargar(`${e.id}.csv`, aCSV([tabla().columnas, ...tabla().filas]), 'text/csv')}>Descargar CSV</button><button className="texto peligro" onClick={() => setB({ ...b, filas: [] })}>Borrar datos</button></>}</div></div>
      {!b.filas.length ? <p className="vacio">Todavía no hay mediciones. Ajustá las variables y tocá «Registrar medición»: cada registro incluye la variación propia del instrumento, como en un laboratorio.</p> : <div className="datos"><div className="tabla"><table><thead><tr><th>#</th>{usadas.map(q => <th key={q.k}>{q.l}</th>)}<th><span className="oculto">Quitar</span></th></tr></thead><tbody>{b.filas.map((f, i) => <tr key={i}><td>{i + 1}</td>{usadas.map(q => <td key={q.k} className={typeof f[q.k] === 'number' ? 'n' : ''}>{typeof f[q.k] === 'number' ? lectura(f[q.k], q.res) : celda(q, f[q.k])}</td>)}<td><button className="icono" aria-label={`Quitar medición ${i + 1}`} onClick={() => setB({ ...b, filas: b.filas.filter((_, j) => j !== i) })}>✕</button></td></tr>)}</tbody></table></div>
        {(e.grafico || modo === 'libre') && numericas.length > 1 && <div><div className="ejes">{(['y', 'x'] as const).map(k => <label key={k}>Eje {k}<select value={ejes[k]} onChange={q => setEjes({ ...ejes, [k]: q.target.value })}><option value="">Elegir…</option>{numericas.map(q => <option key={q.k} value={q.k}>{q.l}</option>)}</select></label>)}</div>
          {ejes.x && ejes.y && <Grafico datos={b.filas.map(f => [f[ejes.x], f[ejes.y]])} lx={cols.find(q => q.k === ejes.x)?.l ?? ''} ly={cols.find(q => q.k === ejes.y)?.l ?? ''} recta={e.grafico?.recta || modo === 'libre'} />}</div>}</div>}</section>}

    {modo === 'aprender' && <section className="panel reto"><h2>Desafío</h2><p>{e.reto.q}</p><div className="respuestas">{e.reto.ops.map((o, i) => <button key={i} className={resp === null ? '' : i === e.reto.ok && resp === i ? 'bien' : i === resp ? 'mal' : ''} aria-pressed={resp === i} onClick={() => setResp(i)}>{o}</button>)}</div>
      <div aria-live="polite">{resp !== null && (resp === e.reto.ok ? <p className="aviso ok"><b>Correcto.</b> {e.reto.porque}</p> : <p className="aviso">Todavía no. Probalo en la simulación y volvé a elegir.</p>)}</div></section>}

    {modo !== 'aprender' && <section className="panel"><h2>Observaciones y conclusión</h2><div className="dos"><Campo l="¿Qué observaste?">{id => <textarea id={id} rows={4} value={b.obs} onChange={q => setB({ ...b, obs: q.target.value })} />}</Campo><Campo l="¿Qué concluís?" ayuda={b.hip ? `Tu hipótesis: «${b.hip}». ¿Los datos la apoyan?` : 'Apoyate en los datos registrados.'}>{id => <textarea id={id} rows={4} value={b.con} onChange={q => setB({ ...b, con: q.target.value })} />}</Campo></div>
      {x.avisos}<div className="fila">{perfil ? <button className="boton fuerte" disabled={x.ocupado} onClick={() => x.correr(guardar)}>Guardar en mi cuaderno</button> : <Link className="boton fuerte" to={'/ingresar?volver=' + encodeURIComponent(location.pathname + location.search)}>Ingresá para guardar en tu cuaderno</Link>}<button className="boton suave" onClick={() => { setInforme(true); scrollTo(0, 0); }}>Informe para imprimir</button><span className="nota">Mientras tanto, el borrador queda en este dispositivo.</span></div></section>}

    <section className="ficha"><div><h2>El modelo y sus límites</h2><p>{e.modelo}.</p><ul>{e.limites.map(l => <li key={l}>{l}</li>)}</ul>{e.seguridad && <p className="aviso alerta"><b>En el laboratorio real:</b> {e.seguridad}</p>}</div>
      <div><h2>Instrumentos</h2><ul className="miniaturas">{e.instrumentos.map(i => <li key={i}><Link to={'/biblioteca/instrumentos/' + i}><Dibujo id={i} titulo="" />{instrumento(i)?.n}</Link></li>)}</ul><h2>Fuentes</h2><ul className="fuentes">{e.fuentes.map(f => <li key={f}>{FUENTES[f]?.u ? <a href={FUENTES[f].u} target="_blank" rel="noopener noreferrer">{FUENTES[f].t}</a> : FUENTES[f]?.t}</li>)}</ul></div></section>
  </article>;
}
