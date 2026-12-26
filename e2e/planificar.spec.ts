import { expect, test, type Page } from '@playwright/test';
const entrar = async (p: Page, rol: RegExp) => { await p.goto('/ingresar'); await p.getByRole('button', { name: rol }).click(); await expect(p.getByRole('link', { name: 'Mi cuenta' })).toBeVisible({ timeout: 60_000 }); };
const aula = async (p: Page) => { await p.goto('/aulas'); await p.locator('.curso').first().click(); await expect(p).toHaveURL(/aulas\/[0-9a-f-]+/); return p.url().match(/\/aulas\/[^/]+/)![0]; };
const foto = (p: Page, n: string) => process.env.FOTOS ? p.screenshot({ path: `${process.env.FOTOS}/${n}.png`, fullPage: true }) : null;

test('experimento listo: se elige, se asigna y el estudiante responde sin perder lo escrito', async ({ page: p }) => {
  test.setTimeout(120_000); await entrar(p, /como docente/); const a = await aula(p); await p.goto(a + '/experimentos');
  await p.getByRole('button', { name: 'Elegir un experimento listo' }).click(); const m = p.getByRole('dialog'); await foto(p, 'elegir'); await m.getByLabel('Curso').selectOption(''); await m.getByLabel('Buscar').fill('péndulo');
  await m.getByRole('button', { name: /^Elegir: .*[Pp]éndulo/ }).click(); await expect(m.getByText(/Respuesta:/).first()).toBeVisible(); await foto(p, 'revisar'); await m.getByRole('checkbox').nth(4).uncheck(); await m.getByRole('button', { name: 'Asignar', exact: true }).click();
  await expect(p).toHaveURL(/actividades\/[0-9a-f-]+$/); const url = p.url();
  await p.goto('/perfil'); await p.getByRole('button', { name: 'Cerrar sesión' }).click(); await expect(p.getByRole('link', { name: 'Ingresar' })).toBeVisible(); await entrar(p, /como estudiante/); await p.goto(url);
  await p.getByLabel('Verdadero').first().check(); await p.reload(); await expect(p.getByLabel('Verdadero').first()).toBeChecked(); await foto(p, 'estudiante');
  await expect(p.getByRole('link', { name: 'Planificar' })).toHaveCount(0); await expect(p.getByRole('link', { name: 'Libreta' })).toHaveCount(0);
  await p.goto(a + '/planificar'); await expect(p.getByRole('button', { name: 'Nueva planificación' })).toHaveCount(0);
});
test('evaluación armada con preguntas listas', async ({ page: p }) => {
  await entrar(p, /como docente/); const a = await aula(p); await p.goto(a + '/evaluaciones'); await p.getByRole('button', { name: 'Armar con preguntas listas' }).click(); let m = p.getByRole('dialog', { name: 'Preguntas listas' });
  const c = m.locator('fieldset').getByRole('checkbox'); await c.nth(0).check(); await c.nth(1).check(); await c.nth(4).check(); await foto(p, 'banco'); await m.getByRole('button', { name: 'Usar 3 preguntas' }).click();
  m = p.getByRole('dialog'); await expect(m.getByLabel('Enunciado de la pregunta 3')).toHaveValue(/.+/); await m.getByLabel('Título').fill('Prueba de abril'); await m.getByLabel('Consigna').fill('Leé con calma.'); await m.getByRole('button', { name: 'Guardar' }).click();
  await expect(p.getByRole('heading', { name: 'Prueba de abril' })).toBeVisible();
});
test('planificar: se arma eligiendo, se guarda sola y queda lista para PDF', async ({ page: p }) => {
  await entrar(p, /como docente/); const a = await aula(p); await p.goto(a + '/planificar'); await p.getByRole('button', { name: 'Nueva planificación' }).click(); await p.getByRole('dialog').getByRole('button', { name: /^Por unidad/ }).click();
  await expect(p.getByLabel('Centro educativo')).toHaveValue(/.+/); await foto(p, 'plan-datos'); const paso = (t: string) => p.getByRole('navigation', { name: 'Pasos de la planificación' }).getByRole('button', { name: t }).click();
  await paso('Contenidos'); await foto(p, 'plan-contenidos'); await expect(p.getByRole('group', { name: 'Contenidos' }).getByRole('checkbox').first()).toBeChecked();
  await p.getByRole('button', { name: 'Agregar un tema propio' }).click(); await p.getByLabel('Tema propio').fill('Óptica del ojo'); await p.getByLabel('Agregar otro: Qué se trabaja en este tema').fill('Lentes'); await p.getByLabel('Agregar otro: Qué se trabaja en este tema').press('Enter'); await foto(p, 'plan-propio');
  await paso('Objetivos'); await p.getByRole('button', { name: /fundamentación sugerida/ }).click(); await expect(p.getByLabel('Fundamentación')).toHaveValue(/ANEP-DGES/); await p.getByRole('group', { name: /cada estudiante/ }).getByRole('checkbox').first().check();
  await paso('Enseñanza'); await p.getByRole('group', { name: /Experimentos de AulaLab/ }).getByRole('checkbox').first().check(); await p.getByRole('button', { name: /Armar una propuesta/ }).click(); await expect(p.getByLabel('Nombre del momento 1')).toHaveValue('Clase 1'); await foto(p, 'plan-ensenanza');
  await paso('Evaluación'); await p.getByLabel('Agregar otro: En qué me voy a fijar').fill('Trae el cuaderno'); await p.getByLabel('Agregar otro: En qué me voy a fijar').press('Enter');
  await paso('Revisar y PDF'); await expect(p.locator('.hoja-plan')).toContainText('Trae el cuaderno'); await expect(p.getByRole('row', { name: /Óptica del ojo/ })).toContainText('Lentes'); await expect(p.getByRole('status').filter({ hasText: 'Guardado' })).toBeVisible(); await foto(p, 'plan-hoja');
  if (process.env.FOTOS) await p.pdf({ path: process.env.FOTOS + '/plan.pdf', preferCSSPageSize: true });
  await p.reload(); await p.getByRole('button', { name: 'Revisar y PDF' }).first().click(); await expect(p.locator('.hoja-plan')).toContainText('Trae el cuaderno'); await expect(p.getByRole('link', { name: 'Asignar' }).first()).toHaveAttribute('href', /asignar=/);
  await p.getByRole('link', { name: 'Asignar' }).first().click(); await expect(p.getByRole('dialog', { name: 'Asignar un experimento' }).getByRole('button', { name: 'Asignar', exact: true })).toBeVisible();
});
test('libreta: estudiante sin cuenta, nota a mano, cierre del mes y apuntes', async ({ page: p }) => {
  await entrar(p, /como docente/); const a = await aula(p); await p.goto(a + '/seguimiento'); await p.getByLabel('Mes').selectOption({ label: 'Abril' });
  await p.getByRole('button', { name: 'Agregar estudiante sin cuenta' }).click(); await p.getByLabel('Nombre de pila').fill('Lucía'); await p.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click();
  await p.getByRole('button', { name: 'Agregar actividad a mano' }).click(); await p.getByLabel('Actividad', { exact: true }).fill('Oral'); await p.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click();
  await p.getByLabel('Lucía: Oral').selectOption('9'); await p.getByLabel('Lucía: nota de abril').selectOption('8'); await expect(p.getByRole('status').filter({ hasText: 'Guardado' })).toBeVisible();
  await p.getByLabel('Lucía: nota de abril').selectOption('4'); await expect(p.getByLabel('Lucía: nota de abril')).toHaveClass(/baja/); await expect(p.getByLabel('Lucía: Oral')).not.toHaveClass(/baja/); await foto(p, 'baja'); await p.getByLabel('Lucía: nota de abril').selectOption('8'); await expect(p.getByLabel('Lucía: nota de abril')).not.toHaveClass(/baja/);
  await p.getByRole('button', { name: 'Todos hicieron' }).click(); await expect(p.getByLabel('Lucía: Oral')).toHaveValue('9'); await expect(p.getByRole('status').filter({ hasText: 'Guardado' })).toBeVisible(); await foto(p, 'libreta');
  await p.reload(); await p.getByLabel('Mes').selectOption({ label: 'Abril' }); await expect(p.getByLabel('Lucía: Oral')).toHaveValue('9'); await expect(p.getByLabel('Lucía: nota de abril')).toHaveValue('8');
  await p.getByRole('button', { name: 'Todo el año' }).click(); await expect(p.getByRole('row', { name: /Lucía/ })).toContainText('8'); await foto(p, 'anio');
  await p.getByRole('button', { name: 'Mis apuntes' }).click(); await p.getByRole('button', { name: 'Nuevo apunte' }).click(); await p.getByLabel('Apunte', { exact: true }).fill('Repasar unidades la próxima.'); await p.getByRole('button', { name: '← Mis apuntes' }).click(); await expect(p.getByText('Repasar unidades la próxima.')).toBeVisible();
});
test('en el teléfono, las secciones del aula se despliegan con un botón', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }), p = await c.newPage(); await entrar(p, /como docente/); await aula(p);
  const nav = p.getByRole('navigation', { name: 'Secciones del aula' }), b = nav.getByRole('button'); await expect(nav.getByRole('link')).toHaveCount(0); await expect(b).toContainText('Novedades'); await b.click(); await expect(b).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('link')).toHaveCount(13); for (const l of await nav.getByRole('link').all()) { const z = (await l.boundingBox())!; expect(z.x).toBeGreaterThanOrEqual(0); expect(z.x + z.width).toBeLessThanOrEqual(360); }
  await foto(p, 'm-menu'); await nav.getByRole('link', { name: 'Libreta' }).click(); await expect(p).toHaveURL(/seguimiento/); await expect(b).toContainText('Libreta'); await expect(nav.getByRole('link')).toHaveCount(0); await foto(p, 'm-cerrado'); await c.close();
});
test('materiales: se ordenan en carpetas, se mueven y también pueden quedar sueltos', async ({ page: p }) => {
  test.setTimeout(120_000); await entrar(p, /como docente/); const a = await aula(p); await p.goto(a + '/materiales'); const m = p.getByRole('dialog'), carpeta = p.locator('.carpeta', { hasText: 'Guías de laboratorio' });
  await p.getByRole('button', { name: 'Nueva carpeta' }).click(); await m.getByLabel('Nombre de la carpeta').fill('Guías de laboratorio'); await m.getByRole('button', { name: 'Guardar' }).click();
  await carpeta.getByRole('button', { name: 'Agregar material acá' }).click(); await m.getByLabel('Tipo').selectOption('texto'); await expect(m.getByLabel('Carpeta').locator('option:checked')).toHaveText('Guías de laboratorio'); await m.getByLabel('Título').fill('Normas del laboratorio'); await m.getByLabel('Texto').fill('Usá lentes.'); await m.getByRole('button', { name: 'Guardar' }).click();
  await expect(carpeta.getByRole('heading', { name: 'Normas del laboratorio' })).toBeVisible(); await foto(p, 'carpetas'); await carpeta.getByRole('button', { name: /Guías de laboratorio/ }).first().click(); await expect(p.getByRole('heading', { name: 'Normas del laboratorio' })).toHaveCount(0);
  await p.getByLabel('Filtrar materiales').fill('normas'); await expect(p.getByRole('heading', { name: 'Normas del laboratorio' })).toBeVisible(); await p.getByLabel('Filtrar materiales').fill('');
  await carpeta.getByRole('button', { name: /Guías de laboratorio/ }).first().click(); await carpeta.getByRole('button', { name: 'Editar', exact: true }).click(); await m.getByLabel('Carpeta').selectOption(''); await m.getByRole('button', { name: 'Guardar' }).click(); await expect(carpeta).toContainText('vacía'); await expect(p.getByRole('heading', { name: 'Materiales sueltos' })).toBeVisible();
  await p.goto('/perfil'); await p.getByRole('button', { name: 'Cerrar sesión' }).click(); await expect(p.getByRole('link', { name: 'Ingresar' })).toBeVisible(); await entrar(p, /como estudiante/); await p.goto(a + '/materiales');
  await expect(p.getByRole('heading', { name: 'Normas del laboratorio' })).toBeVisible(); await expect(carpeta).toHaveCount(0); await expect(p.getByRole('button', { name: 'Nueva carpeta' })).toHaveCount(0); await foto(p, 'carpetas-estudiante');
});
