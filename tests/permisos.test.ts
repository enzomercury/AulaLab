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
  for (const p of ['profe', 'profe2']) await como('jefa', `select public.admin_set_teacher($1,'verified')`, [id[p]]);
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
  it('elegir "docente" al registrarse no habilita a crear cursos', async () => {
    expect((await como('trucha', `select role,teacher_status from public.profiles where id=$1`, [id.trucha]))[0]).toEqual({ role: 'teacher', teacher_status: 'pending' });
    await expect(como('trucha', `select public.create_course($1)`, [{ title: 'Curso', grade: '8', school_year: 2027 }])).rejects.toThrow(/verificada/);
    await expect(como('profe', `select public.create_course($1)`, [{ title: 'Curso', grade: '8', school_year: 2027 }])).rejects.toThrow(/compromiso/);
  });
  it('nadie puede cambiar su rol ni su verificación por la API', async () => {
    await expect(como('trucha', `update public.profiles set teacher_status='verified'`)).rejects.toThrow(/permission denied/);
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
  it('exporta y elimina la cuenta propia', async () => {
    const d = (await como('ana', `select public.export_my_data() d`))[0].d;
    expect(d.correo).toBe('ana@x.uy'); expect(d.cuaderno).toHaveLength(1); expect(d.entregas).toHaveLength(2);
    await como('ana', `select public.delete_my_account()`);
    expect((await db.query(`select * from public.submissions`)).rows).toHaveLength(0);
    expect((await db.query<any>(`select body,author_id from public.posts`)).rows[0]).toEqual({ body: expect.stringContaining('eliminado'), author_id: null });
    await expect(como('profe', `select public.delete_my_account()`)).rejects.toThrow(/cursos/);
  });
});
