import { defineConfig } from 'vitest/config'

/**
 * One Vitest run for the whole workspace. Each project keeps its tests next
 * to its code; Playwright end-to-end specs (apps/web/e2e) are not included.
 */
export default defineConfig({
  test: {
    // `pnpm test:coverage` – line and branch coverage of all logic modules (reports in coverage/, not committed)
    coverage: {
      provider: 'v8',
      include: [
        'packages/*/src/**/*.ts',
        'apps/lead-api/src/**/*.ts',
        'apps/publish-hook/src/**/*.ts',
        'apps/web/src/**/*.ts',
        'apps/web/scripts/output-checks.ts',
      ],
      exclude: ['**/*.d.ts'],
      reporter: ['text', 'json', 'json-summary', 'html'],
      reportsDirectory: 'coverage',
    },
    projects: [
      { test: { name: 'domain', root: 'packages/domain', include: ['test/**/*.test.ts'] } },
      { test: { name: 'contracts', root: 'packages/contracts', include: ['test/**/*.test.ts'] } },
      { test: { name: 'web', root: 'apps/web', include: ['tests/**/*.test.ts'] } },
      { test: { name: 'lead-api', root: 'apps/lead-api', include: ['test/**/*.test.ts'] } },
      { test: { name: 'publish-hook', root: 'apps/publish-hook', include: ['test/**/*.test.ts'] } },
    ],
  },
})
