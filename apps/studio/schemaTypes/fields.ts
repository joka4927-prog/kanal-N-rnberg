import { descriptionWidthPx, isValidSlug, normalizeSlug, QUALITY_LIMITS, SERP_LIMITS, titleWidthPx } from '@nsp/domain'
import { defineField } from 'sanity'

/**
 * Shared field factories. Validation messages are German because editors
 * work in German; rules mirror the website's ContentQualityValidator so
 * problems show up in the Studio before a build rejects the page.
 */

export const STATUS_OPTIONS = [
  { title: 'Entwurf', value: 'draft' },
  { title: 'In Prüfung', value: 'in_review' },
  { title: 'Freigegeben', value: 'approved' },
  { title: 'Archiviert', value: 'archived' },
]

export function statusField(group?: string) {
  return defineField({
    name: 'status',
    title: 'Freigabestatus',
    type: 'string',
    group,
    description:
      'Nur „Freigegeben“ erscheint auf der Live-Website. Entwürfe und Seiten in Prüfung sind nur in der Vorschau sichtbar (nicht indexierbar).',
    options: { list: STATUS_OPTIONS, layout: 'radio', direction: 'horizontal' },
    initialValue: 'draft',
    validation: (rule) => rule.required(),
  })
}

export function slugField(source: string, group?: string) {
  return defineField({
    name: 'slug',
    title: 'URL-Teil (Slug)',
    type: 'slug',
    group,
    description: 'Wird aus dem Namen erzeugt (ä → ae, ß → ss). Nach der Veröffentlichung nur mit Weiterleitung ändern.',
    options: { source, slugify: (input: string) => normalizeSlug(input) },
    validation: (rule) =>
      rule.required().custom((value) => {
        const current = (value as { current?: string } | undefined)?.current
        if (!current) return true
        return isValidSlug(current) ? true : 'Nur Kleinbuchstaben, Ziffern und Bindestriche (z. B. „lauf-an-der-pegnitz“).'
      }),
  })
}

export function seoTitleField(group = 'seo') {
  return defineField({
    name: 'seoTitle',
    title: 'SEO-Titel',
    type: 'string',
    group,
    description: `Erscheint als Titel in Suchergebnissen. Google kürzt ab etwa ${SERP_LIMITS.titlePx} px Breite (rund 55–60 Zeichen). Ort und Leistung nach vorn.`,
    validation: (rule) =>
      rule
        .custom((value) => {
          const px = titleWidthPx(String(value ?? ''))
          return value && px > SERP_LIMITS.titlePx ? `Ca. ${px} px – wird in Google voraussichtlich mit „…“ gekürzt.` : true
        })
        .warning(),
  })
}

export function metaDescriptionField(group = 'seo') {
  return defineField({
    name: 'metaDescription',
    title: 'Meta-Beschreibung',
    type: 'text',
    rows: 3,
    group,
    description: `Kurze, ehrliche Zusammenfassung der Seite. Google zeigt am Desktop etwa ${SERP_LIMITS.descriptionPx} px (rund 150 Zeichen), am Handy oft nur die ersten ~120 Zeichen – das Wichtigste zuerst.`,
    validation: (rule) => [
      rule
        .custom((value) => {
          const px = descriptionWidthPx(String(value ?? ''))
          return value && px > SERP_LIMITS.descriptionPx ? `Ca. ${px} px – wird am Desktop voraussichtlich gekürzt.` : true
        })
        .warning(),
      rule.min(QUALITY_LIMITS.metaDescription.min).warning('Beschreibung ist sehr kurz.'),
    ],
  })
}

export function faqsField(group?: string, description?: string) {
  return defineField({
    name: 'faqs',
    title: 'Häufige Fragen',
    type: 'array',
    group,
    description,
    of: [{ type: 'faqItem' }],
  })
}
