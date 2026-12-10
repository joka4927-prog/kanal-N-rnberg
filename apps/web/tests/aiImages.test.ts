import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  AI_IMAGES,
  AI_POST_HEADERS,
  AI_POST_INLINE,
  AI_SERVICE_IMAGES,
  hasImage,
  insertAfterListItem,
  listItemIndex,
} from '../src/lib/aiImageMap'
import { vanityFilename } from '../src/infrastructure/content/schema'

/** The owner's AI symbol images (2026-12-10) and where src/lib/aiImageMap.ts puts them. */
const DIR = new URL('../src/assets/kanalreinigung-bilder/', import.meta.url)
const snapshot = JSON.parse(readFileSync(new URL('../fixtures/content.snapshot.json', import.meta.url), 'utf8')) as {
  cities: { name: string }[]
  services: { slug: string }[]
  posts: { slug: string; body: Record<string, unknown>[] }[]
}

/** Width and height from the WebP header (lossy VP8, lossless VP8L or extended VP8X). */
function webpSize(file: Buffer): { format: string; width: number; height: number } {
  if (file.toString('ascii', 0, 4) !== 'RIFF' || file.toString('ascii', 8, 12) !== 'WEBP') return { format: 'none', width: 0, height: 0 }
  const chunk = file.toString('ascii', 12, 16)
  if (chunk === 'VP8 ') return { format: chunk, width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff }
  if (chunk === 'VP8X') return { format: chunk, width: 1 + file.readUIntLE(24, 3), height: 1 + file.readUIntLE(27, 3) }
  const bits = file.readUInt32LE(21)
  return { format: chunk, width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
}

describe('AI symbol images (owner 2026-12-10)', () => {
  it('match the files in the folder: WebP, size and SHA-1 (Sanity names the asset after it)', () => {
    const files = readdirSync(DIR).filter((name) => name.endsWith('.webp'))
    expect(files.sort()).toEqual(
      Object.values(AI_IMAGES)
        .map((i) => i.file)
        .sort(),
    )
    for (const image of Object.values(AI_IMAGES)) {
      const file = readFileSync(new URL(image.file, DIR))
      expect(createHash('sha1').update(file).digest('hex'), image.file).toBe(image.sha1)
      expect(webpSize(file), image.file).toMatchObject({ width: image.width, height: image.height })
      expect(webpSize(file).format, image.file).not.toBe('none')
    }
  })

  it('upload under the German file name plus „-symbolbild“, which stays in the image URL', () => {
    for (const image of Object.values(AI_IMAGES)) {
      expect(image.filename).toBe(image.file.replace(/\.webp$/, '-symbolbild.webp'))
      expect(vanityFilename(image.filename), image.filename).toBe(image.filename)
    }
  })

  it('keep the owner alt texts: distinct, describing, without place names', () => {
    const alts = Object.values(AI_IMAGES).map((i) => i.alt)
    expect(new Set(alts).size).toBe(alts.length)
    const places = [...snapshot.cities.map((c) => c.name), 'Nürnberg', 'Franken', 'Bayern']
    for (const alt of alts) {
      expect(alt.length, alt).toBeGreaterThan(40)
      expect(alt.length, alt).toBeLessThanOrEqual(125)
      for (const place of places) expect(alt.includes(place), `${alt} / ${place}`).toBe(false)
    }
  })

  it('go only to existing pages; the Schlauchliner picture only into an article text', () => {
    const services = new Set(snapshot.services.map((s) => s.slug))
    for (const slug of Object.keys(AI_SERVICE_IMAGES)) expect(services.has(slug), slug).toBe(true)
    // not a confirmed method yet, and the spiral picture shows a washbasin
    expect(AI_SERVICE_IMAGES['abwasserrohre-erneuern']).toBeUndefined()
    expect(AI_SERVICE_IMAGES['wc-verstopfung']).toBeUndefined()
    expect(Object.values(AI_SERVICE_IMAGES)).not.toContain('grabenlos')
    expect(Object.values(AI_POST_HEADERS).map((h) => h.image)).not.toContain('grabenlos')

    const posts = new Map(snapshot.posts.map((p) => [p.slug, p]))
    for (const slug of Object.keys(AI_POST_HEADERS)) expect(posts.has(slug), slug).toBe(true)
    for (const [slug, inline] of Object.entries(AI_POST_INLINE)) {
      expect(listItemIndex(posts.get(slug)?.body ?? [], inline.after), slug).toBeGreaterThanOrEqual(0)
    }
  })

  it('crop article headers inside the picture', () => {
    for (const { crop } of Object.values(AI_POST_HEADERS)) {
      if (!crop) continue
      for (const edge of Object.values(crop)) expect(edge).toBeGreaterThanOrEqual(0)
      expect(crop.top + crop.bottom).toBeLessThan(0.5)
      expect(crop.left + crop.right).toBeLessThan(0.5)
    }
  })
})

describe('picture inside an article text', () => {
  const item = (key: string, text: string, listItem: string | null = 'bullet') => ({
    _type: 'block',
    _key: key,
    ...(listItem ? { listItem } : {}),
    children: [
      { _type: 'span', text: text.split(' ')[0] },
      { _type: 'span', text: ` ${text.split(' ').slice(1).join(' ')}` },
    ],
  })
  const body = [
    item('a', 'Erneuern: steht im Absatz', null),
    item('b', 'Kurzliner: kurz'),
    item('c', 'Erneuern: neu verlegen'),
    item('d', 'Danach kommt Text', null),
  ]
  const picture = { _type: 'imageWithRights', _key: 'p', alt: 'Bild' }

  it('goes right after the list item (not after a paragraph with the same start)', () => {
    expect(listItemIndex(body, 'Erneuern:')).toBe(2)
    const { body: result, inserted } = insertAfterListItem(body, 'Erneuern:', picture)
    expect(inserted).toBe(true)
    expect(result.map((b) => b._key)).toEqual(['a', 'b', 'c', 'p', 'd'])
    expect(body).toHaveLength(4)
  })

  it('is not added twice and not when the list item is gone', () => {
    const once = insertAfterListItem(body, 'Erneuern:', picture).body
    expect(hasImage(once, 'Bild')).toBe(true)
    expect(hasImage(once, 'Anderes Bild')).toBe(false)
    expect(insertAfterListItem(once, 'Erneuern:', picture)).toEqual({ body: once, inserted: false })
    expect(insertAfterListItem(body, 'Sanieren:', picture)).toEqual({ body, inserted: false })
    expect(listItemIndex([{ _type: 'block', listItem: 'bullet' }], '')).toBe(0)
    expect(listItemIndex([{ _type: 'imageWithRights', listItem: 'bullet', children: [{ text: 'Erneuern:' }] }], 'Erneuern:')).toBe(-1)
  })

  it('also finds the list item at the very top, written in several spans', () => {
    const top = [
      {
        _type: 'block',
        _key: 't',
        listItem: 'bullet',
        children: [{ _type: 'span', text: 'Erneu' }, { _type: 'span' }, { _type: 'span', text: 'ern: neu' }],
      },
      item('d', 'Danach kommt Text', null),
    ]
    expect(listItemIndex(top, 'Erneuern: neu')).toBe(0)
    expect(insertAfterListItem(top, 'Erneuern:', picture).body.map((b) => b._key)).toEqual(['t', 'p', 'd'])
  })

  it('counts only pictures as an existing picture, not other blocks with the same alt text', () => {
    const withOther = [...body, { _type: 'figure', _key: 'f', alt: 'Bild' }]
    expect(hasImage(withOther, 'Bild')).toBe(false)
    expect(insertAfterListItem(withOther, 'Erneuern:', picture).inserted).toBe(true)
  })
})
