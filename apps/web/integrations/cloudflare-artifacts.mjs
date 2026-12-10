// @ts-check
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Turns build-time endpoint outputs into Cloudflare artifacts:
 * - /cf-redirects.txt  → _redirects (Workers static assets redirect rules)
 * - /build-report.json → moved OUT of the public output into .reports/ (never deployed)
 * - _headers            → with PUBLIC_CF_BEACON_TOKEN only: the CSP also allows the Web Analytics script
 *                         (consent-gated in Statistics.astro); without it the CSP stays as written
 * Endpoints are used because they run inside Vite with access to the content model.
 * @returns {import('astro').AstroIntegration}
 */
/** Adds the Web Analytics script host to every script-src of the CSP (idempotent). */
export function allowBeaconScript(text) {
  return text.replace(/script-src ([^;\n]*)/g, (match, sources) =>
    sources.includes('https://static.cloudflareinsights.com') ? match : `script-src ${sources} https://static.cloudflareinsights.com`,
  )
}

export function cloudflareArtifacts() {
  return {
    name: 'nsp:cloudflare-artifacts',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir)
        const redirects = join(out, 'cf-redirects.txt')
        if (existsSync(redirects)) renameSync(redirects, join(out, '_redirects'))

        const headers = join(out, '_headers')
        if (process.env.PUBLIC_CF_BEACON_TOKEN?.trim() && existsSync(headers)) {
          writeFileSync(headers, allowBeaconScript(readFileSync(headers, 'utf8')))
          logger.info('CSP: Cloudflare Web Analytics (static.cloudflareinsights.com) erlaubt – nur nach Zustimmung geladen.')
        }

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
          // check-output.ts finds the report of the output it checks by this path
          data.outDir = out
          writeFileSync(target, JSON.stringify(data, null, 2))
          logger.info(
            `${data.environment}: ${data.routes.total} Seiten (${data.routes.indexable} indexierbar), ${data.excluded.length} ausgeschlossen, ${data.qualityErrors} Qualitätsfehler. Bericht: ${target}`,
          )
        }
      },
    },
  }
}
