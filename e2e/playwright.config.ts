import { defineConfig } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 8790);

export default defineConfig({
  testDir: '.',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  // The local Pages server applies the same headers as production.
  webServer: {
    command: `npm run build && npx wrangler pages dev --port ${PORT}`,
    cwd: '..',
    url: `http://localhost:${PORT}`,
    timeout: 60_000,
    reuseExistingServer: false,
  },
});
