/**
 * Report of the consent-based phone-click counter (prepared 2026-12-10; the counter is OFF until the owner
 * approves it). Read-only.
 *
 *   node scripts/call-report.ts --in report.json [--out report.md]
 *   CALL_REPORT_TOKEN=… node scripts/call-report.ts --api https://<lead-api> --from 2027-01-01 --to 2027-01-31
 *
 * --in   a saved answer of GET /v1/events/call-click/report
 * --api  fetches that answer; the token comes only from the environment (never a command-line argument)
 * --dist optional build folder: its town pages help to classify paths
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { clickReportMarkdown, parseClickReport } from './calls/call-report-lib.ts'

const { values: args } = parseArgs({
  options: {
    in: { type: 'string' },
    api: { type: 'string' },
    from: { type: 'string' },
    to: { type: 'string' },
    dist: { type: 'string' },
    out: { type: 'string' },
  },
})

async function load(): Promise<unknown> {
  if (args.in) return JSON.parse(readFileSync(args.in, 'utf8'))
  if (args.api && args.from && args.to) {
    const token = process.env.CALL_REPORT_TOKEN?.trim()
    if (!token) throw new Error('CALL_REPORT_TOKEN fehlt in der Umgebung.')
    const url = new URL('/v1/events/call-click/report', args.api)
    url.searchParams.set('from', args.from)
    url.searchParams.set('to', args.to)
    const response = await fetch(url, { headers: { authorization: `Bearer ${token}` } })
    if (!response.ok) throw new Error(`Lead-API antwortet ${response.status}: ${(await response.text()).slice(0, 200)}`)
    return response.json()
  }
  throw new Error('Aufruf: --in report.json  oder  --api <url> --from JJJJ-MM-TT --to JJJJ-MM-TT (Token in CALL_REPORT_TOKEN)')
}

function distPaths(dir: string | undefined): string[] {
  if (!dir || !existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(dir, entry.name, 'index.html')))
    .map((entry) => `/${entry.name}/`)
}

try {
  const markdown = clickReportMarkdown(parseClickReport(await load()), distPaths(args.dist))
  if (args.out) writeFileSync(args.out, markdown)
  console.log(markdown)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
