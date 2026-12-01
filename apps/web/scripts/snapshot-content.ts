/**
 * Records the current published CMS content (the exact GROQ query the site
 * uses) into fixtures/content.snapshot.json. The snapshot + fixtures/scenario.ts
 * form the deterministic data set for CI builds and Playwright.
 *
 * Usage (apps/web): pnpm fixtures:snapshot
 */
import { createClient } from '@sanity/client'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { SITE_CONTENT_QUERY } from '../src/infrastructure/sanity/queries.ts'

const client = createClient({
  projectId: process.env.PUBLIC_SANITY_PROJECT_ID || 'ooyooxhm',
  dataset: process.env.PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2025-02-19',
  perspective: 'published',
  useCdn: false,
})

const data = await client.fetch(SITE_CONTENT_QUERY)
const target = join(import.meta.dirname, '..', 'fixtures', 'content.snapshot.json')
writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`)
console.log(`Snapshot written: ${target}`)
