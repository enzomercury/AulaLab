import { useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { CONCEPTOS } from '../content/conceptos';
import { FUENTES } from '../content/fuentes';
import { Dibujo, INSTRUMENTOS, instrumento } from '../content/instrumentos';
import { Picto, pictograma, PICTOGRAMAS } from '../content/pictogramas';
import { SUSTANCIAS } from '../content/sustancias';
import { CATALOGO, porId } from '../lab/catalogo';
import { NOMBRE_GRADO } from '../lab/tipos';
import { api, ES_DEMO } from '../lib/api';
import { useSesion } from '../lib/sesion';
import type { Articulo } from '../lib/tipos';
import { Cargando, Md, sinTildes, urlSegura, useDatos, useTitulo, Vacio } from '../ui';
const SEC: [string, string][] = [['instrumentos', 'Instrumentos'], ['sustancias', 'Sustancias'], ['pictogramas', 'Pictogramas de seguridad'], ['conceptos', 'Conceptos y fórmulas'], ['articulos', 'Artículos y recursos']];
export const Fuente = ({ id }: { id: string }) => <small>Fuente: {FUENTES[id]?.u ? <a href={FUENTES[id].u} target="_blank" rel="noopener noreferrer">{FUENTES[id].t}</a> : FUENTES[id]?.t}</small>;
const Exps = ({ ids }: { ids: string[] }) => ids.length ? <p>Experimentos: {ids.map((i, k) => <span key={i}>{k > 0 && ' · '}<Link to={'/laboratorio/' + i}>{porId(i)?.titulo}</Link></span>)}</p> : null;
const Filtro = ({ q, set, p }: { q: string; set: (s: string) => void; p: string }) => <input type="search" value={q} onChange={e => set(e.target.value)} placeholder={p} aria-label={p} style={{ maxWidth: 460 }} />;

function Instrumentos({ id }: { id?: string }) {
  const [q, setQ] = useState(''), i = id ? instrumento(id) : undefined;
  if (id && !i) return <Vacio>No tenemos ficha de ese instrumento.</Vacio>;
  if (i) { const ex = CATALOGO.filter(e => e.instrumentos.includes(i.id)).map(e => e.id); return <article className="detalle"><div className="panel grande"><Dibujo id={i.id} /></div><div className="pila"><p className="migas"><Link to="/biblioteca/instrumentos">Instrumentos</Link> / {i.cat}</p><h2>{i.n}</h2><dl><div><dt>Descripción</dt><dd>{i.d}</dd></div><div><dt>Para qué sirve</dt><dd>{i.fn}</dd></div><div><dt>Características</dt><dd>{i.car}</dd></div><div className="aviso alerta"><dt>Precauciones</dt><dd>{i.prec}</dd></div></dl><Exps ids={ex} /></div></article>; }
  return <><Filtro q={q} set={setQ} p="Buscar instrumento" />{[...new Set(INSTRUMENTOS.map(x => x.cat))].map(c => { const l = INSTRUMENTOS.filter(x => x.cat === c && sinTildes(x.n + x.fn).includes(sinTildes(q))); return l.length ? <section key={c} className="pila"><h2>{c}</h2><div className="instr">{l.map(x => <Link key={x.id} to={'/biblioteca/instrumentos/' + x.id}><Dibujo id={x.id} titulo="" />{x.n}</Link>)}</div></section> : null; })}</>;
}
function Sustancias({ id }: { id?: string }) {
  const [q, setQ] = useState(''), s = SUSTANCIAS.find(x => x.id === id);
  if (id && !s) return <Vacio>No tenemos ficha de esa sustancia.</Vacio>;
  if (s) return <article className="pila"><p className="migas"><Link to="/biblioteca/sustancias">Sustancias</Link></p><div className="entre"><h2>{s.n}</h2><span className="formula">{s.f}</span></div><div className="dos"><dl className="lecturas panel"><div><dt>Tipo</dt><dd>{s.tipo}</dd></div><div><dt>Masa molar</dt><dd>{s.M} g/mol</dd></div><div><dt>Densidad</dt><dd>{s.d}</dd></div><div><dt>Fusión</dt><dd>{s.tf}</dd></div><div><dt>Ebullición</dt><dd>{s.te}</dd></div></dl>
    <div className="pila"><p><b>Aspecto:</b> {s.asp}.</p><p><b>Usos:</b> {s.uso}</p>{s.sga.length ? <div className="fila">{s.sga.map(p => <Link key={p} to="/biblioteca/pictogramas" title={pictograma(p)?.n}><Picto id={p} /></Link>)}</div> : <p className="nota">Sin pictograma SGA en la presentación indicada.</p>}<p className="aviso alerta"><b>Precauciones:</b> {s.prec}</p><Exps ids={s.exps} /></div></div><Fuente id="pubchem" /><p className="nota">Ficha educativa. Antes de usar una sustancia real, leé la ficha de datos de seguridad del envase.</p></article>;
  const l = SUSTANCIAS.filter(x => sinTildes(x.n + ' ' + x.f + ' ' + x.tipo).includes(sinTildes(q)));
  return <><Filtro q={q} set={setQ} p="Nombre o fórmula" /><div className="tabla panel"><table><thead><tr><th>Sustancia</th><th>Fórmula</th><th>Tipo</th><th>Aspecto</th><th>Peligros</th></tr></thead><tbody>{l.map(x => <tr key={x.id}><td><Link to={'/biblioteca/sustancias/' + x.id}>{x.n}</Link></td><td className="n">{x.f}</td><td>{x.tipo}</td><td>{x.asp}</td><td><span className="fila" style={{ flexWrap: 'nowrap', gap: 4 }}>{x.sga.map(p => <Picto key={p} id={p} t={30} />)}</span></td></tr>)}</tbody></table></div></>;
}
const Pictogramas = () => <><p>El Sistema Globalmente Armonizado (SGA) usa nueve pictogramas. Indican un peligro, no una prohibición: hay que leer la etiqueta completa.</p><div className="tarjetas">{PICTOGRAMAS.map(p => <div key={p.id} className="panel"><Picto id={p.id} t={104} /><h3>{p.n} <small>{p.cod}</small></h3><p>{p.q}</p><p><b>Qué hacer:</b> {p.h}</p></div>)}</div><Fuente id="sga" /></>;
function Conceptos({ id }: { id?: string }) {
  const [q, setQ] = useState(id ? CONCEPTOS.find(c => c.id === id)?.n ?? '' : ''), [g, setG] = useState('');
  const l = CONCEPTOS.filter(c => (!g || c.g.includes(g)) && sinTildes(c.n + ' ' + c.d + ' ' + (c.f ?? '')).includes(sinTildes(q))).sort((a, b) => a.n.localeCompare(b.n, 'es'));
  return <><div className="filtros"><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Concepto o fórmula" aria-label="Buscar concepto" /><select aria-label="Grado" value={g} onChange={e => setG(e.target.value)}><option value="">Todos los grados</option>{['7', '8', '9', 'E1', 'E2', 'E3'].map(x => <option key={x} value={x}>{NOMBRE_GRADO[x]}</option>)}</select></div>
    {l.length ? <ul className="lista panel">{l.map(c => <li key={c.id} id={c.id}><div className="entre"><h3>{c.n}</h3><span className="chips">{c.g.map(x => <span key={x} className="chip">{NOMBRE_GRADO[x]}</span>)}</span></div><p>{c.d}</p>{c.f && <p className="formula">{c.f}</p>}{c.u && <p className="nota">Unidad: {c.u}</p>}<Exps ids={c.exps} /><Fuente id={c.src} /></li>)}</ul> : <Vacio>No hay conceptos con ese filtro.</Vacio>}</>;
}
function Articulos({ id }: { id?: string }) {
  const { perfil } = useSesion(), sinBase = ES_DEMO && !perfil, d = useDatos(async () => sinBase ? [] : (await api()).leer<Articulo>('library_articles', { eq: { published: true }, orden: 'title' }), [sinBase]);
  if (d.cargando) return <Cargando />; if (d.error) return <p className="aviso mal">{d.error}</p>;
  const a = d.datos!.find(x => x.id === id);
  if (a) return <article className="pila"><p className="migas"><Link to="/biblioteca/articulos">Artículos</Link></p><h2>{a.title}</h2><Md>{a.body}</Md>{urlSegura(a.url) && <p><a href={urlSegura(a.url)} target="_blank" rel="noopener noreferrer">Abrir el recurso</a></p>}<small>Procedencia: {a.source}</small></article>;
  return d.datos!.length ? <ul className="lista panel">{d.datos!.map(x => <li key={x.id}><h3><Link to={'/biblioteca/articulos/' + x.id}>{x.title}</Link></h3><small>{x.topic} · {x.grades.map(g => NOMBRE_GRADO[g]).join(', ')} · Procedencia: {x.source}</small></li>)}</ul> : <Vacio>Todavía no hay artículos publicados. La administración puede sumarlos desde su panel, siempre con la procedencia indicada.</Vacio>;
}
export default function Biblioteca() {
  const { sec = 'instrumentos', id } = useParams(); useTitulo(SEC.find(s => s[0] === sec)?.[1] ?? 'Biblioteca');
  return <>{!id && <div className="titulo"><h1>Biblioteca</h1><p>Instrumentos, sustancias, seguridad y conceptos, con la fuente de cada dato.</p></div>}<nav className="pestanas" aria-label="Secciones de la biblioteca">{SEC.map(([k, l]) => <NavLink key={k} to={'/biblioteca/' + k} className={k === sec ? 'active' : ''}>{l}</NavLink>)}</nav>
    {sec === 'instrumentos' ? <Instrumentos id={id} /> : sec === 'sustancias' ? <Sustancias id={id} /> : sec === 'pictogramas' ? <Pictogramas /> : sec === 'conceptos' ? <Conceptos key={id} id={id} /> : <Articulos id={id} />}</>;
}
