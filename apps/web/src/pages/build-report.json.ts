import type { APIRoute } from 'astro'
import { buildReport, getSite } from '../infrastructure/content'

/** Build report (routes, exclusions, quality issues). Moved out of the public output after the build. */
export const GET: APIRoute = async () => {
  const site = await getSite()
  return new Response(JSON.stringify(buildReport(site), null, 2), { headers: { 'content-type': 'application/json' } })
}
