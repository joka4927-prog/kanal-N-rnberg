import { CogIcon } from '@sanity/icons/Cog'
import { HomeIcon } from '@sanity/icons/Home'
import { defineArrayMember, defineField, defineType } from 'sanity'
import { faqsField, metaDescriptionField, seoTitleField, statusField } from '../fields'

/** Singleton (document id "siteSettings"): verified business identity. */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Firmendaten',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'identity', title: 'Unternehmen', default: true },
    { name: 'contact', title: 'Kontakt' },
    { name: 'service', title: 'Leistungsangebot' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'brandName',
      title: 'Markenname',
      type: 'string',
      group: 'identity',
      description: 'Öffentlicher Name. Solange leer, zeigt die Vorschau „[COMPANY_NAME]“ und ein Live-Build ist gesperrt.',
    }),
    defineField({
      name: 'legalName',
      title: 'Rechtlicher Firmenname',
      type: 'string',
      group: 'identity',
      description: 'Vollständiger Name inkl. Rechtsform, wie im Handelsregister bzw. Gewerbeschein.',
    }),
    defineField({
      name: 'copyrightHolder',
      title: 'Copyright im Seitenfuß',
      type: 'string',
      group: 'identity',
      description: 'Name nach „© Jahr“. Leer lassen, wenn dort der rechtliche Firmenname stehen soll. Ersetzt keine Angabe im Impressum.',
    }),
    defineField({
      name: 'businessModel',
      title: 'Geschäftsmodell',
      type: 'string',
      group: 'identity',
      description:
        'Führt der Betreiber der Website die Arbeiten selbst aus oder vermittelt er an Fachbetriebe? Bestimmt die Hinweise auf der Website.',
      options: {
        list: [
          { title: 'Noch nicht bestätigt', value: 'unconfirmed' },
          { title: 'Führt die Arbeiten selbst aus', value: 'direct' },
          { title: 'Vermittelt an selbstständige Fachbetriebe', value: 'intermediary' },
        ],
        layout: 'radio',
      },
      initialValue: 'unconfirmed',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'intermediaryDisclosure',
      title: 'Hinweis zur Vermittlung',
      type: 'text',
      rows: 3,
      group: 'identity',
      description:
        'Wird auf Kontakt-, Ablauf- und Über-uns-Seiten angezeigt. Nennt, wer die Arbeiten ausführt und wer Vertragspartner ist.',
      hidden: ({ document }) => document?.businessModel !== 'intermediary',
    }),
    defineField({ name: 'phoneDisplay', title: 'Telefon (Anzeige)', type: 'string', group: 'contact', description: 'z. B. „0911 123456“' }),
    defineField({
      name: 'phoneE164',
      title: 'Telefon (international)',
      type: 'string',
      group: 'contact',
      description: 'Für Klick-zum-Anrufen, z. B. „+49911123456“.',
      validation: (rule) =>
        rule.regex(/^\+[1-9]\d{6,14}$/, { name: 'E.164' }).error('Format: +49 gefolgt von der Nummer ohne Leerzeichen.'),
    }),
    defineField({ name: 'email', title: 'E-Mail', type: 'string', group: 'contact', validation: (rule) => rule.email() }),
    defineField({
      name: 'address',
      title: 'Geschäftsanschrift',
      type: 'object',
      group: 'contact',
      description:
        'Büro in Deutschland (Betriebsstätte). Erscheint auf der Kontaktkarte für Nürnberg, im Footer, auf der Kontaktseite, im Impressum („Büro in Deutschland“) und in den strukturierten Daten. Der Sitz der Gesellschaft (London) steht getrennt im Impressum.',
      fields: [
        defineField({ name: 'street', title: 'Straße und Hausnummer', type: 'string' }),
        defineField({
          name: 'postalCode',
          title: 'PLZ',
          type: 'string',
          validation: (rule) => rule.regex(/^\d{5}$/).error('Fünfstellige PLZ.'),
        }),
        defineField({ name: 'city', title: 'Ort', type: 'string' }),
      ],
    }),
    defineField({
      name: 'addressVerified',
      title: 'Anschrift bestätigt',
      type: 'boolean',
      group: 'contact',
      description:
        'Erst setzen, wenn das Nutzungsrecht am Büro vertraglich gesichert ist. Vorher erscheint die Anschrift nur in der nicht indexierten Vorschau, nicht auf der Website.',
      initialValue: false,
    }),
    defineField({
      name: 'openingHours',
      title: 'Erreichbarkeit',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'openingHoursRow',
          fields: [
            defineField({ name: 'label', title: 'Tage', type: 'string', description: 'z. B. „Mo–Fr“' }),
            defineField({ name: 'hours', title: 'Zeiten', type: 'string', description: 'z. B. „7:00–18:00 Uhr“' }),
          ],
          preview: { select: { title: 'label', subtitle: 'hours' } },
        }),
      ],
    }),
    defineField({
      name: 'openingHoursVerified',
      title: 'Erreichbarkeit bestätigt',
      type: 'boolean',
      group: 'contact',
      description: 'Unbestätigte Zeiten werden nicht angezeigt.',
      initialValue: false,
    }),
    defineField({
      name: 'emergencyServiceConfirmed',
      title: 'Notdienst bestätigt',
      type: 'boolean',
      group: 'service',
      description:
        'Nur aktivieren, wenn der Betrieb einen Notdienst tatsächlich anbietet. Ohne Bestätigung wird /notdienst/ nicht veröffentlicht.',
      initialValue: false,
    }),
    defineField({
      name: 'serviceAreaStatement',
      title: 'Aussage zum Einsatzgebiet',
      type: 'text',
      rows: 3,
      group: 'service',
      description: 'Kurzer, zutreffender Satz zum Einsatzgebiet, der im Fußbereich erscheint.',
    }),
    defineField({
      name: 'socialLinks',
      title: 'Profile',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({ name: 'label', title: 'Bezeichnung', type: 'string' }),
            defineField({ name: 'url', title: 'URL', type: 'url' }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'defaultMetaDescription',
      title: 'Standard-Meta-Beschreibung',
      type: 'text',
      rows: 3,
      group: 'seo',
    }),
    defineField({ name: 'defaultOgImage', title: 'Standard-Vorschaubild (Social Media)', type: 'imageWithRights', group: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Firmendaten' }) },
})

/** Singleton (document id "homePage"). The homepage targets "Rohrreinigung Nürnberg". */
export const homePage = defineType({
  name: 'homePage',
  title: 'Startseite',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'hero', title: 'Einstieg', default: true },
    { name: 'sections', title: 'Abschnitte' },
    { name: 'faq', title: 'Fragen' },
    { name: 'seo', title: 'SEO' },
    { name: 'workflow', title: 'Freigabe' },
  ],
  fields: [
    statusField('workflow'),
    seoTitleField(),
    metaDescriptionField(),
    defineField({ name: 'heroEyebrow', title: 'Dachzeile', type: 'string', group: 'hero' }),
    defineField({
      name: 'heroTitle',
      title: 'Hauptüberschrift (H1)',
      type: 'string',
      group: 'hero',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'heroIntro', title: 'Einleitung', type: 'text', rows: 3, group: 'hero', validation: (rule) => rule.required() }),
    defineField({
      name: 'heroPoints',
      title: 'Kurzpunkte',
      type: 'array',
      group: 'hero',
      of: [{ type: 'string' }],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: 'heroImage',
      title: 'Bild',
      type: 'imageWithRights',
      group: 'hero',
      description: 'Optional. Ohne freigegebenes Foto wird eine technische Illustration gezeigt.',
    }),
    defineField({
      name: 'highlights',
      title: 'Vorteile direkt unter dem Kopfbereich',
      type: 'array',
      group: 'hero',
      description:
        'Zwei oder drei kurze Aussagen. Nur, was der Betrieb wirklich leistet: keine Superlative („modernste“) und keine Garantien.',
      of: [{ type: 'trustPoint' }],
      validation: (rule) => rule.max(3),
    }),
    defineField({ name: 'servicesHeading', title: 'Leistungen – Überschrift', type: 'string', group: 'sections' }),
    defineField({ name: 'servicesIntro', title: 'Leistungen – Text', type: 'text', rows: 2, group: 'sections' }),
    defineField({ name: 'trustHeading', title: 'Arbeitsweise – Überschrift', type: 'string', group: 'sections' }),
    defineField({ name: 'trustIntro', title: 'Arbeitsweise – Text', type: 'text', rows: 2, group: 'sections' }),
    defineField({
      name: 'trustPoints',
      title: 'Arbeitsweise – Punkte',
      type: 'array',
      group: 'sections',
      description:
        'Der Abschnitt „Arbeitsweise“ wird zurzeit nicht auf der Startseite gezeigt (Entscheidung vom 03.12.2026); die Texte bleiben gespeichert. Nur nachprüfbare Aussagen, keine erfundenen Zertifikate, Bewertungen oder Jahreszahlen.',
      of: [{ type: 'trustPoint' }],
    }),
    defineField({ name: 'featuresHeading', title: 'Warum-Abschnitt – Überschrift', type: 'string', group: 'sections' }),
    defineField({ name: 'featuresIntro', title: 'Warum-Abschnitt – Text', type: 'text', rows: 2, group: 'sections' }),
    defineField({
      name: 'featureRows',
      title: 'Warum-Abschnitt – Zeilen',
      type: 'array',
      group: 'sections',
      of: [{ type: 'featureRow' }],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: 'reviewsHeading',
      title: 'Kundenbewertungen – Überschrift',
      type: 'string',
      group: 'sections',
      description: 'Der Abschnitt erscheint erst, wenn mindestens eine geprüfte Bewertung mit Einwilligung freigegeben ist.',
    }),
    defineField({ name: 'processHeading', title: 'Ablauf – Überschrift', type: 'string', group: 'sections' }),
    defineField({ name: 'processIntro', title: 'Ablauf – Text', type: 'text', rows: 2, group: 'sections' }),
    defineField({
      name: 'processSteps',
      title: 'Ablauf – Schritte',
      type: 'array',
      group: 'sections',
      description: 'Wird auch auf Leistungs- und Ortsseiten verwendet.',
      of: [{ type: 'processStep' }],
      validation: (rule) => rule.min(3).max(6),
    }),
    defineField({ name: 'areasHeading', title: 'Einsatzgebiete – Überschrift', type: 'string', group: 'sections' }),
    defineField({ name: 'areasIntro', title: 'Einsatzgebiete – Text', type: 'text', rows: 2, group: 'sections' }),
    defineField({
      name: 'featuredCities',
      title: 'Einsatzgebiete – Orte in der Vorschau',
      type: 'array',
      group: 'sections',
      description:
        'Wichtige Orte rund um Nürnberg für den Abschnitt „Nürnberg und Umgebung“ (max. 9, ideal sind 3, 6 oder 9). Gezeigt werden nur Orte mit veröffentlichter Ortsseite; die vollständige Liste steht unter /einsatzgebiete/.',
      of: [{ type: 'reference', to: [{ type: 'city' }], options: { filter: 'isPrimary != true' } }],
      validation: (rule) => rule.max(9).unique(),
    }),
    defineField({
      name: 'localPosts',
      title: 'Nürnberg vor Ort – Beiträge',
      type: 'array',
      group: 'sections',
      description:
        'Zwei Ratgeber-Beiträge über Nürnberg. Die Startseite zeigt sie als große Karten mit Foto, Titel und Kurzfassung; der ganze Text steht auf der Seite des Beitrags.',
      of: [{ type: 'reference', to: [{ type: 'blogPost' }] }],
      validation: (rule) => rule.max(2).unique(),
    }),
    defineField({ name: 'articlesHeading', title: 'Ratgeber – Überschrift', type: 'string', group: 'sections' }),
    defineField({
      name: 'featuredPosts',
      title: 'Ratgeber – ausgewählte Beiträge',
      type: 'array',
      group: 'sections',
      of: [{ type: 'reference', to: [{ type: 'blogPost' }] }],
      validation: (rule) => rule.max(3),
    }),
    defineField({ name: 'faqHeading', title: 'Fragen – Überschrift', type: 'string', group: 'faq' }),
    faqsField('faq'),
    defineField({ name: 'contactHeading', title: 'Kontakt – Überschrift', type: 'string', group: 'sections' }),
    defineField({ name: 'contactIntro', title: 'Kontakt – Text', type: 'text', rows: 2, group: 'sections' }),
  ],
  preview: { prepare: () => ({ title: 'Startseite' }) },
})
