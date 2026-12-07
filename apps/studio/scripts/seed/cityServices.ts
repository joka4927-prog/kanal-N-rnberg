import { readdirSync, readFileSync } from 'node:fs'
import { faq, h3, p, section, source, ul, type Block } from './pt'

/**
 * Service pages of towns (owner, 2026-12-07): „Kanalreinigung Fürth“ at /kanalreinigung-fuerth/.
 * One JSON file per town in ./cityServices/ with eight pages and the researched facts. Every local
 * fact carries its source and the verbatim quote it rests on; a script re-opened every source and
 * checked the quote. The sources of a section are listed below it, all facts go into reviewNotes.
 */
interface Fact {
  id: string
  claim: string
  quote: string
  url: string
  source: string
  reused?: boolean
}
type JsonBlock = { p?: string; h3?: string; ul?: string[] }
interface JsonPage {
  serviceSlug: string
  h1: string
  seoTitle: string
  metaDescription: string
  intro: string[]
  localServiceInfo: string[]
  sections: { heading: string; blocks: JsonBlock[]; factIds: string[] }[]
  faqs: { q: string; a: string; factIds?: string[] }[]
}
export interface TownServices {
  citySlug: string
  researchedAt: string
  facts: Fact[]
  pages: JsonPage[]
  openPoints: string[]
}

export interface CityServiceSeed {
  citySlug: string
  serviceSlug: string
  h1: string
  seoTitle: string
  metaDescription: string
  intro: Block[]
  localServiceInfo: Block[]
  sections: Block[]
  faqs: Block[]
  reviewNotes: string
}

const DIR = new URL('./cityServices/', import.meta.url)

export function loadTownServices(): TownServices[] {
  return readdirSync(DIR)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(readFileSync(new URL(name, DIR), 'utf8')) as TownServices)
}

function toBlocks(b: JsonBlock): Block | Block[] {
  if (b.p) return p(b.p)
  if (b.h3) return h3(b.h3)
  if (b.ul) return ul(b.ul)
  throw new Error(`Unbekannter Block: ${JSON.stringify(b)}`)
}

/** Converts one town file into documents; fails on a fact id that does not exist. */
export function cityServiceSeeds(town: TownServices): CityServiceSeed[] {
  const facts = new Map(town.facts.map((f) => [f.id, f]))
  const fact = (id: string, where: string) => {
    const found = facts.get(id)
    if (!found) throw new Error(`${town.citySlug}: Quelle „${id}“ fehlt (${where})`)
    return found
  }
  return town.pages.map((page) => {
    const used = (ids: string[]) => ids.map((id) => fact(id, page.h1))
    const sections = page.sections.map((s) => {
      const sources = [...new Map(used(s.factIds).map((f) => [f.url, f])).values()]
      const label = sources.length > 1 ? 'Quellen' : 'Quelle'
      const list = sources.map((f) => `[${f.source}](${f.url})`).join(', ')
      return section(s.heading, ...s.blocks.map(toBlocks), ...(sources.length > 0 ? [source(`${label}: ${list}`)] : []))
    })
    const pageFacts = [...new Set([...page.sections.flatMap((s) => s.factIds), ...page.faqs.flatMap((f) => f.factIds ?? [])])].map((id) =>
      fact(id, page.h1),
    )
    return {
      citySlug: town.citySlug,
      serviceSlug: page.serviceSlug,
      h1: page.h1,
      seoTitle: page.seoTitle,
      metaDescription: page.metaDescription,
      intro: page.intro.map(p),
      localServiceInfo: page.localServiceInfo.map(p),
      sections,
      faqs: page.faqs.map((f) => faq(f.q, f.a)),
      reviewNotes: [
        `Recherche vom ${town.researchedAt} – Aussagen, Quellen und wörtliche Zitate:`,
        ...pageFacts.map((f) => `- ${f.claim} → ${f.source}: ${f.url} („${f.quote}“)`),
        ...(town.openPoints.length > 0 ? ['Offen / prüfen (ganzer Ort):', ...town.openPoints.map((o) => `- ${o}`)] : []),
      ].join('\n'),
    }
  })
}
