import { expect, test } from '@playwright/test';
test('recursos: del grado a la ficha, versión docente, partes y PDF con el pie', async ({ page: p }) => {
  const err: string[] = []; p.on('pageerror', e => err.push(e.message)); await p.goto('/recursos'); const siete = p.locator('.grado').first();
  await siete.locator('summary').first().click(); await siete.locator('.nucleos summary').first().click(); await p.getByRole('link', { name: 'Propagación rectilínea' }).click();
  await expect(p.getByRole('heading', { level: 1, name: 'Propagación rectilínea' })).toBeVisible(); await expect(p.locator('.hoja-recurso svg.dib-recurso')).toBeVisible(); await expect(p.getByText('Respuesta orientativa:')).toHaveCount(0);
  await p.getByText('Docente', { exact: true }).click(); await expect(p.getByText('Respuesta orientativa:')).toHaveCount(3); await p.getByRole('checkbox', { name: 'Lectura' }).uncheck(); await expect(p.getByRole('heading', { name: 'Para leer' })).toHaveCount(0); await expect(p.locator('.marca-recurso')).toContainText('Desarrollado por erdevs.com');
  await p.emulateMedia({ media: 'print' }); await expect(p.locator('.lateral')).toBeHidden(); await expect(p.getByRole('button', { name: /Guardar en PDF/ })).toBeHidden(); await expect(p.locator('.hoja-recurso')).toBeVisible(); expect((await p.pdf({ format: 'A4' })).length).toBeGreaterThan(20000); expect(err).toEqual([]);
});
test('recursos: el buscador lleva a la ficha y la unidad junta todas', async ({ page: p }) => {
  await p.goto('/recursos'); await p.getByPlaceholder(/Buscar un contenido/).fill('contaminacion luminica'); await expect(p.getByRole('link', { name: 'Contaminación lumínica' })).toBeVisible();
  await p.goto('/recursos/cfq7/energia-y-sus-manifestaciones-luz'); await expect(p.locator('.hoja-recurso')).toHaveCount(6); await p.goto('/buscar?q=contaminacion luminica'); await p.getByRole('link', { name: /Contaminación lumínica/ }).first().click(); await expect(p).toHaveURL(/recursos.cfq7.*contaminacion-luminica/);
});
test('ayudante: paso actual, pista antes que respuesta y rechazo de lo ajeno', async ({ page: p }) => {
  const fuera: string[] = []; await p.goto('/laboratorio/decantacion?modo=guiado'); await p.getByRole('button', { name: /Ayudante del experimento/ }).click(); const q = p.getByLabel('Tu pregunta sobre este experimento'), charla = p.getByRole('log');
  await q.fill('que hago ahora'); await q.press('Enter'); await expect(charla).toContainText('Paso 1'); p.on('request', r => fuera.push(r.url()));
  await q.fill('cuando cierro la llave'); await q.press('Enter'); await expect(charla).toContainText('Pista'); await expect(charla).not.toContainText('80 mL'); await p.getByRole('button', { name: 'Ver la respuesta' }).click(); await expect(charla).toContainText('80 mL');
  await q.fill('quien gano el mundial'); await q.press('Enter'); await expect(charla).toContainText('Solo sé sobre este experimento'); await p.getByRole('button', { name: '¿Por qué el aceite queda arriba?' }).click(); await expect(charla).toContainText('0,92 g/mL'); expect(fuera).toEqual([]);
});
