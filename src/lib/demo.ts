/** Modo demo: PostgreSQL real (PGlite) en el navegador, con las MISMAS migraciones y permisos que producción. */
import { PGlite } from '@electric-sql/pglite';
import shim from '../../supabase/shim/shim.sql?raw';
import m1 from '../../supabase/migrations/20261225000001_esquema.sql?raw';
import m2 from '../../supabase/migrations/20261225000002_seguridad.sql?raw';
import m3 from '../../supabase/migrations/20261225000003_compromiso_docente.sql?raw';
import m4 from '../../supabase/migrations/20261225000004_insignias.sql?raw';
import m5 from '../../supabase/migrations/20261225000005_visita.sql?raw';
import m6 from '../../supabase/migrations/20261225000006_docentes_automaticos.sql?raw';
import m7 from '../../supabase/migrations/20261225000007_planificar_y_libreta.sql?raw';
import { sembrar } from './semilla';
import type { Backend, Consulta, Sesion } from './tipos';

const BASE = 'aulalab-demo-v5', LS = 'aulalab-demo-sesion';
const id = (s: string) => { if (!/^[a-z_]+$/.test(s)) throw new Error('Nombre no válido: ' + s); return `"${s}"`; };
const huella = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('demo:' + t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const limpio = (e: any) => {
  const m = String(e?.message ?? e);
  if (/row-level security|permission denied/.test(m)) return new Error('No tenés permiso para hacer eso.');
  if (/users_email_key/.test(m)) return new Error('Ya existe una cuenta con ese correo.');
  return new Error(m);
};

export async function crearDemo(): Promise<Backend> {
  const db = await PGlite.create({ dataDir: 'idb://' + BASE, parsers: { 1184: (v: string) => new Date(v).toISOString(), 1700: Number, 20: Number } });
  let ses: Sesion | null = JSON.parse(localStorage.getItem(LS) ?? 'null');
  const oyentes = new Set<(e: string) => void>();
  const poner = (s: Sesion | null) => { ses = s; s ? localStorage.setItem(LS, JSON.stringify(s)) : localStorage.removeItem(LS); oyentes.forEach(f => f(s ? 'SIGNED_IN' : 'SIGNED_OUT')); };
  const q = async (sql: string, args: any[] = [], quien = ses, codigo = '') => {
    try {
      const r = await db.transaction(async tx => {
        await tx.query(`select set_config('request.jwt.claim.sub',$1,true)`, [quien?.id ?? '']);
        if (codigo) await tx.query(`select set_config('request.headers',$1,true)`, [JSON.stringify({ 'x-aulalab-codigo': codigo })]);
        await tx.exec(`set local role ${quien ? 'authenticated' : 'anon'}`);
        return (await tx.query<any>(sql, args)).rows;
      });
      // PGlite no vuelca a IndexedDB al cerrar una transacción: una consulta suelta posterior sí lo hace. Sin esto, recargar pierde el último cambio.
      if (!/^select \* /i.test(sql)) await db.query('select 1');
      return r;
    } catch (e) { throw limpio(e); }
  };
  const donde = (eq: Record<string, any>, a: any[], en: Record<string, any[]> = {}) => {
    const p = Object.entries(eq).map(([k, v]) => { a.push(v); return `${id(k)}=$${a.length}`; });
    for (const [k, v] of Object.entries(en)) p.push(v.length ? `${id(k)}::text in (${v.map(x => { a.push(String(x)); return `$${a.length}`; }).join(',')})` : 'false');
    return p.length ? ' where ' + p.join(' and ') : '';
  };
  const insertar = async (t: string, f: Record<string, any>, fin: string) => {
    const k = Object.keys(f), a = k.map(x => f[x]);
    return q(`insert into public.${id(t)}(${k.map(id).join(',')}) values (${k.map((_, i) => `$${i + 1}`).join(',')})${fin}`, a);
  };
  const registrarDirecto = async (email: string, clave: string, meta: any): Promise<Sesion> => {
    try {
      const r = await db.query<{ id: string }>('insert into auth.users(email,encrypted_password,raw_user_meta_data) values ($1,$2,$3) returning id', [email.trim().toLowerCase(), await huella(clave), meta]);
      return { id: r.rows[0].id, email };
    } catch (e) { throw limpio(e); }
  };
  const ARCHIVO = 'select contenido,mime from storage.objects where name=$1';
  const abrir = (r: any) => { if (!r) throw new Error('El archivo no está disponible.'); return URL.createObjectURL(new Blob([r.contenido], { type: r.mime })); };
  const be: Backend = {
    modo: 'demo',
    async sesion() { return ses; },
    alCambiar(cb) { oyentes.add(cb); return () => oyentes.delete(cb); },
    async registrar(e, c, m) { poner(await registrarDirecto(e, c, m)); return { confirmar: false }; },
    async ingresar(e, c) {
      const r = (await db.query<any>('select id,email from auth.users where email=$1 and encrypted_password=$2', [e.trim().toLowerCase(), await huella(c)])).rows[0];
      if (!r) throw new Error('El correo o la contraseña no coinciden.');
      poner(r);
    },
    async salir() { poner(null); },
    async recuperar() { throw new Error('En el modo demo no se envían correos.'); },
    async cambiarClave(c) { if (ses) await db.query('update auth.users set encrypted_password=$1 where id=$2', [await huella(c), ses.id]); },
    async leer<T>(t: string, c: Consulta = {}) {
      const a: any[] = [];
      return await q(`select * from public.${id(t)}${donde(c.eq ?? {}, a, c.in)}${c.orden ? ` order by ${id(c.orden)}${c.desc ? ' desc' : ''}` : ''}${c.limite ? ` limit ${Number(c.limite)}` : ''}`, a) as T[];
    },
    async crear<T>(t: string, f: Record<string, any>, dev = true) { return (await insertar(t, f, dev ? ' returning *' : ''))[0] as T; },
    async editar(t, c, eq) { const k = Object.keys(c), a = k.map(x => c[x]); await q(`update public.${id(t)} set ${k.map((x, i) => `${id(x)}=$${i + 1}`).join(',')}${donde(eq, a)}`, a); },
    async guardar(t, f, k) { await insertar(t, f, ` on conflict (${k.split(',').map(id).join(',')}) do update set ${Object.keys(f).filter(x => !k.split(',').includes(x)).map(x => `${id(x)}=excluded.${id(x)}`).join(',')}`); },
    async borrar(t, eq) { const a: any[] = []; await q(`delete from public.${id(t)}${donde(eq, a)}`, a); },
    async rpc(fn, args = {}) {
      const k = Object.keys(args);
      const r = await q(`select * from public.${id(fn)}(${k.map((x, i) => `${id(x)} => $${i + 1}`).join(',')})`, k.map(x => args[x]));
      if (fn === 'delete_my_account') poner(null);
      return r.length && Object.keys(r[0]).length === 1 && fn in r[0] ? r[0][fn] : r as any;
    },
    async subir(ruta, f) {
      if (f.size > 10485760) throw new Error('El archivo supera los 10 MB.');
      const mimes = (await db.query<any>(`select allowed_mime_types m from storage.buckets where id='aulas'`)).rows[0].m;
      if (!mimes.includes(f.type)) throw new Error('Ese tipo de archivo no está permitido.');
      await q(`insert into storage.objects(bucket_id,name,contenido,mime) values ('aulas',$1,$2,$3)`, [ruta, new Uint8Array(await f.arrayBuffer()), f.type]);
    },
    async enlace(ruta) { return abrir((await q(ARCHIVO, [ruta]))[0]); },
    async visita(c) { return (await q('select public.guest_course($1) d', [c], null))[0].d; },
    async enlaceVisita(c, ruta) { return abrir((await q(ARCHIVO, [ruta], null, c))[0]); },
    async listarArchivos(p) { return (await q('select name from storage.objects where name like $1', [p + '/%'])).map(r => r.name); },
    async quitarArchivos(r) { for (const n of r) await q('delete from storage.objects where name=$1', [n]); },
  };
  if (!(await db.query<any>(`select to_regclass('private.demo_listo') t`)).rows[0].t) {
    localStorage.removeItem(LS); ses = null;
    await db.exec(`drop schema public cascade; create schema public; drop schema if exists private cascade; drop schema if exists storage cascade; drop schema if exists auth cascade;`);
    await db.exec(shim); await db.exec(m1); await db.exec(m2); await db.exec(m3); await db.exec(m4); await db.exec(m5); await db.exec(m6); await db.exec(m7);
    await sembrar({ admin: s => db.exec(s), alta: registrarDirecto, como: async (s, f) => { ses = s; try { return await f(be); } finally { ses = null; } } });
    await db.exec('create table private.demo_listo()'); // marca que la carga inicial no quedó por la mitad
  }
  return be;
}
