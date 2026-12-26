import { createClient } from '@supabase/supabase-js';
import type { Backend, Consulta } from './tipos';

const traducir = (m: string) => {
  const t: [RegExp, string][] = [
    [/Invalid login credentials/i, 'El correo o la contraseña no coinciden.'],
    [/Email not confirmed/i, 'Falta confirmar el correo: revisá tu casilla.'],
    [/already registered/i, 'Ya existe una cuenta con ese correo.'],
    [/Password should be/i, 'La contraseña es demasiado corta o débil.'],
    [/rate limit/i, 'Se alcanzó el límite de correos por hora. Probá más tarde.'],
    [/row-level security|permission denied/i, 'No tenés permiso para hacer eso.'],
    [/Database error saving new user/i, 'El registro no está habilitado o faltan datos obligatorios.'],
    [/Failed to fetch|NetworkError/i, 'No hay conexión con el servidor. Revisá internet y probá de nuevo.'],
    [/exceeded the maximum allowed size/i, 'El archivo supera los 10 MB.'],
    [/Could not find the table|schema cache/i, 'Esta sección todavía no está activada. La persona que administra AulaLab tiene que ejecutar la última actualización en Supabase.'],
    [/mime type/i, 'Ese tipo de archivo no está permitido.'],
  ];
  return t.find(([r]) => r.test(m))?.[1] ?? m;
};
const ok = <R extends { data: any; error: { message: string } | null }>(r: R): R['data'] => { if (r.error) throw new Error(traducir(r.error.message)); return r.data; };

export function crearSupabase(url: string, clave: string): Backend {
  const c = createClient(url, clave);
  const b = c.storage.from('aulas');
  return {
    modo: 'supabase',
    async sesion() { const u = (await c.auth.getSession()).data.session?.user; return u ? { id: u.id, email: u.email ?? '' } : null; },
    alCambiar(cb) { const s = c.auth.onAuthStateChange(e => setTimeout(() => cb(e), 0)); return () => s.data.subscription.unsubscribe(); },
    async registrar(email, password, data) { const r = ok(await c.auth.signUp({ email, password, options: { data, emailRedirectTo: location.origin } })); return { confirmar: !r.session }; },
    async ingresar(email, password) { ok(await c.auth.signInWithPassword({ email, password })); },
    async salir() { await c.auth.signOut(); },
    async recuperar(email) { ok(await c.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/clave' })); },
    async cambiarClave(password) { ok(await c.auth.updateUser({ password })); },
    async leer<T>(tabla: string, q: Consulta = {}) {
      let s = c.from(tabla).select('*');
      for (const [k, v] of Object.entries(q.eq ?? {})) s = s.eq(k, v);
      for (const [k, v] of Object.entries(q.in ?? {})) s = s.in(k, v);
      if (q.orden) s = s.order(q.orden, { ascending: !q.desc });
      if (q.limite) s = s.limit(q.limite);
      return ok(await s) as T[];
    },
    async crear<T>(tabla: string, fila: Record<string, any>, devolver = true) {
      if (!devolver) { ok(await c.from(tabla).insert(fila)); return undefined as T; }
      return ok(await c.from(tabla).insert(fila).select().single()) as T;
    },
    async editar(tabla, cambios, eq) { ok(await c.from(tabla).update(cambios).match(eq)); },
    async guardar(tabla, fila, k) { ok(await c.from(tabla).upsert(fila, { onConflict: k })); },
    async borrar(tabla, eq) { ok(await c.from(tabla).delete().match(eq)); },
    async rpc(fn, args = {}) { return ok(await c.rpc(fn, args)) as any; },
    async subir(ruta, f) { ok(await b.upload(ruta, f, { contentType: f.type || undefined })); },
    async enlace(ruta) { return ok(await b.createSignedUrl(ruta, 3600))!.signedUrl; },
    async visita(p_code) { return ok(await c.rpc('guest_course', { p_code })) as any; },
    // Cliente aparte, sin sesión: el código viaja en un encabezado que la regla de permisos comprueba.
    async enlaceVisita(codigo, ruta) {
      const v = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'aulalab-visita' }, global: { headers: { 'x-aulalab-codigo': codigo } } });
      return ok(await v.storage.from('aulas').createSignedUrl(ruta, 3600))!.signedUrl;
    },
    async listarArchivos(p) {
      const out: string[] = [];
      const ver = async (d: string) => { for (const o of ok(await b.list(d, { limit: 1000 })) ?? []) o.id ? out.push(`${d}/${o.name}`) : await ver(`${d}/${o.name}`); };
      await ver(p); return out;
    },
    async quitarArchivos(r) { for (let i = 0; i < r.length; i += 500) ok(await b.remove(r.slice(i, i + 500))); },
  };
}
