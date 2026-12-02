import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests against the deterministic fixture build (dist-fixtures),
 * served by wrangler with the same static-asset rules as Cloudflare
 * (404 page, trailing-slash redirects, _redirects, _headers).
 *
 * Build first:  pnpm --filter @nsp/web build:fixtures
 * Local Edge:   $env:PW_CHANNEL = "msedge"   (otherwise the bundled Chromium is used)
 */
const PORT = 8790
const channel = process.env.PW_CHANNEL || undefined

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // wrangler dev (local workerd) is the bottleneck; more workers cause aborted navigations.
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    locale: 'de-DE',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: {
    command: `pnpm exec wrangler dev -c wrangler.fixtures.jsonc --port ${PORT} --ip 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
