import { describe, expect, it } from 'vitest'
import { imprintSections } from '../src/lib/imprint'

/** Impressum cards (owner, 2026-12-09): H2 = card, paragraphs = lines, „**Label:** Wert“ list items = rows. */

let n = 0
const span = (text: string, marks: string[] = []) => ({ _type: 'span', _key: `s${n++}`, text, marks })
const block = (style: string, children: ReturnType<typeof span>[], extra: Record<string, unknown> = {}) => ({
  _type: 'block',
  _key: `b${n++}`,
  style,
  markDefs: [],
  children,
  ...extra,
})
const item = (children: ReturnType<typeof span>[], markDefs: unknown[] = []) =>
  block('normal', children, { listItem: 'bullet', level: 1, markDefs })

const body = [
  block('normal', [span('Text vor der ersten Überschrift wird nicht gezeigt.')]),
  block('h2', [span('Angaben gemäß § 5 DDG')]),
  block('normal', [span('Kanalreinigung Zentrale ist ein Angebot der')]),
  block('normal', [span('MEDIA MARKETING LIMITED', ['strong'])]),
  item([span('Sitz der Gesellschaft:', ['strong']), span(' Monomark House, London')]),
  block('h2', [span('Kontakt')]),
  item(
    [span('Telefon:', ['strong']), span(' '), span('0151 112 68299', ['tel'])],
    [{ _type: 'link', _key: 'tel', href: 'tel:+4915111268299' }],
  ),
  item([span('Hinweis ohne Label')]),
  item([span('Leer:', ['strong']), span('  ')]),
  block('normal', [span('')]),
  { _type: 'image', _key: 'img' },
]

describe('Impressum cards', () => {
  const sections = imprintSections(body)

  it('starts a card at every H2 and ignores text before the first one', () => {
    expect(sections.map((s) => s.heading)).toEqual(['Angaben gemäß § 5 DDG', 'Kontakt'])
  })

  it('keeps paragraphs as lines and marks a fully bold line (the company name)', () => {
    expect(sections[0]!.lines).toEqual([
      { segments: [{ text: 'Kanalreinigung Zentrale ist ein Angebot der' }], strong: false },
      { segments: [{ text: 'MEDIA MARKETING LIMITED', strong: true }], strong: true },
    ])
  })

  it('turns „**Label:** Wert“ list items into rows and keeps links', () => {
    expect(sections[0]!.rows).toEqual([{ label: 'Sitz der Gesellschaft', value: [{ text: 'Monomark House, London' }] }])
    expect(sections[1]!.rows).toEqual([{ label: 'Telefon', value: [{ text: '0151 112 68299', href: 'tel:+4915111268299' }] }])
  })

  it('shows a list item without label, or with an empty value, as a line instead of losing it', () => {
    expect(sections[1]!.lines.map((l) => l.segments.map((s) => s.text).join(''))).toEqual(['Hinweis ohne Label', 'Leer:  '])
  })

  it('returns no cards for an empty body', () => {
    expect(imprintSections([])).toEqual([])
  })
})
