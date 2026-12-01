import { environmentAllowsIndexing, robotsTxt } from '@nsp/domain'
import type { APIRoute } from 'astro'
import { getSite } from '../infrastructure/content'

/** Development and preview builds disallow all crawling. */
export const GET: APIRoute = async () => {
  const site = await getSite()
  return new Response(robotsTxt(environmentAllowsIndexing(site.env), site.siteUrl), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
