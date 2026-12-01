/**
 * Port: where raw CMS content comes from. Adapters:
 * - sanity  (../sanity/sanitySource.ts): live Content Lake, published perspective
 * - fixtures (./fixtureSource.ts): recorded snapshot + deterministic test scenario
 */
export interface ContentSource {
  readonly name: 'sanity' | 'fixtures'
  load(): Promise<unknown>
}
