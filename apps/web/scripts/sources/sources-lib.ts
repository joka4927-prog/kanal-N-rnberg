/**
 * Recurring check of the external sources the site cites (owner's Phase 3 brief §10, 2026-12-10).
 * Pure functions, unit tested in tests/sources.test.ts. A 403 or 429 is NOT a broken source: many
 * authorities block automated requests. Those links are listed for a check in a normal browser and are
 * never removed because of the status alone.
 */

export type SourceState = 'ok' | 'redirect' | 'blocked' | 'gone' | 'server-error' | 'network' | 'other'

export interface Probe {
  url: string
  status?: number
  /** Final URL after redirects (when the request followed them). */
  finalUrl?: string
  /** Status of the first response when it was a redirect. */
  firstStatus?: number
  headers?: Record<string, string>
  error?: string
}

export interface Verdict {
  url: string
  state: SourceState
  detail: string
  /** What an editor should do; empty for ok. */
  action: string
}

const ENTITY: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' }

/** External http(s) links of a page (own host excluded), without fragments, de-duplicated. */
export function externalLinks(html: string, ownHost: string): string[] {
  const found = new Set<string>()
  for (const [, raw = ''] of html.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/gi)) {
    const href = raw.replace(/&(?:amp|quot|#39|lt|gt);/g, (e) => ENTITY[e] ?? e)
    let url: URL
    try {
      url = new URL(href)
    } catch {
      continue
    }
    const host = url.hostname.replace(/^www\./, '')
    if (host === ownHost.replace(/^www\./, '')) continue
    url.hash = ''
    found.add(url.toString())
  }
  return [...found].sort()
}

/** Signs that a bot filter (not the page) answered. */
function looksLikeBotFilter(headers: Record<string, string> = {}): boolean {
  const server = (headers['server'] ?? '').toLowerCase()
  return Boolean(headers['cf-mitigated'] || headers['x-amzn-waf-action'] || server.includes('cloudflare') || server.includes('akamai'))
}

function sameDocument(a: string, b: string): boolean {
  const norm = (u: string) => {
    try {
      const url = new URL(u)
      url.hash = ''
      return `${url.protocol}//${url.hostname.replace(/^www\./, '')}${url.pathname.replace(/\/$/, '')}${url.search}`
    } catch {
      return u
    }
  }
  return norm(a) === norm(b)
}

export function classify(probe: Probe): Verdict {
  const { url, status, finalUrl, firstStatus, error } = probe
  if (error || status === undefined)
    return { url, state: 'network', detail: error ?? 'keine Antwort', action: 'Später erneut prüfen; bleibt es so, im Browser öffnen.' }
  if (status === 401 || status === 403 || status === 429 || (status === 503 && looksLikeBotFilter(probe.headers)))
    return {
      url,
      state: 'blocked',
      detail: `HTTP ${status}${looksLikeBotFilter(probe.headers) ? ' (Bot-Schutz)' : ''}`,
      action: 'Im normalen Browser öffnen. Lädt die Seite dort, bleibt der Link (nicht wegen 403/429 entfernen).',
    }
  if (status === 404 || status === 410)
    return {
      url,
      state: 'gone',
      detail: `HTTP ${status}`,
      action: 'Quelle ist weg: neue Fundstelle suchen (Archiv nur als Beleg), Zitat neu prüfen, Link ersetzen.',
    }
  if (status >= 500)
    return {
      url,
      state: 'server-error',
      detail: `HTTP ${status}`,
      action: 'Später erneut prüfen; erst nach mehreren Läufen als defekt behandeln.',
    }
  if (status >= 200 && status < 300) {
    if (finalUrl && !sameDocument(url, finalUrl)) {
      const permanent = firstStatus === 301 || firstStatus === 308
      return {
        url,
        state: 'redirect',
        detail: `${firstStatus ?? 'Weiterleitung'} → ${finalUrl}`,
        action: permanent
          ? 'Dauerhafte Weiterleitung: Ziel öffnen, Zitat prüfen, Link auf das Ziel umstellen.'
          : 'Vorübergehende Weiterleitung: beobachten.',
      }
    }
    return { url, state: 'ok', detail: `HTTP ${status}`, action: '' }
  }
  return { url, state: 'other', detail: `HTTP ${status}`, action: 'Im Browser prüfen.' }
}

export interface SourceRecord extends Verdict {
  pages: string[]
}

/** Previously failing → now ok, newly failing, still failing (by URL). */
export function compareRuns(previous: readonly SourceRecord[], current: readonly SourceRecord[]) {
  const failing = (r: SourceRecord) => r.state !== 'ok' && r.state !== 'redirect'
  const before = new Map(previous.map((r) => [r.url, r]))
  const newlyFailing = current.filter((r) => failing(r) && !(before.get(r.url) && failing(before.get(r.url) as SourceRecord)))
  const recovered = current.filter((r) => !failing(r) && before.get(r.url) && failing(before.get(r.url) as SourceRecord))
  const stillFailing = current.filter((r) => failing(r) && before.get(r.url) && failing(before.get(r.url) as SourceRecord))
  return { newlyFailing, recovered, stillFailing }
}

const STATE_LABEL: Record<SourceState, string> = {
  ok: 'erreichbar',
  redirect: 'Weiterleitung',
  blocked: 'Bot-Schutz / Rate-Limit (im Browser prüfen)',
  gone: 'nicht mehr vorhanden (404/410)',
  'server-error': 'Serverfehler',
  network: 'Netzwerk / DNS / Zeitüberschreitung',
  other: 'sonstiger Status',
}

export function sourcesMarkdown(
  meta: { base: string; date: string; pages: number },
  records: readonly SourceRecord[],
  previous?: readonly SourceRecord[],
): string {
  const counts = new Map<SourceState, number>()
  for (const r of records) counts.set(r.state, (counts.get(r.state) ?? 0) + 1)
  const lines = [
    `# Quellen-Check ${meta.date}`,
    '',
    `${records.length} externe Links auf ${meta.pages} Seiten von ${meta.base}. Geprüft wird nur, ob die Adresse antwortet – ob das Zitat noch stimmt, zeigt erst das Öffnen der Quelle (jährliche Prüfung laut CLAUDE.md).`,
    '',
    '| Zustand | Links |',
    '|---|---:|',
    ...(['ok', 'redirect', 'blocked', 'gone', 'server-error', 'network', 'other'] as SourceState[])
      .filter((s) => counts.get(s))
      .map((s) => `| ${STATE_LABEL[s]} | ${counts.get(s)} |`),
    '',
  ]
  if (previous) {
    const diff = compareRuns(previous, records)
    lines.push('## Veränderung zum letzten Lauf', '')
    lines.push(
      `- neu auffällig: ${diff.newlyFailing.length}`,
      `- wieder erreichbar: ${diff.recovered.length}`,
      `- weiterhin auffällig: ${diff.stillFailing.length}`,
      '',
    )
  }
  const attention = records.filter((r) => r.state !== 'ok')
  if (attention.length === 0) lines.push('Alle Quellen antworten.', '')
  for (const state of ['gone', 'network', 'server-error', 'other', 'redirect', 'blocked'] as SourceState[]) {
    const group = attention.filter((r) => r.state === state)
    if (group.length === 0) continue
    lines.push(`## ${STATE_LABEL[state]} (${group.length})`, '')
    for (const r of group) {
      lines.push(
        `- ${r.url} – ${r.detail}`,
        `  - Zu tun: ${r.action}`,
        `  - Zitiert auf: ${r.pages.slice(0, 5).join(', ')}${r.pages.length > 5 ? ` (+${r.pages.length - 5})` : ''}`,
      )
    }
    lines.push('')
  }
  return lines.join('\n')
}
