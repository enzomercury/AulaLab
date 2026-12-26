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

  await p.goto(`/aulas/${aula}/experimentos`); await p.getByRole('button', { name: 'Crear desde cero' }).click(); const f = p.getByRole('dialog');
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
  await p.goto(`/aulas/${aula}/seguimiento`); const cas = p.getByLabel(/: Medir g con un péndulo$/); await expect(cas.locator('option').first()).toHaveText('8 (auto)'); await p.getByRole('button', { name: 'Resumen' }).click(); await expect(p.getByText('estudiantes', { exact: true })).toBeVisible();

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

test('administración: suspende y reactiva docentes, y no abre el registro sin requisitos', async ({ page: p }) => {
  await entrar(p, /como administración/); await p.goto('/admin'); const f = p.getByRole('row', { name: /Otra docente/ }); await expect(f).toContainText('activa'); await f.getByRole('button', { name: 'Suspender' }).click(); await expect(f).toContainText('suspendida'); await f.getByRole('button', { name: 'Reactivar' }).click(); await expect(f).toContainText('activa');
  await p.getByRole('tab', { name: 'Registro y responsable' }).click(); await p.getByRole('button', { name: 'Cerrar el registro' }).click(); await expect(p.getByRole('button', { name: 'Abrir el registro' })).toBeDisabled();
  for (const s of ['Biblioteca', 'Experimentos', 'Reportes', 'Auditoría']) { await p.getByRole('tab', { name: s }).click(); await expect(p.locator('.aviso.mal')).toHaveCount(0); }
});

test('una visita sin sesión no entra a las aulas', async ({ page: p }) => { await p.goto('/aulas'); await expect(p).toHaveURL(/ingresar/); });

test('condiciones de uso y autorización para familias se leen sin cuenta', async ({ page: p }) => {
  await p.goto('/'); await p.getByRole('link', { name: 'Condiciones de uso' }).click(); await expect(p.getByRole('heading', { level: 1, name: 'Condiciones de uso' })).toBeVisible(); await expect(p.getByText('no es un servicio oficial')).toBeVisible();
  await p.goto('/autorizacion'); await p.getByLabel('Grupo y asignatura').fill('Física 9.º 3'); await expect(p.locator('.carta').getByText('Física 9.º 3')).toBeVisible();
  await p.emulateMedia({ media: 'print' }); await expect(p.getByRole('button', { name: /Imprimir/ })).toBeHidden(); await expect(p.locator('.carta')).toBeVisible();
});

test('visita: con un código se ven los materiales sin cuenta, y el experimento da un informe imprimible', async ({ page: p }) => {
  await p.goto('/'); await p.getByLabel('Código de visita').fill('demaaaaa'); await p.getByRole('button', { name: 'Entrar a la clase' }).click();
  await expect(p.getByRole('heading', { level: 1, name: 'Ciencias Físico-Químicas 8.º' })).toBeVisible({ timeout: 60_000 }); await expect(p).toHaveURL(/clase\/DEMA-AAAA/);
  await expect(p.getByText('¿Por qué flota el hielo?')).toBeHidden(); await p.locator('.carpeta summary', { hasText: 'Materia y sus propiedades' }).click(); await expect(p.getByText('¿Por qué flota el hielo?')).toBeVisible(); await expect(p.locator('main').getByText('Estudiante de prueba')).toHaveCount(0); await expect(p.getByRole('link', { name: 'Ingresar' })).toBeVisible();
  await p.getByRole('link', { name: /Abrir «Densidad/ }).first().click(); await p.getByRole('tab', { name: /guiado/ }).click(); await p.getByLabel('¿Qué concluís?').fill('Es aluminio.'); await p.getByRole('button', { name: 'Informe para imprimir' }).click();
  await p.getByLabel('Nombre y grupo').fill('Equipo 3'); await expect(p.locator('.hoja-informe')).toContainText('Equipo 3'); await expect(p.locator('.hoja-informe')).toContainText('Es aluminio.');
  await p.goto('/clase/ZZZZ-ZZZZ'); await expect(p.getByText('Ese código no abre ninguna clase.')).toBeVisible({ timeout: 60_000 });
});

test('visita: la docente abre archivos por código y los corta al cerrar', async ({ page: p, context }) => {
  await entrar(p, /como docente/); await p.goto('/aulas'); await p.locator('.curso').first().click(); await p.getByRole('link', { name: 'Materiales', exact: true }).click();
  await p.getByRole('button', { name: 'Agregar material' }).click(); await p.getByLabel('Título').fill('Guía 1'); await p.getByLabel(/Archivo \(hasta/).setInputFiles({ name: 'guia.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }); await p.getByRole('button', { name: 'Guardar' }).click(); await expect(p.getByRole('heading', { name: 'Guía 1' })).toBeVisible();
  const aula = p.url().replace(/\/materiales.*/, ''); await p.goto(aula + '/integrantes'); await expect(p.getByText('DEMA-AAAA', { exact: true })).toBeVisible(); await salir(p);
  await p.goto('/clase/DEMA-AAAA'); const [v] = await Promise.all([context.waitForEvent('page'), p.getByRole('button', { name: 'Abrir guia.pdf' }).click()]); await expect(p.locator('.chip.mal')).toHaveCount(0); await v.close();
  await entrar(p, /como docente/); await p.goto(aula + '/integrantes'); await p.getByRole('button', { name: 'Cerrar visitas' }).click(); await expect(p.getByRole('button', { name: 'Abrir acceso de visita' })).toBeVisible();
  await p.goto('/clase/DEMA-AAAA'); await expect(p.getByText('Ese código no abre ninguna clase.')).toBeVisible();
});

test('insignias: la docente la entrega en privado y solo la ve quien la recibe', async ({ page: p }) => {
  await entrar(p, /como docente/); await p.goto('/aulas'); await p.locator('.curso').first().click(); await p.getByRole('link', { name: 'Integrantes', exact: true }).click();
  await p.locator('li', { hasText: 'Segunda estudiante' }).getByRole('button', { name: 'Dar insignia' }).click(); const d = p.getByRole('dialog'); await d.getByText('Mano amiga').click(); await d.getByLabel('Mensaje (opcional)').fill('Explicaste la balanza.'); await d.getByRole('button', { name: 'Entregar insignia' }).click(); await expect(p.getByRole('dialog')).toHaveCount(0);
  const aula = p.url().replace(/\/integrantes.*/, ''); await p.goto(aula + '/insignias'); await expect(p.getByText('Explicaste la balanza.')).toBeVisible();
  await salir(p); await entrar(p, /como estudiante/); await p.goto(aula + '/insignias'); await expect(p.getByText('Tu pregunta sobre el hielo')).toBeVisible(); await expect(p.getByText('Explicaste la balanza.')).toHaveCount(0); await expect(p.getByRole('button', { name: 'Dar una insignia' })).toHaveCount(0);
  await p.goto('/perfil'); await expect(p.getByRole('heading', { name: 'Mis insignias' })).toBeVisible();
});

test('el tema es claro aunque el sistema esté en oscuro, y recuerda la elección', async ({ browser }) => {
  const c = await browser.newContext({ colorScheme: 'dark', baseURL: 'http://localhost:4174' }), p = await c.newPage(), tema = () => p.evaluate(() => document.documentElement.dataset.tema);
  await p.goto('/'); expect(await tema()).toBe('claro'); await p.getByRole('button', { name: 'Cambiar a tema oscuro' }).click(); await p.reload(); expect(await tema()).toBe('oscuro'); await c.close();
});

test('una docente se registra y crea su aula sin esperar aprobación', async ({ page: p }) => {
  await p.goto('/registro'); await p.getByText('Docente', { exact: true }).click(); await expect(p.getByText(/en espera/)).toHaveCount(0); await p.getByLabel('Nombre').fill('Docente nueva'); await p.getByLabel('Correo electrónico').fill('nueva@demo.uy'); await p.getByLabel('Contraseña').fill('una frase larga'); await p.getByRole('checkbox', { name: /Leí y acepto/ }).check(); await p.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(p).toHaveURL(/aulas/); await expect(p.getByRole('button', { name: /Crear.*aula/i }).first()).toBeVisible(); await expect(p.getByText(/suspendida|en espera/)).toHaveCount(0);
});
