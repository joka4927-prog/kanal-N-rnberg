import { normalizeSlug, type RichText } from '@nsp/domain'

export interface TocEntry {
  id: string
  text: string
  level: 2 | 3
}

function blockText(block: RichText[number]): string {
  return (block.children ?? [])
    .map((c) => c.text ?? '')
    .join('')
    .trim()
}

/** Stable anchor id for a heading block (shared by the renderer and the table of contents). */
export function headingId(block: RichText[number]): string {
  return normalizeSlug(blockText(block)) || `abschnitt-${block._key ?? 'x'}`
}

export function tableOfContents(blocks: RichText): TocEntry[] {
  return blocks
    .filter((b) => b._type === 'block' && (b.style === 'h2' || b.style === 'h3'))
    .map((b) => ({ id: headingId(b), text: blockText(b), level: b.style === 'h2' ? 2 : 3 }))
}
