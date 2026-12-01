/**
 * URL slug rules shared by the Studio (slug generation + validation) and the
 * website (route building). German characters are transliterated, so
 * "Fürth" becomes "fuerth" and "Lauf an der Pegnitz" becomes "lauf-an-der-pegnitz".
 */

const TRANSLITERATIONS: Record<string, string> = {
  ä: 'ae',
  ö: 'oe',
  ü: 'ue',
  ß: 'ss',
  Ä: 'ae',
  Ö: 'oe',
  Ü: 'ue',
  ẞ: 'ss',
}

export const MAX_SLUG_LENGTH = 80

export function normalizeSlug(input: string): string {
  const transliterated = input.replace(/[äöüßÄÖÜẞ]/g, (char) => TRANSLITERATIONS[char] ?? char)
  return transliterated
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' und ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '')
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isValidSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(slug)
}

/**
 * Root-level path segments owned by the application. A static page slug may
 * not use them, otherwise it would shadow a whole section of the site.
 */
export const RESERVED_ROOT_SEGMENTS: ReadonlySet<string> = new Set([
  'leistungen',
  'einsatzgebiete',
  'ratgeber',
  'notdienst',
  'api',
  'admin',
  'studio',
  'sitemap',
  'sitemap-xml',
  'robots',
  'robots-txt',
  '404',
  '_astro',
])

export function isReservedRootSlug(slug: string): boolean {
  // town landing pages use /rohrreinigung-{town}/
  return RESERVED_ROOT_SEGMENTS.has(slug) || slug.startsWith('rohrreinigung-')
}
