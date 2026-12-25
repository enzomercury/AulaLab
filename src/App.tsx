import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api, ES_DEMO } from './lib/api';
import { useSesion } from './lib/sesion';
import { Avatar, colorDe, Ico, type NombreIcono } from './iconos';
import type { Curso } from './lib/tipos';
import { Cargando, useDatos } from './ui';
import Inicio from './pages/Inicio';

const Muro = lazy(() => import('./pages/Muro')), Clase = lazy(() => import('./pages/Clase'));

const Laboratorio = lazy(() => import('./pages/Laboratorio')), Experimento = lazy(() => import('./pages/Experimento')), Mesa = lazy(() => import('./pages/Mesa')), Lab3D = lazy(() => import('./pages/Laboratorio3D')), Caseros = lazy(() => import('./pages/Caseros')), Proyectos = lazy(() => import('./pages/Proyectos')), Taller = lazy(() => import('./pages/Taller')), Recursos = lazy(() => import('./pages/Recursos'));
const Biblioteca = lazy(() => import('./pages/Biblioteca')), Tabla = lazy(() => import('./pages/TablaPeriodica')), Programas = lazy(() => import('./pages/Programas')), Buscar = lazy(() => import('./pages/Buscar'));
const cuenta = () => import('./pages/Cuenta');
const Ingresar = lazy(() => cuenta().then(m => ({ default: m.Ingresar }))), Registro = lazy(() => cuenta().then(m => ({ default: m.Registro }))), Clave = lazy(() => cuenta().then(m => ({ default: m.Clave }))), Perfil = lazy(() => cuenta().then(m => ({ default: m.Perfil })));
const Privacidad = lazy(() => import('./pages/Privacidad')), Condiciones = lazy(() => import('./pages/Privacidad').then(m => ({ default: m.Condiciones }))), Autorizacion = lazy(() => import('./pages/Autorizacion')), Ayuda = lazy(() => import('./pages/Ayuda')), Cuaderno = lazy(() => import('./pages/Cuaderno')), Registro1 = lazy(() => import('./pages/Cuaderno').then(m => ({ default: m.Entrada })));
const Aulas = lazy(() => import('./pages/Aulas')), Aula = lazy(() => import('./pages/aula/Aula')), Admin = lazy(() => import('./pages/Admin'));

class Limite extends Component<{ children: ReactNode; k: string }, { e: Error | null }> {
  state = { e: null as Error | null };
  static getDerivedStateFromError(e: Error) { return { e }; }
  componentDidUpdate(p: { k: string }) { if (p.k !== this.props.k && this.state.e) this.setState({ e: null }); }
  render() { return this.state.e ? <div className="panel"><h1>Esta página falló</h1><p>Lo que guardaste no se perdió. Recargá; si sigue pasando, avisá a quien administra el sitio con este mensaje:</p><p className="formula">{this.state.e.message}</p><div className="fila"><button className="boton" onClick={() => location.reload()}>Recargar</button><Link className="boton suave" to="/">Ir al inicio</Link></div></div> : this.props.children; }
}
export function ConSesion({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { perfil, cargando, error } = useSesion(), l = useLocation();
  if (cargando) return <Cargando t={ES_DEMO ? 'Preparando la base de demostración en tu dispositivo. La primera vez descarga unos 16 MB…' : 'Verificando tu sesión…'} />;
  if (error) return <p className="aviso mal">{error}</p>;
  if (!perfil) return <Navigate to={'/ingresar?volver=' + encodeURIComponent(l.pathname + l.search)} replace />;
  if (admin && perfil.role !== 'admin') return <p className="aviso mal">Esta sección es solo para administración.</p>;
  return children;
}
function Tema() {
  const osc = () => document.documentElement.dataset.tema === 'oscuro', [o, setO] = useState(osc);
  return <button className="icono" aria-label={o ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'} onClick={() => { const t = o ? 'claro' : 'oscuro'; document.documentElement.dataset.tema = t; try { localStorage.setItem('aulalab-tema', t); } catch { /* sin almacenamiento */ } setO(!o); }}>
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="7.500" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M10 2.500a7.500 7.500 0 0 1 0 15z" fill="currentColor" /></svg></button>;
}
export const Logo = () => <svg viewBox="0 0 64 64" aria-hidden><path d="M17.500 40h29l6 10.200A2.500 2.500 0 0 1 50.300 54H13.700a2.500 2.500 0 0 1-2.200-3.800z" fill="var(--cromato)" /><path d="M25 8h14M28 8v15L11.500 50.200A2.500 2.500 0 0 0 13.700 54h36.600a2.500 2.500 0 0 0 2.200-3.800L36 23V8M17.500 40h29" fill="none" stroke="var(--sulfato)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

const Enlace = ({ a, n, children, fin }: { a: string; n: NombreIcono; children: string; fin?: boolean }) => <NavLink to={a} end={fin} className={({ isActive }) => isActive || (a === '/recursos' && location.pathname.startsWith('/proyectos')) ? 'active' : ''}><Ico n={n} /><span>{children}</span></NavLink>;
function MisAulas({ yo, ruta }: { yo: string; ruta: string }) {
  const d = useDatos(async () => (await api()).leer<Curso>('courses', { eq: { archived: false }, orden: 'title' }), [yo, ruta]);
  return d.datos?.length ? <div className="lateral-aulas"><h2>Mis aulas</h2>{d.datos.slice(0, 12).map(c => <NavLink key={c.id} to={'/aulas/' + c.id}><span className="cuadro" style={{ background: colorDe(c.id) }} aria-hidden>{c.title[0]}</span><span>{c.title}</span></NavLink>)}</div> : null;
}
/** Con sesión previa se espera el perfil antes de mostrar la portada pública, para que no parpadee. */
const teniaSesion = () => { try { return Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k) || k === 'aulalab-demo-sesion'); } catch { return false; } };
function Raiz() { const { perfil, cargando } = useSesion(), [t] = useState(teniaSesion); return perfil ? <Muro /> : cargando && t ? <Cargando /> : <Inicio />; }

export function App() {
  const { perfil } = useSesion(), l = useLocation(), nav = useNavigate(), [menu, setMenu] = useState(false), exp = /^\/laboratorio\/./.test(l.pathname);
  useEffect(() => { setMenu(false); if (!l.hash) scrollTo(0, 0); }, [l.pathname]); // eslint-disable-line
  useEffect(() => { if (!menu) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [menu]);
  return <><a className="saltar" href="#contenido">Saltar al contenido</a>
    {ES_DEMO && <div className="franja">Modo demostración: los datos son ficticios y quedan solo en este navegador. <Link to="/ayuda#demo">Cómo funciona</Link></div>}
    <header className="cabezal"><div><Link to="/" className="marca-sitio"><Logo />AulaLab</Link>
      <form className="busca-cab" role="search" onSubmit={e => { e.preventDefault(); nav('/buscar?q=' + encodeURIComponent(String(new FormData(e.currentTarget).get('q') ?? ''))); }}><Ico n="lupa" t={19} /><input name="q" type="search" aria-label="Buscar en AulaLab" placeholder="Buscar experimentos, conceptos, sustancias…" /></form>
      <div className="acciones"><Link className="icono solo-chico" to="/buscar" aria-label="Buscar"><Ico n="lupa" /></Link><Tema />
        {perfil ? <Link className="yo" to="/perfil" aria-label="Mi cuenta" title="Mi cuenta"><Avatar id={perfil.id} n={perfil.display_name} t={38} /></Link> : <Link className="boton fuerte" to="/ingresar">Ingresar</Link>}</div></div></header>
    <div className={'marco' + (exp ? ' angosto' : '')}>
    <nav id="menu" className={'lateral' + (menu ? ' abierto' : '')} aria-label="Principal"><Enlace a="/" n="inicio" fin>Inicio</Enlace><Enlace a="/laboratorio" n="matraz">Laboratorio</Enlace><Enlace a="/caseros" n="gota">Para hacer en casa</Enlace><Enlace a="/recursos" n="carpeta">Recursos</Enlace><Enlace a="/aulas" n="aulas" fin>Aulas</Enlace><Enlace a="/cuaderno" n="cuaderno">Cuaderno</Enlace><Enlace a="/biblioteca" n="libro">Biblioteca</Enlace><Enlace a="/tabla-periodica" n="tabla">Tabla periódica</Enlace><Enlace a="/programas" n="mapa">Programas</Enlace>{!perfil && <Enlace a="/clase" n="personas">Entrar con código</Enlace>}{perfil?.role === 'admin' && <Enlace a="/admin" n="escudo">Administración</Enlace>}<Enlace a="/ayuda" n="ayuda">Ayuda</Enlace>
      {perfil && <MisAulas yo={perfil.id} ruta={l.pathname.split('/').slice(0, 3).join('/')} />}</nav>
    <main id="contenido" tabIndex={-1}><Limite k={l.pathname}><Suspense fallback={<Cargando />}><Routes>
      <Route path="/" element={<Raiz />} /><Route path="/clase/:codigo?" element={<Clase />} /><Route path="/laboratorio" element={<Laboratorio />} /><Route path="/laboratorio/mesa" element={<Mesa />} /><Route path="/laboratorio/3d" element={<Lab3D />} /><Route path="/laboratorio/:id" element={<Experimento />} /><Route path="/caseros/:id?" element={<Caseros />} /><Route path="/proyectos/taller/:id?" element={<Taller />} /><Route path="/proyectos/:id?" element={<Proyectos />} /><Route path="/recursos/:prog?/:nuc?/:cont?" element={<Recursos />} />
      <Route path="/biblioteca/:sec?/:id?" element={<Biblioteca />} /><Route path="/tabla-periodica" element={<Tabla />} /><Route path="/programas/:id?" element={<Programas />} /><Route path="/buscar" element={<Buscar />} />
      <Route path="/ingresar" element={<Ingresar />} /><Route path="/registro" element={<Registro />} /><Route path="/clave" element={<Clave />} /><Route path="/privacidad" element={<Privacidad />} /><Route path="/condiciones" element={<Condiciones />} /><Route path="/autorizacion" element={<Autorizacion />} /><Route path="/ayuda" element={<Ayuda />} />
      <Route path="/perfil" element={<ConSesion><Perfil /></ConSesion>} /><Route path="/cuaderno" element={<ConSesion><Cuaderno /></ConSesion>} /><Route path="/cuaderno/:id" element={<ConSesion><Registro1 /></ConSesion>} />
      <Route path="/aulas" element={<ConSesion><Aulas /></ConSesion>} /><Route path="/aulas/:id/:tab?/:sub?" element={<ConSesion><Aula /></ConSesion>} /><Route path="/admin" element={<ConSesion admin><Admin /></ConSesion>} />
      <Route path="*" element={<div className="titulo"><h1>No encontramos esa página</h1><p>Puede que el enlace esté mal escrito. Probá desde el <Link to="/laboratorio">laboratorio</Link> o el <Link to="/buscar">buscador</Link>.</p></div>} />
    </Routes></Suspense></Limite></main></div>
    <footer className="pie"><div><Link to="/ayuda">Ayuda y manuales</Link><Link to="/programas">Matriz curricular</Link><Link to="/condiciones">Condiciones de uso</Link><Link to="/privacidad">Privacidad</Link><span className="credito">Desarrollado por: <a href="https://erdevs.com" target="_blank" rel="noopener">erdevs.com</a></span></div></footer>
    <div className="barra-movil"><NavLink to="/" end><Ico n="inicio" />Inicio</NavLink><NavLink to="/laboratorio"><Ico n="matraz" />Laboratorio</NavLink><NavLink to="/aulas"><Ico n="aulas" />Aulas</NavLink>{perfil ? <NavLink to="/cuaderno"><Ico n="cuaderno" />Cuaderno</NavLink> : <NavLink to="/clase"><Ico n="personas" />Código</NavLink>}<button aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}><Ico n="lista" />Menú</button></div></>;
}
/** Experimentos deshabilitados por administración. En demo sin sesión no descarga la base. */
export function useDeshabilitados() {
  const { perfil } = useSesion(), [d, setD] = useState<Record<string, string>>({});
  useEffect(() => { if (ES_DEMO && !perfil) return; api().then(b => b.leer<any>('experiment_flags')).then(f => setD(Object.fromEntries(f.filter(x => !x.enabled).map(x => [x.experiment_id, x.note || 'Deshabilitado por administración.'])))).catch(() => {}); }, [perfil]);
  return d;
}
