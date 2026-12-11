/**
 * AI symbol images (owner, 2026-12-10): which picture goes where. Six WebP files in
 * apps/web/src/assets/kanalreinigung-bilder/, uploaded under their German names plus „-symbolbild“ (the
 * site keeps that name in the image URL). Each one is an illustration, not a photo of a real job, vehicle
 * or team: `aiGenerated` marks it (`data-ai-image`), the visible label follows SHOW_AI_IMAGE_LABEL, and no AI
 * image counts as evidence. Alt texts are the owner's, word for word, without place names. `rightsConfirmed`:
 * the owner supplied them for the site.
 *
 * Data and pure helpers only, no imports: read by the fixture scenario and by the studio seed and migration
 * (via apps/studio/scripts/seed/aiImages.ts, which also uploads). It lives in the web app because the
 * mutation-test sandbox copies only apps/web.
 */
export type AiImageKey = 'hochdruck' | 'spirale' | 'kanalTv' | 'vorherNachher' | 'grabenlos' | 'fahrzeug'

export interface AiImage {
  /** File in apps/web/src/assets/kanalreinigung-bilder/ */
  file: string
  /** SHA-1 of the file: Sanity names the asset after it (image-{sha1}-{width}x{height}-webp); checked by a unit test */
  sha1: string
  width: number
  height: number
  /** Name stored in Sanity (`originalFilename`) and kept in the image URL */
  filename: string
  alt: string
}

/**
 * Visible label „KI-generiertes Symbolbild“ on the AI images of services and articles (`AiLabel`). Owner
 * 2026-12-10: shown; 2026-12-11: removed („delete this text“) after being told about § 5 UWG and EU AI Act
 * Art. 50; the team picture on Über uns followed the same day („i dont want to see them no where“). `true`
 * brings the label back on every page, the team picture included, and `check:output` then requires it again.
 */
export const SHOW_AI_IMAGE_LABEL = false

export const AI_IMAGES: Record<AiImageKey, AiImage> = {
  hochdruck: {
    file: 'hochdruck-kanalreinigung.webp',
    sha1: 'ee1aa5823f4792b53defc154e2c5b8f742159df1',
    width: 1448,
    height: 1086,
    filename: 'hochdruck-kanalreinigung-symbolbild.webp',
    alt: 'Hochdruck-Kanalreinigung mit Spülschlauch und professioneller Reinigungstechnik am Abwasserschacht',
  },
  spirale: {
    file: 'mechanische-rohrreinigung-spirale.webp',
    sha1: '220b1cf67cacf7a688b9c6d504e5f7986164a594',
    width: 1448,
    height: 1086,
    filename: 'mechanische-rohrreinigung-spirale-symbolbild.webp',
    alt: 'Mechanische Rohrreinigung mit elektrischer Reinigungsspirale bei einem verstopften Badezimmerabfluss',
  },
  kanalTv: {
    file: 'kanal-tv-untersuchung.webp',
    sha1: '113b03ef16a45ccaf7a54aec6feb316e5720649a',
    width: 1448,
    height: 1086,
    filename: 'kanal-tv-untersuchung-symbolbild.webp',
    alt: 'TV-Kanalinspektion mit Rohrkamera und Monitor zur Untersuchung einer Abwasserleitung',
  },
  vorherNachher: {
    file: 'rohrreinigung-vorher-nachher.webp',
    sha1: 'a2064266c0039a9f3fba2e479398aa3e39a69e24',
    width: 1448,
    height: 1086,
    filename: 'rohrreinigung-vorher-nachher-symbolbild.webp',
    alt: 'Schematischer Vorher-Nachher-Vergleich eines Abwasserrohrs mit Fettablagerungen und nach der Reinigung',
  },
  grabenlos: {
    file: 'grabenlose-rohrsanierung.webp',
    sha1: '5a020c763113fd863f367696491bfc6914630af4',
    width: 1448,
    height: 1086,
    filename: 'grabenlose-rohrsanierung-symbolbild.webp',
    alt: 'Grabenlose Rohrsanierung mittels Schlauchliner über einen bestehenden Kanalschacht',
  },
  fahrzeug: {
    file: 'kanalreinigung-servicefahrzeug-ausruestung.webp',
    sha1: '8bcec3ad6efe41486156f019d3c4883637ebfbd7',
    width: 1448,
    height: 1086,
    filename: 'kanalreinigung-servicefahrzeug-ausruestung-symbolbild.webp',
    alt: 'Servicefahrzeug für Rohr- und Kanalreinigung mit Hochdruckspülanlage und Kanalinspektionskamera',
  },
}

/** Part cut off at each edge (0–1), so that the 7:3 article header and the 16:9 card show the subject. */
export interface Crop {
  top: number
  bottom: number
  left: number
  right: number
}

/**
 * Service pages (`/leistungen/…`, `/notdienst/`): picture after the first section. None on
 * `abwasserrohre-erneuern` (Schlauchliner, Kurzliner and new pipes are not confirmed as our methods yet,
 * reports/phase3-2026-12-10/method-claims.md) and none on `wc-verstopfung` (the spiral picture shows a washbasin).
 */
export const AI_SERVICE_IMAGES: Record<string, AiImageKey> = {
  rohrreinigung: 'spirale',
  abflussreinigung: 'spirale',
  kanalreinigung: 'hochdruck',
  hochdruckspuelung: 'hochdruck',
  kanalinspektion: 'kanalTv',
  rohrwartung: 'vorherNachher',
  notdienst: 'fahrzeug',
}

/**
 * Article headers (still one header photo per article). `replaces` is the alt text of the photo that is
 * replaced: the migration leaves a header alone that is neither empty nor that photo (an editor chose it).
 * Crops checked against the files on 2026-12-10 (7:3: worker, hose and manhole / face, spiral and trap).
 */
export const AI_POST_HEADERS: Record<string, { image: AiImageKey; crop?: Crop; replaces?: string }> = {
  'rohrreinigung-spirale-oder-hochdruck': { image: 'spirale', crop: { top: 0, bottom: 0.355, left: 0, right: 0 } },
  'kanalreinigung-kosten-ablauf': {
    image: 'hochdruck',
    crop: { top: 0.2, bottom: 0.076, left: 0, right: 0 },
    replaces: 'Offener Kanalschacht, daneben liegt der Deckel mit der englischen Aufschrift „Sewer“ (Abwasserkanal)',
  },
  'rohrverstopfung-haeufige-ursachen-und-vorbeugung': {
    image: 'vorherNachher',
    replaces: 'Aufgerollte Rohrreinigungsspirale mit roter Handkurbel auf einem Fliesenboden',
  },
}

/**
 * Pictures inside an article text, after the list item that starts with `after`. The Schlauchliner picture
 * appears only here, next to the neutral description of the method (owner: educational content only until
 * the service is confirmed; `pnpm check:output` fails on it anywhere outside /ratgeber/).
 */
export const AI_POST_INLINE: Record<string, { image: AiImageKey; after: string }> = {
  'wurzeln-im-abwasserrohr': { image: 'grabenlos', after: 'Erneuern:' },
}

type Block = Record<string, unknown> & { _type?: string; _key?: string; listItem?: string; children?: { text?: string }[] }

const plain = (block: Block) => (block.children ?? []).map((c) => c.text ?? '').join('')

/** Position of the list item whose text starts with `after`, or -1. */
export function listItemIndex(body: readonly Block[], after: string): number {
  return body.findIndex((b) => b._type === 'block' && Boolean(b.listItem) && plain(b).startsWith(after))
}

/** The text already holds an image with this alt text. */
export const hasImage = (body: readonly Block[], alt: string) => body.some((b) => b._type === 'imageWithRights' && b.alt === alt)

/**
 * Inserts `image` after the list item that starts with `after`. Unchanged (`inserted: false`) when the
 * text already holds an image with the same alt text or when the list item is missing (text was edited).
 */
export function insertAfterListItem<T extends Block>(
  body: readonly T[],
  after: string,
  image: Block & { alt: string },
): { body: T[]; inserted: boolean } {
  const at = hasImage(body, image.alt) ? -1 : listItemIndex(body, after)
  if (at < 0) return { body: [...body], inserted: false }
  return { body: [...body.slice(0, at + 1), image as T, ...body.slice(at + 1)], inserted: true }
}
