import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ES_DEMO } from './api';
import type { Perfil } from './tipos';

interface Ctx { perfil: Perfil | null; email: string; cargando: boolean; error: string; recargar(): Promise<void>; activar(): void; docente: boolean }
const C = createContext<Ctx>(null!);
export const useSesion = () => useContext(C);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null), [email, setEmail] = useState(''), [error, setError] = useState('');
  // En demo no se descarga la base hasta que alguien la necesita (o ya tenía sesión).
  const [activo, setActivo] = useState(() => !ES_DEMO || !!localStorage.getItem('aulalab-demo-sesion'));
  const [cargando, setCargando] = useState(activo);
  const recargar = useCallback(async () => {
    try {
      const b = await api(), s = await b.sesion();
      setEmail(s?.email ?? '');
      setPerfil(s ? (await b.leer<Perfil>('profiles', { eq: { id: s.id } }))[0] ?? null : null); setError('');
    } catch (e: any) { setError(e.message); }
    setCargando(false);
  }, []);
  useEffect(() => {
    if (!activo) return;
    setCargando(true);
    let baja = () => {};
    recargar().then(() => api()).then(b => { baja = b.alCambiar(ev => { if (ev !== 'TOKEN_REFRESHED' && ev !== 'INITIAL_SESSION') recargar(); }); }).catch(() => {});
    return () => baja();
  }, [activo, recargar]);
  const activar = useCallback(() => setActivo(a => { if (!a) setCargando(true); return true; }), []);
  const docente = !!perfil && (perfil.role === 'admin' || (perfil.role === 'teacher' && perfil.teacher_status === 'verified'));
  return <C.Provider value={{ perfil, email, cargando, error, recargar, activar, docente }}>{children}</C.Provider>;
}
