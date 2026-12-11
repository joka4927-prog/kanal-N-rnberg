/**
 * Production output checks on generated HTML (no dependencies, regex-based on
 * Astro's predictable output). Used by scripts/check-output.ts and unit tests.
 */
// The file itself, not the package: Node runs this script without a bundler.
import { SERP_LIMITS, descriptionWidthPx, titleWidthPx } from '../../../packages/domain/src/serp.ts'
import { SHOW_AI_IMAGE_LABEL } from '../src/lib/aiImageMap.ts'
import { PHONE_IN_TEXT, phoneDigits } from '../src/lib/snippets.ts'

export interface PageFile {
  /** URL path, e.g. /rohrreinigung-fuerth/ */
  path: string
  html: string
}

export interface OutputIssue {
  path: string
  message: string
}

const PLACEHOLDER = /\[(?:COMPANY_NAME|TELEFONNUMMER|E-MAIL|FIRMENNAME|ANSCHRIFT|PLACEHOLDER|RECHTLICHER FIRMENNAME)[^\]]*\]/

function attr(tag: string, name: string): string | undefined {
  const match = new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i').exec(tag)
  return match?.[1]
}

function metaContent(html: string, key: 'name' | 'property', value: string): string | undefined {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) if (attr(tag, key) === value) return attr(tag, 'content')
  return undefined
}

export function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

export interface Anchor {
  href: string
  /** Link text as a search engine reads it: aria-label, text content or image alt. */
  text: string
}

/** The callback form that `#rueckruf` links jump to; while it cannot send, the phone panel takes its id. */
const CALLBACK_FORM = /<form\b[^>]*\sid="rueckruf"/
/** Text that offers the callback form („nutzen Sie das Rückrufformular“, „fordern Sie einen Rückruf an“). */
const CALLBACK_OFFER = /Rückrufformular|Rückruf an/

/** The text of `<body>` as a reader sees it, without scripts, styles and SVG. */
function pageText(html: string): string {
  return decodeEntities(
    html
      .slice(Math.max(0, html.search(/<body\b/i)))
      .replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' '),
  )
}

/** Competitors the owner does not want named or linked anywhere (2026-12-04). */
const COMPETITOR = /\bADAC\b|\badac\.de\b/

/** Link texts that say nothing about the target. */
const GENERIC_LINK_TEXT =
  /^(?:hier|hier klicken|klicken|link|mehr|mehr erfahren|mehr lesen|weiter|weiterlesen|öffnen|ansehen|details|zur seite)$/i

function linkText(openingTag: string, inner: string): string {
  const label = attr(openingTag, 'aria-label')
  if (label) return decodeEntities(label).trim()
  const alts = (inner.match(/<img\b[^>]*>/gi) ?? []).map((img) => attr(img, 'alt') ?? '')
  const text = inner
    .replace(/<svg\b[^>]*aria-hidden="true"[\s\S]*?<\/svg>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return decodeEntities(text || alts.join(' ').trim())
}

/** Elements that add no break of their own: text on both sides runs on without a space. */
const INLINE_TAGS = new Set('a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong time u var'.split(' '))
/** Elements that belong to the word they sit in: m<sup>3</sup>, Rohr<wbr>reinigung. */
const IN_WORD_TAGS = new Set(['sub', 'sup', 'wbr'])
/** A start or end tag; quoted attribute values may contain ">". */
const TAG = /<\/?([a-z][a-z0-9-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi
/** Marks where an inline element started or ended (a private-use character, never in page text). */
const JOIN = ''
/** A word character, one or more element borders without a space, a word character. */
const GLUED = /([^\s]{0,20}[\p{L}\p{N}.:!?)])+([\p{L}\p{N}(„][^\s]{0,20})/gu

/**
 * Words that run together where two elements meet without a space: `<span>E-Mail</span><a>kontakt@…`
 * reads „E-Mailkontakt@…“ for everything that takes the text without the layout (Google's snippets
 * at times, AI crawlers, screen readers in some modes). Returns „left|right“ pairs, each once.
 */
export function gluedWords(html: string): string[] {
  // <head> has no text of its own besides <title>, <script> and <style>, which go with the hidden code.
  const visible = html.replace(/<(script|style|svg|noscript|template|title)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, '')
  const text = decodeEntities(
    visible.replace(TAG, (_, name: string) => {
      const tag = name.toLowerCase()
      return IN_WORD_TAGS.has(tag) ? '' : INLINE_TAGS.has(tag) ? JOIN : '\n'
    }),
  )
  const pairs = new Set<string>()
  for (const m of text.matchAll(GLUED)) pairs.add(`${m[1]}|${m[2]}`)
  return [...pairs]
}

const VOID_TAGS = new Set('area base br col embed hr img input link meta source track wbr'.split(' '))

/**
 * Phone numbers of others (town halls, utilities) that Google could show in a snippet: in the page
 * text and outside every `data-nosnippet` element. Our own number is the one of the page's `tel:` links.
 */
export function exposedPhones(html: string): string[] {
  const own = new Set([...html.matchAll(/href="tel:([^"]+)"/gi)].map((m) => phoneDigits(m[1] ?? '')))
  const visible = html.replace(/<(script|style|svg|noscript|template|title)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, '')
  const open: { name: string; nosnippet: boolean }[] = []
  const found = new Set<string>()
  let last = 0
  const scan = (text: string) => {
    if (open.some((e) => e.nosnippet)) return
    for (const [number] of decodeEntities(text).matchAll(PHONE_IN_TEXT)) {
      if (number.replace(/\D/g, '').length >= 6 && !own.has(phoneDigits(number))) found.add(number)
    }
  }
  for (const m of visible.matchAll(TAG)) {
    scan(visible.slice(last, m.index))
    last = m.index + m[0].length
    const name = (m[1] ?? '').toLowerCase()
    if (m[0].startsWith('</')) {
      const at = open.map((e) => e.name).lastIndexOf(name)
      if (at >= 0) open.length = at
    } else if (!VOID_TAGS.has(name) && !m[0].endsWith('/>')) {
      open.push({ name, nosnippet: /\sdata-nosnippet\b/i.test(m[0]) })
    }
  }
  scan(visible.slice(last))
  return [...found]
}

const AI_IMAGE = /<img\b[^>]*\sdata-ai-image\b[^>]*>/gi
/** The label is the very next element after the image (`AiLabel`), with its fixed wording. */
const AI_LABEL_NEXT = /^\s*<span\b[^>]*\sdata-ai-label\b[^>]*>\s*KI-generiertes Symbolbild\s*<\/span>/i

/**
 * AI images (`data-ai-image`) whose visible label „KI-generiertes Symbolbild“ is missing (owner 2026-12-10,
 * § 5 UWG, EU AI Act Art. 50). Returns the alt text of each such image.
 */
export function unlabelledAiImages(html: string): string[] {
  return [...html.matchAll(AI_IMAGE)]
    .filter((m) => !AI_LABEL_NEXT.test(html.slice(m.index + m[0].length)))
    .map((m) => decodeEntities(attr(m[0], 'alt') ?? ''))
}

/**
 * Pictures of methods the business has not confirmed as its own service (owner 2026-12-10: the
 * Schlauchliner image) may only explain the method in a Ratgeber article, never advertise it on a
 * service, town or other page. Matched by file name and by alt text.
 */
const EDUCATIONAL_ONLY_IMAGE = /grabenlose-rohrsanierung|schlauchliner/i

export function educationalOnlyImages(html: string): string[] {
  return (html.match(/<img\b[^>]*>/gi) ?? [])
    .filter((tag) =>
      EDUCATIONAL_ONLY_IMAGE.test(`${attr(tag, 'src') ?? ''} ${attr(tag, 'srcset') ?? ''} ${decodeEntities(attr(tag, 'alt') ?? '')}`),
    )
    .map((tag) => decodeEntities(attr(tag, 'alt') ?? ''))
}

/** The central contact data of the site settings (build report `contact`). */
export interface ContactConfig {
  /** siteSettings.phoneE164; null or missing while no number is set. */
  phoneE164?: string | null
  /** The address visitors may write to (`contactEmail`); null or missing while there is none. */
  email?: string | null
  /** The towns' own addresses (`townContactEmail`), shown on their contact cards; also allowed in mailto: links. */
  townEmails?: readonly string[] | null
}

/**
 * Every `tel:` link dials the central phone number and every `mailto:` link writes to the central
 * address or one of the towns' addresses, so no page keeps an outdated or mistyped number or address.
 * A number shown as link text is the one the link dials.
 */
export function contactLinkIssues(html: string, contact: ContactConfig): string[] {
  const issues = new Set<string>()
  const phone = contact.phoneE164 ? phoneDigits(contact.phoneE164) : undefined
  const email = contact.email?.trim().toLowerCase()
  const towns = (contact.townEmails ?? []).map((town) => town.trim().toLowerCase()).filter(Boolean)
  const allowed = new Set(email ? [email, ...towns] : towns)
  const others = towns.length > 0 ? ` or one of ${towns.length} town addresses` : ''
  for (const [, tag = '', inner = ''] of html.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities(attr(tag, 'href') ?? '').trim()
    if (/^tel:/i.test(href)) {
      const dialled = phoneDigits(safeDecode(href.slice(4)))
      if (!phone) issues.add(`tel: link "${href}", but no phone number is configured`)
      else if (dialled !== phone) issues.add(`tel: link "${href}" does not dial the configured number ${contact.phoneE164}`)
      const shown = decodeEntities(inner.replace(/<[^>]+>/g, ' '))
      for (const [number] of shown.matchAll(PHONE_IN_TEXT))
        if (phoneDigits(number) !== dialled) issues.add(`tel: link shows "${number}" but dials "${href}"`)
    } else if (/^mailto:/i.test(href)) {
      const address = safeDecode(href.slice('mailto:'.length).split('?')[0] ?? '')
        .trim()
        .toLowerCase()
      if (allowed.size === 0) issues.add(`mailto: link "${href}", but no e-mail address is configured`)
      else if (!allowed.has(address))
        issues.add(`mailto: link "${href}" does not write to the configured address ${contact.email ?? '(none)'}${others}`)
    }
  }
  return [...issues]
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** "Rohrreinigung in Fürth" and "Rohrreinigung Fürth" are the same search phrase. */
export function linkPhrase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((word) => word && !['in', 'im', 'für'].includes(word))
    .join(' ')
}

export interface PageFacts {
  title?: string
  description?: string
  canonical?: string
  robots?: string
  h1Count: number
  links: string[]
  anchors: Anchor[]
  jsonLd: string[]
  imagesWithoutAlt: number
}

export function extractFacts(html: string): PageFacts {
  const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1]
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) ?? []).find((t) => attr(t, 'rel') === 'canonical')
  const links = (html.match(/<a\b[^>]*>/gi) ?? []).map((t) => attr(t, 'href')).filter((h): h is string => Boolean(h))
  const anchors = [...html.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi)].flatMap(([, tag = '', inner = '']) => {
    const href = attr(tag, 'href')
    return href ? [{ href: decodeEntities(href), text: linkText(tag, inner) }] : []
  })
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1] ?? '')
  const images = html.match(/<img\b[^>]*>/gi) ?? []
  return {
    title: title ? decodeEntities(title) : undefined,
    description: metaContent(html, 'name', 'description'),
    canonical: canonicalTag ? attr(canonicalTag, 'href') : undefined,
    robots: metaContent(html, 'name', 'robots'),
    h1Count: (html.match(/<h1\b/gi) ?? []).length,
    links,
    anchors,
    jsonLd,
    imagesWithoutAlt: images.filter((t) => !/\balt\s*=/.test(t)).length,
  }
}

export interface CheckInput {
  pages: PageFile[]
  /** Paths listed in sitemap.xml (pathname only). */
  sitemap: string[]
  /** Source paths of _redirects rules. */
  redirectSources: string[]
  /** Static files that exist besides pages (e.g. /favicon.svg). */
  assets: Set<string>
  siteUrl: string
  /**
   * Preview closed to search engines: no page may be indexable, and the sitemap lists its noindex pages
   * (see `sitemapEntries`). A preview opened with PREVIEW_INDEXING is checked like production.
   */
  preview?: boolean
  /**
   * AI images must carry their visible label. Default: SHOW_AI_IMAGE_LABEL (src/lib/aiImageMap.ts), so the build
   * check and the post-deployment check (verify-live) follow the same switch.
   */
  aiImageLabel?: boolean
  /** Central phone and e-mail; when given, every tel: and mailto: link is compared with them. */
  contact?: ContactConfig
}

/** Runs all checks and returns every problem found. */
export function checkOutput(input: CheckInput): OutputIssue[] {
  const issues: OutputIssue[] = []
  const pagePaths = new Set(input.pages.map((p) => p.path))
  const htmlByPath = new Map(input.pages.map((p) => [p.path, p.html]))
  /** Without a page that has the callback form, no indexable page may offer it. */
  const callbackForm = input.pages.some((p) => CALLBACK_FORM.test(p.html))
  const sitemap = new Set(input.sitemap)
  const titles = new Map<string, string>()
  const descriptions = new Map<string, string>()
  /** Search phrase of a link text → the one URL it may point to. */
  const phrases = new Map<string, string>()
  const origin = input.siteUrl.replace(/\/+$/, '')

  for (const page of input.pages) {
    const add = (message: string) => issues.push({ path: page.path, message })
    const facts = extractFacts(page.html)
    const isErrorPage = page.path === '/404.html'

    if (facts.h1Count !== 1) add(`expected exactly one <h1>, found ${facts.h1Count}`)
    if (!facts.title?.trim()) add('missing <title>')
    if (!facts.description?.trim()) add('missing meta description')
    if (!facts.robots) add('missing meta robots')
    if (facts.imagesWithoutAlt > 0) add(`${facts.imagesWithoutAlt} <img> without alt attribute`)
    for (const json of facts.jsonLd) {
      try {
        JSON.parse(json)
      } catch {
        add('invalid JSON-LD')
      }
    }

    const indexable = Boolean(facts.robots && !facts.robots.includes('noindex'))
    if (!isErrorPage) {
      if (facts.canonical !== `${origin}${page.path}`) add(`canonical "${facts.canonical}" does not match ${origin}${page.path}`)
      if (indexable && input.preview) add('indexable page in a preview build')
      if (indexable && !sitemap.has(page.path)) add('indexable page missing from sitemap.xml')
      if (!indexable && !input.preview && sitemap.has(page.path)) add('noindex page listed in sitemap.xml')
    } else if (indexable) add('404 page must be noindex')

    if (indexable) {
      const placeholder = PLACEHOLDER.exec(page.html)
      if (placeholder) add(`placeholder "${placeholder[0]}" on an indexable page`)
      const offer = callbackForm ? null : CALLBACK_OFFER.exec(pageText(page.html))
      if (offer) add(`offers the callback form ("${offer[0]}"), but no page has one that can send`)
      const titlePx = titleWidthPx(facts.title ?? '')
      if (titlePx > SERP_LIMITS.titlePx) add(`title is ${titlePx} px wide, Google shows about ${SERP_LIMITS.titlePx}`)
      const descriptionPx = descriptionWidthPx(decodeEntities(facts.description ?? ''))
      if (descriptionPx > SERP_LIMITS.descriptionPx)
        add(`meta description is ${descriptionPx} px wide, Google shows about ${SERP_LIMITS.descriptionPx}`)
      if (facts.title) {
        const other = titles.get(facts.title)
        if (other) add(`duplicate title (also on ${other})`)
        else titles.set(facts.title, page.path)
      }
      if (facts.description) {
        const other = descriptions.get(facts.description)
        if (other) add(`duplicate meta description (also on ${other})`)
        else descriptions.set(facts.description, page.path)
      }
    }

    for (const raw of facts.links) {
      const href = decodeEntities(raw)
      if (!href.startsWith('/') || href.startsWith('//')) continue
      const target = href.split(/[?#]/)[0] ?? ''
      if (!target) continue
      const resolves = pagePaths.has(target) || input.assets.has(target) || input.redirectSources.includes(target)
      if (!resolves) add(`broken internal link: ${href}`)
    }

    const competitor = COMPETITOR.exec(page.html)
    if (competitor) add(`names the competitor "${competitor[0]}"`)

    for (const pair of gluedWords(page.html)) add(`words run together between two elements: "${pair.replace('|', '')}"`)

    for (const number of exposedPhones(page.html)) add(`phone number of others without data-nosnippet: "${number}"`)

    if (input.aiImageLabel ?? SHOW_AI_IMAGE_LABEL)
      for (const alt of unlabelledAiImages(page.html)) add(`AI image without the label „KI-generiertes Symbolbild“: "${alt}"`)
    if (!page.path.startsWith('/ratgeber/'))
      for (const alt of educationalOnlyImages(page.html)) add(`image of an unconfirmed method outside the Ratgeber: "${alt}"`)

    if (input.contact) for (const message of contactLinkIssues(page.html, input.contact)) add(message)

    // A request for a callback must reach a form that can take it (not the phone panel in its place).
    for (const raw of facts.links) {
      const href = decodeEntities(raw)
      if (!href.endsWith('#rueckruf')) continue
      const target = href.startsWith('#') ? page.path : (href.split(/[?#]/)[0] ?? '')
      if (!CALLBACK_FORM.test(htmlByPath.get(target) ?? '')) add(`link asks for a callback, but ${target} has no callback form: ${href}`)
    }

    for (const { href, text } of facts.anchors) {
      if (!text) add(`link without text: ${href}`)
      else if (GENERIC_LINK_TEXT.test(text)) add(`link text "${text}" does not describe ${href}`)
      if (!href.startsWith('/') || href.startsWith('//')) continue
      const target = href.split(/[?#]/)[0] ?? ''
      const phrase = linkPhrase(text)
      const other = phrases.get(phrase)
      if (phrase && other && other !== target) add(`link text "${text}" points to ${target}, elsewhere to ${other}`)
      else if (phrase) phrases.set(phrase, target)
    }
  }

  for (const path of sitemap) if (!pagePaths.has(path)) issues.push({ path, message: 'sitemap lists a page that does not exist' })
  return issues
}
