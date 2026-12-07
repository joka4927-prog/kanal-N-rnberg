/**
 * Post-build verification of the generated site.
 * Usage: node scripts/check-output.ts [outDir]   (default: dist-fixtures if present, else dist)
 * Exits with code 1 when any issue is found.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { checkOutput, type PageFile } from './output-checks.ts'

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

const issues = checkOutput({
  pages,
  sitemap,
  redirectSources,
  assets,
  siteUrl: canonicalOrigin,
  preview: process.env.SITE_ENV === 'preview' && process.env.PREVIEW_INDEXING !== 'true',
})
const indexable = pages.filter((p) => /<meta name="robots" content="index/.test(p.html)).length
console.log(
  `Checked ${pages.length} pages in ${relative(root, outDir)} (${indexable} indexable, ${sitemap.length} in sitemap, ${redirectSources.length} redirect rules).`,
)
if (issues.length > 0) {
  for (const issue of issues) console.error(`✗ ${issue.path}: ${issue.message}`)
  console.error(`${issues.length} issue(s) found.`)
  process.exit(1)
}
console.log('✓ All output checks passed.')
