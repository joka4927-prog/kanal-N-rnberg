import type { RichText, RichTextBlock } from '@nsp/domain'

/**
 * While the callback form cannot send (no lead API, `callbackActive()`), CMS texts must not offer it
 * (owner's review of 2026-12-08). The stored texts stay as they are; `withoutCallbackOffers` changes
 * only what is built, so the wording comes back by itself when the form works.
 */

export interface PhoneLink {
  href: string
  display: string
}

/** A link that asks for a callback: `#rueckruf` on this page or on another one. */
export function isCallbackHref(href: unknown): boolean {
  return /#rueckruf$/.test(String(href))
}

interface Span {
  _type?: string
  _key?: string
  text?: string
  marks?: string[]
}

interface LinkDef {
  _key: string
  _type: string
  href?: string
}

const OR_BEFORE_LINK = /\s+oder\s+$/

/**
 * „Rufen Sie uns an oder <a>fordern Sie einen Rückruf an</a>.“ becomes „Rufen Sie uns an unter
 * <a href="tel:…">0911 …</a>.“ Any other callback link is left as it is, and the output check
 * reports it (it would lead to the phone panel instead of a form).
 */
export function phoneInsteadOfCallback(blocks: RichText, phone: PhoneLink): RichText {
  return blocks.map((block) => rewriteBlock(block, phone))
}

function rewriteBlock(block: RichTextBlock, phone: PhoneLink): RichTextBlock {
  const markDefs = (block.markDefs ?? []) as LinkDef[]
  const callbackKeys = new Set(markDefs.filter((d) => d._type === 'link' && isCallbackHref(d.href)).map((d) => d._key))
  if (callbackKeys.size === 0 || !block.children) return block

  const phoneKey = `${block._key ?? 'block'}-phone`
  const children: Span[] = []
  let rewritten = false
  for (const child of block.children as Span[]) {
    const previous = children.at(-1)
    const isCallback = (child.marks ?? []).some((m) => callbackKeys.has(m))
    if (isCallback && previous?.text !== undefined && OR_BEFORE_LINK.test(previous.text)) {
      children[children.length - 1] = { ...previous, text: previous.text.replace(OR_BEFORE_LINK, '') }
      const key = child._key ?? 'span'
      children.push({ _type: 'span', _key: `${key}-unter`, text: ' unter ', marks: [] })
      children.push({ _type: 'span', _key: `${key}-phone`, text: phone.display, marks: [phoneKey] })
      rewritten = true
    } else {
      children.push(child)
    }
  }
  if (!rewritten) return block
  return { ...block, children, markDefs: [...markDefs, { _key: phoneKey, _type: 'link', href: phone.href }] }
}

/** Up to three words, then the callback: „oder nutzen Sie das Rückrufformular“, „oder fordern Sie einen Rückruf an“. */
const WORDS = String.raw`(?:[^\s.,;:!?]+\s+){0,3}`
const OR_CALLBACK = new RegExp(String.raw`\s+oder\s+${WORDS}Rückruf[^.,;:!?]*`, 'gu')
const INSTEAD_OF_CALLBACK = new RegExp(String.raw`,?\s+statt\s+${WORDS}Rückruf[^.,;:!?]*`, 'gu')
/** A sentence that is about the form itself: „Weniger dringende Fälle können Sie … über das Rückrufformular schildern.“ */
const FORM_SENTENCE = /(?<=^|[.!?]\s+)[^.!?]*Rückrufformular[^.!?]*[.!?](?:\s+|$)/gu

/**
 * „Rufen Sie an oder nutzen Sie das Rückrufformular.“ → „Rufen Sie an.“; „…, statt das Rückrufformular
 * zu nutzen“ is dropped; a sentence about the form disappears. „Warten Sie nicht auf einen Rückruf“
 * stays: it asks the reader to call.
 */
export function dropCallbackOffers(text: string): string {
  if (!text.includes('Rückruf')) return text
  const out = text.replace(OR_CALLBACK, '').replace(INSTEAD_OF_CALLBACK, '').replace(FORM_SENTENCE, '')
  return /\s$/.test(text) ? out : out.trimEnd()
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

/**
 * Applies both rewrites to every text of the content (rich text, FAQ answers, steps, intros). Legal
 * pages keep describing the form: Datenschutz and AGB must say what happens once it sends.
 */
export function withoutCallbackOffers<T>(value: T, phone: PhoneLink): T {
  if (typeof value === 'string') return dropCallbackOffers(value) as T
  if (Array.isArray(value)) {
    const items = value.some((v) => isPlainObject(v) && v._type === 'block') ? phoneInsteadOfCallback(value as RichText, phone) : value
    return items.map((v: unknown) => withoutCallbackOffers(v, phone)) as T
  }
  if (isPlainObject(value)) {
    if (value.kind === 'legal') return value
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutCallbackOffers(v, phone)])) as T
  }
  return value
}
