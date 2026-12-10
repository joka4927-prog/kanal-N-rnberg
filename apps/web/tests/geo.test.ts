import { describe, expect, it } from 'vitest'
import {
  aiShare,
  hostOf,
  latestChecks,
  parseCheckLog,
  parseShareLog,
  scopeData,
  scopeTotals,
  shareBand,
  shareTrend,
  summarizeChecks,
  yesNo,
  type AiCheck,
} from '../scripts/gsc/geo-lib'
import { parseCsv, type Row } from '../scripts/gsc/gsc-lib'

const csv = (text: string) => parseCsv(text)
const SITE = 'https://kanalreinigung-zentrale.de'

describe('scopeData and scopeTotals', () => {
  const tables = [
    { name: 'Dates.csv', table: csv('date,clicks,impressions,ctr\n2026-12-09,1,10,10%\n2026-12-10,0,5,0%\n') },
    { name: 'Pages.csv', table: csv(`page,clicks,impressions,ctr\n${SITE}/,1,12,8%\n${SITE}/rohrreinigung-fuerth/,0,6,0%\n`) },
    { name: 'Queries.csv', table: csv('query,clicks,impressions,ctr\nrohrreinigung nürnberg,1,9,11%\n') },
    { name: 'Devices.csv', table: csv('device,clicks,impressions,ctr\nMOBILE,1,12,8%\n') },
    { name: 'Countries.csv', table: csv('country,clicks,impressions,ctr\ndeu,1,14,7%\naut,0,1,0%\n') },
    { name: 'Filters.csv', table: csv('Filter,Value\nCountry,Germany\n') },
    { name: 'QueryPage.csv', table: csv(`query,page,clicks,impressions\na,${SITE}/,1,1\n`) },
    { name: 'notes.csv', table: csv('x,y\n1,2\n') },
  ]

  it('sorts the files of one folder by kind and reads the Germany filter', () => {
    const data = scopeData(tables)
    expect([data.dates.length, data.pages.length, data.queries.length, data.devices.length, data.countries.length]).toEqual([2, 2, 1, 1, 2])
    expect(data.germany).toBe(true)
    expect(data.files).toContain('QueryPage.csv (rows)')
    expect(data.files).toContain('notes.csv (unknown)')
  })

  it('takes totals from the dates (by property), else from the pages, else none', () => {
    const data = scopeData(tables)
    expect(scopeTotals(data)).toMatchObject({ basis: 'dates', totals: { clicks: 1, impressions: 15 } })
    expect(scopeTotals({ ...data, dates: [] })).toMatchObject({ basis: 'pages', totals: { clicks: 1, impressions: 18 } })
    expect(scopeTotals({ ...data, dates: [], pages: [] })).toMatchObject({ basis: 'none', totals: { impressions: 0 } })
    expect(scopeData([]).germany).toBe(false)
  })
})

describe('aiShare', () => {
  const overall: Row[] = [
    { page: '/a', clicks: 4, impressions: 100 },
    { page: '/a', clicks: 1, impressions: 100 },
    { page: '/b', clicks: 0, impressions: 50 },
    { clicks: 9, impressions: 9 },
  ]
  const ai: Row[] = [
    { page: '/a', clicks: 1, impressions: 40 },
    { page: '/c', clicks: 0, impressions: 5 },
  ]

  it('puts overall and AI figures side by side with the AI share of impressions', () => {
    const result = aiShare(overall, ai, (r) => r.page)
    expect(result.map((r) => r.key)).toEqual(['/a', '/c', '/b'])
    expect(result[0]).toMatchObject({ overall: { clicks: 5, impressions: 200 }, ai: { clicks: 1, impressions: 40 }, share: 0.2 })
    expect(result[1]!.share).toBeNaN()
    expect(result[2]).toMatchObject({ ai: { impressions: 0 }, share: 0 })
  })

  it('orders equal AI figures by overall impressions, then by name', () => {
    const result = aiShare(
      [
        { page: '/y', clicks: 0, impressions: 5 },
        { page: '/x', clicks: 0, impressions: 5 },
        { page: '/z', clicks: 0, impressions: 9 },
      ],
      [],
      (r) => r.page,
    )
    expect(result.map((r) => r.key)).toEqual(['/z', '/x', '/y'])
  })
})

describe('yesNo', () => {
  it.each([
    ['yes', true],
    ['Ja', true],
    ['x', true],
    ['1', true],
    ['no', false],
    ['nein', false],
    ['-', false],
    ['', undefined],
    ['  ', undefined],
    ['maybe', 'invalid'],
  ])('%s → %s', (input, expected) => {
    expect(yesNo(input)).toBe(expected)
  })
})

const HEADER =
  'date,place,device,signed_in,surface,query,answer_shown,our_site_linked,our_position,our_url,businesses_named,sources_cited,notes,checked_by'

describe('parseCheckLog', () => {
  it('reads the template columns, aliases and lists', () => {
    const { checks, problems } = parseCheckLog(
      csv(
        `${HEADER}\n2026-12-11,Nürnberg-Gostenhof,phone,no,KI-Modus,rohrreinigung nürnberg,ja,nein,,,"Firma A; Firma B",https://www.nuernberg.de/x; sun-nuernberg.de,,Owner\n`,
      ),
    )
    expect(problems).toEqual([])
    expect(checks[0]).toMatchObject({
      date: '2026-12-11',
      place: 'Nürnberg-Gostenhof',
      surface: 'ai-mode',
      signedIn: false,
      shown: true,
      ours: false,
      position: undefined,
      businesses: ['Firma A', 'Firma B'],
      sources: ['https://www.nuernberg.de/x', 'sun-nuernberg.de'],
      checkedBy: 'Owner',
    })
  })

  it('names missing columns', () => {
    expect(parseCheckLog(csv('date,query\n2026-12-11,x\n')).problems[0]).toMatch(/surface/)
    expect(parseCheckLog([]).problems).toHaveLength(3)
  })

  it('skips broken lines with their line number and keeps the rest', () => {
    const { checks, problems } = parseCheckLog(
      csv(
        [
          HEADER,
          '11.12.2026,,,,AI Overview,a,,,,,,,,',
          '2026-12-11,,,,Bing,b,,,,,,,,',
          '2026-12-11,,,,AI Overview,,,,,,,,,',
          '2026-12-11,,,,AI Overview,c,vielleicht,yes,0,,,,,',
          '2026-12-11,,,,Maps,d,yes,yes,3,,,,,',
        ].join('\n'),
      ),
    )
    expect(problems).toEqual([
      expect.stringMatching(/^line 2: date/),
      expect.stringMatching(/^line 3: surface „Bing“/),
      expect.stringMatching(/^line 4: query missing/),
      expect.stringMatching(/^line 5: shown is not yes\/no/),
      expect.stringMatching(/^line 5: our_position „0“/),
    ])
    expect(checks.map((c) => [c.query, c.shown, c.ours, c.position])).toEqual([
      ['c', undefined, true, undefined],
      ['d', true, true, 3],
    ])
  })
})

describe('hostOf', () => {
  it.each([
    ['https://www.nuernberg.de/abwasser/', 'nuernberg.de'],
    ['WWW.Sun-Nuernberg.de', 'sun-nuernberg.de'],
    ['http://example.org:8080/x', 'example.org'],
    ['', ''],
    ['not a host%', 'not a host%'],
  ])('%s → %s', (input, host) => {
    expect(hostOf(input)).toBe(host)
  })
})

const check = (over: Partial<AiCheck>): AiCheck => ({
  date: '2026-12-11',
  place: 'Nürnberg',
  device: 'phone',
  surface: 'ai-overview',
  query: 'rohrreinigung nürnberg',
  ourUrl: '',
  businesses: [],
  sources: [],
  notes: '',
  checkedBy: '',
  ...over,
})

describe('latestChecks', () => {
  it('keeps the newest check per query, surface and place; the later line wins on the same day', () => {
    const checks = [
      check({ date: '2026-12-18', ours: true }),
      check({ date: '2026-12-11', ours: false }),
      check({ date: '2026-12-18', ours: false, notes: 'second line' }),
      check({ surface: 'ai-mode' }),
      check({ place: 'Fürth' }),
    ]
    const { latest, previous } = latestChecks(checks)
    expect(latest).toHaveLength(3)
    expect(latest.find((c) => c.surface === 'ai-overview' && c.place === 'Nürnberg')!.notes).toBe('second line')
    expect(previous.get('ai-overview|rohrreinigung nürnberg|nürnberg')!.ours).toBe(true)
    expect(latest.map((c) => c.surface)).toEqual(['ai-overview', 'ai-overview', 'ai-mode'])
  })
})

describe('summarizeChecks', () => {
  const ours = [/kanalreinigung zentrale/i]

  it('counts per surface over the newest checks', () => {
    const summary = summarizeChecks(
      [
        check({ shown: true, ours: true }),
        check({ query: 'abfluss verstopft nürnberg', shown: true, ours: false }),
        check({ query: 'kanalreinigung nürnberg', shown: false }),
        check({ surface: 'maps', shown: true, ours: true, position: 2 }),
      ],
      'kanalreinigung-zentrale.de',
      ours,
    )
    expect(summary.surfaces.find((s) => s.surface === 'ai-overview')).toEqual({ surface: 'ai-overview', checked: 3, shown: 2, ours: 1 })
    expect(summary.surfaces.find((s) => s.surface === 'maps')).toEqual({ surface: 'maps', checked: 1, shown: 1, ours: 1 })
    expect(summary.surfaces.find((s) => s.surface === 'organic')).toEqual({ surface: 'organic', checked: 0, shown: 0, ours: 0 })
  })

  it('counts named businesses and cited domains, once per answer, and marks us', () => {
    const summary = summarizeChecks(
      [
        check({
          businesses: ['Firma A', 'Kanalreinigung Zentrale'],
          sources: ['https://www.nuernberg.de/a', 'https://nuernberg.de/b', 'kanalreinigung-zentrale.de'],
        }),
        check({ query: 'b', businesses: ['firma a'], sources: ['nuernberg.de', ''] }),
      ],
      'https://kanalreinigung-zentrale.de/',
      ours,
    )
    // spellings that differ only in case count as one business
    expect(summary.businesses).toEqual([
      { name: expect.stringMatching(/^firma a$/i), count: 2, isUs: false },
      { name: 'Kanalreinigung Zentrale', count: 1, isUs: true },
    ])
    expect(summary.sources).toEqual([
      { host: 'nuernberg.de', count: 2, isUs: false },
      { host: 'kanalreinigung-zentrale.de', count: 1, isUs: true },
    ])
  })

  it('reports what changed since the check before', () => {
    const summary = summarizeChecks(
      [
        check({ date: '2026-12-11', query: 'a', ours: false, shown: false }),
        check({ date: '2026-12-18', query: 'a', ours: true, shown: true }),
        check({ date: '2026-12-11', query: 'b', ours: true, shown: true }),
        check({ date: '2026-12-18', query: 'b', ours: false, shown: false }),
        check({ date: '2026-12-11', query: 'c', ours: true }),
        check({ date: '2026-12-18', query: 'c' }),
        check({ date: '2026-12-18', query: 'd', ours: true }),
      ],
      'kanalreinigung-zentrale.de',
      ours,
    )
    expect(summary.changes.map((c) => `${c.query}: ${c.change}`)).toEqual([
      'a: now linked',
      'a: answer appeared',
      'b: no longer linked',
      'b: answer gone',
    ])
  })
})

describe('impression share bands', () => {
  it.each([
    ['0–20 %', 0],
    ['20-40%', 1],
    [' 40 - 60 ', 2],
    ['60–80 %', 3],
    ['80–100 %', 4],
    ['10–30 %', undefined],
    ['hoch', undefined],
  ])('%s → %s', (text, band) => {
    expect(shareBand(text)).toBe(band)
  })

  it('reads the log, names broken lines and shows the newest band with the one before', () => {
    const { entries, problems } = parseShareLog(
      csv(
        'date,query_group,band\n2026-12-11,rohrreinigung nürnberg,20–40 %\n2026-12-18,rohrreinigung nürnberg,40–60 %\n2026-12-18,kanalreinigung,0–20 %\n2026-12-18,,20–40 %\n',
      ),
    )
    expect(problems).toEqual([expect.stringMatching(/^line 5:/)])
    expect(shareTrend(entries)).toEqual([
      { group: 'rohrreinigung nürnberg', date: '2026-12-18', band: 2, previous: 1 },
      { group: 'kanalreinigung', date: '2026-12-18', band: 0, previous: undefined },
    ])
    expect(parseShareLog(csv('date,band\n')).problems[0]).toMatch(/query_group/)
  })
})
