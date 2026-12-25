import { expect, test } from '@playwright/test';
test.use({ serviceWorkers: 'block' });
/** Imita una pestaña vieja: el archivo pedido ya no existe y el servidor responde la portada. */
const viejo = async (page: any, veces: number) => {
  let n = 0;
  await page.route(/assets\/Biblioteca-.*\.js/, (r: any) => ++n <= veces ? r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }) : r.continue());
  await page.goto('/'); await page.getByRole('link', { name: 'Biblioteca' }).first().click(); return () => n;
};
test('una pestaña de una versión anterior se actualiza sola', async ({ page }) => {
  await viejo(page, 1); await expect(page.getByRole('heading', { level: 1, name: 'Biblioteca' })).toBeVisible();
});
test('si el archivo sigue faltando no queda recargando sin fin', async ({ page }) => {
  const n = await viejo(page, 99); await page.waitForTimeout(3000); const a = n(); await page.waitForTimeout(1500); expect(n()).toBe(a); expect(a).toBeLessThan(5);
});
