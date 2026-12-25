import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { caseroPorId, CASEROS, DibujoCasero } from '../content/caseros';
import { porId } from '../lab/catalogo';
import { NOMBRE_GRADO } from '../lab/tipos';
import { useTitulo } from '../ui';
/** Negrita y cursiva mínimas dentro de los textos. */
const Rico = ({ t }: { t: string }) => <>{t.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((p, i) => p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('*') ? <i key={i}>{p.slice(1, -1)}</i> : p)}</>;

export default function Caseros() { const { id } = useParams(); return id ? <Uno id={id} key={id} /> : <Lista />; }
function Lista() {
  useTitulo('Experimentos caseros'); const [p, setP] = useSearchParams(), g = p.get('grado') ?? '', l = CASEROS.filter(c => !g || c.grados.includes(g as any));
  return <><div className="titulo"><h1>Experimentos caseros</h1><p>Paso a paso, con cosas que suele haber en casa. Ninguno usa fuego, enchufes ni productos de limpieza.</p></div>
    <div className="filtros"><select aria-label="Grado" value={g} onChange={e => setP(e.target.value ? { grado: e.target.value } : {}, { replace: true })}><option value="">Todos los grados</option>{['7', '8', '9', 'E1', 'E2'].map(x => <option key={x} value={x}>{NOMBRE_GRADO[x]}</option>)}</select></div>
    <div className="tarjetas">{l.map(c => <Link key={c.id} className="tarjeta" to={'/caseros/' + c.id}><DibujoCasero c={c} /><div className="cuerpo"><h3>{c.t}</h3><p>{c.pregunta}</p><div className="chips">{c.grados.map(x => <span key={x} className="chip">{NOMBRE_GRADO[x]}</span>)}<span className="chip suave">Armarlo: {c.armar}</span></div></div></Link>)}</div></>;
}
function Uno({ id }: { id: string }) {
  const c = caseroPorId(id); useTitulo(c?.t ?? 'Experimento casero'); const [hechos, setHechos] = useState<number[]>([]);
  if (!c) return <div className="titulo"><h1>No encontramos ese experimento</h1><p><Link to="/caseros">Ver todos los experimentos caseros</Link></p></div>;
  const e = porId(c.exp), marca = (i: number) => setHechos(h => h.includes(i) ? h.filter(x => x !== i) : [...h, i]);
  return <article className="casero pila"><header className="casero-cab"><DibujoCasero c={c} /><div><p className="migas"><Link to="/caseros">Experimentos caseros</Link></p><h1>{c.t}</h1><p className="pregunta">{c.pregunta}</p><p className="chips">{c.grados.map(x => <span key={x} className="chip">{NOMBRE_GRADO[x]}</span>)}</p><p><b>Armarlo:</b> {c.armar}. <b>Observar:</b> {c.medir}.</p><p className="no-imprimir"><button className="boton suave" onClick={() => print()}>Imprimir la guía</button></p></div></header>
    <div className="aviso alerta"><b>Cuidado.</b> <Rico t={c.cuidado} />{c.adulto && <> <b>{c.adulto}</b></>}</div>
    <section className="panel"><h2>Qué necesitás</h2><ul>{c.materiales.map(m => <li key={m}>{m}</li>)}</ul></section>
    <section className="panel"><div className="entre"><h2>Paso a paso</h2><p className="nota no-imprimir" role="status">{hechos.length} de {c.pasos.length} hechos</p></div><ol className="pasos-casa">{c.pasos.map((x, i) => <li key={i} className={hechos.includes(i) ? 'hecho' : ''}><label><input type="checkbox" checked={hechos.includes(i)} onChange={() => marca(i)} aria-label={`Paso ${i + 1} hecho`} /><span className="num" aria-hidden>{i + 1}</span><span><Rico t={x} /></span></label></li>)}</ol></section>
    <section className="panel"><h2>Anotá tus datos</h2><div className="tabla-casa"><table><thead><tr>{c.tabla.map(x => <th key={x}>{x}</th>)}</tr></thead><tbody>{[0, 1, 2, 3, 4].map(i => <tr key={i}>{c.tabla.map(x => <td key={x}>&nbsp;</td>)}</tr>)}</tbody></table></div><p className="nota">Copiala en tu cuaderno o imprimí la guía.</p></section>
    <details className="panel"><summary><b>¿Por qué pasa?</b> Abrilo después de probar</summary><p><Rico t={c.porque} /></p></details>
    <section className="panel"><h2>Si no te sale</h2><dl className="fallas">{c.problemas.map(([a, b]) => <div key={a}><dt>{a}</dt><dd><Rico t={b} /></dd></div>)}</dl></section>
    {e && <Link className="puerta no-imprimir" to={'/laboratorio/' + e.id}><b>Compará con el laboratorio virtual</b><span>{e.titulo}</span></Link>}</article>;
}
