import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDeshabilitados } from '../App';
import { porId } from '../lab/catalogo';
import { ControlUI } from '../lab/SimShell';
import { ajustar, inicial, lectura, medir, reinicia, type Vars } from '../lab/tipos';
import { EN_3D } from '../lab3d/ids';
import type { Mundo } from '../lab3d/mundo';
import { Cargando, useTitulo } from '../ui';

const LISTA = EN_3D.map(id => porId(id)!), CORTO: Record<string, string> = { pendulo: 'Péndulo', 'empuje-arquimedes': 'Empuje', titulacion: 'Titulación', 'serie-paralelo': 'Circuito', gases: 'Gas', 'fases-luna': 'Luna' };
interface Est { v: Vars; t: number; anda: boolean }
const guardarFila = (id: string, f: any) => { const k = 'aulalab-exp-' + id; let b: any = {}; try { b = JSON.parse(localStorage.getItem(k) ?? '{}'); } catch { /* borrador ilegible: se empieza de nuevo */ } const filas = [...(b.filas ?? []), f]; localStorage.setItem(k, JSON.stringify({ hip: '', obs: '', con: '', ...b, filas })); return filas.length; };

export default function Laboratorio3D() {
  useTitulo('Laboratorio 3D'); const des = useDeshabilitados(), [params, setParams] = useSearchParams();
  const lienzo = useRef<HTMLCanvasElement>(null), caja = useRef<HTMLDivElement>(null), mundo = useRef<Mundo | null>(null);
  const [st, setSt] = useState<Record<string, Est>>(() => Object.fromEntries(LISTA.map(e => [e.id, { v: inicial(e), t: 0, anda: false }]))), [cerca, setCerca] = useState<string | null>(null), [listo, setListo] = useState(false), [falla, setFalla] = useState(''), [ayuda, setAyuda] = useState(''), [aviso, setAviso] = useState('');
  const poner = (id: string, k: string, x: any) => setSt(o => { const e = porId(id)!, a = o[id], y = ajustar(e, k, x); if (a.v[k] === y) return o; return { ...o, [id]: { ...a, v: { ...a.v, [k]: y }, ...(reinicia(e, k) ? { t: 0, anda: false } : {}) } }; });
  const cuadro = (dt: number) => setSt(o => { let n = o; for (const e of LISTA) { const a = o[e.id]; if (!a.anda || !e.tiempo) continue; const m = e.tiempo.max(a.v), t = Math.min(m, a.t + dt * e.tiempo.vel(a.v)); n = { ...n, [e.id]: { ...a, t, anda: t < m } }; } return n; });
  useEffect(() => {
    let vivo = true; import('../lab3d/mundo').then(async ({ crearMundo }) => { await Promise.all([document.fonts.load('800 40px "Archivo Variable"'), document.fonts.load('600 40px "Chivo Mono"')]).catch(() => {}); if (!vivo) return; try { mundo.current = crearMundo(lienzo.current!, { poner, cuadro, cerca: setCerca, ayuda: setAyuda }); (window as any).__mundo = mundo.current; setListo(true); const i = params.get('estacion'); if (i && EN_3D.includes(i)) mundo.current.acercar(i); } catch { setFalla('Este dispositivo o navegador no puede mostrar gráficos 3D (WebGL).'); } }).catch(() => vivo && setFalla('No se pudo cargar el laboratorio 3D. Revisá la conexión y recargá la página.'));
    return () => { vivo = false; mundo.current?.cerrar(); mundo.current = null; };
  }, []); // eslint-disable-line
  const calc = useMemo(() => Object.fromEntries(LISTA.map(e => [e.id, e.calc(st[e.id].v, st[e.id].t)])), [st]);
  useEffect(() => { if (listo) for (const e of LISTA) mundo.current?.ver(e.id, st[e.id].v, calc[e.id], st[e.id].t); }, [st, calc, listo]);
  useEffect(() => { setAviso(''); if (!listo) return; cerca ? params.set('estacion', cerca) : params.delete('estacion'); setParams(params, { replace: true }); }, [cerca, listo]); // eslint-disable-line
  const e = porId(cerca), a = e && st[e.id], c = e && calc[e.id], mando = (x: number, z: number) => ({ onPointerDown: (q: any) => { q.currentTarget.setPointerCapture(q.pointerId); if (mundo.current) Object.assign(mundo.current.mando, { x, z }); }, onPointerUp: () => mundo.current && Object.assign(mundo.current.mando, { x: 0, z: 0 }), onPointerCancel: () => mundo.current && Object.assign(mundo.current.mando, { x: 0, z: 0 }), onKeyDown: (q: any) => { if (q.key === 'Enter' && mundo.current) { Object.assign(mundo.current.mando, { x, z }); setTimeout(() => mundo.current && Object.assign(mundo.current.mando, { x: 0, z: 0 }), 250); } } });
  if (falla) return <div className="pila"><h1>Laboratorio 3D</h1><p className="aviso alerta">{falla} Los mismos experimentos están en la versión 2D:</p><ul className="lista panel">{LISTA.map(x => <li key={x.id}><Link to={'/laboratorio/' + x.id}>{x.titulo}</Link></li>)}</ul></div>;
  return <div className="lab3d-pag"><div className="entre"><div><p className="migas"><Link to="/laboratorio">Laboratorio</Link></p><h1>Laboratorio 3D</h1></div><div className="fila"><button className="boton suave" onClick={() => document.fullscreenElement ? document.exitFullscreen() : caja.current?.requestFullscreen?.()}>Pantalla completa</button></div></div>
    <div ref={caja} className={'lab3d' + (e ? ' con-panel' : '')}>
      <div className="lab3d-vista"><canvas ref={lienzo} tabIndex={0} aria-label="Sala de laboratorio en 3D. Usá los botones de estaciones para acercarte a cada experimento." />{!listo && <div className="lab3d-carga"><Cargando t="Preparando la sala…" /></div>}
        <nav className="lab3d-est" aria-label="Estaciones">{LISTA.map(x => <button key={x.id} aria-pressed={cerca === x.id} disabled={!listo || !!des[x.id]} onClick={() => mundo.current!.acercar(x.id)}>{CORTO[x.id]}</button>)}</nav>
        {!e && listo && <div className="lab3d-mando" aria-label="Caminar"><button aria-label="Avanzar" {...mando(0, 1)}>▲</button><button aria-label="Ir a la izquierda" {...mando(-1, 0)}>◀</button><button aria-label="Retroceder" {...mando(0, -1)}>▼</button><button aria-label="Ir a la derecha" {...mando(1, 0)}>▶</button></div>}
        {listo && <p className="lab3d-ayuda">{ayuda || (e ? mundo.current!.estaciones.find(x => x.id === e.id)!.ayuda.join('. ') + '.' : 'Arrastrá para mirar. Tocá el piso o usá W A S D para caminar. Tocá una mesa para acercarte.')}</p>}</div>
      {e && a && c && <aside className="lab3d-panel mandos"><div className="lab3d-tit"><h2>{e.titulo}</h2><button className="icono" aria-label="Alejarse" onClick={() => mundo.current!.alejar()}>✕</button></div><p className="nota">{e.pregunta}</p>
        {e.tiempo && <div className="fila"><button className="boton" onClick={() => setSt(o => ({ ...o, [e.id]: { ...a, anda: !a.anda, t: a.t >= e.tiempo!.max(a.v) ? 0 : a.t } }))}>{a.anda ? 'Pausar' : a.t ? 'Seguir' : 'Soltar'}</button><button className="boton suave" disabled={!a.t} onClick={() => setSt(o => ({ ...o, [e.id]: { ...a, anda: false, t: 0 } }))}>Reiniciar</button></div>}
        {e.controles.filter(q => !q.si || q.si(a.v)).map(q => <ControlUI key={q.k} c={q} v={a.v[q.k]} set={x => poner(e.id, q.k, x)} />)}
        <h2>Lecturas</h2><dl className="lecturas">{e.lecturas.map(l => <div key={l.k}><dt>{l.l}</dt><dd>{lectura(c[l.k], l.res)}{l.u && typeof c[l.k] === 'number' && <small> {l.u}</small>}</dd></div>)}</dl>
        <div className="fila"><button className="boton fuerte" onClick={() => { try { setAviso(`Medición ${guardarFila(e.id, medir(e, a.v, a.t, c))} registrada.`); } catch { setAviso('El navegador no permitió guardar la medición.'); } }}>Registrar medición</button></div><div aria-live="polite">{aviso && <p className="aviso ok">{aviso}</p>}</div>
        <Link to={`/laboratorio/${e.id}?modo=guiado`}>Ver tabla, gráfico y conclusiones</Link>{des[e.id] && <p className="aviso mal">{des[e.id]}</p>}</aside>}
    </div>
    <details className="panel"><summary><b>Sobre esta sala</b></summary><ul><li>Las seis estaciones usan los mismos modelos y dan los mismos resultados que la versión 2D. Las mediciones quedan en el mismo registro.</li><li>El péndulo está a escala real. Los demás equipos y las partículas están ampliados, y la distancia entre la Tierra y la Luna no está a escala.</li><li>Los puntos que se mueven por los cables marcan el sentido convencional de la corriente; no son electrones.</li><li>Si el equipo es lento, la sala baja sola su calidad. La versión 2D funciona en cualquier dispositivo.</li></ul></details></div>;
}
