import { findCityServiceDuplicates, findNearDuplicates, landingPageEditorialText } from '@nsp/domain'
import type { City, CityLandingPage, CityServicePage, Service } from '@nsp/domain'
import { describe, expect, it } from 'vitest'
import {
  FAIL_AT,
  PATTERN_AT,
  blockStats,
  decodeEntities,
  editorialText,
  jaccard,
  mainBlocks,
  nearestNeighbours,
  nearCopyScope,
  neutralize,
  patternBlocks,
  patternGroups,
  quantile,
  sharedShare,
  shingleSet,
  uniqueShare,
} from '../scripts/content/uniqueness'

const block = (text: string) => [{ _type: 'block', children: [{ _type: 'span', text }] }]
const page = (id: string, intro: string, section: string, faq: string) => ({
  id,
  intro: block(intro),
  localServiceInfo: block(`Wir sind in diesem Ort im Einsatz. ${id}`),
  sections: [{ key: 'a', heading: 'Vor Ort', body: block(section) }],
  faqs: [{ question: `Frage zu ${id}?`, answer: faq }],
})

describe('the measure of the build check', () => {
  const cities = [{ name: 'Fürth' }, { name: 'Röthenbach an der Pegnitz' }, { name: 'Stein' }] as City[]
  const services = [{ shortTitle: 'Kanalreinigung' }, { shortTitle: 'Rohrwartung' }] as Service[]
  const towns = [
    page(
      't1',
      'In Fürth reinigen wir Leitungen in allen Stadtteilen schnell und gründlich.',
      'Der Kanal in Fürth ist alt.',
      'Rufen Sie uns an.',
    ),
    page(
      't2',
      'In Stein reinigen wir Leitungen in allen Ortsteilen schnell und gründlich.',
      'Der Kanal in Stein ist neu.',
      'Rufen Sie uns an.',
    ),
  ]
  const servicePages = [
    page(
      's1',
      'Kanalreinigung in Fürth: Wurzeln entfernen wir mit der Fräse.',
      'Die Satzung in Fürth regelt den Anschluss.',
      'Ja, das geht.',
    ),
    page('s2', 'Rohrwartung in Stein: Wurzeln entfernen wir mit der Fräse.', 'Die Satzung in Stein regelt den Anschluss.', 'Ja, das geht.'),
    page('s3', 'Kanalreinigung in Röthenbach an der Pegnitz nach Starkregen.', 'Die Pegnitz tritt über die Ufer.', 'Nein.'),
  ]
  const names = [...cities.map((c) => c.name), ...services.map((s) => s.shortTitle)]

  it('takes the same text parts as landingPageEditorialText', () => {
    for (const p of [...towns, ...servicePages]) expect(editorialText(p)).toBe(landingPageEditorialText(p as unknown as CityLandingPage))
    expect(editorialText({})).toBe(
      landingPageEditorialText({ intro: [], localServiceInfo: [], sections: [], faqs: [] } as unknown as CityLandingPage),
    )
  })

  it('gives every service page the similarity findCityServiceDuplicates reports for it', () => {
    const domain = findCityServiceDuplicates(
      servicePages as unknown as CityServicePage[],
      towns as unknown as CityLandingPage[],
      { cities, services },
      0,
    )
    const services_ = new Set(servicePages.map((p) => p.id))
    const ours = nearestNeighbours(
      [...servicePages, ...towns].map((p) => ({ id: p.id, shingles: shingleSet(neutralize(editorialText(p), names)) })),
      (a) => services_.has(a),
    ).filter((n) => services_.has(n.id))
    for (const n of ours) {
      const best = Math.max(0, ...domain.filter((m) => m.pageId === n.id || m.otherPageId === n.id).map((m) => m.similarity))
      // a reference (town page) never takes part as pageId, but every pair with a service page is listed
      expect(n.similarity).toBeCloseTo(best, 10)
    }
    expect(ours.find((n) => n.id === 's2')!.nearest).toBe('s1')
  })

  it('gives every town page the similarity findNearDuplicates reports for it', () => {
    const domain = findNearDuplicates(towns as unknown as CityLandingPage[], cities, 0)
    const ours = nearestNeighbours(
      towns.map((p) => ({
        id: p.id,
        shingles: shingleSet(
          neutralize(
            editorialText(p),
            cities.map((c) => c.name),
          ),
        ),
      })),
    )
    expect(ours[0]!.similarity).toBeCloseTo(domain[0]!.similarity, 10)
    expect(ours[0]!.similarity).toBeGreaterThan(0)
    expect(FAIL_AT).toBe(0.45)
  })
})

describe('neutralize, shingleSet, jaccard', () => {
  it('replaces longer names first and ignores case', () => {
    expect(neutralize('Röthenbach an der Pegnitz und RÖTHENBACH', ['Röthenbach', 'Röthenbach an der Pegnitz', ' '])).toBe(
      ' ortsname  und  ortsname ',
    )
  })

  it('compares 3-word sequences', () => {
    expect([...shingleSet('Ein Rohr ist frei!')]).toEqual(['ein rohr ist', 'rohr ist frei'])
    expect(shingleSet('zwei Wörter').size).toBe(0)
    expect(jaccard(new Set(), new Set())).toBe(0)
    expect(jaccard(new Set(['a', 'b']), new Set(['b', 'c', 'd']))).toBe(0.25)
  })
})

describe('nearestNeighbours', () => {
  it('finds each item’s closest other item and leaves out what compareWith forbids', () => {
    const items = [
      { id: 'a', shingles: new Set(['1', '2', '3']) },
      { id: 'b', shingles: new Set(['1', '2', '4']) },
      { id: 'c', shingles: new Set(['9']) },
    ]
    expect(nearestNeighbours(items)).toEqual([
      { id: 'a', nearest: 'b', similarity: 0.5 },
      { id: 'b', nearest: 'a', similarity: 0.5 },
      { id: 'c', similarity: 0 },
    ])
    expect(nearestNeighbours(items, (from, to) => !(from === 'a' && to === 'b'))[0]).toEqual({ id: 'a', similarity: 0 })
  })
})

describe('decodeEntities', () => {
  it('decodes named, decimal and hex entities and drops soft hyphens', () => {
    expect(decodeEntities('Rohr&shy;reinigung &amp; Kanal&#8209;TV &#x2013; 24&nbsp;h &unknown; Kanal\u00ADnetz\u200B')).toBe(
      'Rohrreinigung & Kanal\u2011TV – 24 h &unknown; Kanalnetz',
    )
  })
})

describe('mainBlocks', () => {
  it('returns nothing without a main element', () => {
    expect(mainBlocks('<body><p>Text</p></body>')).toEqual([])
  })

  it('splits the visible text of <main> into blocks and leaves out scripts, drawings and data-nosnippet parts', () => {
    const html = `<header><p>Kopf</p></header><main id="x">
      <h1>Kanal&shy;reinigung <span>Fürth</span></h1>
      <p>Erster Satz<br>zweite Zeile <a href="/x">Link</a>.</p>
      <!-- <p>Kommentar</p> -->
      <script>var p = "<p>nein</p>"</script><style>p{}</style>
      <svg><text>Zeichnung</text><g><text>innen</text></g></svg>
      <div data-nosnippet><div><p>Quelle</p></div><p>auch weg</p></div>
      <p>Rathaus <span data-nosnippet>0911 123</span> anrufen</p>
      <img data-nosnippet src="a.jpg" alt=""><ul><li>Eins</li><li>Zwei</li></ul>
      letzter Text</main><footer>Fuß</footer>`
    expect(mainBlocks(html)).toEqual([
      'Kanalreinigung Fürth',
      'Erster Satz zweite Zeile Link.',
      'Rathaus anrufen',
      'Eins',
      'Zwei',
      'letzter Text',
    ])
  })
})

describe('blockStats and patterns', () => {
  const names = ['Fürth', 'Stein']
  const shared = 'Rufen Sie uns an, wir sagen Ihnen den nächsten Schritt.'
  const pages = [
    {
      id: '/a/',
      group: 'town',
      blocks: [
        shared,
        'In Fürth liegt der Kanal unter der Straße und gehört der Stadt.',
        'Eigener Text über Dambach und den Hochwasserschutz an der Rednitz.',
      ],
    },
    {
      id: '/b/',
      group: 'town',
      blocks: [
        shared,
        'In Stein liegt der Kanal unter der Straße und gehört dem Markt.',
        'Ganz andere Worte zur Satzung von 2019 und zu Hebeanlagen.',
      ],
    },
    { id: '/c/', group: 'town', blocks: ['Nur hier.', 'Ok'] },
    { id: '/d/', group: 'service', blocks: [shared] },
  ]

  it('counts unique, pattern and shared words per page', () => {
    const stats = blockStats(pages, names)
    const a = stats[0]!
    expect(a).toEqual({ id: '/a/', words: 10 + 12 + 10, uniqueWords: 10, patternWords: 12, sharedByHalfWords: 10 })
    expect(stats[2]).toMatchObject({ words: 3, uniqueWords: 3, patternWords: 0, sharedByHalfWords: 0 })
    // a group of one page: „half“ is at least two pages, so its own text is never layout
    expect(stats[3]).toMatchObject({ words: 10, uniqueWords: 0, sharedByHalfWords: 0 })
    expect(uniqueShare(a)).toBeCloseTo(10 / 32)
    expect(sharedShare(a)).toBeCloseTo(10 / 32)
    expect(uniqueShare({ id: 'x', words: 0, uniqueWords: 0, patternWords: 0, sharedByHalfWords: 0 })).toBe(0)
    expect(sharedShare({ id: 'x', words: 0, uniqueWords: 0, patternWords: 0, sharedByHalfWords: 0 })).toBe(0)
  })

  it('treats all pages as one group by default', () => {
    const stats = blockStats(
      pages.map(({ id, blocks }) => ({ id, blocks })),
      names,
    )
    expect(stats[3]!.sharedByHalfWords).toBe(10)
  })

  it('marks a block as pattern only when the near copy is on another page and close enough', () => {
    const map = (entries: [string, string[]][]) => new Map(entries.map(([k, p]) => [k, new Set(p)]))
    expect(
      patternBlocks(
        map([
          ['a b c d e', ['/1/']],
          ['a b c d x', ['/2/']],
        ]),
      ),
    ).toEqual(new Set(['a b c d e', 'a b c d x']))
    // same page only: not a pattern
    expect(
      patternBlocks(
        map([
          ['a b c d e', ['/1/']],
          ['a b c d x', ['/1/']],
        ]),
      ).size,
    ).toBe(0)
    // 1 of 3 distinct shingles equal (0.33): not a pattern; 2 of 3 (0.67): pattern
    expect(
      patternBlocks(
        map([
          ['a b c d', ['/1/']],
          ['a b c x', ['/2/']],
        ]),
        PATTERN_AT,
      ).size,
    ).toBe(0)
    expect(
      patternBlocks(
        map([
          ['a b c d', ['/1/']],
          ['a b c d e', ['/2/']],
        ]),
      ),
    ).toEqual(new Set(['a b c d', 'a b c d e']))
    // too short for shingles
    expect(
      patternBlocks(
        map([
          ['a b', ['/1/']],
          ['a b', ['/2/']],
        ]),
      ).size,
    ).toBe(0)
  })

  it('groups patterns by their opening words with an example', () => {
    const groups = patternGroups(pages, names, 3)
    expect(groups).toEqual([
      { opening: 'in ortsname liegt', pages: 2, example: 'In Fürth liegt der Kanal unter der Straße und gehört der Stadt.' },
    ])
  })
})

describe('nearCopyScope', () => {
  const fact = 'Am 11. August 2020 fielen in kurzer Zeit 50 bis 60 Liter Regen pro Quadratmeter auf die Stadt.'
  const factAgain = 'Am 11. August 2020 fielen in kurzer Zeit 50 bis 60 Liter Regen pro Quadratmeter, die Feuerwehr kam.'
  const pattern = 'Wer in Fürth ein Haus besitzt, muss die Leitung nach der Satzung in festen Abständen prüfen lassen.'
  const patternElsewhere =
    'Wer in Stein ein Haus besitzt, muss die Leitung nach der Satzung in festen Abständen prüfen lassen, sagt der Markt.'
  const own = 'Ganz eigener Absatz über den Hochwasserschutz an der Rednitz mit vielen anderen Wörtern darin.'

  it('tells near copies within a town from patterns across towns', () => {
    const scope = nearCopyScope(
      [
        { id: '/rohrreinigung-fuerth/', group: 'fuerth', blocks: [fact, pattern, own, 'Kurz.'] },
        { id: '/kanalreinigung-fuerth/', group: 'fuerth', blocks: [factAgain] },
        { id: '/rohrreinigung-stein/', group: 'stein', blocks: [patternElsewhere] },
      ],
      ['Fürth', 'Stein'],
    )
    // fact ↔ factAgain: same town; pattern ↔ patternElsewhere: other towns; own: no copy; „Kurz.“: too short
    expect(scope).toEqual({ blocks: 5, sameTown: 2, otherTowns: 2, both: 0 })
  })

  it('counts a block with copies in both places once, as „both“', () => {
    const scope = nearCopyScope(
      [
        { id: '/a/', group: 'x', blocks: [fact] },
        { id: '/b/', group: 'x', blocks: [factAgain] },
        { id: '/c/', group: 'y', blocks: [factAgain.replace('kam', 'half')] },
      ],
      [],
    )
    // /a/ and /b/ have a copy in their own town and one in town y; /c/ only in town x
    expect(scope).toEqual({ blocks: 3, sameTown: 0, otherTowns: 1, both: 2 })
  })
})

describe('quantile', () => {
  it('picks the nearest rank', () => {
    expect(quantile([], 0.5)).toBeNaN()
    expect(quantile([3, 1, 2], 0.5)).toBe(2)
    expect(quantile([3, 1, 2, 4], 0.5)).toBe(2)
    expect(quantile([3, 1, 2], 0)).toBe(1)
    expect(quantile([3, 1, 2], 1)).toBe(3)
    expect(quantile([5, 1, 9, 7], 0.9)).toBe(9)
  })
})
