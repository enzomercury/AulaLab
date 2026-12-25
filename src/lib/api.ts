import type { Backend } from './tipos';
const url = import.meta.env.VITE_SUPABASE_URL, clave = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const ES_DEMO = !(url && clave);
let p: Promise<Backend> | null = null;
/** Se carga recién cuando hace falta: el laboratorio y la biblioteca no necesitan base de datos. */
export const api = (): Promise<Backend> => p ??= (ES_DEMO ? import('./demo').then(m => m.crearDemo()) : import('./supabase').then(m => m.crearSupabase(url, clave)))
  .catch(e => { p = null; throw e; });
