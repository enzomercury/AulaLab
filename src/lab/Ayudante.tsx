import { useEffect, useMemo, useRef, useState } from 'react';
import { cargarPropias } from '../content/ayudante';
import type { Propia } from '../content/ayudante/tipos';
import { caseroDe } from '../content/caseros';
import { crear, type Respuesta, type Situacion } from '../lib/ayudante';
import { Md } from '../ui';
import type { Experimento } from './tipos';

interface Turno { q: string; a: Respuesta; ver: boolean }
/** Conversa solo sobre el experimento abierto. Todo ocurre en el dispositivo y no se guarda. */
export function AyudanteUI({ e, s }: { e: Experimento; s: Situacion }) {
  const [abierto, setAbierto] = useState(false), [propias, setPropias] = useState<Propia[] | null>(null), [turnos, setTurnos] = useState<Turno[]>([]), [texto, setTexto] = useState(''), [falla, setFalla] = useState(false);
  const a = useMemo(() => propias && crear(e, propias, caseroDe(e.id)), [e, propias]), charla = useRef<HTMLDivElement>(null);
  const abrir = () => { setAbierto(true); if (!propias) cargarPropias().then(p => { setPropias(p[e.id] ?? []); setFalla(false); }, () => { setPropias([]); setFalla(true); }); };
  const preguntar = (q: string) => { if (!a || !q.trim()) return; const r = a.preguntar(q, s); setTurnos(t => [...t.slice(-19), { q: q.trim(), a: r, ver: false }]); setTexto(''); };
  useEffect(() => { const c = charla.current; if (c) c.scrollTop = c.scrollHeight; }, [turnos]);
  const ultimo = turnos[turnos.length - 1], ideas = ultimo?.a.sugerencias ?? ['¿Qué hago ahora?', ...(a?.sugerencias ?? [])].filter(q => !turnos.some(t => t.q === q)).slice(0, 4);
  return <section className={'ayudante' + (abierto ? ' abierto' : '')} aria-label="Ayudante del experimento">
    <button type="button" className="ayudante-cab" aria-expanded={abierto} onClick={() => abierto ? setAbierto(false) : abrir()}><b>Ayudante del experimento</b><small>{abierto ? 'Cerrar' : 'Preguntale qué hacer o por qué pasa'}</small></button>
    {abierto && <div className="ayudante-cuerpo">
      <div className="charla" ref={charla} role="log" aria-live="polite" tabIndex={0} aria-label="Conversación">
        {!turnos.length && <div className="globo"><p>Sé sobre este experimento y nada más. Preguntame con tus palabras o elegí una pregunta.</p></div>}
        {falla && <p className="aviso">No se pudieron cargar las preguntas de este experimento. Igual puedo ayudarte con los pasos.</p>}
        {turnos.map((t, i) => <div key={i} className="turno"><p className="mia"><span className="oculto">Preguntaste: </span>{t.q}</p><div className="globo">{t.a.tipo === 'pista' && <b className="rotulo">Pista</b>}<Md>{t.a.r}</Md>{t.a.mas && (t.ver ? <div className="revelada"><b className="rotulo">Respuesta</b><Md>{t.a.mas}</Md></div> : <button type="button" className="boton suave" onClick={() => setTurnos(l => l.map((x, j) => j === i ? { ...x, ver: true } : x))}>Ver la respuesta</button>)}</div></div>)}
      </div>
      <div className="ideas-ayudante" role="group" aria-label="Preguntas sugeridas">{ideas.map(q => <button key={q} type="button" onClick={() => preguntar(q)}>{q}</button>)}</div>
      <form onSubmit={q => { q.preventDefault(); preguntar(texto); }}><label className="oculto" htmlFor="pregunta-ayudante">Tu pregunta sobre este experimento</label><input id="pregunta-ayudante" value={texto} maxLength={160} autoComplete="off" placeholder="Escribí tu pregunta" onChange={q => setTexto(q.target.value)} /><button className="boton" disabled={!a || !texto.trim()}>Preguntar</button></form>
      <p className="nota">Busca por palabras clave en textos escritos para este experimento. Lo que escribas no se guarda ni se envía.</p>
    </div>}
  </section>;
}
