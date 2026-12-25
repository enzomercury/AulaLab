import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e', timeout: 90_000, fullyParallel: true, workers: process.env.CI ? 2 : 4, forbidOnly: !!process.env.CI, reporter: "list", expect: { timeout: 10_000 },
  use: { baseURL: 'http://localhost:4174', locale: 'es-UY', timezoneId: 'America/Montevideo', trace: 'off', actionTimeout: 12_000 },
  webServer: { command: 'node scripts/servir.mjs', env: { PORT: '4174' }, port: 4174, reuseExistingServer: false },
});
