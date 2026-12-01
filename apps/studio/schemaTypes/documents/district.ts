import { PinIcon } from '@sanity/icons/Pin'
import { defineField, defineType } from 'sanity'

export const DISTRICT_KINDS = [
  { title: 'Stadtteil', value: 'stadtteil' },
  { title: 'Ortsteil', value: 'ortsteil' },
  { title: 'Gemeindeteil', value: 'gemeindeteil' },
  { title: 'Statistischer Bezirk', value: 'statistischer_bezirk' },
] as const

/**
 * A Stadt-/Ortsteil of a place. Separate records so each one can later carry its own
 * data (postal codes, coverage, a page). Today they only feed "Stadtteile im Detail";
 * districts deliberately get no pages of their own.
 */
export const district = defineType({
  name: 'district',
  title: 'Stadt-/Ortsteil',
  type: 'document',
  icon: PinIcon,
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'city',
      title: 'Gehört zu Ort',
      type: 'reference',
      to: [{ type: 'city' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Art',
      type: 'string',
      description:
        '„Statistischer Bezirk“ für Gliederungen der Statistik, die nicht immer den im Alltag gebräuchlichen Viertelnamen entsprechen.',
      options: { list: [...DISTRICT_KINDS], layout: 'radio' },
      initialValue: 'ortsteil',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'group',
      title: 'Übergeordnete Einheit (optional)',
      type: 'string',
      description:
        'Z. B. der statistische Stadtteil „Südöstliche Außenstadt“. Gleiche Werte werden auf der Website als eine Gruppe gezeigt.',
    }),
    defineField({ name: 'order', title: 'Reihenfolge', type: 'number', initialValue: 0 }),
    defineField({ name: 'source', title: 'Quelle', type: 'string', description: 'Nur für die Redaktion, wird nicht angezeigt.' }),
  ],
  orderings: [{ title: 'Reihenfolge', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'name', city: 'city.name', kind: 'kind', group: 'group' },
    prepare: ({ title, city, kind, group }) => ({
      title,
      subtitle: [city, DISTRICT_KINDS.find((k) => k.value === kind)?.title, group].filter(Boolean).join(' · '),
    }),
  },
})
