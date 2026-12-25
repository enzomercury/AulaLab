import { expect, test } from '@playwright/test';
test('experimentos caseros: menú, guía paso a paso y enlace con la simulación', async ({ page: p }) => {
  const err: string[] = []; p.on('pageerror', e => err.push(e.message)); await p.goto('/');
  await p.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Para hacer en casa' }).click(); await expect(p.locator('.tarjeta')).toHaveCount(12);
  await p.getByRole('link', { name: /Pluviómetro/ }).click(); await expect(p.getByRole('heading', { name: 'Pluviómetro: ¿cuánto llovió?' })).toBeVisible(); await p.getByRole('checkbox', { name: 'Paso 1 hecho' }).check(); await expect(p.getByText('1 de 8 hechos')).toBeVisible();
  await p.getByRole('link', { name: /Compará con el laboratorio virtual/ }).click(); await expect(p).toHaveURL(/laboratorio\/pluviometro/); await p.getByRole('link', { name: /Hacelo en tu casa/ }).click(); await expect(p).toHaveURL(/caseros\/pluviometro/); expect(err).toEqual([]);
});
test('experimentos caseros en teléfono: sin desplazamiento horizontal', async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 740 }); for (const u of ['', '/pluviometro', '/reloj-sol', '/porotos']) { await p.goto('/caseros' + u); await expect(p.locator('h1')).toBeVisible(); expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), u).toBe(true); }
});
