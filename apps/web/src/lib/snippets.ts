/**
 * Phone numbers of others in the main text (town halls, sewer services, utilities) stay readable on
 * the page but are kept out of Google's snippets: each one gets its own `<span data-nosnippet>`.
 * The text around it stays in the snippet; only the number is hidden. Google showed a municipal
 * number in a snippet for our page (SEO audit 2026-12-08; owner's review the same day).
 */

/** A German phone number in text: 0911 231-4537, 0172 811 05 66, +49 911 6801-0, (09127 95250). */
export const PHONE_IN_TEXT =
  /(?<![\p{L}\p{N}+/.,-])(?:\+49[ \u00a0]?|0)\d{2,5}(?:[ \u00a0]?[/–-][ \u00a0]?|[ \u00a0])\d{1,8}(?:(?:[ \u00a0]?[–-][ \u00a0]?|[ \u00a0])\d{1,8}){0,3}(?![\p{L}\p{N}])/gu

/** Digits in national form: „+49 911 1234“ and „0911 1234“ are the same number. */
export function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '')
  return value.startsWith('+49') ? `0${digits.slice(2)}` : digits
}

/** Tags whose content is not page text, then any tag or comment, then text. */
const TOKEN =
  /<(script|style|svg|textarea|title|template)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<\/?[a-zA-Z][a-zA-Z0-9-]*\b(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+|</g

/**
 * Wraps every phone number in the page text that is not one of `own` in `<span data-nosnippet>`.
 * Tags and attributes, scripts (also JSON-LD), styles, SVG and `<title>` stay as they are, so the
 * `<head>` (which has no other text) is never changed.
 */
export function hideOtherPhones(html: string, own: readonly string[]): string {
  const ownDigits = new Set(own.map(phoneDigits))
  return html.replace(TOKEN, (token) =>
    token.startsWith('<')
      ? token
      : token.replace(PHONE_IN_TEXT, (number) =>
          number.replace(/\D/g, '').length < 6 || ownDigits.has(phoneDigits(number)) ? number : `<span data-nosnippet>${number}</span>`,
        ),
  )
}
