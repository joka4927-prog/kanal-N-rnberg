import { defineMiddleware } from 'astro:middleware'
import { getSite } from './infrastructure/content'
import { hideOtherPhones } from './lib/snippets'

/**
 * Runs on every page while it is built (and in `astro dev`): phone numbers of others in the main
 * text get `data-nosnippet`, wherever the text comes from (rich text, FAQ answers, cards). See
 * lib/snippets.ts; `pnpm check:output` fails on a number that is left out.
 */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next()
  if (!response.headers.get('content-type')?.includes('text/html')) return response
  const { phoneE164 } = (await getSite()).content.settings
  const html = hideOtherPhones(await response.text(), phoneE164 ? [phoneE164] : [])
  return new Response(html, { status: response.status, statusText: response.statusText, headers: response.headers })
})
