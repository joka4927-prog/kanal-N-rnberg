/**
 * Minimal Portable Text builders for seed content.
 * Inline markup: `**fett**`, `[Text](https://…)`, `[Text](/pfad/)` and links to other
 * documents `[Text](intern:service/rohrreinigung)` or `intern:post/…`. The latter hold
 * a placeholder id until `resolveInternalLinks` runs with the ids Sanity assigned.
 */
import { randomUUID } from 'node:crypto'

export type Block = Record<string, unknown>

export const key = (): string => randomUUID().replace(/-/g, '').slice(0, 12)

const INTERNAL = 'intern:'

function inline(text: string): { children: Block[]; markDefs: Block[] } {
  const markDefs: Block[] = []
  const span = (value: string, marks: string[] = []): Block => ({ _type: 'span', _key: key(), text: value, marks })
  const children = text
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+\))/g)
    .filter((part) => part.length > 0)
    .map((part) => {
      const link = /^\[([^\]]+)\]\(([^\s)]+)\)$/.exec(part)
      const target = link?.[2]
      if (link?.[1] && target) {
        const _key = key()
        markDefs.push(
          target.startsWith(INTERNAL)
            ? { _type: 'internalLink', _key, reference: { _type: 'reference', _ref: target } }
            : { _type: 'link', _key, href: target },
        )
        return span(link[1], [_key])
      }
      return part.startsWith('**') && part.endsWith('**') ? span(part.slice(2, -2), ['strong']) : span(part)
    })
  return { children, markDefs }
}

/** Replaces the placeholder ids of internal links; `lookup` gets e.g. "service/rohrreinigung". */
export function resolveInternalLinks<T>(value: T, lookup: (target: string) => string): T {
  if (Array.isArray(value)) return value.map((v: unknown) => resolveInternalLinks(v, lookup)) as T
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(
    Object.entries(value).map(([name, v]: [string, unknown]) => [
      name,
      name === '_ref' && typeof v === 'string' && v.startsWith(INTERNAL)
        ? lookup(v.slice(INTERNAL.length))
        : resolveInternalLinks(v, lookup),
    ]),
  ) as T
}

function block(style: string, text: string, extra: Block = {}): Block {
  return { _type: 'block', _key: key(), style, ...inline(text), ...extra }
}

export const p = (text: string): Block => block('normal', text)
/** Small line with the sources of a section. */
export const source = (text: string): Block => block('source', text)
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

/** Table with two or three columns; every row has as many cells as there are columns. */
export function table(caption: string, columns: string[], rows: string[][]): Block {
  for (const cells of rows) if (cells.length !== columns.length) throw new Error(`Tabelle „${caption}“: ${cells.join(' | ')}`)
  return { _type: 'dataTable', _key: key(), caption, columns, rows: rows.map((cells) => ({ _type: 'tableRow', _key: key(), cells })) }
}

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
