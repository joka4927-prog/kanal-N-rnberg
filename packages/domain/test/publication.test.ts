import { describe, expect, it } from 'vitest'
import {
  ProductionReadinessError,
  STATUS_LABELS,
  beforeAfterPair,
  environmentAllowsIndexing,
  isStatusVisible,
  parseEnvironment,
  publishableProof,
  type ImageAsset,
  type ProofItem,
  type ProofKind,
  type PublicationStatus,
  type SiteEnvironment,
} from '../src'

const STATUSES: readonly PublicationStatus[] = ['draft', 'in_review', 'approved', 'archived']
const ENVIRONMENTS: readonly SiteEnvironment[] = ['development', 'preview', 'production']

describe('publication policy: visibility per environment', () => {
  it.each([
    // status, development, preview, production
    ['draft', true, true, false],
    ['in_review', true, true, false],
    ['approved', true, true, true],
    ['archived', false, false, false],
  ] as const)('%s → development %s, preview %s, production %s', (status, development, preview, production) => {
    expect(isStatusVisible(status, 'development')).toBe(development)
    expect(isStatusVisible(status, 'preview')).toBe(preview)
    expect(isStatusVisible(status, 'production')).toBe(production)
  })

  it('only production may produce indexable pages', () => {
    expect(ENVIRONMENTS.filter((env) => environmentAllowsIndexing(env))).toEqual(['production'])
  })

  it('opens a preview only when the owner allows it, never development', () => {
    expect(ENVIRONMENTS.filter((env) => environmentAllowsIndexing(env, true))).toEqual(['preview', 'production'])
    expect(environmentAllowsIndexing('preview', false)).toBe(false)
  })
})

describe('publication policy: environment parsing (fail-safe)', () => {
  it.each(ENVIRONMENTS)('accepts the exact value %s', (env) => {
    expect(parseEnvironment(env)).toBe(env)
  })

  it.each([[''], ['Production'], ['prod'], ['staging'], [' preview'], [undefined]])(
    'treats %j as development, which is never indexable',
    (value) => {
      expect(parseEnvironment(value)).toBe('development')
      expect(environmentAllowsIndexing(parseEnvironment(value))).toBe(false)
    },
  )
})

describe('publication policy: status labels for editors', () => {
  it('names every status with its own non-empty label', () => {
    expect(Object.keys(STATUS_LABELS).sort()).toEqual([...STATUSES].sort())
    const labels = STATUSES.map((status) => STATUS_LABELS[status])
    for (const label of labels) expect(label.trim()).not.toBe('')
    expect(new Set(labels).size).toBe(STATUSES.length)
  })
})

describe('ProductionReadinessError', () => {
  it('carries every blocker and lists each one on its own line of the message', () => {
    const problems = ['Markenname fehlt', 'Pflichtseite /impressum/ fehlt']
    const error = new ProductionReadinessError(problems)
    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('ProductionReadinessError')
    expect(error.problems).toEqual(problems)
    const lines = error.message.split('\n')
    // a headline followed by one bullet line per problem
    expect(lines).toHaveLength(problems.length + 1)
    expect(lines[0]!.trim()).not.toBe('')
    problems.forEach((problem, i) => expect(lines[i + 1]).toContain(problem))
  })
})

describe('real evidence: what may be shown', () => {
  const photo = (rightsConfirmed = true): ImageAsset => ({
    url: 'https://cdn/x.jpg',
    width: 800,
    height: 600,
    alt: 'Foto',
    rightsConfirmed,
  })
  const item = (over: Partial<ProofItem> = {}): ProofItem => ({
    id: over.id ?? 'p1',
    kind: 'equipment',
    title: 'Kamera',
    image: photo(),
    verified: true,
    consentGiven: false,
    aiGenerated: false,
    order: 10,
    status: 'approved',
    ...over,
  })
  const show = (items: ProofItem[], env: SiteEnvironment = 'production', kinds?: ProofKind[]) =>
    publishableProof(items, { env, today: '2026-12-10', kinds }).map((p) => p.id)

  it('shows a verified, approved item with a licensed photo', () => {
    expect(show([item()])).toEqual(['p1'])
  })

  it('hides what is unconfirmed, AI-made, unlicensed or not approved', () => {
    expect(show([item({ verified: false })])).toEqual([])
    expect(show([item({ aiGenerated: true })])).toEqual([])
    expect(show([item({ image: photo(false) })])).toEqual([])
    expect(show([item({ status: 'in_review' })])).toEqual([])
    // previews show items under review, never archived ones
    expect(show([item({ status: 'in_review' })], 'preview')).toEqual(['p1'])
    expect(show([item({ status: 'archived' })], 'preview')).toEqual([])
  })

  it('needs a photo for team, vehicles and machines, but not for a qualification', () => {
    expect(show([item({ kind: 'vehicle', image: undefined })])).toEqual([])
    expect(show([item({ kind: 'equipment', image: undefined })])).toEqual([])
    expect(show([item({ kind: 'qualification', image: undefined })])).toEqual(['p1'])
    expect(show([item({ kind: 'certificate', image: undefined })])).toEqual(['p1'])
  })

  it('shows a team photo only with the consent of the people in it', () => {
    expect(show([item({ kind: 'team' })])).toEqual([])
    expect(show([item({ kind: 'team', consentGiven: true })])).toEqual(['p1'])
    expect(show([item({ kind: 'team', consentGiven: true, image: undefined })])).toEqual([])
  })

  it('shows a certificate until its last valid day', () => {
    expect(show([item({ kind: 'certificate', validUntil: '2026-12-10' })])).toEqual(['p1'])
    expect(show([item({ kind: 'certificate', validUntil: '2026-12-09' })])).toEqual([])
  })

  it('filters by kind and sorts by order, then title', () => {
    const items = [
      item({ id: 'b', title: 'Zange', order: 20 }),
      item({ id: 'a', title: 'Spirale', order: 20 }),
      item({ id: 'c', title: 'Wagen', order: 5, kind: 'vehicle' }),
      item({ id: 'q', title: 'Kurs', order: 1, kind: 'qualification' }),
    ]
    expect(show(items)).toEqual(['q', 'c', 'a', 'b'])
    expect(show(items, 'production', ['vehicle', 'equipment'])).toEqual(['c', 'a', 'b'])
  })

  it('shows before/after photos only as a licensed pair', () => {
    expect(beforeAfterPair({ beforeImage: photo(), afterImage: photo() })).toEqual({ before: photo(), after: photo() })
    expect(beforeAfterPair({ beforeImage: photo() })).toBeUndefined()
    expect(beforeAfterPair({ afterImage: photo() })).toBeUndefined()
    expect(beforeAfterPair({ beforeImage: photo(), afterImage: photo(false) })).toBeUndefined()
    expect(beforeAfterPair({ beforeImage: photo(false), afterImage: photo() })).toBeUndefined()
  })

  it('never shows an AI image as before/after proof, even with confirmed rights', () => {
    const ai = { ...photo(), aiGenerated: true }
    expect(beforeAfterPair({ beforeImage: ai, afterImage: photo() })).toBeUndefined()
    expect(beforeAfterPair({ beforeImage: photo(), afterImage: ai })).toBeUndefined()
    expect(beforeAfterPair({ beforeImage: ai, afterImage: ai })).toBeUndefined()
    const notAi = { ...photo(), aiGenerated: false }
    expect(beforeAfterPair({ beforeImage: notAi, afterImage: notAi })).toEqual({ before: notAi, after: notAi })
  })
})
