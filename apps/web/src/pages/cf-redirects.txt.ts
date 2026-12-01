import { LEGACY_REDIRECTS, toCloudflareRedirects } from '@nsp/domain'
import type { APIRoute } from 'astro'
import { getSite } from '../infrastructure/content'

/**
 * Validated CMS redirects plus the permanent redirects from earlier URL schemes, in Cloudflare format. The build integration renames
 * this file to `_redirects` (see integrations/cloudflare-artifacts.mjs).
 */
export const GET: APIRoute = async () => {
  const site = await getSite()
  for (const { redirect, reason } of site.redirects.rejected)
    console.warn(`[redirects] ${redirect.from} → ${redirect.to} verworfen: ${reason}`)
  return new Response(toCloudflareRedirects([...site.redirects.valid, ...LEGACY_REDIRECTS]), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
