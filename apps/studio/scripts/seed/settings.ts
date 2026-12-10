import { faq, key, ref, type Block } from './pt'
import { townAdditions } from './townResearch'

/**
 * Business identity stays EMPTY on purpose: brand, legal name, phone, e-mail,
 * address and opening hours are only entered once the business confirms them.
 * The website shows "[COMPANY_NAME]" and blocks production builds until then.
 */
export const siteSettings = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  brandName: '',
  // Operator of Kanalreinigung Zentrale (owner, 2026-12-10; before: MEDIA MARKETING LIMITED).
  legalName: 'Zentral Rohr & Kanalreinigung',
  // Footer line „© {Jahr} Zentral Rohr & Kanalreinigung – All Rights Reserved“ (owner, 2026-12-10).
  copyrightHolder: 'Zentral Rohr & Kanalreinigung',
  businessModel: 'direct',
  // Office in Nürnberg (owner, 2026-12-09). Shown on the indexed site only after the owner confirms the
  // contractual right to use it (Studio: „Anschrift bestätigt“) – never set that on the owner's behalf.
  address: { street: 'Katzwanger Straße 150', postalCode: '90461', city: 'Nürnberg' },
  addressVerified: false,
  openingHours: [],
  openingHoursVerified: false,
  emergencyServiceConfirmed: true,
  serviceAreaStatement: 'Einsatzgebiet: Nürnberg und umliegende Städte und Gemeinden, darunter Fürth, Erlangen und Schwabach.',
  socialLinks: [],
  defaultMetaDescription:
    'Rohrreinigung, Abflussreinigung, Kanalreinigung und Kanalinspektion in Nürnberg und Umgebung – verständlich erklärt, mit klarem Ablauf und transparenter Kostenklärung.',
}

const trustPoint = (title: string, text: string, icon: string): Block => ({ _type: 'trustPoint', _key: key(), title, text, icon })
const step = (title: string, text: string): Block => ({ _type: 'processStep', _key: key(), title, text })

/** The largest nearby towns, previewed on the homepage (sorted by population there); the full list lives on /einsatzgebiete/. */
export const FEATURED_CITY_SLUGS = [
  'fuerth',
  'erlangen',
  'schwabach',
  'forchheim',
  'zirndorf',
  'lauf-an-der-pegnitz',
  'roth',
  'herzogenaurach',
]

export function homePage(featuredPostIds: string[], featuredCityIds: string[] = [], localPostIds: string[] = []) {
  const local = townAdditions('nuernberg')
  return {
    _id: 'homePage',
    _type: 'homePage',
    status: 'in_review',
    featuresHeading: 'Warum Eigentümer in Nürnberg auf uns setzen',
    featuresIntro: 'Technischer Service mit Klarheit in jedem Schritt – vom ersten Anruf bis zur Rechnung.',
    featureRows: [
      {
        _key: 'feature-technik',
        _type: 'featureRow',
        title: 'Professionelle Technik, nachvollziehbare Ergebnisse',
        text: 'Wir arbeiten mit Hochdruckspülgeräten und Kanalkameras, die für Leitungen in Wohn- und Gewerbegebäuden geeignet sind. Welche Technik zum Einsatz kommt, richtet sich nach Leitung und Ursache.',
        points: ['Hochdruckspülung', 'Kamerainspektion (TV-Kamera)', 'Geeignet für Altbauten'],
        visual: 'equipment',
      },
      {
        _key: 'feature-kosten',
        _type: 'featureRow',
        title: 'Klare Kommunikation und transparente Kosten',
        text: 'Bevor die Arbeit beginnt, erklären wir den Ablauf, die wahrscheinliche Ursache und wie die Kosten berechnet werden – damit es keine Überraschungen gibt.',
        points: ['Ablauf vorab erklärt', 'Nachvollziehbares Angebot', 'Klare Abrechnungsgrundlage'],
        visual: 'pricing',
      },
      {
        _key: 'feature-region',
        _type: 'featureRow',
        title: 'Im Großraum Nürnberg unterwegs',
        text: 'Für Eigentümer, Vermieter und Hausverwaltungen in Nürnberg und Umgebung. Welche Orte wir anfahren, steht jeweils auf der Seite des Ortes.',
        points: ['Nürnberg und Umgebung', 'Vermieter willkommen', 'Für Hausverwaltungen'],
        visual: 'region',
      },
    ],
    reviewsHeading: 'Was Kundinnen und Kunden aus Nürnberg sagen',
    seoTitle: 'Rohrreinigung Nürnberg – Notdienst',
    metaDescription:
      'Rohrreinigung in Nürnberg: Abfluss, WC oder Kanal verstopft? 24-h-Notdienst mit Spirale, Hochdruck und Kamera, Kosten vorab. Jetzt anrufen!',
    heroEyebrow: 'Rohr- und Kanalreinigung im Großraum Nürnberg',
    heroTitle: 'Rohrreinigung in Nürnberg und Umgebung',
    heroIntro:
      'Professionelle Unterstützung bei verstopften Rohren, Abflüssen und Kanalproblemen. Wir besprechen mit Ihnen zuerst die Situation vor Ort und klären Vorgehen und Kosten, bevor gearbeitet wird.',
    heroPoints: [
      '24-h-Notdienst: in dringenden Fällen rund um die Uhr erreichbar',
      'Mechanische Reinigung statt aggressiver Chemie',
      'Vorgehen und Kosten werden vor Beginn erklärt',
      'Kamerainspektion bei wiederkehrenden Problemen',
    ],
    // Owner's three phrases (2026-12-04) without „modernstes“ and „ohne Schäden“, which nobody can prove.
    highlights: [
      trustPoint(
        'Modernes Equipment',
        'Mit Spezialwerkzeug, Hochdruck und Kamera lösen wir auch hartnäckige Verstopfungen: schnell, sauber und ohne unnötiges Aufgraben.',
        'wrench',
      ),
      trustPoint(
        'Erfahrene Monteure',
        'Unsere Techniker arbeiten präzise, erklären Ihnen jeden Schritt und hinterlassen Ihre Räume sauber.',
        'user',
      ),
      trustPoint(
        '24/7 persönlicher Service',
        'Sie sprechen direkt mit einem Fachmann. Keine Warteschleife, keine Umwege, rund um die Uhr.',
        'phone',
      ),
    ],
    servicesHeading: 'Leistungen rund um Rohr, Abfluss und Kanal',
    servicesIntro:
      'Vom verstopften Waschbecken bis zur Grundleitung unter dem Haus: Hier finden Sie die wichtigsten Leistungen und was dabei jeweils passiert.',
    trustHeading: 'So arbeiten wir',
    trustIntro:
      'Keine erfundenen Siegel und keine Versprechen, die niemand halten kann – sondern ein nachvollziehbarer Ablauf, auf den Sie sich verlassen können.',
    trustPoints: [
      trustPoint(
        'Klare Kommunikation',
        'Sie erfahren in verständlichen Worten, was vermutlich die Ursache ist und welche Schritte als Nächstes sinnvoll sind.',
        'chat',
      ),
      trustPoint(
        'Transparenter Ablauf',
        'Bevor gearbeitet wird, wird besprochen, welche Arbeiten geplant sind. Zusätzliche Arbeiten erfolgen nur nach Ihrer Zustimmung.',
        'document',
      ),
      trustPoint(
        'Passende Technik',
        'Spirale, Hochdruckspülung, Fräse oder Kamera: Welche Technik zum Einsatz kommt, richtet sich nach Leitung und Ursache – und wird Ihnen erklärt.',
        'wrench',
      ),
      trustPoint(
        'Klar umrissenes Einsatzgebiet',
        'Wir arbeiten in Nürnberg und in den Städten und Gemeinden der Umgebung. Auf den Ortsseiten lesen Sie, wer dort für den Kanal zuständig ist und welche Regeln für Eigentümer gelten.',
        'map',
      ),
      trustPoint(
        'Erreichbar über mehrere Wege',
        'Per Telefon oder mit dem Rückrufformular. In dringenden Fällen ist unser Notdienst 24 Stunden am Tag telefonisch erreichbar.',
        'phone',
      ),
      trustPoint(
        'Kosten nachvollziehbar',
        'Sie erfahren vorab, wie abgerechnet wird – etwa nach Anfahrt, Arbeitszeit und eingesetzten Geräten – und erhalten eine Rechnung mit Einzelpositionen.',
        'euro',
      ),
    ],
    processHeading: 'Ablauf in vier Schritten',
    processIntro: 'Vom ersten Kontakt bis zur freien Leitung – so läuft ein Einsatz ab.',
    processSteps: [
      step(
        'Anfrage stellen',
        'Rufen Sie an oder nutzen Sie das Rückrufformular. Ein paar Angaben zu Problem und Einsatzort genügen für den Anfang.',
      ),
      step(
        'Problem und Einsatzort besprechen',
        'Im Gespräch wird geklärt, was genau passiert ist, welche Abläufe betroffen sind und ob Ihr Ort im Einsatzgebiet liegt.',
      ),
      step(
        'Vorgehen und Kosten klären',
        'Sie erfahren, welches Verfahren voraussichtlich nötig ist und wie die Kosten berechnet werden – bevor ein Auftrag erteilt wird.',
      ),
      step(
        'Durchführung der Arbeiten',
        'Die Arbeiten werden von einer Fachkraft für Rohr- und Kanalreinigung ausgeführt. Am Ende erfahren Sie, was die Ursache war und wie Sie vorbeugen können.',
      ),
    ],
    areasHeading: 'Einsatzgebiete im Großraum Nürnberg',
    areasIntro:
      'Außer in Nürnberg sind wir in Fürth, Erlangen, Schwabach und weiteren Städten und Gemeinden der Metropolregion im Einsatz. In der vollständigen Übersicht mit Karte finden Sie die Seite für Ihren Ort.',
    articlesHeading: 'Tipps & Ratgeber rund um die Rohrreinigung',
    featuredPosts: featuredPostIds.map((id) => ({ _type: 'reference', _ref: id, _key: key() })),
    featuredCities: featuredCityIds.map((id) => ({ _type: 'reference', _ref: id, _key: key() })),
    faqHeading: 'Häufige Fragen zur Rohrreinigung in Nürnberg',
    faqs: [
      faq(
        'Was sollte ich tun, wenn mein Abfluss verstopft ist?',
        'Ist nur ein Abfluss betroffen, helfen oft eine Saugglocke oder das Reinigen des Siphons. Verzichten Sie auf chemische Abflussreiniger. Sind mehrere Abläufe betroffen oder tritt Wasser im Keller aus, nutzen Sie möglichst kein Wasser mehr und holen Sie fachliche Hilfe.',
      ),
      faq(
        'Wann brauche ich eine Fachfirma?',
        'Wenn eigene Versuche mit Saugglocke und Siphonreinigung nicht helfen, mehrere Abläufe gleichzeitig betroffen sind, Wasser zurückdrückt oder die Verstopfung immer wiederkommt. Dann sitzt die Ursache meist tiefer in der Leitung.',
      ),
      faq(
        'Wie wird entschieden, welches Reinigungsverfahren eingesetzt wird?',
        'Entscheidend sind Lage und Art der Verstopfung, Durchmesser und Material der Leitung. Haare und Seifenreste im Waschtisch lassen sich mit der Spirale lösen, Fett und Sand in längeren Leitungen eher mit Hochdruck, harte Verkrustungen und Wurzeln mit einer Fräse.',
      ),
      faq(
        'Wovon hängt der Preis einer Rohrreinigung ab?',
        'Vor allem von Art und Lage der Verstopfung, der benötigten Technik, der Arbeitszeit, der Anfahrt und dem Zeitpunkt des Einsatzes. Feste Pauschalpreise nennen wir nicht, weil jeder Einsatz anders ist – Sie erfahren aber vor Beginn, wie abgerechnet wird.',
      ),
      faq(
        'Wie kann ich einen Termin anfragen?',
        'Telefonisch oder über das Rückrufformular auf dieser Website. Nennen Sie Ihren Ort oder Ihre Postleitzahl und beschreiben Sie kurz, welcher Ablauf betroffen ist. Dann können wir Ihre Anfrage direkt einordnen.',
      ),
      faq(
        'Welche Informationen sollte ich vor dem Anruf bereithalten?',
        'Hilfreich sind die Adresse des Einsatzortes, welche Abläufe betroffen sind, seit wann das Problem besteht, ob bereits Wasser ausgetreten ist und ob Sie chemische Reiniger verwendet haben. Wenn bekannt, auch die Lage von Revisionsöffnungen oder einem Kontrollschacht.',
      ),
      ...(local?.faqs ?? []),
    ],
    localPosts: localPostIds.map((id) => ref(id)),
    contactHeading: 'Rückruf anfordern',
    contactIntro:
      'Beschreiben Sie kurz Ihr Anliegen und Ihren Einsatzort. Wir melden uns mit einer Einschätzung und klären, ob und wann eine Hilfe möglich ist.',
  }
}
