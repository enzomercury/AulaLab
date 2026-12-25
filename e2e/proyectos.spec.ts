import { expect, test } from '@playwright/test';
test('proyectos: del menú a la guía, con calculadora y etapas que se recuerdan', async ({ page: p }) => {
  const err: string[] = []; p.on('pageerror', e => err.push(e.message)); await p.goto('/');
  await p.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Recursos' }).click(); await p.getByRole('main').getByRole('link', { name: /^Proyectos/ }).click(); await expect(p.locator('.tarjeta')).toHaveCount(7);
  await p.getByRole('combobox', { name: 'Grado' }).selectOption('7'); await expect(p.locator('.tarjeta')).toHaveCount(1); await p.locator('.tarjeta').click();
  await expect(p.getByRole('heading', { name: 'Llevalo a tu lugar' })).toBeVisible(); await expect(p.locator('.calc-res')).toContainText('18.000'); await p.getByLabel(/^Lluvia/).fill('50'); await expect(p.locator('.calc-res')).toContainText('9.000'); await p.getByLabel(/^Lluvia/).fill('abc'); await expect(p.locator('.calc-res')).toContainText('Revisá los datos');
  await p.getByRole('checkbox', { name: 'Etapa 1 terminada' }).check(); await p.reload(); await expect(p.getByText('1 de 5 terminadas')).toBeVisible(); expect(err).toEqual([]);
});
test('taller: se guarda solo, avisa lo que falta y arma póster y resumen', async ({ page: p }) => {
  const err: string[] = []; p.on('pageerror', e => err.push(e.message)); await p.goto('/proyectos/salones'); await p.getByRole('link', { name: 'Empezar mi investigación' }).click();
  await p.getByLabel('Nuestra pregunta').fill('¿Cuánto baja la temperatura con un techo blanco?'); await expect(p.getByText('Es una pregunta completa (listo)')).toBeVisible(); await expect(p.getByText('Guardado.')).toBeVisible(); await p.reload(); await expect(p.getByLabel('Nuestra pregunta')).toHaveValue(/techo blanco/);
  await p.getByRole('button', { name: /Datos/ }).first().click(); for (const [i, f] of [['0', '20', '20'], ['5', '27,5', '23'], ['10', '31', '25,5']].entries()) for (const [j, v] of f.entries()) await p.locator('.editable tbody tr').nth(i).locator('input').nth(j).fill(v);
  await expect(p.locator('.grafico')).toBeVisible(); await p.getByRole('button', { name: /Comunicar/ }).first().click(); await p.getByLabel('Resumen').fill('palabra '.repeat(251)); await expect(p.getByText('251 de 250 palabras')).toBeVisible(); await expect(p.getByText(/categoría Churrinche/)).toBeVisible();
  await p.getByRole('button', { name: 'Ver el póster y el resumen' }).click(); await expect(p.locator('.poster')).toContainText('27,5'); await expect(p.locator('.poster .grafico')).toBeVisible(); await p.getByRole('radio', { name: 'Resumen' }).check(); await expect(p.getByText('Tiene 251 palabras')).toBeVisible();
  await p.getByRole('button', { name: /Seguir editando/ }).click(); await p.getByRole('button', { name: 'Borrar', exact: true }).click(); await p.getByRole('button', { name: 'Borrar trabajo' }).click(); await expect(p.getByLabel('Nuestra pregunta')).toHaveValue(''); expect(err).toEqual([]);
});
test('proyectos y taller en teléfono: sin desplazamiento horizontal', async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 740 }); const ok = async (u: string) => expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), u).toBe(true);
  for (const u of ['', '/lluvia', '/salones', '/materiales', '/cruce', '/energia', '/agua', '/solar', '/taller']) { await p.goto('/proyectos' + u); await expect(p.locator('h1')).toBeVisible(); await ok(u); }
  await p.goto('/proyectos/taller/solar'); for (let i = 0; i < 6; i++) { await p.locator('.pasos-taller button').nth(i).click(); await ok('paso ' + i); } await p.getByRole('button', { name: 'Ver póster' }).click(); await ok('póster');
});
test('docente asigna un proyecto con consigna y rúbrica ya cargadas', async ({ page: p }) => {
  test.setTimeout(120_000); await p.goto('/ingresar'); await p.getByRole('button', { name: /como docente/ }).click(); await expect(p.getByRole('link', { name: 'Mi cuenta' })).toBeVisible({ timeout: 60_000 });
  await p.goto('/aulas'); await p.locator('main a[href^="/aulas/"]').first().click(); await expect(p).toHaveURL(/aulas\/[^/]+/); const id = p.url().match(/aulas\/([^/]+)/)![1]; await p.goto(`/aulas/${id}/actividades`);
  await p.getByRole('button', { name: 'Asignar un proyecto' }).click(); await p.getByRole('button', { name: /Elegir: ¿Cómo está el agua/ }).click(); const m = p.getByRole('dialog'); await expect(m.getByLabel('Título')).toHaveValue(/agua de mi zona/); await expect(m.getByText('Total: 12 puntos')).toBeVisible();
  await m.getByRole('button', { name: 'Guardar' }).click(); await expect(p.getByRole('heading', { name: '¿Cómo está el agua de mi zona?' })).toBeVisible(); await expect(p.getByRole('link', { name: 'Abrir la guía completa' })).toHaveAttribute('href', /\/proyectos\/agua$/);
  await p.goto('/proyectos/taller/agua'); await p.getByLabel('Nuestra pregunta').fill('¿Cambia el pH entre los dos puntos?'); await p.getByRole('button', { name: 'Pasar a mi cuaderno' }).click(); await expect(p).toHaveURL(/cuaderno\//); await expect(p.getByText('Pregunta: ¿Cambia el pH entre los dos puntos?')).toBeVisible();
  await p.goto('/perfil'); await p.getByRole('button', { name: 'Cerrar sesión' }).click(); await expect(p.getByRole('link', { name: 'Ingresar' })).toBeVisible(); expect(await p.evaluate(() => localStorage.getItem('aulalab-taller'))).toBeNull();
});
