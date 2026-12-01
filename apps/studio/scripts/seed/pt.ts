/**
 * Minimal Portable Text builders for seed content.
 * `p('Text mit **fett** markiertem Teil')` supports **bold** spans.
 */
import { randomUUID } from 'node:crypto'

export type Block = Record<string, unknown>

export const key = (): string => randomUUID().replace(/-/g, '').slice(0, 12)

function spans(text: string): Block[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? { _type: 'span', _key: key(), text: part.slice(2, -2), marks: ['strong'] }
        : { _type: 'span', _key: key(), text: part, marks: [] },
    )
}

function block(style: string, text: string, extra: Block = {}): Block {
  return { _type: 'block', _key: key(), style, markDefs: [], children: spans(text), ...extra }
}

export const p = (text: string): Block => block('normal', text)
export const h2 = (text: string): Block => block('h2', text)
export const h3 = (text: string): Block => block('h3', text)

export const ul = (items: string[]): Block[] => items.map((item) => block('normal', item, { listItem: 'bullet', level: 1 }))
export const ol = (items: string[]): Block[] => items.map((item) => block('normal', item, { listItem: 'number', level: 1 }))

export const callout = (tone: 'tip' | 'warning', title: string, text: string): Block => ({
  _type: 'callout',
  _key: key(),
  tone,
  title,
  text,
})

/** Flattens nested arrays of blocks (lists return arrays). */
export const pt = (...parts: (Block | Block[])[]): Block[] => parts.flat()

export const faq = (question: string, answer: string): Block => ({ _type: 'faqItem', _key: key(), question, answer })

export const section = (heading: string, ...body: (Block | Block[])[]): Block => ({
  _type: 'contentSection',
  _key: key(),
  heading,
  body: pt(...body),
})

export const ref = (id: string): Block => ({ _type: 'reference', _ref: id, _key: key() })
export const singleRef = (id: string): Block => ({ _type: 'reference', _ref: id })
