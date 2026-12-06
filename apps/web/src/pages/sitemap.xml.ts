import { sitemapEntries, sitemapXml } from '@nsp/domain'
import type { APIRoute } from 'astro'
import { getSite } from '../infrastructure/content'

/** Production lists only indexable routes, the preview all of its (noindex) pages. */
export const GET: APIRoute = async () => {
  const site = await getSite()
  return new Response(sitemapXml(sitemapEntries(site), site.siteUrl), {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  })
}
