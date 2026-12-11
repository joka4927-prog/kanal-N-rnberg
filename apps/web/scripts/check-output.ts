/**
 * Post-build verification of the generated site.
 * Usage: node scripts/check-output.ts [outDir]   (default: dist-fixtures if present, else dist)
 * Exits with code 1 when any issue is found.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { SHOW_AI_IMAGE_LABEL } from '../src/lib/aiImageMap.ts'
import { checkOutput, type ContactConfig, type PageFile } from './output-checks.ts'

const root = join(import.meta.dirname, '..')
const argDir = process.argv[2]
const outDir = join(root, argDir ?? (existsSync(join(root, 'dist-fixtures')) ? 'dist-fixtures' : 'dist'))
if (!existsSync(outDir)) {
  console.error(`Output directory not found: ${outDir}. Run a build first.`)
  process.exit(1)
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (name.startsWith('.')) return []
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

const files = walk(outDir)
const toUrl = (file: string) => `/${relative(outDir, file).split(sep).join('/')}`
const pages: PageFile[] = []
const assets = new Set<string>()
for (const file of files) {
  const url = toUrl(file)
  if (url.endsWith('/index.html')) pages.push({ path: url.slice(0, -'index.html'.length), html: readFileSync(file, 'utf8') })
  else if (url === '/404.html') pages.push({ path: url, html: readFileSync(file, 'utf8') })
  else assets.add(url)
}

const sitemapXml = existsSync(join(outDir, 'sitemap.xml')) ? readFileSync(join(outDir, 'sitemap.xml'), 'utf8') : ''
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? '')
const origin = locs[0] ? new URL(locs[0]).origin : 'http://localhost'
const canonicalOrigin =
  /<link rel="canonical" href="([^"]+)"/.exec(pages.find((p) => p.path === '/')?.html ?? '')?.[1]?.replace(/\/$/, '') ?? origin
const sitemap = locs.map((loc) => new URL(loc).pathname)
const redirectsFile = join(outDir, '_redirects')
const redirectSources = existsSync(redirectsFile)
  ? readFileSync(redirectsFile, 'utf8')
      .split('\n')
      .map((line) => line.trim().split(/\s+/)[0] ?? '')
      .filter((s) => s.startsWith('/'))
  : []

/** The build report of this output (written by integrations/cloudflare-artifacts.mjs) holds the central contact data. */
function buildContact(): ContactConfig | undefined {
  const reportsDir = join(root, '.reports')
  if (!existsSync(reportsDir)) return undefined
  for (const name of readdirSync(reportsDir).filter((n) => /^build-report.*\.json$/.test(n))) {
    const report = JSON.parse(readFileSync(join(reportsDir, name), 'utf8')) as { outDir?: string; contact?: ContactConfig }
    if (report.outDir && resolve(report.outDir) === resolve(outDir)) return report.contact
  }
  return undefined
}
const contact = buildContact()
if (!contact) {
  console.error(`No build report with contact data for ${outDir} in .reports/ – build again, then check.`)
  process.exit(1)
}

const issues = checkOutput({
  pages,
  sitemap,
  redirectSources,
  assets,
  siteUrl: canonicalOrigin,
  preview: process.env.SITE_ENV === 'preview' && process.env.PREVIEW_INDEXING !== 'true',
  aiImageLabel: SHOW_AI_IMAGE_LABEL,
  contact,
})
const indexable = pages.filter((p) => /<meta name="robots" content="index/.test(p.html)).length
const telLinks = pages.reduce((n, p) => n + (p.html.match(/href="tel:/g) ?? []).length, 0)
const mailLinks = pages.reduce((n, p) => n + (p.html.match(/href="mailto:/g) ?? []).length, 0)
console.log(
  `Checked ${pages.length} pages in ${relative(root, outDir)} (${indexable} indexable, ${sitemap.length} in sitemap, ${redirectSources.length} redirect rules; ${telLinks} tel: and ${mailLinks} mailto: links against ${contact.phoneE164 ?? 'no phone'} / ${contact.email ?? 'no e-mail'}${contact.townEmails?.length ? ` + ${contact.townEmails.length} town addresses` : ''}).`,
)
if (issues.length > 0) {
  for (const issue of issues) console.error(`✗ ${issue.path}: ${issue.message}`)
  console.error(`${issues.length} issue(s) found.`)
  process.exit(1)
}
console.log('✓ All output checks passed.')
