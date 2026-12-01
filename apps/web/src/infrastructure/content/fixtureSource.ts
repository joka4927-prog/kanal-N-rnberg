import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { applyScenario } from '../../../fixtures/scenario'
import type { ContentSource } from './source'

/**
 * Deterministic content for CI and Playwright: a recorded GROQ snapshot
 * (fixtures/content.snapshot.json) plus a scenario that sets statuses and a
 * test identity. Fixture builds are never deployed (see scripts/build-fixtures.ts).
 */
export const fixtureSource: ContentSource = {
  name: 'fixtures',
  async load() {
    const snapshot: unknown = JSON.parse(readFileSync(join(process.cwd(), 'fixtures', 'content.snapshot.json'), 'utf8'))
    return applyScenario(snapshot)
  },
}
