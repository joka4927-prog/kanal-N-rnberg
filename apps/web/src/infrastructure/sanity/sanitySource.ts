import { sanityClient } from 'sanity:client'
import type { ContentSource } from '../content/source'
import { SITE_CONTENT_QUERY } from './queries'

/** Loads all published content in a single GROQ request. */
export const sanitySource: ContentSource = {
  name: 'sanity',
  async load() {
    // perspective "published" is also set globally; repeating it here keeps drafts out
    // even if the integration defaults change.
    return sanityClient.fetch(SITE_CONTENT_QUERY, {}, { perspective: 'published', useCdn: false })
  },
}
