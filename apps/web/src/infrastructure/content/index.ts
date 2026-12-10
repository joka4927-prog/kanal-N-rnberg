import { PLACEHOLDER_IDENTITY, buildSite, contactEmail, townContactEmail, type SiteModel } from '@nsp/domain'
import { CONTENT_SOURCE, PREVIEW_INDEXING, SITE_ENV } from 'astro:env/server'
import { withoutCallbackOffers } from '../../lib/callback'
import { callbackActive } from '../../lib/view'
import { memoizeLoad } from './cache'
import { fixtureSource } from './fixtureSource'
import { mapContent } from './schema'
import type { ContentSource } from './source'

/**
 * Content-access layer. Pages call getSite(); the content is loaded, validated
 * and turned into a SiteModel exactly once per build (in `astro dev` it is
 * refreshed every few seconds instead).
 */

/** `astro dev` only: reload content after this many ms so Studio changes appear on the next page reload. */
const DEV_REFRESH_MS = 5_000

export const getSite: () => Promise<SiteModel> = memoizeLoad(() => loadSite(), {
  refreshMs: import.meta.env.DEV ? DEV_REFRESH_MS : undefined,
})

async function resolveSource(): Promise<ContentSource> {
  if (CONTENT_SOURCE === 'fixtures') {
    if (process.env.DEPLOY === 'true') throw new Error('Fixture content must never be deployed (CONTENT_SOURCE=fixtures with DEPLOY=true).')
    return fixtureSource
  }
  const { sanitySource } = await import('../sanity/sanitySource')
  return sanitySource
}

async function loadSite(): Promise<SiteModel> {
  const source = await resolveSource()
  const raw = await source.load()
  const mapped = mapContent(raw, {
    projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'ooyooxhm',
    dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
  })
  // While the callback form cannot send, no CMS text offers it (lib/callback.ts); the stored texts stay.
  const { phoneE164, phoneDisplay } = mapped.settings
  const phone = phoneE164
    ? { href: `tel:${phoneE164}`, display: phoneDisplay || phoneE164 }
    : { href: '/kontakt/', display: '[TELEFONNUMMER]' }
  const content = callbackActive() ? mapped : withoutCallbackOffers(mapped, phone)
  return buildSite(content, { env: SITE_ENV, previewIndexing: PREVIEW_INDEXING, siteUrl: import.meta.env.SITE ?? 'http://localhost:4321' })
}

/** Machine-readable summary written to .reports/ after each build (see integrations/). */
export function buildReport(site: SiteModel) {
  const routes = site.registry.all()
  const failing = site.reports.filter((r) => !r.passes)
  return {
    environment: site.env,
    indexing: site.indexing,
    generatedAt: new Date().toISOString(),
    routes: { total: routes.length, indexable: routes.filter((r) => r.indexable).length, list: routes },
    excluded: site.excluded,
    qualityErrors: failing.length,
    quality: site.reports.filter((r) => r.issues.length > 0),
    redirects: site.redirects,
    // The central contact data; scripts/check-output.ts compares every tel: and mailto: link with it.
    contact: {
      phoneE164: site.content.settings.phoneE164 ?? null,
      phoneIsPlaceholder: site.content.settings.phoneE164 === PLACEHOLDER_IDENTITY.phoneE164,
      email: contactEmail(site.content.settings) ?? null,
      // the towns' own addresses (owner, 2026-12-10), shown on their contact cards
      townEmails: [
        ...new Set(site.content.cities.flatMap((city) => (city.email ? [townContactEmail(city, site.content.settings)] : []))),
      ].filter((email): email is string => Boolean(email)),
    },
  }
}
