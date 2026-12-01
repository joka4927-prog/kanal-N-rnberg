import { CommentIcon } from '@sanity/icons/Comment'
import { defineField, defineType } from 'sanity'
import { statusField } from '../fields'

/**
 * Real customer reviews only. Fake, bought or self-written reviews are unfair
 * commercial practices under the UWG (Anhang zu § 3 Abs. 3, Nr. 23b/23c) and break
 * the project rules. The website shows a review only when it is verified against a
 * real job and the author consented to publication; ratings are calculated from
 * the shown reviews, never entered manually.
 */
export const review = defineType({
  name: 'review',
  title: 'Kundenbewertung',
  type: 'document',
  icon: CommentIcon,
  description:
    'Nur echte Bewertungen von Kundinnen und Kunden mit Einwilligung. Keine erfundenen, gekauften oder selbst verfassten Bewertungen.',
  fields: [
    defineField({
      name: 'authorName',
      title: 'Name (wie veröffentlicht)',
      type: 'string',
      description: 'Vorname und Initial, z. B. „Kerstin W.“ – nur in der Form, der die Person zugestimmt hat.',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'customerType',
      title: 'Kundengruppe',
      type: 'string',
      options: {
        list: [
          { title: 'Eigentümer/in', value: 'owner' },
          { title: 'Vermieter/in', value: 'landlord' },
          { title: 'Hausverwaltung', value: 'property_manager' },
          { title: 'Mieter/in', value: 'tenant' },
          { title: 'Gewerbe', value: 'business' },
        ],
      },
    }),
    defineField({ name: 'city', title: 'Ort des Auftrags', type: 'reference', to: [{ type: 'city' }] }),
    defineField({
      name: 'locationLabel',
      title: 'Ortsteil (optional)',
      type: 'string',
      description: 'z. B. „St. Johannis“. Keine Straße.',
    }),
    defineField({
      name: 'rating',
      title: 'Bewertung (Sterne)',
      type: 'number',
      options: { list: [5, 4, 3, 2, 1], layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required().integer().min(1).max(5),
    }),
    defineField({
      name: 'text',
      title: 'Text der Bewertung',
      type: 'text',
      rows: 5,
      description: 'Wörtlich, ungekürzt im Sinn.',
      validation: (rule) => rule.required().max(600),
    }),
    defineField({ name: 'date', title: 'Datum der Bewertung', type: 'date', validation: (rule) => rule.required() }),
    defineField({
      name: 'source',
      title: 'Herkunft',
      type: 'string',
      options: {
        list: [
          { title: 'Direkt beim Betrieb eingegangen', value: 'direct' },
          { title: 'Google-Bewertung', value: 'google' },
          { title: 'Andere Plattform', value: 'other' },
        ],
        layout: 'radio',
      },
      initialValue: 'direct',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Link zur Bewertung',
      type: 'url',
      hidden: ({ document }) => document?.source === 'direct',
    }),
    defineField({
      name: 'verified',
      title: 'Einem tatsächlichen Auftrag zugeordnet',
      type: 'boolean',
      description: 'Nur aktivieren, wenn die Bewertung anhand von Auftrag oder Rechnung einem realen Einsatz zugeordnet wurde.',
      initialValue: false,
    }),
    defineField({
      name: 'consentGiven',
      title: 'Einwilligung zur Veröffentlichung liegt vor',
      type: 'boolean',
      description: 'Ohne Einwilligung wird die Bewertung nirgends angezeigt.',
      initialValue: false,
    }),
    statusField(),
  ],
  validation: (rule) =>
    rule.custom((doc) => {
      if (doc?.status !== 'approved') return true
      if (!doc.verified) return 'Freigabe nur für Bewertungen, die einem tatsächlichen Auftrag zugeordnet sind.'
      if (!doc.consentGiven) return 'Freigabe nur mit Einwilligung zur Veröffentlichung.'
      return true
    }),
  orderings: [{ title: 'Neueste zuerst', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'authorName', rating: 'rating', status: 'status', verified: 'verified' },
    prepare: ({ title, rating, status, verified }) => ({
      title: `${title ?? 'Ohne Namen'} – ${'★'.repeat(Number(rating) || 0)}`,
      subtitle: `${status === 'approved' ? 'Freigegeben' : 'Nicht freigegeben'}${verified ? ' · geprüft' : ' · ungeprüft'}`,
    }),
  },
})
