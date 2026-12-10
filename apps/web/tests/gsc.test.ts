import { describe, expect, it } from 'vitest'
import {
  cannibalization,
  classifyPage,
  compareGroups,
  detectKind,
  fold,
  germanyFilter,
  groupBy,
  isGermany,
  lowCtr,
  parseCsv,
  parseIndexing,
  parseIndexingReasons,
  parseNumber,
  parsePerformance,
  periodSplit,
  positionBand,
  queryService,
  queryTown,
  totals,
  townSlugs,
  type Row,
} from '../scripts/gsc/gsc-lib'

const TOWNS = townSlugs([
  '/',
  '/rohrreinigung-fuerth/',
  '/rohrreinigung-roethenbach-an-der-pegnitz/',
  '/rohrreinigung-stein/',
  '/kanalreinigung-fuerth/',
])

describe('Search Console import: CSV', () => {
  it('reads a German export with BOM, quotes and German numbers', () => {
    const csv =
      '﻿Häufigste Suchanfragen,Klicks,Impressionen,CTR,Position\n"rohrreinigung, fürth",12,"1.234","0,97 %","8,4"\r\nwc verstopft,0,40,0 %,23\n'
    const table = parseCsv(csv)
    expect(detectKind(table[0]!)).toBe('queries')
    expect(parsePerformance(table)).toEqual([
      { query: 'rohrreinigung, fürth', clicks: 12, impressions: 1234, position: 8.4 },
      { query: 'wc verstopft', clicks: 0, impressions: 40, position: 23 },
    ])
  })

  it('reads semicolons, doubled quotes and English numbers', () => {
    expect(parseCsv('a;b\n"x ""y""";2\n\n')).toEqual([
      ['a', 'b'],
      ['x "y"', '2'],
    ])
    expect(parseNumber('1,234')).toBe(1234)
    expect(parseNumber('1,234.5')).toBe(1234.5)
    expect(parseNumber('3.5%')).toBe(3.5)
    expect(parseNumber('12')).toBe(12)
    expect(parseNumber('')).toBeNaN()
    expect(parseNumber(undefined)).toBeNaN()
  })

  it('recognises every export by its header, in German and English', () => {
    expect(detectKind(['Top-Seiten', 'Klicks', 'Impressionen', 'CTR', 'Position'])).toBe('pages')
    expect(detectKind(['Top pages', 'Clicks', 'Impressions', 'CTR', 'Position'])).toBe('pages')
    expect(detectKind(['Land', 'Klicks', 'Impressionen'])).toBe('countries')
    expect(detectKind(['Device', 'Clicks', 'Impressions'])).toBe('devices')
    expect(detectKind(['Datum', 'Klicks', 'Impressionen'])).toBe('dates')
    expect(detectKind(['query', 'page', 'country', 'clicks', 'impressions', 'position'])).toBe('rows')
    expect(detectKind(['Datum', 'Nicht indexiert', 'Indexiert', 'Impressionen'])).toBe('indexing')
    expect(detectKind(['Grund', 'Quelle', 'Validierung', 'Seiten'])).toBe('indexingReasons')
    expect(detectKind(['Filter', 'Wert'])).toBe('filters')
    expect(detectKind(['Something', 'Else'])).toBe('unknown')
  })

  it('reads the indexing chart in date order, its reasons and the Germany filter', () => {
    const chart = parseCsv('Datum,Nicht indexiert,Indexiert\n2026-12-09,10,240\n2026-12-01,40,200\n,1,1')
    expect(parseIndexing(chart)).toEqual([
      { date: '2026-12-01', indexed: 200, notIndexed: 40 },
      { date: '2026-12-09', indexed: 240, notIndexed: 10 },
    ])
    expect(parseIndexingReasons(parseCsv('Grund,Seiten\nGecrawlt – zurzeit nicht indexiert,7'))).toEqual([
      { reason: 'Gecrawlt – zurzeit nicht indexiert', pages: 7 },
    ])
    expect(germanyFilter(parseCsv('Filter,Wert\nSuchtyp,Web\nLand,Deutschland'))).toBe(true)
    expect(germanyFilter(parseCsv('Filter,Wert\nSuchtyp,Web'))).toBe(false)
    expect(['DEU', 'Deutschland', 'germany', ' de '].every(isGermany)).toBe(true)
    expect(isGermany('AUT')).toBe(false)
    expect(isGermany(undefined)).toBe(false)
  })
})

describe('Search Console import: pages and queries', () => {
  it('derives town slugs from the town pages, longest first', () => {
    expect(TOWNS).toEqual(['roethenbach-an-der-pegnitz', 'fuerth', 'stein'])
  })

  it('classifies every URL type with town and service', () => {
    const c = (u: string) => classifyPage(u, TOWNS)
    expect(c('https://kanalreinigung-zentrale.de/')).toEqual({ type: 'home', town: 'nuernberg' })
    expect(c('/rohrreinigung-fuerth/')).toEqual({ type: 'town', town: 'fuerth', service: 'rohrreinigung' })
    expect(c('/kanalreinigung-roethenbach-an-der-pegnitz/?x=1')).toEqual({
      type: 'serviceTown',
      town: 'roethenbach-an-der-pegnitz',
      service: 'kanalreinigung',
    })
    expect(c('/leistungen/kanalinspektion/')).toEqual({ type: 'service', town: 'nuernberg', service: 'kanalinspektion' })
    expect(c('/leistungen/')).toEqual({ type: 'other' })
    expect(c('/ratgeber/')).toEqual({ type: 'articles' })
    expect(c('/ratgeber/toilette-verstopft-was-tun/')).toEqual({ type: 'article' })
    expect(c('/einsatzgebiete/')).toEqual({ type: 'areas' })
    expect(c('/kontakt/')).toEqual({ type: 'contact' })
    expect(c('/ueber-uns/')).toEqual({ type: 'about' })
    expect(c('/impressum/')).toEqual({ type: 'legal' })
    expect(c('/irgendwas/')).toEqual({ type: 'other' })
  })

  it('finds the town and the service a query asks for', () => {
    expect(fold('Röthenbach a.d. Pegnitz Straße')).toBe('roethenbach a d pegnitz strasse')
    expect(queryTown('rohrreinigung fürth', TOWNS)).toBe('fuerth')
    expect(queryTown('kanalreinigung röthenbach an der pegnitz', TOWNS)).toBe('roethenbach-an-der-pegnitz')
    expect(queryTown('abfluss verstopft nürnberg', TOWNS)).toBe('nuernberg')
    expect(queryTown('steinzeugrohr', TOWNS)).toBeUndefined()
    expect(queryService('rohrreinigung notdienst nürnberg')).toBe('notdienst')
    expect(queryService('kanal tv untersuchung')).toBe('kanalinspektion')
    expect(queryService('rohrsanierung ohne aufgraben')).toBe('rohrsanierung')
    expect(queryService('wc verstopft')).toBe('wc-verstopfung')
    expect(queryService('dusche abfluss verstopft')).toBe('abflussreinigung')
    expect(queryService('rohrreinigung fürth')).toBe('rohrreinigung')
    expect(queryService('hochdruckspülung')).toBe('hochdruckspuelung')
    expect(queryService('kanalreinigung')).toBe('kanalreinigung')
    expect(queryService('rohrwartung gastronomie')).toBe('rohrwartung')
    expect(queryService('wetter')).toBeUndefined()
  })
})

describe('Search Console reports', () => {
  const rows: Row[] = [
    { query: 'rohrreinigung fürth', page: '/rohrreinigung-fuerth/', clicks: 10, impressions: 200, position: 5 },
    { query: 'rohrreinigung fürth', page: '/kanalreinigung-fuerth/', clicks: 1, impressions: 60, position: 12 },
    { query: 'rohrreinigung fürth', page: '/', clicks: 0, impressions: 5, position: 40 },
    { query: 'kanalreinigung stein', page: '/kanalreinigung-stein/', clicks: 0, impressions: 150, position: 9 },
    { query: 'selten', page: '/x/', clicks: 0, impressions: 5, position: 25 },
  ]

  it('sums clicks and impressions and weights the position by impressions', () => {
    expect(totals(rows.slice(0, 2))).toEqual({ clicks: 11, impressions: 260, ctr: 11 / 260, position: (5 * 200 + 12 * 60) / 260 })
    expect(totals([])).toEqual({ clicks: 0, impressions: 0, ctr: 0, position: Number.NaN })
    expect(totals([{ clicks: 1, impressions: 0 }]).ctr).toBe(0)
  })

  it('groups by any key, biggest first, and leaves out rows without one', () => {
    const groups = groupBy(rows, (r) => (r.page === '/x/' ? undefined : r.query))
    expect(groups.map((g) => [g.key, g.totals.impressions])).toEqual([
      ['rohrreinigung fürth', 265],
      ['kanalreinigung stein', 150],
    ])
  })

  it('lists pages with many impressions and few clicks, and the position bands', () => {
    expect(lowCtr(rows).map((r) => r.page)).toEqual(['/kanalreinigung-stein/'])
    expect(lowCtr(rows, 50, 0.05).map((r) => r.page)).toEqual(['/kanalreinigung-stein/', '/kanalreinigung-fuerth/'])
    expect(positionBand(rows, 4, 10).map((r) => r.page)).toEqual(['/rohrreinigung-fuerth/', '/kanalreinigung-stein/'])
    expect(positionBand(rows, 11, 30).map((r) => r.page)).toEqual(['/kanalreinigung-fuerth/'])
    expect(positionBand(rows, 11, 30, 1).map((r) => r.page)).toEqual(['/kanalreinigung-fuerth/', '/x/'])
  })

  it('flags a query only when two URLs each hold a real share of its impressions', () => {
    const result = cannibalization(rows)
    expect(result).toHaveLength(1)
    expect(result[0]!.query).toBe('rohrreinigung fürth')
    expect(result[0]!.pages.map((p) => p.page)).toEqual(['/rohrreinigung-fuerth/', '/kanalreinigung-fuerth/'])
    // below the share limit the second URL does not count
    expect(cannibalization(rows, 0.3)).toEqual([])
    // too few impressions overall
    expect(cannibalization(rows, 0.1, 1000)).toEqual([])
  })

  it('compares two periods per group and splits dated rows into periods', () => {
    const before: Row[] = [{ page: '/a/', clicks: 1, impressions: 10 }]
    const after: Row[] = [
      { page: '/a/', clicks: 3, impressions: 30 },
      { page: '/b/', clicks: 0, impressions: 5 },
    ]
    const deltas = compareGroups(before, after, (r) => r.page)
    expect(deltas.map((d) => [d.key, d.before.impressions, d.after.impressions])).toEqual([
      ['/a/', 10, 30],
      ['/b/', 0, 5],
    ])
    const dated: Row[] = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((date, i) => ({ date, clicks: i, impressions: 10 }))
    const split = periodSplit(dated, 2)
    expect(split.complete).toBe(true)
    expect(split.before.map((r) => r.date)).toEqual(['2026-12-01', '2026-12-02'])
    expect(split.after.map((r) => r.date)).toEqual(['2026-12-03', '2026-12-04'])
    expect(periodSplit(dated, 3).complete).toBe(false)
  })
})
