import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATALOGO, porId } from '../lab/catalogo';
import { Muestra } from '../lab/Muestra';
import { ControlUI } from '../lab/SimShell';
import { lectura, NOMBRE_GRADO } from '../lab/tipos';
import { useTitulo } from '../ui';
export const Tarjeta = ({ e, nota }: { e: (typeof CATALOGO)[number]; nota?: string }) => <Link className="tarjeta" to={'/laboratorio/' + e.id}><Muestra e={e} /><div className="cuerpo"><h3>{e.titulo}</h3><p>{e.pregunta}</p>{nota && <p className="aviso mal">{nota}</p>}<div className="chips">{e.grados.map(g => <span key={g} className="chip">{NOMBRE_GRADO[g]}</span>)}</div></div></Link>;
export default function Inicio() {
  useTitulo(''); const nav = useNavigate(), t = porId('titulacion')!, [v, setV] = useState<Record<string, any>>({ ac: t.controles[0].def, inc: t.controles[1].def, Vb: 18 }), [q, setQ] = useState('');
  const c = t.calc(v, 0), vb = t.controles.find(x => x.k === 'Vb')!, set = (k: string, x: any) => setV(o => ({ ...o, [k]: x }));
  return <>
    <section className="portada"><div className="texto-p"><h1>Medí, equivocate y volvé a medir.</h1><p className="bajada">Laboratorio virtual, aulas y biblioteca de Física y Química para la secundaria uruguaya, de 7.º a 3.º de EMS.</p>
      <div className="fila"><Link className="boton fuerte" to="/laboratorio">Entrar al laboratorio</Link><Link className="boton suave" to="/aulas">Ir a mis aulas</Link></div>
      <form className="buscador" role="search" onSubmit={e => { e.preventDefault(); nav('/buscar?q=' + encodeURIComponent(q)); }}><input type="search" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar en AulaLab" placeholder="Densidad, NaCl, pipeta, ley de Ohm…" /><button className="boton suave">Buscar</button></form></div>
      <div className="demo-viva"><t.Escena v={v} t={0} c={c} set={set} andando={false} /><div className="pie-demo"><p><b>Probá acá:</b> agregá la base de a poco y buscá el cambio de color. pH <b style={{ fontFamily: 'var(--mono)' }}>{lectura(c.pH, 0.01)}</b></p><ControlUI c={vb} v={v.Vb} set={x => set('Vb', x)} /></div></div></section>
    <section className="pila"><h2>Elegí tu grado</h2><div className="grados">{(['7', '8', '9', 'E1', 'E2', 'E3'] as const).map(g => <Link key={g} to={'/laboratorio?grado=' + g}><b>{NOMBRE_GRADO[g]}</b><span>{CATALOGO.filter(e => e.grados.includes(g)).length} experimentos</span></Link>)}</div></section>
    <section className="pila"><div className="entre"><h2>Para empezar</h2><Link to="/laboratorio">Ver los {CATALOGO.length} experimentos</Link></div><div className="tarjetas">{['densidad', 'pista-energia', 'mezcla-luces', 'serie-paralelo', 'modelo-particulas', 'leyes-kepler', 'cromatografia', 'fases-luna'].map(i => <Tarjeta key={i} e={porId(i)!} />)}</div></section>
    <section className="dos"><div className="pila"><h2>Si enseñás</h2><p>Armá aulas por grupo, asigná un experimento, recibí informes y devolvé con rúbrica. Cada simulación está vinculada a la unidad del programa que la pide.</p><p><Link to="/ayuda#docente">Manual docente</Link> · <Link to="/programas">Matriz curricular</Link></p></div>
      <div className="pila"><h2>Si estudiás</h2><p>Registrá mediciones, compará tu hipótesis con los datos y guardá todo en tu cuaderno científico. Las simulaciones funcionan sin cuenta.</p><p><Link to="/ayuda#estudiante">Manual estudiantil</Link> · <Link to="/laboratorio/mesa">Mesa de laboratorio libre</Link></p></div></section></>;
}
