import { siteRobotsTxt } from '@nsp/domain'
import type { APIRoute } from 'astro'
import { getSite } from '../infrastructure/content'

/** Development disallows all crawling, a closed preview lets only Google read (pages stay noindex), indexed builds are open. */
export const GET: APIRoute = async () => {
  const site = await getSite()
  return new Response(siteRobotsTxt(site), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
