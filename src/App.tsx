import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api, ES_DEMO } from './lib/api';
import { useSesion } from './lib/sesion';
import { Cargando } from './ui';
import Inicio from './pages/Inicio';

const Laboratorio = lazy(() => import('./pages/Laboratorio')), Experimento = lazy(() => import('./pages/Experimento')), Mesa = lazy(() => import('./pages/Mesa')), Lab3D = lazy(() => import('./pages/Laboratorio3D'));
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
  const osc = () => (document.documentElement.dataset.tema ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro')) === 'oscuro', [o, setO] = useState(osc);
  return <button className="icono" aria-label={o ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'} onClick={() => { const t = o ? 'claro' : 'oscuro'; document.documentElement.dataset.tema = t; try { localStorage.setItem('aulalab-tema', t); } catch { /* sin almacenamiento */ } setO(!o); }}>
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="7.500" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M10 2.500a7.500 7.500 0 0 1 0 15z" fill="currentColor" /></svg></button>;
}
export const Logo = () => <svg viewBox="0 0 64 64" aria-hidden><path d="M17.500 40h29l6 10.200A2.500 2.500 0 0 1 50.300 54H13.700a2.500 2.500 0 0 1-2.200-3.800z" fill="var(--cromato)" /><path d="M25 8h14M28 8v15L11.500 50.200A2.500 2.500 0 0 0 13.700 54h36.600a2.500 2.500 0 0 0 2.200-3.800L36 23V8M17.500 40h29" fill="none" stroke="var(--sulfato)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function App() {
  const { perfil } = useSesion(), l = useLocation(), [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); if (!l.hash) scrollTo(0, 0); }, [l.pathname]); // eslint-disable-line
  return <><a className="saltar" href="#contenido">Saltar al contenido</a>
    {ES_DEMO && <div className="franja">Modo demostración: los datos son ficticios y quedan solo en este navegador. <Link to="/ayuda#demo">Cómo funciona</Link></div>}
    <header className="cabezal"><div><Link to="/" className="marca-sitio"><Logo />AulaLab</Link>
      <nav id="menu" className={menu ? 'abierto' : ''} aria-label="Principal"><NavLink to="/laboratorio">Laboratorio</NavLink><NavLink to="/biblioteca">Biblioteca</NavLink><NavLink to="/tabla-periodica">Tabla periódica</NavLink><NavLink to="/programas">Programas</NavLink><NavLink to="/aulas">Aulas</NavLink><NavLink to="/cuaderno">Cuaderno</NavLink>{perfil?.role === 'admin' && <NavLink to="/admin">Administración</NavLink>}</nav>
      <div className="acciones"><Link className="icono" to="/buscar" aria-label="Buscar"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d="M13 13l5 5M8.500 14.500a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /></svg></Link><Tema />
        {perfil ? <Link className="boton suave" to="/perfil">Mi cuenta</Link> : <Link className="boton" to="/ingresar">Ingresar</Link>}
        <button className="icono abrir-menu" aria-expanded={menu} aria-controls="menu" aria-label="Menú" onClick={() => setMenu(!menu)}><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /></svg></button></div></div></header>
    <main id="contenido" tabIndex={-1}><Limite k={l.pathname}><Suspense fallback={<Cargando />}><Routes>
      <Route path="/" element={<Inicio />} /><Route path="/laboratorio" element={<Laboratorio />} /><Route path="/laboratorio/mesa" element={<Mesa />} /><Route path="/laboratorio/3d" element={<Lab3D />} /><Route path="/laboratorio/:id" element={<Experimento />} />
      <Route path="/biblioteca/:sec?/:id?" element={<Biblioteca />} /><Route path="/tabla-periodica" element={<Tabla />} /><Route path="/programas/:id?" element={<Programas />} /><Route path="/buscar" element={<Buscar />} />
      <Route path="/ingresar" element={<Ingresar />} /><Route path="/registro" element={<Registro />} /><Route path="/clave" element={<Clave />} /><Route path="/privacidad" element={<Privacidad />} /><Route path="/condiciones" element={<Condiciones />} /><Route path="/autorizacion" element={<Autorizacion />} /><Route path="/ayuda" element={<Ayuda />} />
      <Route path="/perfil" element={<ConSesion><Perfil /></ConSesion>} /><Route path="/cuaderno" element={<ConSesion><Cuaderno /></ConSesion>} /><Route path="/cuaderno/:id" element={<ConSesion><Registro1 /></ConSesion>} />
      <Route path="/aulas" element={<ConSesion><Aulas /></ConSesion>} /><Route path="/aulas/:id/:tab?/:sub?" element={<ConSesion><Aula /></ConSesion>} /><Route path="/admin" element={<ConSesion admin><Admin /></ConSesion>} />
      <Route path="*" element={<div className="titulo"><h1>No encontramos esa página</h1><p>Puede que el enlace esté mal escrito. Probá desde el <Link to="/laboratorio">laboratorio</Link> o el <Link to="/buscar">buscador</Link>.</p></div>} />
    </Routes></Suspense></Limite></main>
    <footer className="pie"><div><Link to="/ayuda">Ayuda y manuales</Link><Link to="/programas">Matriz curricular</Link><Link to="/condiciones">Condiciones de uso</Link><Link to="/privacidad">Privacidad</Link><span className="credito">Desarrollado por: <a href="https://erdevs.com" target="_blank" rel="noopener">erdevs.com</a></span></div></footer></>;
}
/** Experimentos deshabilitados por administración. En demo sin sesión no descarga la base. */
export function useDeshabilitados() {
  const { perfil } = useSesion(), [d, setD] = useState<Record<string, string>>({});
  useEffect(() => { if (ES_DEMO && !perfil) return; api().then(b => b.leer<any>('experiment_flags')).then(f => setD(Object.fromEntries(f.filter(x => !x.enabled).map(x => [x.experiment_id, x.note || 'Deshabilitado por administración.'])))).catch(() => {}); }, [perfil]);
  return d;
}
