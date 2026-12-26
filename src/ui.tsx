import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
export { urlSegura } from './lib/url';

/** Markdown mínimo que produce elementos React: nunca inserta HTML de las personas usuarias. */
function linea(t: string): ReactNode[] {
  const r: ReactNode[] = [], re = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)|(https?:\/\/[^\s<]+[^\s<.,;:)])/g; let i = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > i) r.push(t.slice(i, m.index));
    r.push(m[1] ? <strong key={i}>{linea(m[1])}</strong> : m[2] ? <em key={i}>{linea(m[2])}</em> : m[3] ? <code key={i}>{m[3]}</code>
      : m[4] ? (m[5].startsWith('/') ? <Link key={i} to={m[5]}>{m[4]}</Link> : <a key={i} href={m[5]} target="_blank" rel="noopener noreferrer nofollow">{m[4]}</a>)
        : <a key={i} href={m[6]} target="_blank" rel="noopener noreferrer nofollow">{m[6]}</a>);
    i = m.index + m[0].length;
  }
  if (i < t.length) r.push(t.slice(i)); return r;
}
/** Negrita y cursiva mínimas dentro de los textos. */
export const Rico = ({ t }: { t: string }) => <>{t.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((p, i) => p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('*') ? <i key={i}>{p.slice(1, -1)}</i> : p)}</>;
export function Md({ children }: { children: string }) {
  const out: ReactNode[] = [], ls = (children ?? '').split('\n'); let i = 0;
  while (i < ls.length) {
    const l = ls[i];
    if (!l.trim()) { i++; continue; }
    const h = /^(#{1,4})\s+(.*)/.exec(l);
    if (h) { const N = (['h3', 'h3', 'h4', 'h5'] as const)[h[1].length - 1]; out.push(<N key={i}>{linea(h[2])}</N>); i++; continue; }
    const ul = /^\s*[-*]\s+/, ol = /^\s*\d+[.)]\s+/, q = /^>\s?/;
    const junta = (re: RegExp) => { const x: string[] = []; while (i < ls.length && re.test(ls[i])) x.push(ls[i++].replace(re, '')); return x; };
    const k = i;
    if (ul.test(l)) out.push(<ul key={k}>{junta(ul).map((x, j) => <li key={j}>{linea(x)}</li>)}</ul>);
    else if (ol.test(l)) out.push(<ol key={k}>{junta(ol).map((x, j) => <li key={j}>{linea(x)}</li>)}</ol>);
    else if (q.test(l)) out.push(<blockquote key={k}>{junta(q).map((x, j) => <p key={j}>{linea(x)}</p>)}</blockquote>);
    else if (/^\|.*\|/.test(l)) { const f = junta(/^(?=\|)/).filter(x => !/^\|[\s:|-]+\|$/.test(x)).map(x => x.trim().slice(1, -1).split('|').map(c => c.trim())); out.push(<div key={k} className="tabla"><table><thead><tr>{f[0].map((c, j) => <th key={j}>{linea(c)}</th>)}</tr></thead><tbody>{f.slice(1).map((r, j) => <tr key={j}>{r.map((c, n) => <td key={n}>{linea(c)}</td>)}</tr>)}</tbody></table></div>); }
    else { const x: string[] = []; while (i < ls.length && ls[i].trim() && !/^(#{1,4}\s|\s*[-*]\s|\s*\d+[.)]\s|>|\|)/.test(ls[i]) || !x.length) x.push(ls[i++]); out.push(<p key={k}>{x.map((y, j) => <Fragment key={j}>{j > 0 && <br />}{linea(y)}</Fragment>)}</p>); }
  }
  return <div className="md">{out}</div>;
}

export function useTitulo(t: string) { useEffect(() => { document.title = t ? `${t} · AulaLab` : 'AulaLab · Laboratorio y aula de ciencias'; }, [t]); }
/** Carga asíncrona con error visible y recarga manual. */
export function useDatos<T>(f: () => Promise<T>, deps: unknown[]) {
  const [datos, setD] = useState<T | null>(null), [error, setE] = useState(''), [cargando, setC] = useState(true), n = useRef(0);
  const cargar = useCallback(async () => { const k = ++n.current; try { const r = await f(); if (k === n.current) { setD(r); setE(''); } } catch (e: any) { if (k === n.current) setE(e.message ?? String(e)); } if (k === n.current) setC(false); }, deps); // eslint-disable-line
  useEffect(() => { setC(true); cargar(); }, [cargar]);
  return { datos, error, cargando, recargar: cargar };
}
/** Envuelve una acción: evita doble envío y muestra el error donde ocurrió. */
export function useAccion() {
  const [ocupado, setO] = useState(false), [error, setE] = useState(''), [ok, setOk] = useState('');
  const correr = async (f: () => Promise<unknown>, listo = '') => { if (ocupado) return false; setO(true); setE(''); setOk(''); try { await f(); setOk(listo); return true; } catch (e: any) { setE(e.message ?? String(e)); return false; } finally { setO(false); } };
  return { ocupado, error, ok, correr, avisos: <div aria-live="polite">{error && <p className="aviso mal">{error}</p>}{ok && <p className="aviso ok">{ok}</p>}</div> };
}
export const Cargando = ({ t = 'Cargando…' }: { t?: string }) => <p className="cargando" role="status"><span className="gota" aria-hidden />{t}</p>;
export const Vacio = ({ children }: { children: ReactNode }) => <div className="vacio">{children}</div>;
export function Campo({ l, ayuda, children }: { l: string; ayuda?: ReactNode; children: (id: string) => ReactNode }) { const id = useId(); return <div className="campo"><label htmlFor={id}>{l}</label>{children(id)}{ayuda && <small>{ayuda}</small>}</div>; }
export function Modal({ abierto, cerrar, titulo, children }: { abierto: boolean; cerrar: () => void; titulo: string; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current; if (!d) return; if (abierto && !d.open) d.showModal(); if (!abierto && d.open) d.close(); }, [abierto]);
  return <dialog ref={r} onClose={cerrar} aria-label={titulo}>{abierto && <><header><h2>{titulo}</h2><button className="icono" onClick={cerrar} aria-label="Cerrar">✕</button></header>{children}</>}</dialog>;
}
export function Confirmar({ children, pregunta, si, hacer, clase = 'texto peligro' }: { children: ReactNode; pregunta: string; si: string; hacer: () => Promise<unknown> | void; clase?: string }) {
  const [a, setA] = useState(false), x = useAccion();
  return <><button type="button" className={clase} onClick={() => setA(true)}>{children}</button><Modal abierto={a} cerrar={() => setA(false)} titulo={si}><p>{pregunta}</p>{x.avisos}<div className="fila"><button type="button" className="boton peligro" disabled={x.ocupado} onClick={async () => { if (await x.correr(async () => { await hacer(); })) setA(false); }}>{si}</button><button type="button" className="boton suave" onClick={() => setA(false)}>Cancelar</button></div></Modal></>;
}
const f = (o: Intl.DateTimeFormatOptions) => (s: string | Date) => new Date(s).toLocaleString('es-UY', o);
export const fechaHora = f({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const fechaCorta = f({ day: 'numeric', month: 'short', year: 'numeric' });
/** Valor para <input type="datetime-local"> en hora local. */
export const paraInput = (s: string | null) => { if (!s) return ''; const d = new Date(s); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
export function descargar(nombre: string, texto: string, tipo = 'text/plain') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo + ';charset=utf-8' })); a.download = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
/** Separador `;` y coma decimal: así lo abre bien una planilla configurada en español. Neutraliza fórmulas en textos. */
/** Lo que queda escrito en el equipo: mediciones, taller y etapas de proyectos. */
export const limpiarBorradores = () => { for (const k of Object.keys(localStorage)) if (k.startsWith('aulalab-exp-') || k === 'aulalab-taller' || k === 'aulalab-proyectos') localStorage.removeItem(k); for (const k of Object.keys(sessionStorage)) if (k.startsWith('aulalab-entrega-')) sessionStorage.removeItem(k); };
export const aCSV = (filas: unknown[][]) => '\ufeff' + filas.map(r => r.map(c => { let s = typeof c === 'number' ? String(c).replace('.', ',') : String(c ?? ''); if (typeof c !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n');
export const sinTildes = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080));
