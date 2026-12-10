/**
 * Seeds the editorial demo content (German) into the Sanity dataset.
 *
 *   pnpm --filter @nsp/studio seed            # create missing documents, keep existing ones
 *   SEED_UPDATE=1 pnpm --filter @nsp/studio seed   # also overwrite seeded fields of existing documents
 *
 * Idempotent: documents are matched by type + slug (landing pages by city,
 * authors by name, singletons by fixed id). Ordinary documents get
 * Sanity-generated ids; references are resolved from the ids Sanity returns.
 * Everything is published directly; the `status` field carries the workflow
 * (demo content is "in_review" or "draft", never "approved").
 *
 * Never put form submissions or other personal data into this dataset – it is public.
 */
import { getCliClient } from 'sanity/cli'
import articlePhotos from './seed/articlePhotos.json' with { type: 'json' }
import { AI_IMAGES, AI_POST_HEADERS, AI_POST_INLINE, AI_SERVICE_IMAGES, aiImageValue, insertAfterListItem } from './seed/aiImages'
import { author, categories, posts } from './seed/blog'
import { LOCAL_POST_SLUGS } from './seed/blog-nuernberg'
import { cityMediaBySlug } from './seed/cityMedia'
import { cityServiceSeeds, loadTownServices } from './seed/cityServices'
import { importCityMedia } from './seed/cityMediaImport'
import { districtsBySlug } from './seed/districts'
import { cities, regions } from './seed/geography'
import { landingPages } from './seed/landingPages'
import { pages } from './seed/pages'
import { photo, uploadPhotos } from './seed/photos'
import { key, ref, resolveInternalLinks, singleRef } from './seed/pt'
import { services } from './seed/services'
import { FEATURED_CITY_SLUGS, homePage, siteSettings } from './seed/settings'
import { townAdditions } from './seed/townResearch'

const client = getCliClient({ apiVersion: '2025-02-19' })
const UPDATE = process.env.SEED_UPDATE === '1'

type Fields = Record<string, unknown>
const stats = { created: 0, updated: 0, skipped: 0 }

async function upsert(type: string, lookup: string, params: Record<string, unknown>, fields: Fields): Promise<string> {
  const existing = await client.fetch<string | null>(`*[_type == $type && ${lookup}][0]._id`, { type, ...params })
  if (existing) {
    if (UPDATE) {
      await client.patch(existing).set(fields).commit()
      stats.updated++
    } else stats.skipped++
    return existing
  }
  const created = await client.create({ _type: type, ...fields })
  stats.created++
  return created._id
}

const bySlug = (type: string, slug: string, fields: Fields) =>
  upsert(type, 'slug.current == $slug', { slug }, { slug: { _type: 'slug', current: slug }, ...fields })

function need(map: Map<string, string>, slug: string, what: string): string {
  const id = map.get(slug)
  if (!id) throw new Error(`Unbekannte Referenz: ${what} „${slug}“`)
  return id
}

/** Texts with links to other documents or photos are written once all targets exist (`finish`). */
const deferred = (value: unknown) => /"(intern:|_photo"|_aiImage")/.test(JSON.stringify(value ?? null))
const later = <T>(value: T[]): T[] => (deferred(value) ? [] : value)

async function main() {
  console.log(`Seeding ${client.config().projectId}/${client.config().dataset}${UPDATE ? ' (update mode)' : ''} …`)

  // Blog taxonomy
  const authorId = await upsert('author', 'name == $name', { name: author.name }, author)
  const categoryIds = new Map<string, string>()
  for (const c of categories)
    categoryIds.set(c.slug, await bySlug('blogCategory', c.slug, { title: c.title, description: c.description, order: c.order }))

  // Services (relations in a second pass)
  const serviceIds = new Map<string, string>()
  for (const s of services) {
    const { slug, related: _related, ...fields } = s
    serviceIds.set(slug, await bySlug('service', slug, { ...fields, sections: later(fields.sections) }))
  }
  for (const s of services) {
    const id = need(serviceIds, s.slug, 'Leistung')
    const existing = await client.fetch<number>('coalesce(count(*[_id == $id][0].relatedServices), 0)', { id })
    if (UPDATE || existing === 0)
      await client
        .patch(id)
        .set({ relatedServices: s.related.map((slug) => ref(need(serviceIds, slug, 'Leistung'))) })
        .commit()
  }
  const coreServiceIds = services.filter((s) => !s.isEmergency).map((s) => need(serviceIds, s.slug, 'Leistung'))

  // Regions and cities
  const regionIds = new Map<string, string>()
  for (const r of regions)
    regionIds.set(r.slug, await bySlug('region', r.slug, { name: r.name, description: r.description, order: r.order, status: 'approved' }))

  const cityIds = new Map<string, string>()
  for (const c of cities)
    cityIds.set(
      c.slug,
      await bySlug('city', c.slug, {
        name: c.name,
        state: 'Bayern',
        district: c.district,
        region: singleRef(need(regionIds, c.regionSlug, 'Region')),
        location: { _type: 'geopoint', lat: c.lat, lng: c.lng },
        postalCodes: c.postalCodes,
        postalCodesVerified: false,
        coverage: 'unverified',
        rolloutPhase: c.rolloutPhase,
        isPrimary: c.isPrimary ?? false,
        services: coreServiceIds.map((id) => ref(id)),
      }),
    )
  for (const c of cities) {
    const id = need(cityIds, c.slug, 'Ort')
    const existing = await client.fetch<number>('coalesce(count(*[_id == $id][0].nearbyCities), 0)', { id })
    if (UPDATE || existing === 0)
      await client
        .patch(id)
        .set({ nearbyCities: c.nearby.map((slug) => ref(need(cityIds, slug, 'Ort'))) })
        .commit()
  }
  // Stadt-/Ortsteile as separate documents ("Stadtteile im Detail"); created for places that have none yet
  const KIND = { Stadtteile: 'stadtteil', Ortsteile: 'ortsteil', Gemeindeteile: 'gemeindeteil' } as const
  for (const [slug, d] of Object.entries(districtsBySlug)) {
    const cityId = need(cityIds, slug, 'Ort')
    const existing = await client.fetch<number>('count(*[_type == "district" && city._ref == $cityId])', { cityId })
    if (existing > 0) {
      stats.skipped++
      continue
    }
    const tx = client.transaction()
    let order = 0
    for (const group of d.groups)
      for (const name of group.districts)
        tx.create({
          _type: 'district',
          name,
          city: singleRef(cityId),
          kind: d.statistical ? 'statistischer_bezirk' : KIND[d.label],
          ...(group.name ? { group: group.name } : {}),
          order: order++,
          source: d.source,
        })
    await tx.commit()
    stats.created += order
  }
  for (const r of regions)
    if (r.primaryCitySlug)
      await client
        .patch(need(regionIds, r.slug, 'Region'))
        .set({ primaryCity: singleRef(need(cityIds, r.primaryCitySlug, 'Ort')) })
        .commit()

  // Blog posts
  const postIds = new Map<string, string>()
  for (const post of posts)
    postIds.set(
      post.slug,
      await bySlug('blogPost', post.slug, {
        title: post.title,
        excerpt: post.excerpt,
        category: singleRef(need(categoryIds, post.categorySlug, 'Kategorie')),
        author: singleRef(authorId),
        body: later(post.body),
        faqs: post.faqs ?? [],
        relatedServices: post.serviceSlugs.map((slug) => ref(need(serviceIds, slug, 'Leistung'))),
        relatedCities: post.citySlugs.map((slug) => ref(need(cityIds, slug, 'Ort'))),
        seoTitle: post.seoTitle,
        metaDescription: post.metaDescription,
        status: 'in_review',
        publishedAt: post.publishedAt,
      }),
    )

  const pageIds = new Map<string, string>()
  const target = (path: string) => {
    const [type, slug] = path.split('/') as [string, string]
    if (type === 'service') return need(serviceIds, slug, 'Leistung')
    return type === 'city' ? need(pageIds, slug, 'Ortsseite') : need(postIds, slug, 'Beitrag')
  }
  const finish = async (id: string, field: string, value: unknown[]) => {
    if (!deferred(value)) return
    const doc = await client.getDocument<Record<string, unknown[] | undefined>>(id)
    if (!UPDATE && (doc?.[field]?.length ?? 0) > 0) return
    await client
      .patch(id)
      .set({ [field]: await uploadPhotos(client, resolveInternalLinks(value, target)) })
      .commit()
  }

  // City landing pages (matched by city reference)
  for (const lp of landingPages) {
    const cityId = need(cityIds, lp.citySlug, 'Ort')
    const extra = townAdditions(lp.citySlug)
    const sections = [...(extra?.problems ?? []), ...lp.sections, ...(extra?.history ?? [])]
    const pageId = await upsert(
      'cityLandingPage',
      'city._ref == $cityId',
      { cityId },
      {
        city: singleRef(cityId),
        h1: lp.h1,
        seoTitle: lp.seoTitle,
        metaDescription: lp.metaDescription,
        intro: lp.intro,
        localServiceInfo: lp.localServiceInfo,
        sections: later(sections),
        faqs: [...lp.faqs, ...(extra?.faqs ?? [])],
        services: lp.serviceSlugs.map((slug) => ref(need(serviceIds, slug, 'Leistung'))),
        relatedPosts: lp.postSlugs.map((slug) => ref(need(postIds, slug, 'Beitrag'))),
        nearbyCities: lp.nearbySlugs.map((slug) => ref(need(cityIds, slug, 'Ort'))),
        status: lp.status,
        indexingAllowed: false,
        reviewNotes: [lp.reviewNotes, extra?.reviewNotes].filter(Boolean).join('\n\n'),
      },
    )
    pageIds.set(lp.citySlug, pageId)
    await finish(pageId, 'sections', sections)
  }

  // Services in towns (matched by town + service). Owner, 2026-12-07: one page per service and
  // town, each with its own researched text; all may be indexed (owner, 2026-12-06).
  for (const town of loadTownServices())
    for (const page of cityServiceSeeds(town)) {
      const cityId = need(cityIds, page.citySlug, 'Ort')
      const serviceId = need(serviceIds, page.serviceSlug, 'Leistung')
      await upsert(
        'cityServicePage',
        'city._ref == $cityId && service._ref == $serviceId',
        { cityId, serviceId },
        {
          city: singleRef(cityId),
          service: singleRef(serviceId),
          h1: page.h1,
          seoTitle: page.seoTitle,
          metaDescription: page.metaDescription,
          intro: page.intro,
          localServiceInfo: page.localServiceInfo,
          sections: page.sections,
          faqs: page.faqs,
          status: 'in_review',
          indexingAllowed: true,
          reviewNotes: page.reviewNotes,
        },
      )
    }

  for (const s of services) await finish(need(serviceIds, s.slug, 'Leistung'), 'sections', s.sections)
  const hasHero = (id: string) => client.fetch<boolean>('defined(*[_id == $id][0].heroImage.asset)', { id })
  for (const post of posts) {
    const id = need(postIds, post.slug, 'Beitrag')
    // AI symbol image inside the text (seed/aiImages.ts), written together with the text
    const inline = AI_POST_INLINE[post.slug]
    const body = inline
      ? insertAfterListItem(post.body, inline.after, {
          _type: 'imageWithRights',
          _key: key(),
          _aiImage: inline.image,
          alt: AI_IMAGES[inline.image].alt,
        }).body
      : post.body
    await finish(id, 'body', body)
    // Header: the AI symbol image where the owner assigned one, otherwise the Wikimedia photo
    const aiHeader = AI_POST_HEADERS[post.slug]
    const heroPhoto = articlePhotos[post.slug as keyof typeof articlePhotos]
    if ((aiHeader || heroPhoto) && (UPDATE || !(await hasHero(id))))
      await client
        .patch(id)
        .set({
          heroImage: aiHeader
            ? await aiImageValue(client, aiHeader.image, { crop: aiHeader.crop })
            : await uploadPhotos(client, photo(heroPhoto!)),
        })
        .commit()
  }

  // AI symbol images of the service pages (owner 2026-12-10); an existing picture is kept
  for (const [slug, image] of Object.entries(AI_SERVICE_IMAGES)) {
    const id = serviceIds.get(slug)
    if (id && (UPDATE || !(await hasHero(id))))
      await client
        .patch(id)
        .set({ heroImage: await aiImageValue(client, image) })
        .commit()
  }

  // Town photos (Wikimedia Commons, credited) and official population; existing values are kept
  const media = await importCityMedia(client, cityMediaBySlug, cityIds, UPDATE)
  stats.updated += media.photos + media.populations

  // Static pages
  for (const page of pages)
    await bySlug('page', page.slug, {
      title: page.title,
      kind: page.kind,
      intro: page.intro,
      body: page.body,
      seoTitle: page.seoTitle,
      metaDescription: page.metaDescription,
      legalReviewCompleted: false,
      status: 'in_review',
    })

  // Singletons
  const settingsExists = await client.fetch<number>('count(*[_id == "siteSettings"])')
  if (!settingsExists || UPDATE) await client.createOrReplace(siteSettings)
  const featured = [
    'abfluss-verstopft-was-koennen-sie-selbst-tun',
    'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
    'was-kostet-eine-professionelle-rohrreinigung',
  ].map((slug) => need(postIds, slug, 'Beitrag'))
  const homeExists = await client.fetch<number>('count(*[_id == "homePage"])')
  const featuredCities = FEATURED_CITY_SLUGS.map((slug) => need(cityIds, slug, 'Ort'))
  const localPosts = LOCAL_POST_SLUGS.map((slug) => need(postIds, slug, 'Beitrag'))
  if (!homeExists || UPDATE) await client.createOrReplace(homePage(featured, featuredCities, localPosts))

  console.log(`Fertig: ${stats.created} angelegt, ${stats.updated} aktualisiert, ${stats.skipped} übersprungen.`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
