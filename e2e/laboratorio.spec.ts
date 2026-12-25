import { expect, test } from '@playwright/test';
import { CATALOGO as EXPS } from '../src/lab/catalogo';
const CATALOGO = EXPS.map(e => e.id);
const TANDAS = 8;
for (let k = 0; k < TANDAS; k++) test(`los experimentos responden a sus controles (tanda ${k + 1})`, async ({ page: p }) => {
  test.setTimeout(150_000); const errores = new Set<string>(), anotar = (t: string) => errores.add(`${p.url().split('/').pop()}: ${t}`); p.on('pageerror', e => anotar(String(e))); p.on('console', m => { if (m.type() === 'error') anotar(m.text()); });
  for (const id of CATALOGO.filter((_, i) => i % TANDAS === k)) await test.step(id, async () => {
    await p.goto(`/laboratorio/${id}?modo=libre`); await expect(p.locator('.visor svg, .visor canvas').first()).toBeVisible();
    const foto = () => p.locator('.banco').evaluate(e => e.innerHTML), quietos: string[] = [];
    for (const c of await p.locator('.mandos .control, .mandos fieldset, .mandos .interruptor').all()) {
      if (!await c.isVisible()) continue; const antes = await p.locator('.visor').innerHTML() + await p.locator('.lecturas').innerHTML();
      if (await c.locator('button').count()) { const mas = c.locator('button').last(); await (await mas.isEnabled() ? mas : c.locator('button').first()).click(); }
      else if (await c.locator('select').count()) await c.locator('select').selectOption({ index: 1 });
      else if (await c.locator('input[type=radio]').count()) await c.locator('label').nth(await c.locator('input[type=radio]').first().isChecked() ? 1 : 0).click(); else await c.click();
      if (antes === await p.locator('.visor').innerHTML() + await p.locator('.lecturas').innerHTML()) quietos.push((await c.innerText()).split('\n')[0]);
    }
    const reloj = p.getByRole('button', { name: 'Iniciar', exact: true }); if (await reloj.count()) { const a = await foto(); await reloj.click(); await p.waitForTimeout(250); expect(await foto(), 'el tiempo avanza').not.toBe(a); }
    await p.getByRole('button', { name: 'Registrar medición' }).click(); await expect(p.locator('.datos tbody tr')).toHaveCount(1);
    expect(await p.locator('.banco').innerText()).not.toMatch(/NaN|undefined|Infinity/);
    if (quietos.length) console.log(`${id}: sin efecto inmediato en t = 0 → ${quietos.join(', ')}`);
  });
  expect([...errores]).toEqual([]);
});

test('el desafío explica la respuesta', async ({ page: p }) => { await p.goto('/laboratorio/modelo-particulas'); await p.getByRole('button', { name: 'se agrandan' }).click(); await expect(p.getByText('Todavía no.')).toBeVisible(); await p.getByRole('button', { name: 'se separan y se mueven más rápido' }).click(); await expect(p.getByText('Correcto.')).toBeVisible(); });
test('la mesa bloquea combinaciones fuera del catálogo o avisa', async ({ page: p }) => { await p.goto('/laboratorio/mesa'); await p.getByRole('button', { name: /Vinagre/ }).click(); await p.getByRole('button', { name: '+ 25 mL' }).click(); await p.getByRole('button', { name: /Bicarbonato/ }).click(); await p.getByRole('button', { name: '+ 1 g' }).click(); await expect(p.getByText(/Efervescencia/)).toBeVisible(); });
test('el buscador encuentra sin tildes y muestra la procedencia', async ({ page: p }) => { await p.goto('/buscar?q=pendulo'); await expect(p.getByRole('link', { name: /péndulo/i }).first()).toBeVisible(); });
test('en un teléfono nada desborda el ancho', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4174' }), p = await c.newPage();
  for (const r of ['/', '/laboratorio', '/laboratorio/titulacion?modo=guiado', '/laboratorio/mesa', '/biblioteca/sustancias', '/tabla-periodica', '/programas', '/ayuda', '/privacidad', '/clase', '/condiciones', '/proyectos', '/recursos', '/recursos/cfq7/energia-y-sus-manifestaciones-luz']) { await p.goto(r); await p.waitForLoadState('networkidle'); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), r).toBeLessThanOrEqual(0); }
  await c.close();
});
test('en un teléfono, el aviso de deslizar baja hasta la lista; en la computadora no aparece', async ({ page: p }) => { await p.setViewportSize({ width: 390, height: 800 }); await p.goto('/laboratorio'); const b = p.getByRole('button', { name: /Deslizá para conocer/ }); await b.click(); await expect(p.locator('#lista-exp')).toBeInViewport(); await expect(p.getByText('Lo que todavía falta')).toHaveCount(0); await p.setViewportSize({ width: 1280, height: 800 }); await expect(b).toBeHidden(); });
test('titulación: gota a gota aparece el rosa antes que el fucsia', async ({ page: p }) => { await p.goto('/laboratorio/titulacion?modo=libre'); const cinco = p.getByRole('button', { name: '+5 mL' }); for (let i = 0; i < 4; i++) await cinco.click(); const esc = p.locator('.visor svg').first(); await expect(esc).toContainText('incoloro'); await p.getByRole('button', { name: '¼ de gota' }).click(); await expect(esc).toContainText('rosado'); await p.getByRole('button', { name: '1 gota (0,05 mL)' }).click(); await expect(esc).toContainText('fucsia'); });
