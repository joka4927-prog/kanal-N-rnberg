import {
  faqsToPlain,
  relatedPosts,
  richTextToPlain,
  sectionsToPlain,
  type BlogPost,
  type CityLandingPage,
  type SiteModel,
} from '@nsp/domain'

/**
 * Ratgeber links on a town page, chosen per town (owner, 2026-12-09: titles only, matched to the town
 * instead of the same teasers everywhere). Editorial picks (`articleIds`) lead. Then come articles whose
 * topic the town's own researched text (intro, local info, sections, FAQs) names more often than the
 * town pages do on average: almost every page mentions water hardness or the Grundleitung, so a mere
 * mention says nothing; a town whose research keeps returning to roots or Rückstau gets that article.
 * Articles about Nürnberg alone are left out.
 */
export const TOPICS: Readonly<Record<string, readonly RegExp[]>> = {
  'urinstein-kalk-im-abflussrohr-entfernen': [/\bkalk/gi, /urinstein/gi, /wasserhärte|härtebereich/gi],
  'wasser-kommt-aus-dem-abfluss-hoch-rueckstau': [/rückstau/gi, /starkregen/gi, /hochwasser|überflut|überschwemm/gi],
  'wurzeln-im-abwasserrohr': [/wurzel/gi],
  'dichtheitspruefung-abwasserleitung-fristen-nuernberg': [/dichtheit/gi, /wasserschutzgebiet/gi],
  'altes-haus-abwasserrohre-lebensdauer': [/altbau|gründerzeit|baujahr/gi, /steinzeug/gi, /alten? (?:leitungen|rohre|häuser)/gi],
  'spuele-verstopft-kuechenabfluss-frei-machen': [/\bfett/gi, /küche|speisereste/gi],
  'kanalreinigung-kosten-ablauf': [/grundleitung/gi, /anschlusskanal|grundstücksanschluss|hausanschluss/gi],
  'wann-ist-eine-kanalinspektion-sinnvoll': [/kamera|tv-untersuchung|kanalinspektion/gi],
  'abwasserrohr-defekt-erkennen': [/\briss|undicht|rohrbruch|eingebrochen/gi],
  'toilette-verstopft-was-tun': [/feuchttücher|toilette|\bwc\b/gi],
  'rohrreinigung-wer-zahlt-mieter-oder-vermieter': [/mehrfamilienhaus|mieter|vermieter|hausverwaltung|wohnanlage/gi],
  'abfluss-gluckert-oder-stinkt': [/geruch|stinkt|gluckert/gi],
}

/** Articles about Nürnberg alone („… in Nürnberg“, „Die Nürnberger …“); „Nürnberg und Umgebung“ stays. */
const nurembergOnly = (post: BlogPost) => /Nürnberg(?!\s+und\s+Umgebung)|Nürnberger/.test(post.title)

/** How often a text names the topic of an article (all patterns, every occurrence). */
export function topicCount(slug: string, text: string): number {
  return (TOPICS[slug] ?? []).reduce((sum, pattern) => sum + (text.match(pattern)?.length ?? 0), 0)
}

const townText = (page: CityLandingPage) =>
  [richTextToPlain(page.intro), richTextToPlain(page.localServiceInfo), sectionsToPlain(page.sections), faqsToPlain(page.faqs)].join('\n')

export function townArticles(site: SiteModel, page: CityLandingPage, cityId: string, limit = 4): BlogPost[] {
  const own = townText(page)
  const others = site.cityPages.map((entry) => townText(entry.page))
  const eligible = site.posts.filter((post) => !nurembergOnly(post))
  const byTopic = eligible
    .map((post, index) => {
      const average = others.reduce((sum, text) => sum + topicCount(post.slug, text), 0) / Math.max(others.length, 1)
      // Smoothed ratio to the average page: above 1 means this town names the topic more often than usual.
      return { post, index, score: (topicCount(post.slug, own) + 1) / (average + 1) }
    })
    .filter((entry) => entry.score > 1)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.post)
  const editorial = page.articleIds.flatMap((id) => {
    const post = site.postById.get(id)
    return post && !nurembergOnly(post) ? [post] : []
  })
  const fallback = relatedPosts(site, { cityIds: [cityId], serviceIds: page.serviceIds, limit: site.posts.length }).filter(
    (post) => !nurembergOnly(post),
  )
  return [...new Map([...editorial, ...byTopic, ...fallback].map((post) => [post.id, post])).values()].slice(0, limit)
}
