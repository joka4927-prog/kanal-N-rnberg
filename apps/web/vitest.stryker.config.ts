import { defineConfig } from 'vitest/config'

/** Used only by mutation testing (Stryker): unit tests, never the Playwright specs in e2e/. */
export default defineConfig({ test: { include: ['tests/**/*.test.ts'] } })
