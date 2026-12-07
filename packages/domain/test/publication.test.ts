import { describe, expect, it } from 'vitest'
import {
  ProductionReadinessError,
  STATUS_LABELS,
  environmentAllowsIndexing,
  isStatusVisible,
  parseEnvironment,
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
