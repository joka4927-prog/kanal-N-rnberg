import type { ContentSection, FaqItem, RichText } from './model'

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [])

function blockToPlain(block: RichText[number]): string {
  if (block._type === 'dataTable') {
    const rows = Array.isArray(block.rows) ? (block.rows as { cells?: unknown }[]) : []
    return [strings([block.caption]), strings(block.columns), ...rows.map((row) => strings(row.cells))]
      .filter((cells) => cells.length > 0)
      .map((cells) => cells.join(' | '))
      .join('\n')
  }
  return block._type === 'block' ? (block.children ?? []).map((child) => child.text ?? '').join('') : ''
}

/** Extracts readable plain text from Portable Text blocks and tables (joined by blank lines). */
export function richTextToPlain(blocks: RichText | undefined): string {
  return (blocks ?? [])
    .map(blockToPlain)
    .filter((text) => text.trim().length > 0)
    .join('\n\n')
}

export function sectionsToPlain(sections: readonly ContentSection[]): string {
  return sections.map((s) => `${s.heading}\n\n${richTextToPlain(s.body)}`).join('\n\n')
}

export function faqsToPlain(faqs: readonly FaqItem[]): string {
  return faqs.map((f) => `${f.question}\n${f.answer}`).join('\n\n')
}

/** Splits text into words (letters incl. German umlauts and digits). */
export function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
}

export function wordCount(text: string): number {
  return words(text).length
}

/** Shortens text at a word boundary and appends an ellipsis when needed. */
export function truncate(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean
  const cut = clean.slice(0, maxLength - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:–-]+$/, '')}…`
}

/**
 * Markers that must never reach an indexable page. Square-bracket tokens such
 * as [COMPANY_NAME] are the convention for configurable placeholders.
 */
const PLACEHOLDER_PATTERNS: readonly RegExp[] = [
  /\[[A-ZÄÖÜ0-9_ -]{3,}\]/u,
  /\bTODO\b/,
  /\bTBD\b/,
  /lorem ipsum/i,
  /\bplatzhalter\b/i,
  /wird ergänzt/i,
  /\bmusterstraße\b/i,
  /\bXXX\b/,
]

export function findPlaceholder(text: string): string | undefined {
  for (const pattern of PLACEHOLDER_PATTERNS) {
    const match = pattern.exec(text)
    if (match) return match[0]
  }
  return undefined
}

/** Formats an ISO date as German long date, e.g. "30. November 2026". */
export function formatGermanDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Berlin',
  }).format(date)
}

/** Estimated reading time in minutes (German prose, ~200 words per minute). */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(wordCount(text) / 200))
}
