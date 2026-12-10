/**
 * How unique the local pages are (town pages and service pages of towns), measured two ways:
 *
 * 1. Editorial text – intro, local information, local sections and questions, after hiding town and
 *    service names: the same measure as the build check (findCityServiceDuplicates in
 *    packages/domain/src/quality.ts, 3-word shingles, fails at 0.45). Here every page gets its nearest
 *    neighbour, so the report shows how far each page is from the limit, not only whether it passes.
 * 2. Rendered page – the visible text of <main> as delivered (without data-nosnippet parts): which
 *    share of its words stands in blocks that no other page has, and which share is shared by at least
 *    half of the pages (layout text such as process steps, cost factors, contact).
 *
 * Read-only. The domain package cannot be imported by node directly (extensionless imports), so the
 * few lines of the measure are repeated here; tests/uniqueness.test.ts proves that both give the same
 * numbers.
 */
import { faqsToPlain, richTextToPlain, sectionsToPlain, words } from '../../../../packages/domain/src/text.ts'
import type { ContentSection, FaqItem, RichText } from '../../../../packages/domain/src/model.ts'

export const SHINGLE_SIZE = 3
/** QUALITY_LIMITS.nearDuplicateThreshold in packages/domain/src/quality.ts. */
export const FAIL_AT = 0.45

/** Every known name replaced by a neutral token (same as neutralizeCityNames). */
export function neutralize(text: string, names: readonly string[]): string {
  let result = text.toLowerCase()
  for (const name of [...names].sort((a, b) => b.length - a.length)) {
    if (!name.trim()) continue
    result = result.split(name.toLowerCase()).join(' ortsname ')
  }
  return result
}

export function shingleSet(text: string, size = SHINGLE_SIZE): Set<string> {
  const tokens = words(text)
  const result = new Set<string>()
  for (let i = 0; i + size <= tokens.length; i++) result.add(tokens.slice(i, i + size).join(' '))
  return result
}

export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 0
  let common = 0
  const [small, large] = a.size <= b.size ? [a, b] : [b, a]
  for (const item of small) if (large.has(item)) common++
  return common / (a.size + b.size - common)
}

export interface LocalText {
  intro?: RichText
  localServiceInfo?: RichText
  sections?: readonly ContentSection[]
  faqs?: readonly FaqItem[]
}

/** Same parts as landingPageEditorialText. */
export function editorialText(page: LocalText): string {
  return [
    richTextToPlain(page.intro),
    richTextToPlain(page.localServiceInfo),
    sectionsToPlain(page.sections ?? []),
    faqsToPlain(page.faqs ?? []),
  ].join('\n\n')
}

export interface Neighbour {
  id: string
  nearest?: string
  similarity: number
}

/** Each item's most similar other item. `compareWith` limits whom an item is compared with. */
export function nearestNeighbours(
  items: readonly { id: string; shingles: ReadonlySet<string> }[],
  compareWith: (a: string, b: string) => boolean = () => true,
): Neighbour[] {
  const best = new Map<string, Neighbour>(items.map((i) => [i.id, { id: i.id, similarity: 0 }]))
  items.forEach((a, i) => {
    for (const b of items.slice(i + 1)) {
      const s = jaccard(a.shingles, b.shingles)
      if (compareWith(a.id, b.id) && s > best.get(a.id)!.similarity) best.set(a.id, { id: a.id, nearest: b.id, similarity: s })
      if (compareWith(b.id, a.id) && s > best.get(b.id)!.similarity) best.set(b.id, { id: b.id, nearest: a.id, similarity: s })
    }
  })
  return items.map((i) => best.get(i.id)!)
}

// ---------------------------------------------------------------------------------------------------
// Rendered pages

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const DROP = new Set(['script', 'style', 'svg', 'template', 'noscript', 'iframe', 'canvas'])
const BLOCK = new Set([
  'p',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'dt',
  'dd',
  'td',
  'th',
  'summary',
  'figcaption',
  'blockquote',
  'div',
  'section',
  'article',
  'header',
  'footer',
  'aside',
  'nav',
  'ul',
  'ol',
  'dl',
  'table',
  'tr',
  'details',
  'form',
  'label',
  'button',
  'figure',
  'address',
])
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  shy: '',
  ndash: '–',
  mdash: '—',
  hellip: '…',
}
export function decodeEntities(text: string): string {
  return text
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code: string) => {
      if (code[0] === '#') return String.fromCodePoint(code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)))
      return ENTITIES[code.toLowerCase()] ?? all
    })
    .replace(/[\u00AD\u200B]/g, '')
}

/** Visible text blocks of the <main> element, without scripts, drawings and data-nosnippet parts. */
export function mainBlocks(html: string): string[] {
  const start = html.search(/<main[\s>]/i)
  const end = html.toLowerCase().lastIndexOf('</main>')
  if (start === -1 || end === -1 || end < start) return []
  const source = html.slice(start, end)
  const blocks: string[] = []
  let current = ''
  const flush = () => {
    const text = decodeEntities(current).replace(/\s+/g, ' ').trim()
    if (text) blocks.push(text)
    current = ''
  }
  let skip: { name: string; depth: number } | undefined
  let last = 0
  for (const m of source.matchAll(TAG)) {
    if (!skip) current += source.slice(last, m.index)
    last = m.index + m[0].length
    if (m[0].startsWith('<!--')) continue
    const closing = m[1] === '/'
    const name = m[2]!.toLowerCase()
    const attrs = m[3] ?? ''
    const selfClosing = VOID.has(name) || /\/\s*$/.test(attrs)
    if (skip) {
      if (name === skip.name && !selfClosing) skip.depth += closing ? -1 : 1
      if (skip.depth === 0) skip = undefined
      continue
    }
    if (!closing && !selfClosing && (DROP.has(name) || /(^|\s)data-nosnippet(\s|=|$)/i.test(attrs))) {
      skip = { name, depth: 1 }
      continue
    }
    if (name === 'br' || name === 'img') current += ' '
    else if (BLOCK.has(name)) flush()
  }
  if (!skip) current += source.slice(last)
  flush()
  return blocks
}

export interface PageBlocks {
  id: string
  blocks: string[]
  /** Page type; „shared“ counts within it (default: all pages are one group). */
  group?: string
}

export interface BlockStats {
  id: string
  words: number
  /** Words in blocks that no other analysed page has, not even nearly (names hidden). */
  uniqueWords: number
  /** Words in blocks that are on no other page as they are, but nearly: a sentence pattern with other names or numbers. */
  patternWords: number
  /** Words in blocks that at least half of the pages of the same group have (layout text of that page type). */
  sharedByHalfWords: number
}

/** Shingle overlap from which two different blocks count as one pattern. */
export const PATTERN_AT = 0.5

/**
 * Blocks (distinct texts after hiding names) that have a nearly equal block on another page: equal
 * shingles ≥ `threshold`. Blocks of fewer than three words have no shingles and only compare exactly.
 */
export function patternBlocks(blockPages: ReadonlyMap<string, ReadonlySet<string>>, threshold = PATTERN_AT): Set<string> {
  const keys = [...blockPages.keys()]
  const prints = keys.map((k) => shingleSet(k))
  const index = new Map<string, number[]>()
  prints.forEach((set, i) => {
    for (const s of set) index.set(s, [...(index.get(s) ?? []), i])
  })
  const result = new Set<string>()
  prints.forEach((set, i) => {
    if (set.size === 0) return
    const common = new Map<number, number>()
    for (const s of set) for (const j of index.get(s)!) if (j !== i) common.set(j, (common.get(j) ?? 0) + 1)
    const pages = blockPages.get(keys[i]!)!
    for (const [j, n] of common) {
      // on another page: the other block has at least one page this block is not on
      const otherPages = blockPages.get(keys[j]!)!
      const elsewhere = [...otherPages].some((p) => !pages.has(p))
      if (elsewhere && n / (set.size + prints[j]!.size - n) >= threshold) {
        result.add(keys[i]!)
        break
      }
    }
  })
  return result
}

/**
 * Words per page in unique blocks (no other page has them, not even as a pattern with other names),
 * in pattern blocks, and in blocks that at least half of the pages of its group have. Blocks are
 * compared after hiding town and service names.
 */
function keyBlocks(pages: readonly PageBlocks[], names: readonly string[]) {
  return pages.map((p) => ({
    id: p.id,
    group: p.group ?? '',
    blocks: p.blocks.map((text) => ({ text, words: words(neutralize(text, names)) })).filter((b) => b.words.length > 0),
  }))
}

export interface PatternGroup {
  /** First words of the blocks (names hidden as „ortsname“). */
  opening: string
  /** Pages whose block starts like this and has a near copy elsewhere. */
  pages: number
  example: string
}

/** Sentence patterns: pattern blocks grouped by their first `openingWords` words, most frequent first. */
export function patternGroups(pages: readonly PageBlocks[], names: readonly string[], openingWords = 6): PatternGroup[] {
  const keyed = keyBlocks(pages, names)
  const blockPages = new Map<string, Set<string>>()
  const example = new Map<string, string>()
  for (const page of keyed)
    for (const b of page.blocks) {
      const key = b.words.join(' ')
      blockPages.set(key, (blockPages.get(key) ?? new Set()).add(page.id))
      if (!example.has(key)) example.set(key, b.text)
    }
  const groups = new Map<string, PatternGroup>()
  for (const key of patternBlocks(blockPages)) {
    if (blockPages.get(key)!.size !== 1) continue
    const opening = key.split(' ').slice(0, openingWords).join(' ')
    const group = groups.get(opening) ?? { opening, pages: 0, example: example.get(key)! }
    group.pages++
    groups.set(opening, group)
  }
  return [...groups.values()].sort((a, b) => b.pages - a.pages || a.opening.localeCompare(b.opening))
}

export interface NearCopyScope {
  /** Paragraph-sized blocks (at least `minWords` words) that exist on one page only. */
  blocks: number
  /** … whose near copy (≥ PATTERN_AT) is only on pages of the same town. */
  sameTown: number
  /** … whose near copy is only on pages of other towns. */
  otherTowns: number
  both: number
}

/**
 * Where near copies come from: the same town (a local fact told again on another page of that town)
 * or other towns (a sentence pattern with other names). Pages carry their town in `group`.
 */
export function nearCopyScope(pages: readonly PageBlocks[], names: readonly string[], minWords = 8): NearCopyScope {
  const blocks = keyBlocks(pages, names).flatMap((p) =>
    p.blocks.filter((b) => b.words.length >= minWords).map((b) => ({ page: p.id, town: p.group, key: b.words.join(' ') })),
  )
  const pagesWith = new Map<string, Set<string>>()
  for (const b of blocks) pagesWith.set(b.key, (pagesWith.get(b.key) ?? new Set()).add(b.page))
  const singles = blocks.filter((b) => pagesWith.get(b.key)!.size === 1).map((b) => ({ ...b, shingles: shingleSet(b.key) }))
  const index = new Map<string, number[]>()
  singles.forEach((b, i) => b.shingles.forEach((s) => index.set(s, [...(index.get(s) ?? []), i])))
  const scope: NearCopyScope = { blocks: singles.length, sameTown: 0, otherTowns: 0, both: 0 }
  for (const b of singles) {
    const common = new Map<number, number>()
    for (const s of b.shingles) for (const j of index.get(s)!) if (singles[j]!.page !== b.page) common.set(j, (common.get(j) ?? 0) + 1)
    let same = false
    let other = false
    for (const [j, n] of common)
      if (n / (b.shingles.size + singles[j]!.shingles.size - n) >= PATTERN_AT) {
        if (singles[j]!.town === b.town) same = true
        else other = true
      }
    if (same && other) scope.both++
    else if (same) scope.sameTown++
    else if (other) scope.otherTowns++
  }
  return scope
}

export function blockStats(pages: readonly PageBlocks[], names: readonly string[]): BlockStats[] {
  const keyed = keyBlocks(pages, names).map((p) => ({ ...p, blocks: p.blocks.map((b) => b.words) }))
  const blockPages = new Map<string, Set<string>>()
  const inGroup = new Map<string, number>()
  const groupSize = new Map<string, number>()
  for (const page of keyed) {
    groupSize.set(page.group, (groupSize.get(page.group) ?? 0) + 1)
    for (const key of new Set(page.blocks.map((w) => w.join(' ')))) {
      blockPages.set(key, (blockPages.get(key) ?? new Set()).add(page.id))
      const grouped = `${page.group}|${key}`
      inGroup.set(grouped, (inGroup.get(grouped) ?? 0) + 1)
    }
  }
  const patterns = patternBlocks(blockPages)
  return keyed.map((page) => {
    const half = Math.max(2, Math.ceil(groupSize.get(page.group)! / 2))
    let total = 0
    let unique = 0
    let pattern = 0
    let shared = 0
    for (const w of page.blocks) {
      const key = w.join(' ')
      total += w.length
      if (blockPages.get(key)!.size === 1) {
        if (patterns.has(key)) pattern += w.length
        else unique += w.length
      }
      if (inGroup.get(`${page.group}|${key}`)! >= half) shared += w.length
    }
    return { id: page.id, words: total, uniqueWords: unique, patternWords: pattern, sharedByHalfWords: shared }
  })
}

/** The share of a page's words that are unique (0 for an empty page). */
export const uniqueShare = (s: BlockStats) => (s.words ? s.uniqueWords / s.words : 0)
export const sharedShare = (s: BlockStats) => (s.words ? s.sharedByHalfWords / s.words : 0)

/** Value at quantile q (0…1) of numbers, nearest rank. */
export function quantile(values: readonly number[], q: number): number {
  if (!values.length) return Number.NaN
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1))]!
}
