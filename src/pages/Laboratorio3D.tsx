import { useEffect, useMemo, useRef, useState, type PointerEvent as Toque } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDeshabilitados } from '../App';
import { porId } from '../lab/catalogo';
import { ControlUI } from '../lab/SimShell';
import { ajustar, inicial, lectura, medir, reinicia, type Vars } from '../lab/tipos';
import { Muestra } from '../lab/Muestra';
import { SALAS, salaDe, type IdSala } from '../lab3d/ids';
import { cumplidas, guardarCumplidas, MISIONES } from '../lab3d/misiones';
import type { Mundo } from '../lab3d/mundo';
import { Cargando, useTitulo } from '../ui';

const CORTO: Record<string, string> = { pendulo: 'Péndulo', 'empuje-arquimedes': 'Empuje', titulacion: 'Titulación', 'serie-paralelo': 'Circuito', gases: 'Gas', 'fases-luna': 'Luna', imantacion: 'Imán', decantacion: 'Decantación', tamizacion: 'Tamiz', 'laberinto-luz': 'Láser', terrario: 'Terrario', pecera: 'Pecera', fotosintesis: 'Elodea', 'microscopio-optico': 'Microscopio' };
interface Est { v: Vars; t: number; anda: boolean }
const guardarFila = (id: string, f: any) => { const k = 'aulalab-exp-' + id; let b: any = {}; try { b = JSON.parse(localStorage.getItem(k) ?? '{}'); } catch { /* borrador ilegible: se empieza de nuevo */ } const filas = [...(b.filas ?? []), f]; localStorage.setItem(k, JSON.stringify({ hip: '', obs: '', con: '', ...b, filas })); return filas.length; };

const mias = (s: IdSala) => MISIONES.filter(m => SALAS[s].ids.includes(m.est));

/** Elige la sala por la dirección: ?sala=quimica o ?estacion=pecera. Sin ninguna, muestra las tres puertas. */
export default function Laboratorio3D() {
  const [params] = useSearchParams(), q = params.get('sala'), s = q && q in SALAS ? q as IdSala : salaDe(params.get('estacion'));
  return s ? <Sala key={s} cual={s} /> : <Puertas />;
}
function Puertas() {
  useTitulo('Laboratorios 3D'); const h = cumplidas();
  return <div className="pila"><p className="migas"><Link to="/laboratorio">Laboratorio</Link></p><h1>Laboratorios 3D</h1><p>Elegí una sala, caminá hasta una mesa y usá las cosas con el dedo o el mouse. Cada sala tiene misiones para resolver.</p>
    <div className="puertas3d">{(Object.keys(SALAS) as IdSala[]).map(k => { const m = mias(k), n = m.filter(x => h.includes(x.id)).length; return <Link key={k} className="puerta3d" style={{ ['--c' as any]: SALAS[k].c }} to={'/laboratorio/3d?sala=' + k}><Muestra e={porId(SALAS[k].muestra)!} /><div><h2>{SALAS[k].n}</h2><p>{SALAS[k].d}</p><p className="mis-cuenta">★ {n} de {m.length} misiones</p></div></Link>; })}</div></div>;
}
/** Palanca táctil para caminar. Con teclado se usan W A S D o los botones de estaciones. */
function Palanca({ mover }: { mover: (x: number, z: number) => void }) {
  const perilla = useRef<HTMLSpanElement>(null), id = useRef<number | null>(null), fin = useRef(mover); fin.current = mover; useEffect(() => () => fin.current(0, 0), []);
  const va = (e: Toque<HTMLDivElement>) => { if (id.current !== e.pointerId) return; const b = e.currentTarget.getBoundingClientRect(), R = b.width / 2, m = R * 0.62; let x = e.clientX - b.left - R, y = e.clientY - b.top - R; const d = Math.hypot(x, y); if (d > m) { x *= m / d; y *= m / d; } perilla.current!.style.transform = `translate(${x}px, ${y}px)`; const f = Math.hypot(x, y) / m; if (f < 0.15) mover(0, 0); else mover(x / m, -y / m); };
  const suelta = (e: Toque<HTMLDivElement>) => { if (id.current !== e.pointerId) return; id.current = null; perilla.current!.style.transform = ''; mover(0, 0); };
  return <div className="palanca" aria-hidden onPointerDown={e => { if (id.current !== null) return; id.current = e.pointerId; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* puntero ya liberado */ } va(e); }} onPointerMove={va} onPointerUp={suelta} onPointerCancel={suelta} onLostPointerCapture={suelta} onContextMenu={e => e.preventDefault()}><span ref={perilla} /></div>;
}

function Sala({ cual }: { cual: IdSala }) {
  const LISTA = useMemo(() => SALAS[cual].ids.map(id => porId(id)!), [cual]), MIAS = useMemo(() => mias(cual), [cual]);
  useTitulo('Laboratorio 3D de ' + SALAS[cual].n); const des = useDeshabilitados(), [params, setParams] = useSearchParams();
  const [hechas, setHechas] = useState(cumplidas), [festejo, setFestejo] = useState(''), tactil = useMemo(() => matchMedia('(pointer: coarse), (max-width: 800px)').matches, []), chica = useMemo(() => matchMedia('(max-width: 800px), (pointer: coarse) and (max-height: 500px)').matches, []), [grande, setGrande] = useState(chica);
  useEffect(() => { if (!grande) return; const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; }; }, [grande]);
  const lienzo = useRef<HTMLCanvasElement>(null), caja = useRef<HTMLDivElement>(null), mundo = useRef<Mundo | null>(null);
  const [st, setSt] = useState<Record<string, Est>>(() => Object.fromEntries(LISTA.map(e => [e.id, { v: inicial(e), t: 0, anda: false }]))), [cerca, setCerca] = useState<string | null>(null), [listo, setListo] = useState(false), [falla, setFalla] = useState(''), [ayuda, setAyuda] = useState(''), [aviso, setAviso] = useState('');
  /* Al acercarse, la mesa tiene que quedar entera a la vista: si no, la barra de abajo tapa los objetos. */
  useEffect(() => { const c = caja.current; if (!cerca || !c) return; const r = c.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 66) c.scrollIntoView({ block: 'start' }); }, [cerca]);
  const andar = (id: string) => setSt(o => { const e = porId(id)!, a = o[id]; return e.tiempo ? { ...o, [id]: { ...a, anda: !a.anda, t: a.t >= e.tiempo.max(a.v) ? 0 : a.t } } : o; });
  const poner = (id: string, k: string, x: any) => k === 'andar' ? andar(id) : k === 'agitar' ? setSt(o => { const a = o[id]; return { ...o, [id]: { ...a, t: Math.min(porId(id)!.tiempo!.max(a.v), a.t + x) } }; }) : setSt(o => { const e = porId(id)!, a = o[id], y = ajustar(e, k, x); if (a.v[k] === y) return o; return { ...o, [id]: { ...a, v: { ...a.v, [k]: y }, ...(reinicia(e, k) ? { t: 0, anda: false } : {}) } }; });
  const cuadro = (dt: number) => setSt(o => { let n = o; for (const e of LISTA) { const a = o[e.id]; if (!a.anda || !e.tiempo) continue; const m = e.tiempo.max(a.v), t = Math.min(m, a.t + dt * e.tiempo.vel(a.v)); n = { ...n, [e.id]: { ...a, t, anda: t < m } }; } return n; });
  useEffect(() => {
    let vivo = true; import('../lab3d/mundo').then(async ({ crearMundo }) => { await Promise.all([document.fonts.load('800 40px "Archivo Variable"'), document.fonts.load('600 40px "Chivo Mono"')]).catch(() => {}); if (!vivo) return; try { mundo.current = crearMundo(lienzo.current!, { poner, cuadro, cerca: setCerca, ayuda: setAyuda }, cual); (window as any).__mundo = mundo.current; setListo(true); const i = params.get('estacion'); if (i && SALAS[cual].ids.includes(i)) mundo.current.acercar(i); } catch { setFalla('Este dispositivo o navegador no puede mostrar gráficos 3D (WebGL).'); } }).catch(() => vivo && setFalla('No se pudo cargar el laboratorio 3D. Revisá la conexión y recargá la página.'));
    return () => { vivo = false; mundo.current?.cerrar(); mundo.current = null; };
  }, []); // eslint-disable-line
  const calc = useMemo(() => Object.fromEntries(LISTA.map(e => [e.id, e.calc(st[e.id].v, st[e.id].t)])), [st]);
  useEffect(() => { if (listo) for (const e of LISTA) mundo.current?.ver(e.id, st[e.id].v, calc[e.id], st[e.id].t); }, [st, calc, listo]);
  useEffect(() => { setAviso(''); if (!listo) return; params.set('sala', cual); cerca ? params.set('estacion', cerca) : params.delete('estacion'); setParams(params, { replace: true }); }, [cerca, listo]); // eslint-disable-line
  // Una misión se cumple si el resultado se sostiene un segundo, sin arrastrar de largo por el valor.
  const bien = MIAS.filter(m => !hechas.includes(m.id) && m.ok(st[m.est].v, calc[m.est], st[m.est].t)).map(m => m.id).join();
  useEffect(() => { if (!bien || !listo) return; const h = setTimeout(() => { const l = [...new Set([...cumplidas(), ...bien.split(',')])]; guardarCumplidas(l); setHechas(l); setFestejo(MIAS.every(m => l.includes(m.id)) ? `¡Completaste todas las misiones de ${SALAS[cual].n}!` : '¡Misión cumplida! ' + MIAS.find(m => bien.startsWith(m.id))!.t); }, 1000); return () => clearTimeout(h); }, [bien, listo]); // eslint-disable-line
  useEffect(() => { if (!festejo) return; const h = setTimeout(() => setFestejo(''), 5000); return () => clearTimeout(h); }, [festejo]);
  const n = MIAS.filter(m => hechas.includes(m.id)).length, camina = (x: number, z: number) => { if (mundo.current) Object.assign(mundo.current.mando, { x, z }); };
  const e = porId(cerca), a = e && st[e.id], c = e && calc[e.id], mando = (x: number, z: number) => ({ onPointerDown: (q: any) => { q.currentTarget.setPointerCapture(q.pointerId); if (mundo.current) Object.assign(mundo.current.mando, { x, z }); }, onPointerUp: () => mundo.current && Object.assign(mundo.current.mando, { x: 0, z: 0 }), onPointerCancel: () => mundo.current && Object.assign(mundo.current.mando, { x: 0, z: 0 }), onKeyDown: (q: any) => { if (q.key === 'Enter' && mundo.current) { Object.assign(mundo.current.mando, { x, z }); setTimeout(() => mundo.current && Object.assign(mundo.current.mando, { x: 0, z: 0 }), 250); } } });
  if (falla) return <div className="pila"><h1>Laboratorio 3D</h1><p className="aviso alerta">{falla} Los mismos experimentos están en la versión 2D:</p><ul className="lista panel">{LISTA.map(x => <li key={x.id}><Link to={'/laboratorio/' + x.id}>{x.titulo}</Link></li>)}</ul></div>;
  return <div className="lab3d-pag"><div className="entre"><div><p className="migas"><Link to="/laboratorio">Laboratorio</Link> / <Link to="/laboratorio/3d">Laboratorios 3D</Link></p><h1>Laboratorio 3D de {SALAS[cual].n}</h1></div><div className="fila">{(chica || document.fullscreenEnabled) && <button className="boton suave" onClick={() => chica ? setGrande(true) : document.fullscreenElement ? document.exitFullscreen() : caja.current?.requestFullscreen?.()}>Pantalla completa</button>}</div></div>
    <nav className="salas3d" aria-label="Salas">{(Object.keys(SALAS) as IdSala[]).map(k => <Link key={k} to={'/laboratorio/3d?sala=' + k} aria-current={k === cual ? 'page' : undefined} style={{ ['--c' as any]: SALAS[k].c }}>{SALAS[k].n}</Link>)}</nav>
    <div ref={caja} className={'lab3d' + (e ? ' con-panel' : '') + (grande ? ' grande' : '')}>
      <div className="lab3d-vista"><canvas ref={lienzo} tabIndex={0} aria-label="Sala de laboratorio en 3D. Usá los botones de estaciones para acercarte a cada experimento." />{!listo && <div className="lab3d-carga"><Cargando t="Preparando la sala…" /></div>}
        <nav className="lab3d-est" aria-label="Estaciones">{LISTA.map(x => <button key={x.id} aria-pressed={cerca === x.id} disabled={!listo || !!des[x.id]} onClick={() => mundo.current!.acercar(x.id)}>{CORTO[x.id]}</button>)}</nav>
        {grande && !e && <button className="lab3d-salir" onClick={() => setGrande(false)}>Salir</button>}{grande && <p className="lab3d-cuenta">★ {n}/{MIAS.length}</p>}
        {!e && listo && <Palanca mover={camina} />}
        {!e && listo && <div className="lab3d-mando" aria-label="Caminar"><button aria-label="Avanzar" {...mando(0, 1)}>▲</button><button aria-label="Ir a la izquierda" {...mando(-1, 0)}>◀</button><button aria-label="Retroceder" {...mando(0, -1)}>▼</button><button aria-label="Ir a la derecha" {...mando(1, 0)}>▶</button></div>}
        {listo && <p className="lab3d-ayuda">{ayuda || (e ? mundo.current!.estaciones.find(x => x.id === e.id)!.ayuda.slice(0, tactil || mundo.current!.estaciones.find(x => x.id === e.id)!.botones.length ? 1 : 9).join('. ') + '.' : tactil ? 'Caminá con la palanca. Deslizá el dedo para mirar y tocá una mesa.' : 'Arrastrá para mirar. Tocá el piso o usá W A S D para caminar. Tocá una mesa para acercarte.')}</p>}
        {e && a && listo && <div className="lab3d-acc">{mundo.current!.estaciones.find(x => x.id === e.id)!.botones.map(b => <button key={b.l} onClick={b.hacer}>{b.l}</button>)}{e.tiempo && <button className="fuerte" onClick={() => andar(e.id)}>{a.anda ? '❚❚ Parar el tiempo' : e.id === 'pendulo' ? '▶ Soltar el péndulo' : '▶ Pasar el tiempo'}</button>}</div>}
        <div className="festejo" role="status">{festejo && <><p>★ {festejo}</p><span className="papelitos" aria-hidden>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#ffd23f', '#c2185b', '#1b7f5c', '#0a5fa3'][i % 4], animationDelay: `${(i % 7) * 0.09}s` }} />)}</span></>}</div></div>
      {e && a && c && <aside className="lab3d-panel mandos"><div className="lab3d-tit"><h2>{e.titulo}</h2><button className="icono" aria-label="Alejarse" onClick={() => mundo.current!.alejar()}>✕</button></div>{MIAS.filter(m => m.est === e.id).map(m => { const ya = hechas.includes(m.id); return <div key={m.id} className={'mision' + (ya ? ' ya' : '')}><b>{ya ? '★ Cumplida: ' : '☆ Misión: '}{m.t}</b>{!ya && <details><summary>Pista</summary>{m.pista}</details>}</div>; })}<p className="nota">{e.pregunta}</p>
        {e.tiempo && <div className="fila"><button className="boton" onClick={() => andar(e.id)}>{a.anda ? 'Pausar' : a.t ? 'Seguir' : e.id === 'pendulo' ? 'Soltar' : 'Iniciar'}</button><button className="boton suave" disabled={!a.t} onClick={() => setSt(o => ({ ...o, [e.id]: { ...a, anda: false, t: 0 } }))}>Reiniciar</button></div>}
        {e.controles.filter(q => !q.si || q.si(a.v)).map(q => <ControlUI key={q.k} c={q} v={a.v[q.k]} set={x => poner(e.id, q.k, x)} />)}
        <h2>Lecturas</h2><dl className="lecturas">{e.lecturas.map(l => <div key={l.k}><dt>{l.l}</dt><dd>{lectura(c[l.k], l.res)}{l.u && typeof c[l.k] === 'number' && <small> {l.u}</small>}</dd></div>)}</dl>
        <div className="fila"><button className="boton fuerte" onClick={() => { try { setAviso(`Medición ${guardarFila(e.id, medir(e, a.v, a.t, c))} registrada.`); } catch { setAviso('El navegador no permitió guardar la medición.'); } }}>Registrar medición</button></div><div aria-live="polite">{aviso && <p className="aviso ok">{aviso}</p>}</div>
        <Link to={`/laboratorio/${e.id}?modo=guiado`}>Ver tabla, gráfico y conclusiones</Link>{des[e.id] && <p className="aviso mal">{des[e.id]}</p>}</aside>}
    </div>
    <section className="panel"><div className="entre"><h2>Misiones</h2><p className="mis-cuenta">★ {n} de {MIAS.length}</p></div><ul className="misiones">{MIAS.map(m => { const ya = hechas.includes(m.id); return <li key={m.id} className={ya ? 'ya' : ''}><span><b>{ya ? '★ Cumplida' : '☆ Pendiente'}</b> {m.t}</span><button className="boton suave" disabled={!listo || !!des[m.est]} onClick={() => { mundo.current!.acercar(m.est); caja.current?.scrollIntoView({ block: 'center' }); }}>Ir a {CORTO[m.est]}</button></li>; })}</ul><p className="nota">Las misiones quedan guardadas solo en este dispositivo. No llevan nota ni se envían a nadie.</p>{n > 0 && <button className="enlace" onClick={() => { const l = cumplidas().filter(x => !MIAS.some(m => m.id === x)); guardarCumplidas(l); setHechas(l); }}>Empezar de nuevo</button>}</section>
    <details className="panel"><summary><b>Sobre esta sala</b></summary><ul><li>Las estaciones usan los mismos modelos y dan los mismos resultados que la versión 2D. Las mediciones quedan en el mismo registro.</li>{cual === 'fisica' && <><li>El péndulo está a escala real. La distancia entre la Tierra y la Luna, y los planetas del techo, no están a escala.</li><li>Los puntos que se mueven por los cables marcan el sentido convencional de la corriente; no son electrones.</li></>}{cual === 'quimica' && <li>Los granos, las limaduras y las partículas están ampliados y son muchos menos que en la realidad.</li>}{cual === 'biologia' && <li>La sala de Biología es complementaria: sus temas no salen de los programas de Ciencias Físico-Químicas. Los peces se mueven según el oxígeno que calcula el modelo, pero su nado es un dibujo. Con la araña pasa lo mismo: el modelo decide si come, y la caza es una animación.</li>}<li>Si el equipo es lento, la sala baja sola su calidad. La versión 2D funciona en cualquier dispositivo.</li></ul></details></div>;
}
