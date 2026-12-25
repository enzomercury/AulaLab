import { useState } from 'react';
import { Link } from 'react-router-dom';
import { insignia, Medalla } from '../content/insignias';
import { Ico, type NombreIcono } from '../iconos';
import { PedirCodigo } from './PedirCodigo';
import { CATALOGO, porId } from '../lab/catalogo';
import { Muestra } from '../lab/Muestra';
import { ControlUI } from '../lab/SimShell';
import { lectura, NOMBRE_GRADO } from '../lab/tipos';
import { useTitulo } from '../ui';
export const Tarjeta = ({ e, nota }: { e: (typeof CATALOGO)[number]; nota?: string }) => <Link className="tarjeta" to={'/laboratorio/' + e.id}><Muestra e={e} /><div className="cuerpo"><h3>{e.titulo}</h3><p>{e.pregunta}</p>{nota && <p className="aviso mal">{nota}</p>}<div className="chips">{e.grados.map(g => <span key={g} className="chip">{NOMBRE_GRADO[g]}</span>)}</div></div></Link>;
const GRADO_C: Record<string, string> = { '7': '#0a5fa3', '8': '#1b7f5c', '9': '#a3156b', E1: '#6741b8', E2: '#b3401c', E3: '#0b6e7a' };
const CAJAS: { t: string; d: string; u: string; c: string; n: NombreIcono }[] = [
  { t: 'Laboratorio virtual', d: `${CATALOGO.length} experimentos que responden a lo que cambiás.`, u: '/laboratorio', c: '#0a5fa3', n: 'matraz' },
  { t: 'Laboratorios 3D', d: 'Química, Física y Biología, con misiones para resolver.', u: '/laboratorio/3d', c: '#6741b8', n: 'cubo' },
  { t: 'Para hacer en casa', d: 'Experimentos caseros paso a paso, seguros y con cosas comunes.', u: '/caseros', c: '#0b6e7a', n: 'gota' },
  { t: 'Recursos', d: 'Proyectos y fichas de estudio de cada programa, para leer o guardar en PDF.', u: '/recursos', c: '#8a2f6b', n: 'carpeta' },
  { t: 'Mesa libre', d: 'Combiná reactivos y mirá qué pasa, sin riesgos.', u: '/laboratorio/mesa', c: '#b3401c', n: 'mesa' },
  { t: 'Biblioteca', d: 'Conceptos, sustancias, instrumentos y sus fuentes.', u: '/biblioteca', c: '#1b7f5c', n: 'libro' },
];
export default function Inicio() {
  useTitulo(''); const t = porId('titulacion')!, [v, setV] = useState<Record<string, any>>({ ac: t.controles[0].def, inc: t.controles[1].def, Vb: 18 });
  const c = t.calc(v, 0), vb = t.controles.find(x => x.k === 'Vb')!, set = (k: string, x: any) => setV(o => ({ ...o, [k]: x }));
  return <>
    <section className="portada"><div className="texto-p"><h1>Medí, equivocate y <em>volvé a medir.</em></h1><p className="bajada">Laboratorio virtual, aulas y biblioteca de Física y Química para la secundaria uruguaya, de 7.º a 3.º de EMS.</p>
      <div className="fila"><Link className="boton fuerte" to="/laboratorio">Entrar al laboratorio</Link><Link className="boton claro" to="/aulas">Ir a mis aulas</Link></div></div>
      <div className="demo-viva"><t.Escena v={v} t={0} c={c} set={set} andando={false} /><div className="pie-demo"><p><b>Probá acá:</b> agregá la base de a poco y buscá el cambio de color. pH <b style={{ fontFamily: 'var(--mono)' }}>{lectura(c.pH, 0.01)}</b></p><ControlUI c={vb} v={v.Vb} set={x => set('Vb', x)} /></div></div></section>
    <section className="con-codigo"><div><h2>¿Tu docente te dio un código?</h2><p>Entrá a la clase sin registrarte: ves los materiales y usás el laboratorio. No te pedimos ningún dato.</p></div><PedirCodigo /></section>
    <section className="cajas" aria-label="Secciones">{CAJAS.map(k => <Link key={k.u} to={k.u} style={{ background: k.c }}><Ico n={k.n} t={40} /><b>{k.t}</b><span>{k.d}</span></Link>)}</section>
    <section className="pila"><h2>Elegí tu grado</h2><div className="grados">{(['7', '8', '9', 'E1', 'E2', 'E3'] as const).map(g => <Link key={g} to={'/laboratorio?grado=' + g} style={{ borderTopColor: GRADO_C[g] }}><b>{NOMBRE_GRADO[g]}</b><span>{CATALOGO.filter(e => e.grados.includes(g)).length} experimentos</span></Link>)}</div></section>
    <section className="pila"><div className="entre"><h2>Para empezar</h2><Link to="/laboratorio">Ver los {CATALOGO.length} experimentos</Link></div><div className="tarjetas">{['densidad', 'pista-energia', 'mezcla-luces', 'serie-paralelo', 'modelo-particulas', 'leyes-kepler', 'cromatografia', 'fases-luna'].map(i => <Tarjeta key={i} e={porId(i)!} />)}</div></section>
    <section className="tarj franja-ins"><div className="pila"><h2>Insignias que reconocen cómo trabajás</h2><p>Una buena pregunta, una medición cuidada, animarse a corregir un error. Las entrega tu docente. No suman puntos ni arman un ranking.</p></div><div className="medallero">{['buena-pregunta', 'medicion-precisa', 'aprendi-del-error', 'trabajo-en-equipo'].map(i => <span key={i}><Medalla id={i} t={76} /><small>{insignia(i)!.n}</small></span>)}</div></section>
    <section className="dos"><div className="tarj"><h2>Si enseñás</h2><p>Armá aulas por grupo, asigná un experimento, recibí informes y devolvé con rúbrica. O compartí los materiales con un código de visita, sin que nadie se registre.</p><p><Link to="/ayuda#docente">Manual docente</Link> · <Link to="/programas">Matriz curricular</Link></p></div>
      <div className="tarj"><h2>Si estudiás</h2><p>Registrá mediciones, compará tu hipótesis con los datos y armá tu informe. Las simulaciones funcionan sin cuenta.</p><p><Link to="/ayuda#estudiante">Manual estudiantil</Link> · <Link to="/laboratorio/mesa">Mesa de laboratorio libre</Link></p></div></section></>;
}
