/**
 * Deterministic production-mode build from fixtures (no network, no CMS).
 * Output: dist-fixtures/ (never deployed – wrangler.jsonc only serves ./dist,
 * and the content layer refuses fixture content when DEPLOY=true).
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const result = spawnSync('pnpm', ['exec', 'astro', 'build'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    SITE_ENV: 'production',
    CONTENT_SOURCE: 'fixtures',
    ASTRO_OUT_DIR: './dist-fixtures',
    PUBLIC_SITE_URL: 'http://127.0.0.1:8790',
    // Points at a URL that Playwright intercepts; no real backend is contacted.
    PUBLIC_LEAD_API_URL: 'http://127.0.0.1:8790/__mock-lead-api',
    PUBLIC_TURNSTILE_SITE_KEY: '',
    // The consent-based phone-click counter is tested against the same intercepted URL (e2e/statistics.spec.ts).
    PUBLIC_CALL_TRACKING_URL: 'http://127.0.0.1:8790/__mock-lead-api',
    PUBLIC_CF_BEACON_TOKEN: '',
    DEPLOY: 'false',
  },
})
process.exit(result.status ?? 1)
