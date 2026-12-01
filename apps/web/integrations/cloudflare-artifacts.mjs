// @ts-check
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Turns build-time endpoint outputs into Cloudflare artifacts:
 * - /cf-redirects.txt  → _redirects (Workers static assets redirect rules)
 * - /build-report.json → moved OUT of the public output into .reports/ (never deployed)
 * Endpoints are used because they run inside Vite with access to the content model.
 * @returns {import('astro').AstroIntegration}
 */
export function cloudflareArtifacts() {
  return {
    name: 'nsp:cloudflare-artifacts',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir)
        const redirects = join(out, 'cf-redirects.txt')
        if (existsSync(redirects)) renameSync(redirects, join(out, '_redirects'))

        const report = join(out, 'build-report.json')
        if (existsSync(report)) {
          const reportsDir = join(process.cwd(), '.reports')
          mkdirSync(reportsDir, { recursive: true })
          const target = join(
            reportsDir,
            `build-report${process.env.ASTRO_OUT_DIR ? `-${process.env.ASTRO_OUT_DIR.replace(/[^a-z0-9-]/gi, '')}` : ''}.json`,
          )
          rmSync(target, { force: true })
          renameSync(report, target)
          const data = JSON.parse(readFileSync(target, 'utf8'))
          logger.info(
            `${data.environment}: ${data.routes.total} Seiten (${data.routes.indexable} indexierbar), ${data.excluded.length} ausgeschlossen, ${data.qualityErrors} Qualitätsfehler. Bericht: ${target}`,
          )
        }
      },
    },
  }
}
