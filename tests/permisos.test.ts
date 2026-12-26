import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

let db: PGlite;
const id: Record<string, string> = {};
/** Ejecuta como usuario de la API (rol `authenticated` + JWT), igual que PostgREST. */
async function como<T = any>(quien: string | null, sql: string, args: any[] = []): Promise<T[]> {
  return db.transaction(async tx => {
    await tx.query(`select set_config('request.jwt.claim.sub',$1,true)`, [quien ? id[quien] : '']);
    await tx.exec(`set local role ${quien ? 'authenticated' : 'anon'}`);
    return (await tx.query<T>(sql, args)).rows;
  });
}
const alta = async (n: string, rol: string) => {
  const r = await db.query<{ id: string }>(`insert into auth.users(email,raw_user_meta_data) values ($1,$2) returning id`,
    [`${n}@x.uy`, { display_name: n, requested_role: rol, guardian_consent: 'true', privacy_version: '1' }]);
  id[n] = r.rows[0].id;
};
let curso = '', otro = '', act = '', foro = '';

beforeAll(async () => {
  db = new PGlite();
  await db.exec(readFileSync('supabase/shim/shim.sql', 'utf8'));
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync('supabase/migrations/' + f, 'utf8'));
  await alta('jefa', 'teacher');
  await db.exec(`select private.promote_admin('jefa@x.uy'); update public.platform_settings set value='true' where key='student_registration_open'`);
  for (const p of ['profe', 'profe2', 'trucha']) await alta(p, 'teacher');
  for (const e of ['ana', 'beto', 'ajena']) await alta(e, 'student');
  const nuevo = async (q: string) => (await como(q, `select public.create_course($1) c`, [{ title: 'CFQ', grade: '8', school_year: 2027, commitment: true }]))[0].c;
  curso = await nuevo('profe'); otro = await nuevo('profe2');
  const code = async (q: string, c: string) => (await como(q, `select code from public.course_codes where course_id=$1`, [c]))[0].code;
  const k = await code('profe', curso);
  for (const e of ['ana', 'beto']) expect((await como(e, `select public.join_course($1) c`, [k.toLowerCase()]))[0].c).toBe(curso);
  await como('ajena', `select public.join_course($1)`, [await code('profe2', otro)]);
  act = (await como('profe', `insert into public.activities(course_id,kind,title,questions,max_score,allow_resubmit,due_at,allow_late)
     values ($1,'cuestionario','T',$2,10,false,now()+interval '1 day',false) returning id`, [curso, [{ id: 'q1' }, { id: 'q2' }]]))[0].id;
  await como('profe', `insert into public.activity_keys values ($1,$2)`, [act, { q1: 1, q2: { a: 'x', b: 'y' } }]);
  foro = (await como('profe', `insert into public.forums(course_id,author_id,title) values ($1,$2,'Debate') returning id`, [curso, id.profe]))[0].id;
}, 60000);

describe('roles', () => {
  it('una cuenta docente nueva puede crear su aula sin esperar, pero no ve las ajenas', async () => {
    expect((await como('trucha', `select role,teacher_status from public.profiles where id=$1`, [id.trucha]))[0]).toEqual({ role: 'teacher', teacher_status: 'verified' });
    await expect(como('trucha', `select public.create_course($1)`, [{ title: 'Curso', grade: '8', school_year: 2027 }])).rejects.toThrow(/compromiso/);
    const c = (await como('trucha', `select public.create_course($1) c`, [{ title: 'Propia', grade: '8', school_year: 2027, commitment: true }]))[0].c;
    expect((await como('trucha', `select id from public.courses`)).map((x: any) => x.id)).toEqual([c]);
    for (const t of ['activities', 'submissions', 'forums', 'activity_keys']) expect(await como('trucha', `select * from public.${t}`), t).toHaveLength(0);
    await como('trucha', `delete from public.courses where id=$1`, [c]);
  });
  it('un docente suspendido no puede crear aulas', async () => {
    await como('jefa', `select public.admin_set_teacher($1,'rejected')`, [id.trucha]);
    await expect(como('trucha', `select public.create_course($1)`, [{ title: 'Curso', grade: '8', school_year: 2027, commitment: true }])).rejects.toThrow(/verificada/);
    await como('jefa', `select public.admin_set_teacher($1,'verified')`, [id.trucha]);
  });
  it('la migración habilita a quien esperaba y respeta a quien la administración frenó; se puede repetir', async () => {
    const sql = readFileSync('supabase/migrations/20261225000006_docentes_automaticos.sql', 'utf8'), est = async () => (await db.query<any>(`select teacher_status s from public.profiles where id=$1`, [id.trucha])).rows[0].s;
    await db.query(`update public.profiles set teacher_status='pending' where id=$1`, [id.trucha]); await db.exec(sql); await db.exec(sql); expect(await est()).toBe('verified');
    await como('jefa', `select public.admin_set_teacher($1,'pending')`, [id.trucha]); await db.exec(sql); expect(await est()).toBe('pending');
    await como('jefa', `select public.admin_set_teacher($1,'verified')`, [id.trucha]);
  });
  it('nadie puede cambiar su rol ni su verificación por la API', async () => {
    await expect(como('trucha', `update public.profiles set teacher_status='rejected'`)).rejects.toThrow(/permission denied/);
    await expect(como('ana', `update public.profiles set role='admin'`)).rejects.toThrow(/permission denied/);
    await expect(como('ana', `select private.promote_admin('ana@x.uy')`)).rejects.toThrow(/permission denied/);
    await expect(como('ana', `select public.admin_set_teacher($1,'verified')`, [id.ana])).rejects.toThrow(/Sin permiso/);
  });
  it('un docente rechazado pierde el acceso a gestionar sus aulas', async () => {
    await como('jefa', `select public.admin_set_teacher($1,'rejected')`, [id.profe2]);
    expect(await como('profe2', `select * from public.course_codes`)).toHaveLength(0);
    await como('jefa', `select public.admin_set_teacher($1,'verified')`, [id.profe2]);
  });
  it('sin sesión solo se ven biblioteca y configuración', async () => {
    for (const t of ['profiles', 'courses', 'submissions', 'posts', 'notebook_entries'])
      await expect(como(null, `select * from public.${t}`)).rejects.toThrow(/permission denied/);
    expect((await como(null, `select * from public.platform_settings`)).length).toBeGreaterThan(0);
  });
  it('el registro estudiantil exige habilitación y autorización adulta', async () => {
    await expect(db.query(`insert into auth.users(email,raw_user_meta_data) values ('z@x.uy','{"display_name":"zz"}')`)).rejects.toThrow(/adulta/);
    await db.exec(`update public.platform_settings set value='false' where key='student_registration_open'`);
    await expect(alta('tarde', 'student')).rejects.toThrow(/no está habilitado/);
    await db.exec(`update public.platform_settings set value='true' where key='student_registration_open'`);
  });
});

describe('aulas', () => {
  it('quien no integra el curso no ve nada de él', async () => {
    for (const t of ['courses', 'activities', 'forums', 'course_members']) {
      const col = t === 'courses' ? 'id' : 'course_id';
      expect(await como('ajena', `select * from public.${t} where ${col}=$1`, [curso])).toHaveLength(0);
      expect(await como('profe2', `select * from public.${t} where ${col}=$1`, [curso])).toHaveLength(0);
    }
    expect(await como('ajena', `select * from public.profiles where id=$1`, [id.ana])).toHaveLength(0);
  });
  it('estudiantes no leen el código ni se agregan directamente', async () => {
    expect(await como('ana', `select * from public.course_codes`)).toHaveLength(0);
    await expect(como('ajena', `insert into public.course_members(course_id,user_id,role) values ($1,$2,'teacher')`, [curso, id.ajena])).rejects.toThrow(/permission denied/);
  });
  it('estudiantes no publican materiales ni actividades', async () => {
    await expect(como('ana', `insert into public.materials(course_id,title,kind) values ($1,'x','texto')`, [curso])).rejects.toThrow(/row-level security/);
    expect(await como('ana', `update public.activities set max_score=1 returning id`)).toHaveLength(0);
  });
  it('un docente no puede mover su contenido a un aula ajena', async () => {
    await expect(como('profe', `update public.activities set course_id=$1 where id=$2`, [otro, act])).rejects.toThrow();
  });
  it('la fuerza bruta de códigos se frena a los 10 intentos', async () => {
    const k = (await como('profe2', `select code from public.course_codes`))[0].code;
    for (let i = 0; i < 10; i++) await como('beto', `select public.join_course('MALMALXX')`);
    expect((await como('beto', `select public.join_course($1) c`, [k]))[0].c).toBeNull();
  });
});

describe('entregas', () => {
  let s = '';
  it('las claves de corrección son invisibles para estudiantes', async () => {
    expect(await como('ana', `select * from public.activity_keys`)).toHaveLength(0);
  });
  it('autocorrige en el servidor con puntaje parcial', async () => {
    s = (await como('ana', `select public.submit_activity($1) s`, [{ activity_id: act, answers: { q1: 1, q2: { a: 'x', b: 'mal' } } }]))[0].s;
    expect(Number((await como('ana', `select auto_score from public.submissions where id=$1`, [s]))[0].auto_score)).toBe(7.5);
  });
  it('no se puede escribir en submissions ni corregirse', async () => {
    await expect(como('ana', `update public.submissions set score=10`)).rejects.toThrow(/permission denied/);
    await expect(como('ana', `select public.grade_submission($1,10,'','[]',false)`, [s])).rejects.toThrow(/Sin permiso/);
    await expect(como('profe2', `select public.grade_submission($1,1,'','[]',false)`, [s])).rejects.toThrow(/Sin permiso/);
  });
  it('compañeros, docentes ajenos y administración no ven la entrega', async () => {
    for (const q of ['beto', 'profe2', 'jefa']) expect(await como(q, `select * from public.submissions`)).toHaveLength(0);
    expect(await como('profe', `select * from public.submissions`)).toHaveLength(1);
  });
  it('respeta la política de reentrega y el pedido de rehacer', async () => {
    await expect(como('ana', `select public.submit_activity($1)`, [{ activity_id: act }])).rejects.toThrow(/reentregas/);
    await como('profe', `select public.grade_submission($1,5,'Revisá la 2','[]',true)`, [s]);
    await como('ana', `select public.submit_activity($1)`, [{ activity_id: act }]);
    await expect(como('profe', `select public.grade_submission($1,99,'','[]',false)`, [s])).rejects.toThrow(/entre 0 y/);
  });
  it('respeta el plazo', async () => {
    await como('profe', `update public.activities set due_at=now()-interval '1 hour' where id=$1`, [act]);
    await expect(como('beto', `select public.submit_activity($1)`, [{ activity_id: act }])).rejects.toThrow(/venció/);
  });
  it('rechaza adjuntos de otra persona', async () => {
    await como('profe', `update public.activities set due_at=null where id=$1`, [act]);
    await expect(como('beto', `select public.submit_activity($1)`, [{ activity_id: act, files: [{ path: `${curso}/entregas/${act}/${id.ana}/a.pdf` }] }])).rejects.toThrow(/Archivo/);
  });
});

describe('foros', () => {
  it('no se puede publicar en nombre de otra persona ni en foros cerrados', async () => {
    const ins = `insert into public.posts(forum_id,course_id,author_id,body) values ($1,$2,$3,'hola') returning id`;
    await expect(como('ana', ins, [foro, curso, id.beto])).rejects.toThrow(/row-level security/);
    await expect(como('ajena', ins, [foro, curso, id.ajena])).rejects.toThrow(/row-level security/);
    expect(await como('ana', ins, [foro, curso, id.ana])).toHaveLength(1);
    await como('profe', `update public.forums set locked=true where id=$1`, [foro]);
    await expect(como('ana', ins, [foro, curso, id.ana])).rejects.toThrow(/row-level security/);
  });
  it('moderación: ocultar es docente; la administración solo ve lo reportado', async () => {
    const p = (await como('ana', `select id from public.posts`))[0].id;
    expect(await como('beto', `update public.posts set hidden=true returning id`)).toHaveLength(0);
    expect(await como('jefa', `select * from public.posts`)).toHaveLength(0);
    await como('beto', `insert into public.reports(course_id,post_id,reporter_id,reason) values ($1,$2,$3,'ofensivo')`, [curso, p, id.beto]);
    expect(await como('jefa', `select * from public.posts`)).toHaveLength(1);
    expect(await como('beto', `select * from public.reports`)).toHaveLength(0);
    expect(await como('profe', `select * from public.reports where course_id=$1 and status=$2`, [curso, 'abierto'])).toHaveLength(1);
    await como('profe', `update public.posts set hidden=true where id=$1`, [p]);
    expect(await como('beto', `select * from public.posts`)).toHaveLength(0);
  });
  it('estudiantes solo abren foros de pregunta', async () => {
    const q = `insert into public.forums(course_id,author_id,title,kind) values ($1,$2,'Una duda',$3)`;
    await expect(como('ana', q, [curso, id.ana, 'debate'])).rejects.toThrow(/row-level security/);
    await como('ana', q, [curso, id.ana, 'pregunta']);
  });
});

describe('insignias y visitas', () => {
  it('insignias: las da la docente del aula y son privadas salvo que se publiquen', async () => {
    const dar = (q: string, a: string, extra: any = {}) => como(q, `insert into public.course_badges(course_id,student_id,author_id,badge,visible) values ($1,$2,$3,$4,$5) returning id`, [curso, id[a], extra.autor ?? id[q], extra.b ?? 'buena-pregunta', !!extra.v]);
    await dar('profe', 'ana'); const [v] = await dar('profe', 'ana', { v: true });
    await expect(dar('ana', 'ana')).rejects.toThrow(); await expect(dar('profe2', 'ana')).rejects.toThrow(); // ni estudiantes ni docentes de otra aula
    await expect(dar('profe', 'ajena')).rejects.toThrow(); await expect(dar('profe', 'ana', { autor: id.profe2 })).rejects.toThrow(); // no integra el aula; no se firma por otra persona
    const ve = async (q: string) => (await como(q, `select id from public.course_badges where course_id=$1`, [curso])).length;
    expect([await ve('ana'), await ve('beto'), await ve('profe'), await ve('ajena'), await ve('profe2')]).toEqual([2, 1, 2, 0, 0]);
    await como('ana', `delete from public.course_badges where id=$1`, [(v as any).id]); expect(await ve('ana')).toBe(2);
    await expect(como('profe', `update public.course_badges set note='x'`)).rejects.toThrow(); await expect(como(null, `select * from public.course_badges`)).rejects.toThrow();
    expect((await como('ana', `select public.export_my_data() d`))[0].d.insignias.length).toBe(2);
  });
  it('visita: el código muestra solo lo publicado, sin personas, y abre solo sus archivos', async () => {
    const f = [`${curso}/materiales/a.pdf`, `${curso}/materiales/borrador.pdf`, `${curso}/entregas/x/y/z.pdf`];
    for (const n of f) await db.query(`insert into storage.objects(bucket_id,name) values ('aulas',$1)`, [n]);
    await db.query(`insert into public.materials(course_id,title,kind,file_path,published) values ($1,'Guía','pdf',$2,true),($1,'Sin publicar','pdf',$3,false)`, [curso, f[0], f[1]]);
    await db.query(`insert into public.activities(course_id,kind,title,is_exam) values ($1,'cuestionario','Prueba escrita',true)`, [curso]);
    const abrir = (q: string, o: boolean, r = false) => como(q, `select public.set_guest_access($1,$2,$3)`, [curso, o, r]);
    await expect(abrir('ana', true)).rejects.toThrow(/Solo/); await expect(abrir('profe2', true)).rejects.toThrow(/Solo/);
    await abrir('profe', true); const cod = async () => (await como('profe', `select code from public.guest_codes`))[0].code as string; const c1 = await cod();
    expect(c1).toMatch(/^[A-Z2-9]{8}$/); expect(await como('ana', `select * from public.guest_codes`)).toEqual([]); await expect(como(null, `select * from public.guest_codes`)).rejects.toThrow();
    const ver = async (c: string) => (await como(null, `select public.guest_course($1) d`, [c]))[0].d;
    const d = await ver(c1.slice(0, 4).toLowerCase() + '-' + c1.slice(4)), txt = JSON.stringify(d);
    expect(d.materials.map((m: any) => m.title)).toEqual(['Guía']); expect(txt).not.toContain('Prueba escrita'); for (const x of ['profe', 'ana', 'beto']) { expect(txt).not.toContain(id[x]); expect(txt).not.toContain(`"${x}"`); }
    const archivos = (c: string) => db.transaction(async tx => { await tx.query(`select set_config('request.headers',$1,true)`, [c && JSON.stringify({ 'x-aulalab-codigo': c })]); await tx.exec('set local role anon'); return (await tx.query<any>(`select name from storage.objects`)).rows.map(r => r.name); });
    expect(await archivos(c1)).toEqual([f[0]]); expect(await archivos('')).toEqual([]); expect(await archivos('AAAAAAAA')).toEqual([]);
    for (const t of ['courses', 'materials', 'activities', 'profiles']) await expect(como(null, `select * from public.${t}`)).rejects.toThrow();
    await abrir('profe', true, true); expect(await cod()).not.toBe(c1); expect(await ver(c1)).toBeNull(); expect(await ver('')).toBeNull();
    const c2 = await cod(); await abrir('profe', false); expect(await ver(c2)).toBeNull(); expect(await archivos(c2)).toEqual([]);
    await db.query(`delete from storage.objects where name = any($1)`, [f]); await db.query(`delete from public.materials where file_path = any($1)`, [f]); await db.query(`delete from public.activities where is_exam`);
  });
});

describe('archivos y datos personales', () => {
  it('las entregas ajenas no se leen ni se suben', async () => {
    const ruta = `${curso}/entregas/${act}/${id.ana}/informe.pdf`, q = `insert into storage.objects(bucket_id,name) values ('aulas',$1)`;
    await como('ana', q, [ruta]);
    await expect(como('beto', q, [`${curso}/entregas/${act}/${id.ana}/x.pdf`])).rejects.toThrow(/row-level security/);
    await expect(como('ana', q, [`${curso}/materiales/x.pdf`])).rejects.toThrow(/row-level security/);
    expect(await como('beto', `select * from storage.objects`)).toHaveLength(0);
    expect(await como('profe', `select * from storage.objects`)).toHaveLength(1);
  });
  it('un material en borrador no se descarga aunque se conozca la ruta', async () => {
    const ruta = `${curso}/materiales/prueba.pdf`;
    await como('profe', `insert into storage.objects(bucket_id,name) values ('aulas',$1)`, [ruta]);
    await como('profe', `insert into public.materials(course_id,title,kind,file_path,published) values ($1,'P','pdf',$2,false)`, [curso, ruta]);
    expect(await como('beto', `select * from storage.objects where name=$1`, [ruta])).toHaveLength(0);
    await como('profe', `update public.materials set published=true`);
    expect(await como('beto', `select * from storage.objects where name=$1`, [ruta])).toHaveLength(1);
  });
  it('el cuaderno es privado incluso para la docente y la administración', async () => {
    await como('ana', `insert into public.notebook_entries(user_id,title) values ($1,'Densidad')`, [id.ana]);
    for (const q of ['profe', 'jefa', 'beto']) expect(await como(q, `select * from public.notebook_entries`)).toHaveLength(0);
  });
  it('planificaciones y apuntes: solo los ve quien los escribió', async () => {
    const pl = (await como('profe', `insert into public.plans(owner_id,course_id,kind,title) values ($1,$2,'anual','Mi plan') returning id`, [id.profe, curso]))[0].id;
    await como('profe', `insert into public.teacher_notes(owner_id,course_id,body) values ($1,$2,'privado')`, [id.profe, curso]);
    for (const q of ['ana', 'beto', 'profe2', 'jefa']) for (const t of ['plans', 'teacher_notes']) expect(await como(q, `select * from public.${t}`)).toHaveLength(0);
    await expect(como(null, `select * from public.plans`)).rejects.toThrow(/permission denied/);
    await expect(como('ana', `insert into public.plans(owner_id,kind) values ($1,'anual')`, [id.ana])).rejects.toThrow(/row-level security/);
    await expect(como('ana', `insert into public.teacher_notes(owner_id,course_id) values ($1,$2)`, [id.ana, curso])).rejects.toThrow(/row-level security/);
    await expect(como('profe2', `insert into public.plans(owner_id,course_id,kind) values ($1,$2,'anual')`, [id.profe2, curso])).rejects.toThrow(/row-level security/);
    await expect(como('profe2', `insert into public.plans(owner_id,kind) values ($1,'anual')`, [id.profe])).rejects.toThrow(/row-level security/);
    expect(await como('profe2', `update public.plans set title='x' where id=$1 returning id`, [pl])).toHaveLength(0);
    expect(await como('profe', `update public.plans set title='Otro' where id=$1 returning id`, [pl])).toHaveLength(1);
  });
  it('libreta: solo docentes del aula, notas de 1 a 10 y meses de marzo a diciembre', async () => {
    const it1 = (await como('profe', `insert into public.gradebook_items(course_id,month,title,activity_id) values ($1,4,'T',$2) returning id`, [curso, act]))[0].id, g = (await como('profe', `insert into public.gradebook_guests(course_id,name) values ($1,'Lucía') returning id`, [curso]))[0].id;
    const nota = (q: string, c: string, col: string, quien: string, n: number, extra = '') => como(q, `insert into public.gradebook_marks(course_id,item_id,${col},done,score) values ($1,$2,$3,true,$4) ${extra} returning id`, [c, it1, quien, n]);
    await nota('profe', curso, 'student_id', id.ana, 8); await nota('profe', curso, 'guest_id', g, 7);
    expect(await nota('profe', curso, 'guest_id', g, 9, 'on conflict (item_id,guest_id) do update set score=excluded.score')).toHaveLength(1);
    for (const q of ['ana', 'beto', 'profe2', 'jefa']) for (const t of ['guests', 'items', 'marks']) expect(await como(q, `select * from public.gradebook_${t}`)).toHaveLength(0);
    await expect(nota('ana', curso, 'student_id', id.ana, 10)).rejects.toThrow(/row-level security/);
    await expect(nota('profe', curso, 'student_id', id.beto, 11)).rejects.toThrow(/check constraint/);
    await expect(nota('profe', curso, 'student_id', id.ajena, 5)).rejects.toThrow(/row-level security/);
    await expect(nota('profe2', otro, 'student_id', id.ajena, 5)).rejects.toThrow(/foreign key/);
    await expect(como('profe2', `insert into public.gradebook_items(course_id,month,title,activity_id) values ($1,4,'T',$2)`, [otro, act])).rejects.toThrow(/row-level security/);
    await expect(como('profe', `insert into public.gradebook_items(course_id,month,title) values ($1,1,'Enero')`, [curso])).rejects.toThrow(/check constraint/);
    expect((await como('ana', `select public.export_my_data() d`))[0].d.libreta).toEqual([expect.objectContaining({ nota: 8, mes: 4 })]);
  });
  it('exporta y elimina la cuenta propia', async () => {
    const d = (await como('ana', `select public.export_my_data() d`))[0].d;
    expect(d.correo).toBe('ana@x.uy'); expect(d.cuaderno).toHaveLength(1); expect(d.entregas).toHaveLength(2);
    await como('ana', `select public.delete_my_account()`);
    expect((await db.query(`select * from public.submissions`)).rows).toHaveLength(0);
    expect((await db.query<any>(`select body,author_id from public.posts`)).rows[0]).toEqual({ body: expect.stringContaining('eliminado'), author_id: null });
    await expect(como('profe', `select public.delete_my_account()`)).rejects.toThrow(/cursos/);
  });
});
