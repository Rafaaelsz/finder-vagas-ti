import { defineConfig } from '@playwright/test';
import { apiUrl, webUrl, databaseUrl } from './e2e/case';

process.env.DATABASE_URL = databaseUrl;
process.env.FRONTEND_URL = webUrl;

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/setup.ts',
  // O Next consulta uma única porta. Cada teste controla seu próprio Fastify.
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: webUrl,
    browserName: 'chromium',
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    cwd: '../frontend',
    command: 'npm run build && npm run start -- --port 3100',
    env: { NEXT_PUBLIC_API_URL: apiUrl, NEXT_TELEMETRY_DISABLED: '1' },
    url: `${webUrl}/sobre`,
    timeout: 180_000,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'API', testMatch: '**/api.pw.ts', use: { baseURL: apiUrl } },
    { name: 'Chromium', testMatch: '**/vagas.pw.ts' },
    {
      name: 'Chromium móvel',
      testMatch: '**/vagas.pw.ts',
      grep: /@principal/,
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
