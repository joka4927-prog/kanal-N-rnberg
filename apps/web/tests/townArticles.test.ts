import { buildSite, relatedPosts, type CityLandingPage, type SiteModel } from '@nsp/domain'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyScenario } from '../fixtures/scenario'
import { mapContent } from '../src/infrastructure/content/schema'
import { topicCount, townArticles } from '../src/lib/townArticles'

/** Ratgeber links on town pages, chosen per town from the town's own researched text (owner, 2026-12-09). */

const snapshot: unknown = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'fixtures', 'content.snapshot.json'), 'utf8'))
const options = { projectId: 'ooyooxhm', dataset: 'production' }
const now = new Date('2026-12-09T12:00:00Z')
const site: SiteModel = buildSite(mapContent(applyScenario(snapshot), options), {
  env: 'production',
  siteUrl: 'http://127.0.0.1:8790',
  now,
})
const preview: SiteModel = buildSite(mapContent(snapshot, options), { env: 'preview', siteUrl: 'https://example.de', now })

const block = (text: string) => [{ _type: 'block' as const, _key: 'k', style: 'normal', children: [{ _type: 'span', _key: 's', text }] }]
const bare = (overrides: Partial<CityLandingPage> = {}): CityLandingPage => ({
  ...site.cityPages[0]!.page,
  intro: [],
  localServiceInfo: [],
  sections: [],
  faqs: [],
  articleIds: [],
  serviceIds: [],
  ...overrides,
})
/** A site whose town pages are the given pages, so that the average per topic is known. */
const withTowns = (...pages: CityLandingPage[]): SiteModel => ({
  ...site,
  cityPages: pages.map((page, i) => ({ ...site.cityPages[0]!, page: { ...page, id: `p${i}` } })),
})
const slugs = (posts: { slug: string }[]) => posts.map((p) => p.slug)
const nurembergOnly = /Nürnberg(?!\s+und\s+Umgebung)|Nürnberger/
const city = site.cityPages[0]!.city

describe('topic count', () => {
  it('counts every occurrence of the topic words of an article', () => {
    expect(topicCount('urinstein-kalk-im-abflussrohr-entfernen', 'Kalk, Urinstein, Härtebereich hart, noch mehr Kalk')).toBe(4)
    expect(topicCount('urinstein-kalk-im-abflussrohr-entfernen', 'Wurzeln im Kanal')).toBe(0)
    expect(topicCount('wurzeln-im-abwasserrohr', 'Wurzeln im Kanal, Wurzeleinwuchs')).toBe(2)
    expect(topicCount('an-article-without-topics', 'Kalk und Wurzeln')).toBe(0)
  })

  it('gives the same count when called again (no regex state left over)', () => {
    const text = 'Rückstau bei Starkregen, Rückstauebene'
    expect(topicCount('wasser-kommt-aus-dem-abfluss-hoch-rueckstau', text)).toBe(3)
    expect(topicCount('wasser-kommt-aus-dem-abfluss-hoch-rueckstau', text)).toBe(3)
  })
})

describe('Ratgeber links on a town page', () => {
  it('chooses the article whose topic the town names more often than the town pages on average', () => {
    const roots = bare({ sections: [{ key: 's', heading: 'Vor Ort', body: block('Wurzeln der Alleebäume, Wurzeleinwuchs, Kalk.') }] })
    const plain = bare({ intro: block('Kalk im Wasser.') })
    const posts = slugs(townArticles(withTowns(roots, plain), roots, city.id))
    expect(posts[0]).toBe('wurzeln-im-abwasserrohr')
    // Kalk: once here, once on the other page → average, not chosen for its topic.
    expect(posts.indexOf('urinstein-kalk-im-abflussrohr-entfernen')).not.toBe(1)
  })

  it('does not choose a topic every town names equally often', () => {
    const a = bare({ intro: block('Grundleitung und Hausanschluss. Viel Kalk, Kalk, Kalk.') })
    const b = bare({ intro: block('Grundleitung und Hausanschluss.') })
    expect(slugs(townArticles(withTowns(a, b), a, city.id)).slice(0, 1)).toEqual(['urinstein-kalk-im-abflussrohr-entfernen'])
    expect(slugs(townArticles(withTowns(a, b), b, city.id))[0]).not.toBe('kanalreinigung-kosten-ablauf')
  })

  it('ranks by how far above the average a topic is, then keeps the site order', () => {
    const a = bare({ intro: block('Rückstau, Rückstau, Starkregen, Hochwasser. Wurzeln.') })
    const b = bare()
    expect(slugs(townArticles(withTowns(a, b), a, city.id)).slice(0, 2)).toEqual([
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'wurzeln-im-abwasserrohr',
    ])
  })

  it('keeps editorial picks first and drops articles about Nürnberg alone', () => {
    const nuernbergPost = site.posts.find((p) => p.slug === 'nuernberger-kanalisation-geschichte')!
    const root = site.posts.find((p) => p.slug === 'wurzeln-im-abwasserrohr')!
    const page = bare({ articleIds: [nuernbergPost.id, root.id, 'unknown'], intro: block('Viel Kalk, Kalk und Urinstein.') })
    const posts = townArticles(withTowns(page, bare()), page, city.id)
    expect(slugs(posts).slice(0, 2)).toEqual(['wurzeln-im-abwasserrohr', 'urinstein-kalk-im-abflussrohr-entfernen'])
    expect(posts.some((p) => nurembergOnly.test(p.title))).toBe(false)
  })

  it('falls back to the related articles when no topic stands out, also without town pages', () => {
    const expected = relatedPosts(site, { cityIds: [city.id], limit: site.posts.length })
      .filter((p) => !nurembergOnly.test(p.title))
      .slice(0, 4)
    expect(townArticles(withTowns(bare(), bare()), bare(), city.id)).toEqual(expected)
    expect(townArticles(withTowns(), bare(), city.id)).toEqual(expected)
    expect(townArticles(withTowns(), bare(), city.id, 2)).toHaveLength(2)
  })

  it('gives every recorded town four different articles, and almost every town its own selection', () => {
    const selections = preview.cityPages.map(({ page, city: c }) => townArticles(preview, page, c.id))
    expect(selections).toHaveLength(24)
    for (const posts of selections) {
      expect(posts).toHaveLength(4)
      expect(new Set(posts.map((p) => p.id)).size).toBe(4)
      expect(posts.some((p) => nurembergOnly.test(p.title))).toBe(false)
    }
    expect(new Set(selections.map((posts) => slugs(posts).join())).size).toBeGreaterThanOrEqual(20)
  })
})
