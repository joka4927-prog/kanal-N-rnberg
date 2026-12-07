import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

/** The workspace root (pnpm-workspace.yaml), found from this file – also from Stryker's sandbox copy. */
function workspaceRoot(): string {
  let dir = dirname(fileURLToPath(import.meta.url))
  while (!existsSync(join(dir, 'pnpm-workspace.yaml'))) {
    const parent = dirname(dir)
    if (parent === dir) throw new Error('pnpm-workspace.yaml not found above vitest.stryker.config.ts')
    dir = parent
  }
  return dir.replace(/\\/g, '/')
}

/**
 * Used only by mutation testing (Stryker): unit tests, never the Playwright specs in e2e/.
 * Stryker copies apps/web into .stryker-tmp/sandbox-…/, so a relative import that leaves the app
 * (scripts/output-checks.ts → ../../../packages/domain/src/serp.ts, kept relative because Node runs
 * that script without a bundler) would point into the sandbox. The alias maps it back to the workspace.
 */
export default defineConfig({
  resolve: { alias: [{ find: /^(?:\.\.\/)+packages\/domain\/src\//, replacement: `${workspaceRoot()}/packages/domain/src/` }] },
  test: { include: ['tests/**/*.test.ts'] },
})
