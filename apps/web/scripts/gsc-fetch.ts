/**
 * Fetches Search Console data through the API: overall performance and performance in generative AI
 * features (AI Overviews and AI Mode, `scope: "generativeAi"`). Read-only; changes nothing on the site
 * or in Search Console. Inactive until the owner has set up access (docs/seo/search-console-api.md).
 *
 *   pnpm --filter @nsp/web gsc:fetch [--week | --start YYYY-MM-DD --end YYYY-MM-DD | --days 28]
 *        [--key <service-account.json>] [--site sc-domain:kanalreinigung-zentrale.de]
 *        [--scopes overall,generativeAi] [--country deu|all] [--out <folder>] [--dry-run]
 *
 * The key path can also come from GSC_KEY_FILE. Keep the key outside the repository.
 * Output: <out>/overall/, <out>/generativeAi/ (files like a manual export), <out>/*-detail/QueryPage.csv,
 * <out>/manifest.json. Then: weekly-report.mts --gsc <out>/overall, and geo-report.ts --in <out>.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import {
  GENERATIVE_AI_DATA_START,
  GscApiError,
  accessToken,
  defaultPeriod,
  parseServiceAccountKey,
  requestBody,
  type Scope,
  type ServiceAccountKey,
} from './gsc/gsc-api.ts'
import { fetchAll, lastCompleteWeek, plan } from './gsc/gsc-fetch-plan.ts'

const { values: args } = parseArgs({
  options: {
    key: { type: 'string' },
    site: { type: 'string', default: process.env.GSC_SITE ?? 'sc-domain:kanalreinigung-zentrale.de' },
    start: { type: 'string' },
    end: { type: 'string' },
    days: { type: 'string' },
    week: { type: 'boolean', default: false },
    scopes: { type: 'string', default: 'overall,generativeAi' },
    country: { type: 'string', default: 'deu' },
    out: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
})

function stop(message: string): never {
  console.error(`gsc-fetch: ${message}`)
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)
const scopes = args.scopes!.split(',').map((s) => s.trim()) as Scope[]
if (!scopes.length || scopes.some((s) => s !== 'overall' && s !== 'generativeAi')) stop('--scopes: overall, generativeAi or both')
if (args.country !== 'deu' && args.country !== 'all') stop('--country: deu (Germany, default) or all')
if ((args.start || args.end) && (args.week || args.days)) stop('either --start/--end, --week or --days')
if (Boolean(args.start) !== Boolean(args.end)) stop('--start and --end belong together')

let period: { startDate: string; endDate: string }
try {
  period = args.start
    ? { startDate: args.start, endDate: args.end! }
    : args.week
      ? lastCompleteWeek(today)
      : defaultPeriod(today, args.days ? Number(args.days) : 28)
  requestBody({ ...period, dimensions: ['date'] })
} catch (error) {
  stop((error as Error).message)
}

// generative AI data starts on 2026-05-18: shorten the period for that scope only, and say so
const datasets = plan(scopes, args.country === 'deu')
const aiStart = period.startDate < GENERATIVE_AI_DATA_START ? GENERATIVE_AI_DATA_START : period.startDate
if (scopes.includes('generativeAi') && period.endDate < GENERATIVE_AI_DATA_START)
  stop(`generative AI data starts on ${GENERATIVE_AI_DATA_START}`)

const out = resolve(
  args.out ?? join(import.meta.dirname, '..', '..', '..', 'reports', 'seo-weekly', 'inbox', `api-${period.startDate}_${period.endDate}`),
)

if (args['dry-run']) {
  console.log(`Site: ${args.site}\nPeriod: ${period.startDate}..${period.endDate}\nOutput: ${out}\n`)
  for (const d of datasets) {
    const body = requestBody({
      ...period,
      startDate: d.scope === 'generativeAi' ? aiStart : period.startDate,
      dimensions: d.dimensions,
      scope: d.scope,
      filters: d.germany ? [{ dimension: 'country', expression: 'deu' }] : undefined,
    })
    console.log(`${d.folder}/${d.file}: ${JSON.stringify(body)}`)
  }
  process.exit(0)
}

const keyFile = args.key ?? process.env.GSC_KEY_FILE
if (!keyFile) stop('no key: --key <file> or GSC_KEY_FILE (setup: docs/seo/search-console-api.md)')
let key: ServiceAccountKey
try {
  key = parseServiceAccountKey(readFileSync(keyFile, 'utf8'))
} catch (error) {
  stop(`${keyFile}: ${(error as Error).message}`)
}

try {
  const token = await accessToken(key, fetch, Math.floor(Date.now() / 1000))
  const outcome = { files: {} as Record<string, string>, results: [] as Awaited<ReturnType<typeof fetchAll>>['results'] }
  for (const scope of scopes) {
    const scoped = await fetchAll(
      args.site!,
      { startDate: scope === 'generativeAi' ? aiStart : period.startDate, endDate: period.endDate },
      datasets.filter((d) => d.scope === scope),
      token,
      { fetch },
    )
    Object.assign(outcome.files, scoped.files)
    outcome.results.push(...scoped.results)
  }
  for (const [path, content] of Object.entries(outcome.files)) {
    mkdirSync(dirname(join(out, path)), { recursive: true })
    writeFileSync(join(out, path), content)
  }
  const manifest = {
    site: args.site,
    period,
    generativeAiStart: scopes.includes('generativeAi') ? aiStart : undefined,
    fetched: new Date().toISOString(),
    country: args.country,
    results: outcome.results,
  }
  writeFileSync(join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  for (const r of outcome.results)
    console.log(
      `${r.status === 'ok' ? 'ok ' : '-- '} ${r.path}: ${r.rows} rows${r.filtered ? ', Germany' : ''}${r.note ? ` (${r.note})` : ''}`,
    )
  console.log(`\nWritten to ${out}`)
} catch (error) {
  if (error instanceof GscApiError) {
    const hint =
      error.status === 401 || error.status === 403
        ? ' – is the service account added to the property (Settings › Users and permissions) and is the API enabled in the Google Cloud project?'
        : error.status === 429
          ? ' – quota exhausted; try again later'
          : ''
    stop(`Search Console API ${error.status}${error.reason ? ` ${error.reason}` : ''}: ${error.message}${hint}`)
  }
  throw error
}
