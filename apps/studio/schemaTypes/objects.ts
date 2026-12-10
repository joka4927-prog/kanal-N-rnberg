import { defineArrayMember, defineField, defineType } from 'sanity'

/** Image with mandatory alt text and an explicit usage-rights confirmation. */
export const imageWithRights = defineType({
  name: 'imageWithRights',
  title: 'Bild',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternativtext',
      type: 'string',
      description: 'Beschreibt, was auf dem Bild zu sehen ist (für Screenreader und Suchmaschinen).',
      validation: (rule) => rule.required().min(5),
    }),
    defineField({
      name: 'credit',
      title: 'Bildnachweis',
      type: 'string',
      description: 'z. B. „Foto: eigene Aufnahme“ oder Urheber und Lizenz.',
    }),
    defineField({
      name: 'rightsConfirmed',
      title: 'Nutzungsrechte bestätigt',
      type: 'boolean',
      description:
        'Nur bestätigen, wenn das Bild selbst aufgenommen oder ordnungsgemäß lizenziert ist. Bilder ohne Bestätigung werden auf der Live-Website nicht verwendet.',
      initialValue: false,
    }),
    defineField({
      name: 'aiGenerated',
      title: 'KI-generiert (Symbolbild)',
      type: 'boolean',
      description:
        'Mit KI erzeugt: zeigt keinen echten Einsatz und kein echtes Team. Die Website kennzeichnet das Bild sichtbar als „KI-generiertes Symbolbild“ und nutzt es nie als Nachweis (Vorher/Nachher, Referenzen).',
      initialValue: false,
    }),
  ],
})

export const faqItem = defineType({
  name: 'faqItem',
  title: 'Frage',
  type: 'object',
  fields: [
    defineField({ name: 'question', title: 'Frage', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'answer',
      title: 'Antwort',
      type: 'text',
      rows: 4,
      description: 'Klare, sachliche Antwort. Keine Festpreise oder garantierten Anfahrtszeiten nennen, solange sie nicht bestätigt sind.',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: 'question', subtitle: 'answer' } },
})

export const contentSection = defineType({
  name: 'contentSection',
  title: 'Abschnitt',
  type: 'object',
  fields: [
    defineField({ name: 'heading', title: 'Überschrift (H2)', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'body', title: 'Text', type: 'richText', validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: 'heading' } },
})

export const trustPoint = defineType({
  name: 'trustPoint',
  title: 'Vertrauensmerkmal',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'text', title: 'Text', type: 'text', rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: 'icon',
      title: 'Symbol',
      type: 'string',
      options: {
        list: [
          { title: 'Gespräch', value: 'chat' },
          { title: 'Dokument', value: 'document' },
          { title: 'Werkzeug', value: 'wrench' },
          { title: 'Karte', value: 'map' },
          { title: 'Telefon', value: 'phone' },
          { title: 'Euro', value: 'euro' },
          { title: 'Person', value: 'user' },
          { title: 'Uhr', value: 'clock' },
        ],
      },
      initialValue: 'document',
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
})

export const processStep = defineType({
  name: 'processStep',
  title: 'Schritt',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'text', title: 'Text', type: 'text', rows: 3, validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
})

export const callout = defineType({
  name: 'callout',
  title: 'Hinweisbox',
  type: 'object',
  fields: [
    defineField({
      name: 'tone',
      title: 'Art',
      type: 'string',
      options: {
        list: [
          { title: 'Tipp', value: 'tip' },
          { title: 'Achtung', value: 'warning' },
        ],
        layout: 'radio',
      },
      initialValue: 'tip',
    }),
    defineField({ name: 'title', title: 'Titel', type: 'string' }),
    defineField({ name: 'text', title: 'Text', type: 'text', rows: 3, validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
})

export const dataTable = defineType({
  name: 'dataTable',
  title: 'Tabelle',
  type: 'object',
  fields: [
    defineField({ name: 'caption', title: 'Überschrift der Tabelle', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'columns',
      title: 'Spalten',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Zwei oder drei Spalten. Mehr passen auf kein Handy.',
      validation: (rule) => rule.required().min(2).max(3),
    }),
    defineField({
      name: 'rows',
      title: 'Zeilen',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'tableRow',
          title: 'Zeile',
          type: 'object',
          fields: [
            defineField({
              name: 'cells',
              title: 'Zellen',
              type: 'array',
              of: [{ type: 'string' }],
              description: 'So viele Zellen wie Spalten.',
              validation: (rule) => rule.required().min(2).max(3),
            }),
          ],
          preview: { select: { title: 'cells.0', subtitle: 'cells.1' } },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: { select: { title: 'caption' }, prepare: ({ title }) => ({ title, subtitle: 'Tabelle' }) },
})

/** Internal link targets. Links to pages that are not generated render as plain text. */
const INTERNAL_LINK_TYPES = ['service', 'cityLandingPage', 'blogPost', 'page']

export const richText = defineType({
  name: 'richText',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Absatz', value: 'normal' },
        { title: 'Überschrift H2', value: 'h2' },
        { title: 'Überschrift H3', value: 'h3' },
        { title: 'Überschrift H4', value: 'h4' },
        { title: 'Quellenangabe (klein)', value: 'source' },
      ],
      lists: [
        { title: 'Aufzählung', value: 'bullet' },
        { title: 'Nummerierung', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Fett', value: 'strong' },
          { title: 'Kursiv', value: 'em' },
        ],
        annotations: [
          defineArrayMember({
            name: 'internalLink',
            title: 'Interner Link',
            type: 'object',
            fields: [
              defineField({
                name: 'reference',
                title: 'Ziel',
                type: 'reference',
                to: INTERNAL_LINK_TYPES.map((type) => ({ type })),
                validation: (rule) => rule.required(),
              }),
            ],
          }),
          defineArrayMember({
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                description: 'Vollständige Adresse (https://…) oder ein Pfad dieser Website, z. B. /einsatzgebiete/.',
                validation: (rule) => rule.required().uri({ scheme: ['https', 'mailto', 'tel'], allowRelative: true }),
              }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({ type: 'imageWithRights' }),
    defineArrayMember({ type: 'callout' }),
  ],
})

/** Alternating image/text row of the "Warum …" section on the homepage. */
export const featureRow = defineType({
  name: 'featureRow',
  title: 'Bild-Text-Zeile',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Überschrift', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      rows: 3,
      description: 'Nur Zusagen, die der Betrieb tatsächlich einhält.',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'points', title: 'Stichpunkte', type: 'array', of: [{ type: 'string' }], validation: (rule) => rule.max(4) }),
    defineField({
      name: 'image',
      title: 'Foto',
      type: 'imageWithRights',
      description: 'Am besten ein eigenes Foto (Team, Fahrzeug, Technik). Ohne bestätigte Rechte wird die Illustration gezeigt.',
    }),
    defineField({
      name: 'visual',
      title: 'Illustration (solange kein Foto vorhanden ist)',
      type: 'string',
      options: {
        list: [
          { title: 'Technik (Kamera / Hochdruck)', value: 'equipment' },
          { title: 'Angebot / Kosten', value: 'pricing' },
          { title: 'Einsatzgebiet (Karte)', value: 'region' },
        ],
        layout: 'radio',
      },
      initialValue: 'equipment',
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'text', media: 'image' } },
})

export const objectTypes = [imageWithRights, faqItem, contentSection, trustPoint, processStep, callout, dataTable, richText, featureRow]
