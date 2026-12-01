/**
 * Approximate width of search-result snippets, used to keep titles and
 * descriptions within what Google shows before cutting with "…".
 *
 * Widths are Arial at 20 px (Google's desktop title font), measured once in a
 * browser. Descriptions use 14 px Arial, i.e. 0.7 × the title widths. Google's
 * exact limits are not published and change; these values are estimates.
 */

const ARIAL_20PX: Record<string, number> = {
  '0': 11.12,
  '1': 11.12,
  '2': 11.12,
  '3': 11.12,
  '4': 11.12,
  '5': 11.12,
  '6': 11.12,
  '7': 11.12,
  '8': 11.12,
  '9': 11.12,
  ' ': 5.56,
  a: 11.12,
  b: 11.12,
  c: 10,
  d: 11.12,
  e: 11.12,
  f: 5.56,
  g: 11.12,
  h: 11.12,
  i: 4.44,
  j: 4.44,
  k: 10,
  l: 4.44,
  m: 16.66,
  n: 11.12,
  o: 11.12,
  p: 11.12,
  q: 11.12,
  r: 6.66,
  s: 10,
  t: 5.56,
  u: 11.12,
  v: 10,
  w: 14.44,
  x: 10,
  y: 10,
  z: 10,
  A: 13.34,
  B: 13.34,
  C: 14.44,
  D: 14.44,
  E: 13.34,
  F: 12.22,
  G: 15.56,
  H: 14.44,
  I: 5.56,
  J: 10,
  K: 13.34,
  L: 11.12,
  M: 16.66,
  N: 14.44,
  O: 15.56,
  P: 13.34,
  Q: 15.56,
  R: 14.44,
  S: 13.34,
  T: 12.22,
  U: 14.44,
  V: 13.34,
  W: 18.88,
  X: 13.34,
  Y: 13.34,
  Z: 12.22,
  ä: 11.12,
  ö: 11.12,
  ü: 11.12,
  Ä: 13.34,
  Ö: 15.56,
  Ü: 14.44,
  ß: 12.22,
  '.': 5.56,
  ',': 5.56,
  ':': 5.56,
  ';': 5.56,
  '!': 5.56,
  '?': 11.12,
  '-': 6.66,
  '–': 11.12,
  '—': 20,
  '&': 13.34,
  '|': 5.2,
  '(': 6.66,
  ')': 6.66,
  '[': 5.56,
  ']': 5.56,
  "'": 3.82,
  '"': 7.1,
  '„': 6.66,
  '“': 6.66,
  '/': 5.56,
  '+': 11.68,
  '%': 17.78,
  '€': 11.12,
  '§': 11.12,
  '*': 7.78,
  '#': 11.12,
  '@': 20.3,
  _: 11.12,
}
const FALLBACK_WIDTH = 11.12

export const SERP_LIMITS = {
  /** Google cuts desktop titles at roughly 600 px; keep a safety margin. */
  titlePx: 580,
  /** Desktop descriptions are cut at roughly 920 px. */
  descriptionPx: 920,
} as const

function width(text: string, scale: number): number {
  let total = 0
  for (const char of text) total += ARIAL_20PX[char] ?? FALLBACK_WIDTH
  return Math.round(total * scale)
}

/** Estimated title width in px (Arial 20 px). */
export function titleWidthPx(text: string): number {
  return width(text, 1)
}

/** Estimated description width in px (Arial 14 px). */
export function descriptionWidthPx(text: string): number {
  return width(text, 0.7)
}
