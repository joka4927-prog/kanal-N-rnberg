import { sitemapXml } from '@nsp/domain'
import type { APIRoute } from 'astro'
import { getSite } from '../infrastructure/content'

/** Lists only indexable routes. Preview builds produce an empty sitemap. */
export const GET: APIRoute = async () => {
  const site = await getSite()
  return new Response(sitemapXml(site.registry.indexable(), site.siteUrl), {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  })
}
