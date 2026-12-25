/** Datos ficticios del modo demo. Pasan por las mismas funciones y permisos que una persona usuaria. */
import type { Backend, Sesion, Unidad, Actividad, Foro, Post } from './tipos';

interface Ctx { admin(sql: string): Promise<any>; alta(e: string, c: string, m: any): Promise<Sesion>; como<T>(s: Sesion, f: (b: Backend) => Promise<T>): Promise<T> }
export const CUENTAS_DEMO = [
  { email: 'docente@demo.uy', nombre: 'Docente de prueba', rol: 'Docente' },
  { email: 'estudiante@demo.uy', nombre: 'Estudiante de prueba', rol: 'Estudiante' },
  { email: 'admin@demo.uy', nombre: 'Administración de prueba', rol: 'Administración' },
];
export const CLAVE_DEMO = 'demo1234';

export async function sembrar({ admin, alta, como }: Ctx) {
  const meta = (n: string, r: string) => ({ display_name: n, requested_role: r, guardian_consent: 'true', privacy_version: '2026-12-2', center: 'Liceo de demostración' });
  const adm = await alta('admin@demo.uy', CLAVE_DEMO, meta('Administración de prueba', 'teacher'));
  await admin(`select private.promote_admin('admin@demo.uy'); update public.platform_settings set value='true' where key='student_registration_open'; update public.platform_settings set value='{"name":"Responsable de demostración","email":"responsable@demo.uy"}' where key='responsible'`);
  const doc = await alta('docente@demo.uy', CLAVE_DEMO, meta('Docente de prueba', 'teacher'));
  await alta('otra.docente@demo.uy', CLAVE_DEMO, meta('Docente sin verificar', 'teacher'));
  await como(adm, b => b.rpc('admin_set_teacher', { p_user: doc.id, p_status: 'verified' }));
  const est = await alta('estudiante@demo.uy', CLAVE_DEMO, meta('Estudiante de prueba', 'student'));
  const est2 = await alta('estudiante2@demo.uy', CLAVE_DEMO, meta('Segunda estudiante', 'student'));
  const dias = (n: number) => new Date(Date.now() + n * 864e5).toISOString();
  const r = await como(doc, async b => {
    const c: string = await b.rpc('create_course', { p: { title: 'Ciencias Físico-Químicas 8.º', center: 'Liceo de demostración', grade: '8', group_name: '8.º 2', subject: 'cfq', school_year: new Date().getFullYear(), description: 'Aula de ejemplo con datos ficticios.', commitment: true } });
    const u1 = await b.crear<Unidad>('units', { course_id: c, title: 'Materia y sus propiedades', description: 'Estados de agregación, modelo discontinuo, propiedades intensivas y extensivas.', position: 1 });
    const u2 = await b.crear<Unidad>('units', { course_id: c, title: 'Transferencia de energía', description: 'Calor, trabajo mecánico y ondas. Recursos energéticos.', position: 2 });
    await b.crear('announcements', { course_id: c, author_id: doc.id, body: '¡Bienvenidas y bienvenidos! Esta semana trabajamos **densidad**. Antes de la clase, pasen por la simulación en modo *Aprender*.' });
    await b.crear('materials', { course_id: c, unit_id: u1.id, title: '¿Por qué flota el hielo?', kind: 'texto', body: '## Una rareza del agua\n\nCasi todas las sustancias son **más densas** en estado sólido. El agua no: al congelarse, sus moléculas se ordenan dejando más espacio.\n\n- Agua líquida a 4 °C: 1,00 g/mL\n- Hielo a 0 °C: 0,92 g/mL\n\nPensá: ¿qué pasaría con los peces de una laguna si el hielo se hundiera?' });
    await b.crear('materials', { course_id: c, unit_id: u1.id, title: 'Simulación: densidad', kind: 'simulacion', experiment_id: 'densidad' });
    await b.crear('materials', { course_id: c, unit_id: u2.id, title: 'Simulaciones de Física (PhET)', kind: 'enlace', url: 'https://phet.colorado.edu/es/simulations/filter?subjects=physics&type=html' });
    const a1 = await b.crear<Actividad>('activities', { course_id: c, unit_id: u1.id, kind: 'experimento', title: '¿De qué material es la pieza?', experiment_id: 'densidad', instructions: 'Usá la simulación para medir masa y volumen de al menos **cuatro** muestras. Registrá los datos en tu cuaderno, graficá y entregá el informe.', criteria: 'Se valora la calidad del registro y que la conclusión se apoye en los datos.', rubric: [{ criterio: 'Registro de datos', puntos: 4, descripcion: 'Unidades y cifras acordes al instrumento' }, { criterio: 'Análisis', puntos: 4, descripcion: 'Relaciona la pendiente con la densidad' }, { criterio: 'Conclusión', puntos: 4, descripcion: 'Se apoya en la evidencia' }], max_score: 12, due_at: dias(7) });
    const a2 = await b.crear<Actividad>('activities', { course_id: c, unit_id: u1.id, kind: 'cuestionario', title: 'Repaso: propiedades de la materia', instructions: 'Podés rehacerlo las veces que quieras.', max_score: 12, due_at: dias(3), questions: [
      { id: 'q1', tipo: 'opcion', texto: '¿Cuál de estas propiedades es intensiva?', opciones: ['Masa', 'Volumen', 'Densidad', 'Peso'] },
      { id: 'q2', tipo: 'vf', texto: 'Si corto un cubo de aluminio a la mitad, su densidad también se reduce a la mitad.' },
      { id: 'q3', tipo: 'relacionar', texto: 'Relacioná cada instrumento con la magnitud que mide.', izquierda: ['Balanza', 'Probeta', 'Termómetro'], derecha: ['Temperatura', 'Masa', 'Volumen'] },
      { id: 'q4', tipo: 'instrumento', texto: '¿Qué instrumento es?', instrumento: 'erlenmeyer', opciones: ['Vaso de precipitados', 'Matraz Erlenmeyer', 'Bureta'] }] });
    await b.crear('activity_keys', { activity_id: a2.id, answers: { q1: 2, q2: false, q3: { '0': '1', '1': '2', '2': '0' }, q4: 1 } }, false);
    await b.crear('events', { course_id: c, title: 'Práctico en el laboratorio', notes: 'Traer túnica y cuaderno.', starts_at: dias(5) });
    const f = await b.crear<Foro>('forums', { course_id: c, unit_id: u2.id, author_id: doc.id, title: '¿La frazada da calor?', kind: 'hipotesis', body: 'Antes de experimentar: si envolvemos un hielo con lana, ¿se derrite antes o después? Escribí tu hipótesis y fundamentala.' });
    return { c, a1, a2, f, code: (await b.leer<any>('course_codes', { eq: { course_id: c } }))[0].code };
  });
  for (const e of [est, est2]) await como(e, b => b.rpc('join_course', { p_code: r.code }));
  await como(est2, async b => {
    await b.crear<Post>('posts', { forum_id: r.f.id, course_id: r.c, author_id: est2.id, body: 'Creo que se derrite después, porque la lana no fabrica calor: solo frena el que viene de afuera.' });
    await b.rpc('submit_activity', { p: { activity_id: r.a2.id, answers: { q1: 2, q2: true, q3: { '0': '1', '1': '2', '2': '0' }, q4: 1 } } });
  });
  await como(doc, async b => {
    const dar = (s: string, badge: string, note: string, visible: boolean) => b.crear('course_badges', { course_id: r.c, student_id: s, author_id: doc.id, badge, note, visible });
    await dar(est2.id, 'argumento-solido', 'Explicaste muy bien por qué la lana no fabrica calor.', true); await dar(est.id, 'buena-pregunta', 'Tu pregunta sobre el hielo nos ordenó toda la clase.', true); await dar(est.id, 'medicion-precisa', '', false);
    await b.rpc('set_guest_access', { p_course: r.c, p_open: true });
  });
  await admin(`update public.guest_codes set code='DEMAAAAA'`);
}
