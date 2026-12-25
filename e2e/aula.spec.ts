import { expect, test, type Page } from '@playwright/test';
const entrar = async (p: Page, rol: RegExp) => { await p.goto('/ingresar'); await p.getByRole('button', { name: rol }).click(); await expect(p.getByRole('link', { name: 'Mi cuenta' })).toBeVisible({ timeout: 60_000 }); };
const salir = async (p: Page) => { await p.goto('/perfil'); await p.getByRole('button', { name: 'Cerrar sesión' }).click(); await expect(p.getByRole('link', { name: 'Ingresar' })).toBeVisible(); };

test('docente asigna, estudiante experimenta y entrega, docente corrige', async ({ page: p }) => {
  test.setTimeout(150_000);
  const errores: string[] = []; p.on('pageerror', e => errores.push(String(e)));
  await entrar(p, /como docente/); await p.goto('/aulas');
  await p.getByRole('button', { name: 'Crear aula' }).click(); const m = p.getByRole('dialog');
  await m.getByLabel('Nombre del aula').fill('Física de prueba'); await m.getByRole('button', { name: 'Crear aula' }).click();
  await expect(m).toBeVisible(); // sin el compromiso docente no se crea
  for (const c of await m.getByRole('checkbox').all()) await c.check(); await m.getByRole('button', { name: 'Crear aula' }).click();
  await expect(p.getByRole('heading', { name: 'Física de prueba' })).toBeVisible(); const aula = p.url().match(/aulas\/([^/]+)/)![1];
  await p.goto(`/aulas/${aula}/integrantes`); const codigo = (await p.locator('.codigo').first().innerText()).trim(); expect(codigo.length).toBeGreaterThanOrEqual(6);

  await p.goto(`/aulas/${aula}/experimentos`); await p.getByRole('button', { name: 'Asignar experimento' }).click(); const f = p.getByRole('dialog');
  await f.getByLabel('Experimento', { exact: true }).selectOption('pendulo'); await f.getByLabel('Título').fill('Medir g con un péndulo');
  await f.getByLabel('Consigna').fill('Registrá **cuatro** largos.');
  await f.getByRole('button', { name: 'Agregar criterio a la rúbrica' }).click(); await f.getByLabel('Criterio de la rúbrica').fill('Registro de datos'); await f.getByLabel('Puntos').fill('6');
  await f.getByRole('button', { name: '+ Verdadero o falso' }).click(); await f.getByLabel('Enunciado de la pregunta 1').fill('El período depende de la masa.'); await f.getByLabel('Falso').check();
  await f.getByRole('button', { name: 'Guardar' }).click();
  await expect(p.getByRole('heading', { name: 'Medir g con un péndulo' })).toBeVisible(); const act = p.url().split('/').pop()!;

  await salir(p); await entrar(p, /como estudiante/); await p.goto('/aulas');
  await p.getByLabel('Código del aula').fill(codigo); await p.getByRole('button', { name: 'Unirme' }).click(); await expect(p.getByRole('heading', { name: 'Física de prueba' })).toBeVisible();
  await expect(p.getByRole('link', { name: 'Ajustes' })).toHaveCount(0);
  await p.goto(`/aulas/${aula}/actividades/${act}`); await p.getByRole('link', { name: /Abrir «/ }).click();
  await p.getByLabel('Tu hipótesis, antes de experimentar').fill('Creo que el largo influye.');
  for (const l of ['0.4', '0.8', '1.2', '1.6']) { await p.getByRole('slider', { name: 'Largo del hilo' }).fill(l); await p.getByRole('button', { name: 'Registrar medición' }).click(); }
  await p.getByLabel('¿Qué concluís?').fill('El período crece con la raíz del largo.'); await p.getByRole('button', { name: 'Guardar en mi cuaderno' }).click();
  await expect(p.getByRole('heading', { name: 'Tu entrega' })).toBeVisible(); await expect(p.getByLabel('Informe desde tu cuaderno')).not.toHaveValue('');
  await p.getByLabel('Falso').check(); await p.getByRole('button', { name: 'Entregar', exact: true }).click();
  await expect(p.getByText('Entregada', { exact: true })).toBeVisible(); await expect(p.getByText(/Autocorrección: 6 de 6/)).toBeVisible();

  await salir(p); await entrar(p, /como docente/); await p.goto(`/aulas/${aula}/actividades/${act}`);
  await p.getByRole('button', { name: 'Corregir' }).click(); const c = p.getByRole('dialog'); await expect(c.getByText('El período crece con la raíz del largo.')).toBeVisible();
  await c.getByLabel(/Registro de datos/).fill('5'); await c.getByLabel('Devolución').fill('Muy buen registro. Falta comparar con 9,8 m/s².'); await c.getByRole('button', { name: 'Guardar corrección' }).click();
  await expect(p.getByText('Corregida')).toBeVisible();
  await p.goto(`/aulas/${aula}/calificaciones`); const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Exportar CSV' }).click()]); expect(d.suggestedFilename()).toContain('.csv');
  await p.goto(`/aulas/${aula}/seguimiento`); await expect(p.getByText('estudiantes', { exact: true })).toBeVisible();

  await salir(p); await entrar(p, /como estudiante/); await p.goto(`/aulas/${aula}/actividades/${act}`);
  await expect(p.getByText('5 / 6')).toBeVisible(); await expect(p.getByText(/Falta comparar/)).toBeVisible(); expect(errores).toEqual([]);
});

test('foro: responder, reportar y moderar', async ({ page: p }) => {
  await entrar(p, /como estudiante/); await p.goto('/aulas'); await p.locator('.curso').first().click(); await p.getByRole('link', { name: 'Foros', exact: true }).click(); await p.getByRole('link', { name: '¿La frazada da calor?' }).click();
  await p.getByLabel('Sumar un mensaje').fill('Yo creo que se derrite antes.'); await p.getByRole('button', { name: 'Publicar' }).click(); await expect(p.getByText('Yo creo que se derrite antes.')).toBeVisible();
  await p.getByRole('button', { name: 'Reportar' }).first().click(); await p.getByLabel('¿Qué pasa con este mensaje?').fill('Prueba de reporte'); await p.getByRole('button', { name: 'Enviar reporte' }).click(); await expect(p.getByRole('dialog')).toHaveCount(0);
  const url = p.url(); await salir(p); await entrar(p, /como docente/); await p.goto(url.replace(/\/[^/]+$/, '')); await expect(p.getByText('Reportes para revisar (1)')).toBeVisible();
  await p.getByRole('button', { name: 'Ocultar mensaje' }).click(); await expect(p.getByText('Reportes para revisar')).toHaveCount(0);
  await salir(p); await entrar(p, /como estudiante/); await p.goto(url); await expect(p.getByText('Yo creo que se derrite antes.')).toBeVisible(); await expect(p.getByText(/la lana no fabrica calor/)).toHaveCount(0);
});

test('administración: verifica docentes y no abre el registro sin requisitos', async ({ page: p }) => {
  await entrar(p, /como administración/); await p.goto('/admin'); await expect(p.getByText('Docentes en espera (1)')).toBeVisible(); await p.getByRole('button', { name: 'Verificar' }).click(); await expect(p.getByText('Docentes en espera (0)')).toBeVisible();
  await p.getByRole('tab', { name: 'Registro y responsable' }).click(); await p.getByRole('button', { name: 'Cerrar el registro' }).click(); await expect(p.getByRole('button', { name: 'Abrir el registro' })).toBeDisabled();
  for (const s of ['Biblioteca', 'Experimentos', 'Reportes', 'Auditoría']) { await p.getByRole('tab', { name: s }).click(); await expect(p.locator('.aviso.mal')).toHaveCount(0); }
});

test('una visita sin sesión no entra a las aulas', async ({ page: p }) => { await p.goto('/aulas'); await expect(p).toHaveURL(/ingresar/); });

test('condiciones de uso y autorización para familias se leen sin cuenta', async ({ page: p }) => {
  await p.goto('/'); await p.getByRole('link', { name: 'Condiciones de uso' }).click(); await expect(p.getByRole('heading', { level: 1, name: 'Condiciones de uso' })).toBeVisible(); await expect(p.getByText('no es un servicio oficial')).toBeVisible();
  await p.goto('/autorizacion'); await p.getByLabel('Grupo y asignatura').fill('Física 9.º 3'); await expect(p.locator('.carta').getByText('Física 9.º 3')).toBeVisible();
  await p.emulateMedia({ media: 'print' }); await expect(p.getByRole('button', { name: /Imprimir/ })).toBeHidden(); await expect(p.locator('.carta')).toBeVisible();
});
