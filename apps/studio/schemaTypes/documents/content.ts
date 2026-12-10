import { BookIcon } from '@sanity/icons/Book'
import { CaseIcon } from '@sanity/icons/Case'
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle'
import { DocumentIcon } from '@sanity/icons/Document'
import { LinkIcon } from '@sanity/icons/Link'
import { TagIcon } from '@sanity/icons/Tag'
import { UserIcon } from '@sanity/icons/User'
import { WrenchIcon } from '@sanity/icons/Wrench'
import { validateRootPageSlug } from '@nsp/domain'
import { defineField, defineType } from 'sanity'
import { faqsField, metaDescriptionField, seoTitleField, slugField, statusField } from '../fields'

const STATUS_TITLES: Record<string, string> = { draft: 'Entwurf', in_review: 'In Prüfung', approved: 'Freigegeben', archived: 'Archiviert' }

export const service = defineType({
  name: 'service',
  title: 'Leistung',
  type: 'document',
  icon: WrenchIcon,
  groups: [
    { name: 'content', title: 'Inhalt', default: true },
    { name: 'relations', title: 'Verknüpfungen' },
    { name: 'seo', title: 'SEO' },
    { name: 'workflow', title: 'Freigabe' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Titel (H1)', type: 'string', group: 'content', validation: (rule) => rule.required() }),
    defineField({
      name: 'shortTitle',
      title: 'Kurzname',
      type: 'string',
      group: 'content',
      description: 'Für Navigation und Karten, z. B. „Kanalinspektion“.',
      validation: (rule) => rule.required().max(40),
    }),
    slugField('shortTitle', 'content'),
    defineField({
      name: 'summary',
      title: 'Kurzbeschreibung',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Erscheint auf Leistungskarten (1–2 Sätze).',
      validation: (rule) => rule.required().max(220),
    }),
    defineField({
      name: 'icon',
      title: 'Symbol',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Rohr', value: 'pipe' },
          { title: 'Abfluss', value: 'drain' },
          { title: 'Kanal', value: 'sewer' },
          { title: 'Kamera', value: 'camera' },
          { title: 'WC', value: 'toilet' },
          { title: 'Notfall', value: 'alert' },
          { title: 'Werkzeug', value: 'wrench' },
          { title: 'Hochdruck', value: 'jet' },
          { title: 'Kalender', value: 'calendar' },
        ],
      },
      initialValue: 'pipe',
    }),
    defineField({ name: 'heroTitle', title: 'Einstiegszeile', type: 'string', group: 'content', validation: (rule) => rule.required() }),
    defineField({ name: 'heroIntro', title: 'Einleitung', type: 'text', rows: 4, group: 'content', validation: (rule) => rule.required() }),
    defineField({ name: 'heroImage', title: 'Bild', type: 'imageWithRights', group: 'content' }),
    defineField({
      name: 'symptoms',
      title: 'Typische Anlässe',
      type: 'array',
      group: 'content',
      description: 'Kurze Stichpunkte, woran Kunden erkennen, dass diese Leistung passt.',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'sections',
      title: 'Fachliche Erklärungen',
      type: 'array',
      group: 'content',
      of: [{ type: 'contentSection' }],
      validation: (rule) => rule.min(1),
    }),
    faqsField('content'),
    defineField({
      name: 'relatedServices',
      title: 'Verwandte Leistungen',
      type: 'array',
      group: 'relations',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
      validation: (rule) => rule.max(4).unique(),
    }),
    defineField({
      name: 'isEmergency',
      title: 'Notdienst-Seite',
      type: 'boolean',
      group: 'workflow',
      description: 'Erscheint unter /notdienst/ und nur, wenn der Notdienst in den Firmendaten bestätigt ist.',
      initialValue: false,
    }),
    defineField({ name: 'order', title: 'Reihenfolge', type: 'number', group: 'workflow', initialValue: 10 }),
    seoTitleField(),
    metaDescriptionField(),
    statusField('workflow'),
  ],
  orderings: [{ title: 'Reihenfolge', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'shortTitle', status: 'status', emergency: 'isEmergency' },
    prepare: ({ title, status, emergency }) => ({
      title,
      subtitle: `${STATUS_TITLES[status as string] ?? status}${emergency ? ' · Notdienst' : ''}`,
    }),
  },
})

export const blogCategory = defineType({
  name: 'blogCategory',
  title: 'Ratgeber-Kategorie',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    slugField('title'),
    defineField({ name: 'description', title: 'Beschreibung', type: 'text', rows: 2 }),
    defineField({ name: 'order', title: 'Reihenfolge', type: 'number', initialValue: 10 }),
  ],
})

export const author = defineType({
  name: 'author',
  title: 'Autor / Redaktion',
  type: 'document',
  icon: UserIcon,
  description: 'Nur reale Personen mit deren Einverständnis eintragen. Andernfalls die Redaktion als Autor verwenden.',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'role', title: 'Funktion', type: 'string' }),
    defineField({ name: 'bio', title: 'Kurzprofil', type: 'text', rows: 3 }),
    defineField({
      name: 'isOrganization',
      title: 'Redaktion (keine Einzelperson)',
      type: 'boolean',
      initialValue: true,
    }),
  ],
})

export const blogPost = defineType({
  name: 'blogPost',
  title: 'Ratgeber-Beitrag',
  type: 'document',
  icon: BookIcon,
  groups: [
    { name: 'content', title: 'Inhalt', default: true },
    { name: 'relations', title: 'Verknüpfungen' },
    { name: 'seo', title: 'SEO' },
    { name: 'workflow', title: 'Freigabe' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Titel (H1)', type: 'string', group: 'content', validation: (rule) => rule.required().max(90) }),
    slugField('title', 'content'),
    defineField({
      name: 'excerpt',
      title: 'Kurzfassung',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (rule) => rule.required().max(240),
    }),
    defineField({ name: 'category', title: 'Kategorie', type: 'reference', to: [{ type: 'blogCategory' }], group: 'content' }),
    defineField({
      name: 'author',
      title: 'Autor',
      type: 'reference',
      to: [{ type: 'author' }],
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'heroImage', title: 'Titelbild', type: 'imageWithRights', group: 'content' }),
    defineField({
      name: 'body',
      title: 'Text',
      type: 'richText',
      group: 'content',
      description: 'Zwischenüberschriften als H2/H3 anlegen – daraus entsteht das Inhaltsverzeichnis.',
      validation: (rule) => rule.required(),
    }),
    faqsField('content', 'Fragen, wie man sie laut stellen würde, mit kurzen, direkten Antworten. Erscheinen unter dem Text.'),
    defineField({
      name: 'relatedServices',
      title: 'Passende Leistungen',
      type: 'array',
      group: 'relations',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'relatedCities',
      title: 'Passende Orte',
      type: 'array',
      group: 'relations',
      of: [{ type: 'reference', to: [{ type: 'city' }] }],
      validation: (rule) => rule.unique(),
    }),
    seoTitleField(),
    metaDescriptionField(),
    statusField('workflow'),
    defineField({
      name: 'publishedAt',
      title: 'Veröffentlichungsdatum',
      type: 'datetime',
      group: 'workflow',
      description: 'Beiträge mit Datum in der Zukunft erscheinen erst beim ersten Build nach diesem Zeitpunkt.',
    }),
  ],
  orderings: [{ title: 'Neueste zuerst', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', status: 'status', date: 'publishedAt' },
    prepare: ({ title, status, date }) => ({
      title,
      subtitle: [STATUS_TITLES[status as string] ?? status, date ? new Date(date as string).toLocaleDateString('de-DE') : null]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Referenz',
  type: 'document',
  icon: CaseIcon,
  description: 'Nur reale, vom Kunden freigegebene Einsätze. Keine erfundenen Projekte oder Vorher-Nachher-Bilder.',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'service',
      title: 'Ausgeführte Leistung',
      type: 'reference',
      to: [{ type: 'service' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'city',
      title: 'Tatsächlicher Einsatzort',
      type: 'reference',
      to: [{ type: 'city' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'locationDetail', title: 'Ortsteil', type: 'string', description: 'Keine Straße oder Hausnummer.' }),
    defineField({ name: 'date', title: 'Datum des Einsatzes', type: 'date', validation: (rule) => rule.required() }),
    defineField({ name: 'description', title: 'Freigegebene Beschreibung', type: 'richText', validation: (rule) => rule.required() }),
    defineField({ name: 'photos', title: 'Eigene Fotos', type: 'array', of: [{ type: 'imageWithRights' }] }),
    defineField({
      name: 'beforeImage',
      title: 'Foto vorher',
      type: 'imageWithRights',
      description:
        'Eigenes Foto dieses Einsatzes vor der Arbeit (z. B. Kamerabild der Verstopfung). Erscheint nur zusammen mit „Foto nachher“.',
    }),
    defineField({
      name: 'afterImage',
      title: 'Foto nachher',
      type: 'imageWithRights',
      description: 'Eigenes Foto desselben Einsatzes nach der Arbeit, gleiche Stelle. Keine Fotos aus anderen Einsätzen oder dem Internet.',
    }),
    defineField({
      name: 'publicationAuthorized',
      title: 'Veröffentlichung vom Kunden genehmigt',
      type: 'boolean',
      initialValue: false,
      validation: (rule) =>
        rule.custom((value, context) =>
          context.document?.status === 'approved' && !value
            ? 'Ohne Genehmigung des Kunden darf die Referenz nicht freigegeben werden.'
            : true,
        ),
    }),
    statusField(),
  ],
  preview: { select: { title: 'title', subtitle: 'city.name' } },
})

const PROOF_KINDS = [
  { title: 'Teamfoto', value: 'team' },
  { title: 'Fahrzeug', value: 'vehicle' },
  { title: 'Technik / Gerät', value: 'equipment' },
  { title: 'Qualifikation', value: 'qualification' },
  { title: 'Zertifikat / Mitgliedschaft', value: 'certificate' },
]

/**
 * Real evidence about the business (owner 2026-12-10). Shown on „Über uns“ only when it is real:
 * confirmed by the owner, approved, never AI-generated, photos with confirmed rights, team photos
 * with consent, certificates while valid (`publishableProof` in @nsp/domain).
 */
export const proofItem = defineType({
  name: 'proofItem',
  title: 'Nachweis',
  type: 'document',
  icon: CheckmarkCircleIcon,
  description:
    'Echte Fotos und Nachweise: Team, Fahrzeuge, Technik, Qualifikationen, Zertifikate. Nichts erfinden, keine KI-Bilder, keine Fotos aus dem Internet.',
  fields: [
    defineField({
      name: 'kind',
      title: 'Art',
      type: 'string',
      options: { list: PROOF_KINDS, layout: 'radio' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Titel',
      type: 'string',
      description: 'Sachlich, z. B. „Kamerawagen für die Kanalinspektion“ oder „Sachkundenachweis Dichtheitsprüfung“.',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({ name: 'description', title: 'Kurzbeschreibung', type: 'text', rows: 3, validation: (rule) => rule.max(280) }),
    defineField({
      name: 'image',
      title: 'Foto oder Scan',
      type: 'imageWithRights',
      description: 'Pflicht für Teamfoto, Fahrzeug und Technik. Bei Dokumenten keine Ausweis- oder Kundendaten zeigen.',
      validation: (rule) =>
        rule.custom((value, context) =>
          ['team', 'vehicle', 'equipment'].includes(String(context.document?.kind)) && !value ? 'Für diese Art ist ein Foto nötig.' : true,
        ),
    }),
    defineField({
      name: 'issuer',
      title: 'Ausgestellt von',
      type: 'string',
      hidden: ({ document }) => !['qualification', 'certificate'].includes(String(document?.kind)),
    }),
    defineField({
      name: 'validUntil',
      title: 'Gültig bis',
      type: 'date',
      description: 'Nach diesem Tag verschwindet der Nachweis von der Website.',
      hidden: ({ document }) => !['qualification', 'certificate'].includes(String(document?.kind)),
    }),
    defineField({
      name: 'verified',
      title: 'Vom Inhaber bestätigt',
      type: 'boolean',
      initialValue: false,
      description: 'Nur der Inhaber setzt das: echt, aktuell und eigenes (Fahrzeug, Gerät, Dokument, Mitarbeitende).',
    }),
    defineField({
      name: 'consentGiven',
      title: 'Einwilligung der abgebildeten Personen liegt vor',
      type: 'boolean',
      initialValue: false,
      hidden: ({ document }) => document?.kind !== 'team',
    }),
    defineField({
      name: 'aiGenerated',
      title: 'KI-generiert',
      type: 'boolean',
      initialValue: false,
      description: 'KI-Bilder sind keine Nachweise und erscheinen hier nie.',
      validation: (rule) => rule.custom((value) => (value ? 'KI-Bilder sind keine Nachweise.' : true)),
    }),
    defineField({ name: 'order', title: 'Reihenfolge', type: 'number', initialValue: 10 }),
    statusField(),
  ],
  preview: {
    select: { title: 'title', kind: 'kind', media: 'image' },
    prepare: ({ title, kind, media }) => ({
      title,
      subtitle: PROOF_KINDS.find((k) => k.value === kind)?.title ?? kind,
      media,
    }),
  },
})

export const page = defineType({
  name: 'page',
  title: 'Seite',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    { name: 'content', title: 'Inhalt', default: true },
    { name: 'seo', title: 'SEO' },
    { name: 'workflow', title: 'Freigabe' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Titel (H1)', type: 'string', group: 'content', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      title: 'URL-Teil',
      type: 'slug',
      group: 'content',
      options: { source: 'title' },
      validation: (rule) =>
        rule.required().custom((value) => {
          const current = (value as { current?: string } | undefined)?.current
          return current ? (validateRootPageSlug(current) ?? true) : true
        }),
    }),
    defineField({
      name: 'kind',
      title: 'Seitentyp',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Unternehmen', value: 'company' },
          { title: 'Kontakt', value: 'contact' },
          { title: 'Rechtliches', value: 'legal' },
        ],
        layout: 'radio',
      },
      initialValue: 'company',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'intro', title: 'Einleitung', type: 'text', rows: 3, group: 'content' }),
    defineField({ name: 'body', title: 'Text', type: 'richText', group: 'content' }),
    seoTitleField(),
    metaDescriptionField(),
    defineField({
      name: 'legalReviewCompleted',
      title: 'Rechtlich geprüft',
      type: 'boolean',
      group: 'workflow',
      description: 'Für Impressum und Datenschutz Pflicht: Erst nach fachkundiger Prüfung aktivieren.',
      initialValue: false,
      hidden: ({ document }) => document?.kind !== 'legal',
    }),
    statusField('workflow'),
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current', status: 'status' },
    prepare: ({ title, slug, status }) => ({ title, subtitle: `/${slug ?? ''}/ · ${STATUS_TITLES[status as string] ?? status}` }),
  },
})

export const redirect = defineType({
  name: 'redirect',
  title: 'Weiterleitung',
  type: 'document',
  icon: LinkIcon,
  description: 'Bei geänderten oder gelöschten URLs anlegen, damit alte Links und Suchergebnisse weiter funktionieren.',
  fields: [
    defineField({
      name: 'from',
      title: 'Alte URL (Pfad)',
      type: 'string',
      description: 'z. B. /fuerth-alt/',
      validation: (rule) =>
        rule
          .required()
          .regex(/^\/[a-z0-9\-/]*$/, { name: 'Pfad' })
          .error('Pfad beginnt mit / und enthält nur Kleinbuchstaben, Ziffern, - und /.'),
    }),
    defineField({
      name: 'to',
      title: 'Neue URL',
      type: 'string',
      description: 'Interner Pfad (z. B. /rohrreinigung-fuerth/) oder vollständige https-Adresse.',
      validation: (rule) => rule.required().regex(/^(\/[a-z0-9\-/#]*|https:\/\/\S+)$/, { name: 'Ziel' }),
    }),
    defineField({
      name: 'statusCode',
      title: 'Art',
      type: 'number',
      options: {
        list: [
          { title: '301 – dauerhaft', value: 301 },
          { title: '308 – dauerhaft (Methode bleibt)', value: 308 },
          { title: '302 – vorübergehend', value: 302 },
          { title: '307 – vorübergehend (Methode bleibt)', value: 307 },
        ],
        layout: 'radio',
      },
      initialValue: 301,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { from: 'from', to: 'to', code: 'statusCode' },
    prepare: ({ from, to, code }) => ({ title: `${from} → ${to}`, subtitle: String(code) }),
  },
})
