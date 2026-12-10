import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe'
import { PinIcon } from '@sanity/icons/Pin'
import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import { defineField, defineType } from 'sanity'
import { faqsField, metaDescriptionField, seoTitleField, slugField, statusField } from '../fields'

const API_VERSION = '2025-02-19'

export const region = defineType({
  name: 'region',
  title: 'Region',
  type: 'document',
  icon: EarthGlobeIcon,
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    slugField('name'),
    defineField({ name: 'description', title: 'Beschreibung', type: 'text', rows: 3 }),
    defineField({
      name: 'primaryCity',
      title: 'Hauptort der Region',
      type: 'reference',
      to: [{ type: 'city' }],
      description: 'Nur Orte, die dieser Region zugeordnet sind.',
      options: {
        filter: ({ document }) => ({
          filter: 'region._ref == $regionId',
          params: { regionId: document._id.replace(/^drafts\./, '') },
        }),
      },
    }),
    defineField({ name: 'order', title: 'Reihenfolge', type: 'number', initialValue: 10 }),
    statusField(),
  ],
  preview: { select: { title: 'name', subtitle: 'status' } },
})

export const city = defineType({
  name: 'city',
  title: 'Ort',
  type: 'document',
  icon: PinIcon,
  description: 'Ein Ort kann im CMS existieren, bevor er eine Ortsseite bekommt.',
  groups: [
    { name: 'basics', title: 'Ort', default: true },
    { name: 'coverage', title: 'Einsatzgebiet' },
    { name: 'relations', title: 'Beziehungen' },
  ],
  fields: [
    defineField({ name: 'name', title: 'Ortsname', type: 'string', group: 'basics', validation: (rule) => rule.required() }),
    slugField('name', 'basics'),
    defineField({
      name: 'state',
      title: 'Bundesland',
      type: 'string',
      group: 'basics',
      initialValue: 'Bayern',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'district', title: 'Landkreis / kreisfreie Stadt', type: 'string', group: 'basics' }),
    defineField({
      name: 'population',
      title: 'Einwohnerzahl',
      type: 'number',
      group: 'basics',
      description: 'Amtliche Zahl (Bayerisches Landesamt für Statistik). Wird nur mit Stand-Datum angezeigt.',
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({ name: 'populationAsOf', title: 'Einwohnerzahl – Stand', type: 'date', group: 'basics' }),
    defineField({
      name: 'populationSource',
      title: 'Einwohnerzahl – Quelle',
      type: 'string',
      group: 'basics',
      description: 'Nur für die Redaktion, wird nicht angezeigt.',
    }),
    defineField({
      name: 'region',
      title: 'Region',
      type: 'reference',
      to: [{ type: 'region' }],
      group: 'basics',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'location',
      title: 'Ortsmitte (Koordinaten)',
      type: 'geopoint',
      group: 'basics',
      description: 'Ungefähre Ortsmitte. Wird für die Entfernungsberechnung benachbarter Orte und die Übersichtskarte genutzt.',
    }),
    defineField({
      name: 'postalCodes',
      title: 'Postleitzahlen',
      type: 'array',
      group: 'basics',
      of: [{ type: 'string', validation: (rule) => rule.regex(/^\d{5}$/).error('Fünfstellige PLZ.') }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'postalCodesVerified',
      title: 'Postleitzahlen geprüft',
      type: 'boolean',
      group: 'basics',
      initialValue: false,
      description: 'Ungeprüfte Postleitzahlen werden nicht angezeigt.',
    }),
    defineField({
      name: 'coverage',
      title: 'Einsatzgebiet bestätigt?',
      type: 'string',
      group: 'coverage',
      description:
        'Nur „Bestätigt“, wenn der Betrieb diesen Ort tatsächlich bedient. Ortsseiten unbestätigter Orte werden live nicht veröffentlicht.',
      options: {
        list: [
          { title: 'Nicht bestätigt (Zielmarkt)', value: 'unverified' },
          { title: 'Bestätigt – wird bedient', value: 'confirmed' },
          { title: 'Wird nicht bedient', value: 'not_served' },
        ],
        layout: 'radio',
      },
      initialValue: 'unverified',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'branchStreet',
      title: 'Büro: Straße und Hausnummer',
      type: 'string',
      group: 'coverage',
      description: 'Nur ein eigenes Büro des Unternehmens. Keine Rathäuser, Gewerbeämter oder fremden Anschriften.',
    }),
    defineField({
      name: 'branchPostalCode',
      title: 'Büro: Postleitzahl',
      type: 'string',
      group: 'coverage',
      validation: (rule) => rule.regex(/^\d{5}$/).error('Fünfstellige PLZ.'),
    }),
    defineField({
      name: 'branchConfirmed',
      title: 'Büro bestätigt',
      type: 'boolean',
      group: 'coverage',
      initialValue: false,
      description:
        'Nur einschalten, wenn das Unternehmen an dieser Adresse tatsächlich ein eigenes Büro hat und dort erreichbar ist. Erst dann erscheint die Adresse auf der Live-Website.',
      validation: (rule) =>
        rule.custom((confirmed, { document }) =>
          confirmed && !(document?.branchStreet && document?.branchPostalCode) ? 'Zuerst Straße und Postleitzahl eintragen.' : true,
        ),
    }),
    defineField({
      name: 'email',
      title: 'E-Mail für diesen Ort',
      type: 'string',
      group: 'coverage',
      description:
        'Erscheint auf der Kontaktkarte dieses Ortes (Startseite für Nürnberg). Leer = die zentrale Adresse aus den Einstellungen. Nur eine Adresse mit funktionierendem Postfach eintragen.',
      validation: (rule) => rule.email().error('Gültige E-Mail-Adresse eintragen.'),
    }),
    defineField({
      name: 'rolloutPhase',
      title: 'Ausbaustufe',
      type: 'number',
      group: 'coverage',
      options: {
        list: [
          { title: '1 – Kerngebiet', value: 1 },
          { title: '2 – Regionale Erweiterung', value: 2 },
          { title: '3 – Erweiterter Markt', value: 3 },
        ],
        layout: 'radio',
      },
      initialValue: 1,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'isPrimary',
      title: 'Hauptort (Startseite)',
      type: 'boolean',
      group: 'coverage',
      description: 'Der Hauptort wird über die Startseite abgedeckt und erhält keine eigene Ortsseite.',
      initialValue: false,
    }),
    defineField({
      name: 'services',
      title: 'Verfügbare Leistungen',
      type: 'array',
      group: 'relations',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
    }),
    defineField({
      name: 'nearbyCities',
      title: 'Benachbarte Orte',
      type: 'array',
      group: 'relations',
      description: 'Geografisch angrenzende Orte (max. 6). Verlinkt werden nur Orte mit veröffentlichter Ortsseite.',
      of: [{ type: 'reference', to: [{ type: 'city' }] }],
      validation: (rule) => rule.max(6).unique(),
    }),
  ],
  orderings: [
    { title: 'Name', name: 'nameAsc', by: [{ field: 'name', direction: 'asc' }] },
    {
      title: 'Ausbaustufe',
      name: 'phase',
      by: [
        { field: 'rolloutPhase', direction: 'asc' },
        { field: 'name', direction: 'asc' },
      ],
    },
  ],
  preview: {
    select: { title: 'name', coverage: 'coverage', phase: 'rolloutPhase', region: 'region.name' },
    prepare: ({ title, coverage, phase, region }) => ({
      title,
      subtitle: [
        region,
        `Stufe ${phase ?? '?'}`,
        coverage === 'confirmed' ? 'bestätigt' : coverage === 'not_served' ? 'nicht bedient' : 'unbestätigt',
      ]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

interface CityLookup {
  name?: string
  coverage?: string
  isPrimary?: boolean
}

export const cityLandingPage = defineType({
  name: 'cityLandingPage',
  title: 'Ortsseite',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'content', title: 'Inhalt', default: true },
    { name: 'relations', title: 'Verknüpfungen' },
    { name: 'seo', title: 'SEO' },
    { name: 'workflow', title: 'Freigabe' },
  ],
  fields: [
    defineField({
      name: 'city',
      title: 'Ort',
      type: 'reference',
      to: [{ type: 'city' }],
      group: 'content',
      description: 'Die URL entsteht aus dem Ort: /einsatzgebiete/{ort}/. Pro Ort ist nur eine Ortsseite erlaubt.',
      options: { filter: 'isPrimary != true' },
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          const ref = (value as { _ref?: string } | undefined)?._ref
          if (!ref) return true
          const client = context.getClient({ apiVersion: API_VERSION })
          const id = context.document?._id.replace(/^drafts\./, '') ?? ''
          const duplicates = await client.fetch<number>(
            'count(*[_type == "cityLandingPage" && city._ref == $ref && !(_id in [$id, $draftId])])',
            { ref, id, draftId: `drafts.${id}` },
          )
          if (duplicates > 0) return 'Für diesen Ort existiert bereits eine Ortsseite.'
          const city = await client.fetch<CityLookup | null>('*[_id == $ref][0]{name, isPrimary}', { ref })
          if (city?.isPrimary) return `${city.name} ist der Hauptort und wird über die Startseite abgedeckt.`
          return true
        }),
    }),
    defineField({
      name: 'h1',
      title: 'Hauptüberschrift (H1)',
      type: 'string',
      group: 'content',
      description: 'Nennt Leistung und Ort, z. B. „Rohrreinigung Fürth“.',
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          const ref = (context.document?.city as { _ref?: string } | undefined)?._ref
          if (!value || !ref) return true
          const city = await context.getClient({ apiVersion: API_VERSION }).fetch<CityLookup | null>('*[_id == $ref][0]{name}', { ref })
          if (city?.name && !String(value).toLowerCase().includes(city.name.toLowerCase()))
            return `Die H1 sollte den Ort „${city.name}“ nennen.`
          return true
        }),
    }),
    defineField({
      name: 'intro',
      title: 'Einleitung',
      type: 'richText',
      group: 'content',
      description: 'Eigenständiger Text für diesen Ort – nicht aus einer anderen Ortsseite kopieren.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'localServiceInfo',
      title: 'Verfügbarkeit vor Ort',
      type: 'richText',
      group: 'content',
      description: 'Wer arbeitet hier, wie wird eine Anfrage bearbeitet, was ist bestätigt? Nur zutreffende Angaben.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sections',
      title: 'Örtliche Abschnitte',
      type: 'array',
      group: 'content',
      description: 'Mindestens ein Abschnitt mit echtem örtlichen Bezug (z. B. Bebauung, Zuständigkeiten, Anfahrt).',
      of: [{ type: 'contentSection' }],
      validation: (rule) => rule.min(1).error('Mindestens ein örtlicher Abschnitt ist erforderlich.'),
    }),
    faqsField('content', 'Mindestens zwei Fragen mit Bezug zu diesem Ort.'),
    defineField({ name: 'heroImage', title: 'Bild', type: 'imageWithRights', group: 'content' }),
    defineField({
      name: 'services',
      title: 'Leistungen',
      type: 'array',
      group: 'relations',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
      validation: (rule) => rule.min(1).unique(),
    }),
    defineField({
      name: 'relatedPosts',
      title: 'Ratgeber-Beiträge',
      type: 'array',
      group: 'relations',
      of: [{ type: 'reference', to: [{ type: 'blogPost' }] }],
      validation: (rule) => rule.max(3).unique(),
    }),
    defineField({
      name: 'nearbyCities',
      title: 'Benachbarte Orte',
      type: 'array',
      group: 'relations',
      description: 'Überschreibt die Nachbarorte des Ortes. Leer lassen, um die Angaben am Ort zu verwenden.',
      of: [{ type: 'reference', to: [{ type: 'city' }] }],
      validation: (rule) => rule.max(6).unique(),
    }),
    seoTitleField(),
    metaDescriptionField(),
    statusField('workflow'),
    defineField({
      name: 'indexingAllowed',
      title: 'Indexierung erlaubt',
      type: 'boolean',
      group: 'workflow',
      description:
        'Nur möglich bei Status „Freigegeben“ und bestätigtem Einsatzgebiet. Der Live-Build prüft zusätzlich die Qualitätsregeln.',
      initialValue: false,
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (!value) return true
          if (context.document?.status !== 'approved') return 'Indexierung erst nach Freigabe aktivieren.'
          const ref = (context.document?.city as { _ref?: string } | undefined)?._ref
          if (!ref) return true
          const city = await context
            .getClient({ apiVersion: API_VERSION })
            .fetch<CityLookup | null>('*[_id == $ref][0]{name, coverage}', { ref })
          if (city?.coverage !== 'confirmed') return `Einsatzgebiet ${city?.name ?? ''} ist nicht bestätigt.`
          return true
        }),
    }),
    defineField({ name: 'publishedAt', title: 'Veröffentlicht am', type: 'datetime', group: 'workflow' }),
    defineField({
      name: 'reviewNotes',
      title: 'Prüfhinweise (intern)',
      type: 'text',
      rows: 4,
      group: 'workflow',
      description: 'Interne Notizen: Welche Angaben müssen vor der Freigabe bestätigt werden? Erscheint nie auf der Website.',
    }),
  ],
  preview: {
    select: { city: 'city.name', status: 'status', indexing: 'indexingAllowed' },
    prepare: ({ city: cityName, status, indexing }) => ({
      title: cityName ? `Ortsseite ${cityName}` : 'Ortsseite (kein Ort)',
      subtitle: `${{ draft: 'Entwurf', in_review: 'In Prüfung', approved: 'Freigegeben', archived: 'Archiviert' }[status as string] ?? status}${indexing ? ' · indexierbar' : ''}`,
    }),
  },
})

interface ServiceLookup {
  shortTitle?: string
  slug?: string
}

/** One service in one town, e.g. „Kanalreinigung Fürth“ at /kanalreinigung-fuerth/ (owner, 2026-12-07). */
export const cityServicePage = defineType({
  name: 'cityServicePage',
  title: 'Leistung im Ort',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'content', title: 'Inhalt', default: true },
    { name: 'seo', title: 'SEO' },
    { name: 'workflow', title: 'Freigabe' },
  ],
  fields: [
    defineField({
      name: 'city',
      title: 'Ort',
      type: 'reference',
      to: [{ type: 'city' }],
      group: 'content',
      description: 'Nicht Nürnberg: dessen Leistungen stehen auf den Leistungsseiten.',
      options: { filter: 'isPrimary != true' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'service',
      title: 'Leistung',
      type: 'reference',
      to: [{ type: 'service' }],
      group: 'content',
      description:
        'Die URL entsteht aus Leistung und Ort: /kanalreinigung-fuerth/. Nicht „Rohrreinigung“ – das ist die Ortsseite. Pro Leistung und Ort nur eine Seite.',
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          const ref = (value as { _ref?: string } | undefined)?._ref
          const cityRef = (context.document?.city as { _ref?: string } | undefined)?._ref
          if (!ref || !cityRef) return true
          const client = context.getClient({ apiVersion: API_VERSION })
          const id = context.document?._id.replace(/^drafts\./, '') ?? ''
          const duplicates = await client.fetch<number>(
            'count(*[_type == "cityServicePage" && service._ref == $ref && city._ref == $cityRef && !(_id in [$id, $draftId])])',
            { ref, cityRef, id, draftId: `drafts.${id}` },
          )
          if (duplicates > 0) return 'Für diese Leistung in diesem Ort existiert bereits eine Seite.'
          const service = await client.fetch<ServiceLookup | null>('*[_id == $ref][0]{shortTitle, "slug": slug.current}', { ref })
          if (service?.slug === 'rohrreinigung') return '„Rohrreinigung {Ort}“ ist die Ortsseite – keine eigene Seite anlegen.'
          return true
        }),
    }),
    defineField({
      name: 'h1',
      title: 'Hauptüberschrift (H1)',
      type: 'string',
      group: 'content',
      description: 'Suchbegriff und Ort, z. B. „Kanalreinigung Fürth“. Links auf diese Seite verwenden genau diesen Text.',
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          const ref = (context.document?.city as { _ref?: string } | undefined)?._ref
          if (!value || !ref) return true
          const city = await context.getClient({ apiVersion: API_VERSION }).fetch<CityLookup | null>('*[_id == $ref][0]{name}', { ref })
          if (city?.name && !String(value).toLowerCase().includes(city.name.toLowerCase()))
            return `Die H1 sollte den Ort „${city.name}“ nennen.`
          return true
        }),
    }),
    defineField({
      name: 'intro',
      title: 'Einleitung',
      type: 'richText',
      group: 'content',
      description: 'Eigener Text für diese Leistung in diesem Ort – nie aus einer anderen Seite kopieren oder nur den Ort tauschen.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'localServiceInfo',
      title: 'Leistung vor Ort',
      type: 'richText',
      group: 'content',
      description: 'Was wir für diese Leistung im Ort tun und was Anrufer uns sagen sollten. Keine Preise, keine Anfahrtszeiten.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sections',
      title: 'Örtliche Abschnitte',
      type: 'array',
      group: 'content',
      description: 'Belegte örtliche Angaben, die zu dieser Leistung passen (Quellen unter dem Abschnitt).',
      of: [{ type: 'contentSection' }],
      validation: (rule) => rule.min(1).error('Mindestens ein örtlicher Abschnitt ist erforderlich.'),
    }),
    faqsField('content', 'Mindestens zwei Fragen zu dieser Leistung in diesem Ort.'),
    seoTitleField(),
    metaDescriptionField(),
    statusField('workflow'),
    defineField({
      name: 'indexingAllowed',
      title: 'Indexierung erlaubt',
      type: 'boolean',
      group: 'workflow',
      description: 'Der Build prüft zusätzlich Einsatzgebiet und Qualitätsregeln; Seiten, die sie nicht bestehen, bleiben „noindex“.',
      initialValue: false,
    }),
    defineField({ name: 'publishedAt', title: 'Veröffentlicht am', type: 'datetime', group: 'workflow' }),
    defineField({
      name: 'reviewNotes',
      title: 'Prüfhinweise (intern)',
      type: 'text',
      rows: 4,
      group: 'workflow',
      description: 'Quellen und offene Punkte. Erscheint nie auf der Website.',
    }),
  ],
  preview: {
    select: { title: 'h1', status: 'status', indexing: 'indexingAllowed' },
    prepare: ({ title, status, indexing }) => ({
      title: title ?? 'Leistung im Ort',
      subtitle: `${{ draft: 'Entwurf', in_review: 'In Prüfung', approved: 'Freigegeben', archived: 'Archiviert' }[status as string] ?? status}${indexing ? ' · indexierbar' : ''}`,
    }),
  },
})
