import type { PostalAddress, RichText } from '@nsp/domain'

/**
 * The Impressum as cards (owner, 2026-12-09: like the model page the owner sent). The text stays
 * in the CMS: every H2 starts a card, paragraphs are its lead lines, and list items written as
 * „**Label:** Wert“ become label/value rows.
 */
export interface Segment {
  text: string
  href?: string
  strong?: boolean
}
export interface ImprintRow {
  label: string
  value: Segment[]
}
export interface ImprintSection {
  heading: string
  lines: { segments: Segment[]; strong: boolean }[]
  rows: ImprintRow[]
}

type Block = RichText[number]
type Span = { text?: string; marks?: string[] }

function segments(block: Block): Segment[] {
  const defs = Array.isArray(block.markDefs) ? (block.markDefs as { _key?: string; _type?: string; href?: string }[]) : []
  return ((block.children ?? []) as Span[]).flatMap((child) => {
    const text = child.text ?? ''
    if (!text) return []
    const marks = child.marks ?? []
    const href = defs.find((d) => d._type === 'link' && d._key && marks.includes(d._key))?.href
    return [{ text, ...(href && { href }), ...(marks.includes('strong') && { strong: true }) }]
  })
}

const plain = (parts: Segment[]) => parts.map((s) => s.text).join('')

/** A list item „**Label:** Wert“ → row; anything else stays a line. */
function row(parts: Segment[]): ImprintRow | undefined {
  const [first, ...rest] = parts
  const label = first?.strong ? /^(.+?):\s*$/.exec(first.text)?.[1] : undefined
  if (!label) return undefined
  const value = rest.map((s, i) => (i === 0 ? { ...s, text: s.text.replace(/^\s+/, '') } : s)).filter((s) => s.text)
  return value.length > 0 ? { label, value } : undefined
}

export const OFFICE_LABEL = 'Büro in Deutschland'

/**
 * Cards from the CMS text. With the company's own office (`officeAddress`, owner 2026-12-09) the first
 * card gets the row „Büro in Deutschland“ before the registered office, so the two stay apart and the
 * office appears only where the address may be shown.
 */
export function imprintSections(body: RichText, office?: PostalAddress): ImprintSection[] {
  const sections = parseSections(body)
  const first = sections[0]
  if (office && first && !first.rows.some((r) => r.label === OFFICE_LABEL))
    first.rows.unshift({ label: OFFICE_LABEL, value: [{ text: `${office.street}, ${office.postalCode} ${office.city}, Deutschland` }] })
  return sections
}

function parseSections(body: RichText): ImprintSection[] {
  const sections: ImprintSection[] = []
  for (const block of body) {
    if (block._type !== 'block') continue
    const parts = segments(block)
    if (parts.length === 0) continue
    if (block.style === 'h2') {
      sections.push({ heading: plain(parts).trim(), lines: [], rows: [] })
      continue
    }
    const section = sections.at(-1)
    if (!section) continue
    const asRow = block.listItem ? row(parts) : undefined
    if (asRow) section.rows.push(asRow)
    else section.lines.push({ segments: parts, strong: parts.every((s) => s.strong) })
  }
  return sections
}
