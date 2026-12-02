import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3000);

/**
 * E2E tests run against the static export (`pnpm build` first), served like Cloudflare Pages
 * (scripts/pages-serve.ts: _headers, _redirects, 404 pages, the language Function). Locally, an
 * already running `pnpm start` on the same port is reused.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: `pnpm start --port ${PORT}`,
      port: PORT,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      // The API for the server features (NEXT_PUBLIC_API_URL defaults to :4000/v1): the real app
      // with an in-process queue (apps/api/test/e2e-server.ts).
      command: 'pnpm --filter @starter/api exec tsx test/e2e-server.ts',
      url: 'http://127.0.0.1:4000/v1/health',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: { PORT: '4000', CORS_ORIGINS: `http://localhost:${PORT}` },
    },
  ],
});
