import type { CityPhotoSeed } from './cityMediaTypes'
import { photo } from './photos'
import { callout, faq, h3, p, section, source, ul, type Block } from './pt'
import data from './townResearch.json' with { type: 'json' }

/**
 * Researched local content per town (2026-12-03): sewer history and present network,
 * typical drain problems, local questions. Every fact carries its source and the
 * verbatim quote it rests on; a script re-opened each source and checked the quote.
 * The visible sources are linked below each section.
 */
interface ResearchBlock {
  p?: string
  h3?: string
  ul?: string[]
  callout?: { tone: 'tip' | 'warning'; title: string; text: string }
}
interface ResearchSection {
  kind: 'history' | 'problems'
  heading: string
  blocks: ResearchBlock[]
  sources: { label: string; url: string }[]
  photo?: CityPhotoSeed
}
export interface TownResearch {
  slug: string
  facts: { id: string; claim: string; quote: string; url: string; source: string }[]
  sections: ResearchSection[]
  faqs: { q: string; a: string }[]
  openPoints: string[]
}

export const townResearch = data as TownResearch[]

const toBlock = (b: ResearchBlock): Block | Block[] => {
  if (b.p) return p(b.p)
  if (b.h3) return h3(b.h3)
  if (b.ul) return ul(b.ul)
  if (b.callout) return callout(b.callout.tone, b.callout.title, b.callout.text)
  throw new Error(`Unbekannter Block: ${JSON.stringify(b)}`)
}

function toSection(s: ResearchSection): Block {
  const blocks = s.blocks.map(toBlock)
  // the photo follows the first paragraph
  if (s.photo) blocks.splice(s.blocks.findIndex((b) => b.p) + 1, 0, photo(s.photo))
  const label = s.sources.length > 1 ? 'Quellen' : 'Quelle'
  return section(s.heading, ...blocks, source(`${label}: ${s.sources.map((x) => `[${x.label}](${x.url})`).join(', ')}`))
}

/** Sections and questions to add to a town page: problems first, the network history last. */
export function townAdditions(slug: string) {
  const research = townResearch.find((t) => t.slug === slug)
  if (!research) return undefined
  const of = (kind: ResearchSection['kind']) => research.sections.filter((s) => s.kind === kind).map(toSection)
  return {
    problems: of('problems'),
    history: of('history'),
    faqs: research.faqs.map((f) => faq(f.q, f.a)),
    reviewNotes: [
      'Recherche vom 03.12.2026 (Kanalnetz, typische Probleme, Fragen) – Aussagen und Quellen:',
      ...research.facts.map((f) => `- ${f.claim} → ${f.source}: ${f.url}`),
      ...(research.openPoints.length > 0 ? ['Offen / prüfen:', ...research.openPoints.map((o) => `- ${o}`)] : []),
    ].join('\n'),
  }
}
