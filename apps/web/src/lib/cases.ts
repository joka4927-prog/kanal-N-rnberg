import { emergencyLink, serviceDetailLabel, type FaqItem, type InternalLink, type SiteModel } from '@nsp/domain'
import caseNotes from './caseNotes.json'

/**
 * „Ihr Fall“ on the town pages: what people type into Google, and how we help.
 * The wording follows the German autocomplete research of 2026-12-03
 * (docs/seo/keyword-research.md). Each phrase appears once and without the town name:
 * lists that repeat keyword + town are keyword stuffing (Google spam policies).
 * Methods match the service texts; no prices, arrival times or request numbers.
 *
 * Four cases carry a local note per town (owner, 2026-12-09: localise the short answers where it
 * means something): the town's water hardness, its Rückstau rule, who looks after which part of the
 * house connection, and its inspection rule. Each note rests on quoted facts of the town research
 * (`caseNotes.json`, fact ids from `apps/studio/scripts/seed/cityServices/{town}.json` and
 * `townResearch.json`) and shows its sources. No fitting fact → no note. Re-check once a year with
 * the research (hardness, Satzung versions).
 */
export type NoteKey = 'kalk' | 'rueckstau' | 'kanal' | 'dichtheit'
export interface LocalNote {
  text: string
  sources: { source: string; url: string }[]
}
const NOTES: Readonly<Record<string, Partial<Record<NoteKey, LocalNote>>>> = caseNotes.towns

/** The local note of a case in a town, if the research supports one. */
export function localNote(citySlug: string | undefined, key: NoteKey | undefined): LocalNote | undefined {
  return citySlug && key ? NOTES[citySlug]?.[key] : undefined
}

type Target = { service: string } | { post: string } | { emergency: true } | { anchor: string; label: string }
interface CaseSeed {
  title: string
  text: string
  target: Target
  note?: NoteKey
}

const GROUPS: { heading: string; cases: CaseSeed[] }[] = [
  {
    heading: 'Reinigung und Notdienst',
    cases: [
      {
        title: 'Abfluss verstopft',
        text: 'Wir entfernen Haare, Seife und Fett mechanisch, vom Siphon bis zur Anschlussleitung.',
        target: { service: 'abflussreinigung' },
      },
      {
        title: 'Rohr verstopft',
        text: 'Stauen sich mehrere Abläufe, sitzt es tiefer. Wir lösen das Hindernis mit Spirale, Hochdruck oder Fräse.',
        target: { service: 'rohrreinigung' },
      },
      {
        title: 'Kanal verstopft',
        text: 'Wir spülen die Leitung unter Haus und Grundstück mit Hochdruck frei.',
        target: { service: 'kanalreinigung' },
        note: 'kanal',
      },
      {
        title: 'Notdienst rund um die Uhr',
        text: 'Läuft Abwasser aus, rufen Sie an. Sie erreichen uns 24 Stunden am Tag.',
        target: { emergency: true },
      },
    ],
  },
  {
    heading: 'Typische Anlässe',
    cases: [
      {
        title: 'Toilette verstopft',
        text: 'Spülen Sie nicht weiter. Wir arbeiten durch die Schüssel oder über eine Revisionsöffnung. Ausbauen müssen wir die Toilette nur selten.',
        target: { service: 'wc-verstopfung' },
      },
      {
        title: 'Wasser kommt aus dem Abfluss hoch',
        text: 'Drehen Sie das Wasser ab. Wir klären, ob Ihre Leitung zu ist oder der Straßenkanal zurückdrückt.',
        target: { post: 'wasser-kommt-aus-dem-abfluss-hoch-rueckstau' },
        note: 'rueckstau',
      },
      {
        title: 'Abfluss stinkt oder gluckert',
        text: 'Oft ist der Siphon ausgetrocknet. Wird das Rohr dahinter enger, hilft eine Reinigung.',
        target: { post: 'abfluss-gluckert-oder-stinkt' },
      },
      {
        title: 'Urinstein und Kalk im Rohr',
        text: 'Kein Reiniger löst die harte Kruste. Wir fräsen sie ab und spülen die Leitung.',
        target: { post: 'urinstein-kalk-im-abflussrohr-entfernen' },
        note: 'kalk',
      },
      {
        title: 'Rohrreinigung Kosten',
        text: 'Wie abgerechnet wird, erfahren Sie vor Beginn der Arbeit.',
        target: { anchor: '#kosten', label: 'Wovon der Preis abhängt' },
      },
    ],
  },
  {
    heading: 'Kamera, Spülung und Prüfung',
    cases: [
      {
        title: 'Kanal-TV-Untersuchung',
        text: 'Auch Kanalinspektion oder Kamerabefahrung genannt: Die Kamera zeigt Risse, Wurzeln und Ablagerungen.',
        target: { service: 'kanalinspektion' },
      },
      {
        title: 'Hochdruckspülung',
        text: 'Eine Düse spült Fett, Sand und Schlamm heraus und reinigt die ganze Rohrwand.',
        target: { service: 'hochdruckspuelung' },
      },
      {
        title: 'Wurzeln im Abwasserrohr',
        text: 'Wir fräsen sie heraus und sehen mit der Kamera nach, wo sie hineinwachsen.',
        target: { post: 'wurzeln-im-abwasserrohr' },
      },
      {
        title: 'Dichtheitsprüfung',
        text: 'Wir reinigen und filmen die Leitung. Welche Frist wo gilt, steht im Ratgeber.',
        target: { post: 'dichtheitspruefung-abwasserleitung-fristen-nuernberg' },
        note: 'dichtheit',
      },
      {
        title: 'Regelmäßige Wartung',
        text: 'Für Gastronomie, Gewerbe und Hausverwaltungen: Wir reinigen, bevor etwas verstopft.',
        target: { service: 'rohrwartung' },
      },
    ],
  },
]

/**
 * Questions with the strongest autocomplete signal that no town page answers itself. Kept to
 * four short ones: this text is the same on all town pages, and each page should stay
 * clearly more than half its own text (measured 2026-12-03).
 */
export const SEARCHED_QUESTIONS: FaqItem[] = [
  {
    question: 'Abfluss verstopft: Helfen Cola, Backpulver oder Essig?',
    answer: 'Höchstens bei frischem, leichtem Belag. Einen Pfropfen aus Haaren oder Fett lösen sie in aller Regel nicht.',
  },
  {
    question: 'Abfluss verstopft und nichts hilft: Was jetzt?',
    answer: 'Mischen Sie keine Reiniger. Meist sitzt es tiefer, als Hausmittel reichen. Sagen Sie uns, was Sie schon versucht haben.',
  },
  {
    question: 'Toilette verstopft: Was tun ohne Pümpel?',
    answer:
      'Warten Sie, bis das Wasser sinkt. Gießen Sie dann einen Eimer warmes, nicht kochendes Wasser mit etwas Spülmittel zügig hinein.',
  },
  {
    question: 'Warum stinkt der Abfluss im Bad?',
    answer: 'Meist ist der Siphon leer oder voller Haare und Seife. Lassen Sie Wasser laufen und reinigen Sie das Sieb.',
  },
]

export interface Case {
  title: string
  text: string
  link: InternalLink
  /** Local addition for the town of the page, shown after the general answer. */
  note?: LocalNote
}
export interface CaseGroup {
  heading: string
  cases: Case[]
}

function resolve(site: SiteModel, target: Target): InternalLink | undefined {
  if ('anchor' in target) return { href: target.anchor, label: target.label }
  if ('emergency' in target) {
    const href = emergencyLink(site)?.href
    return href && site.emergencyService ? { href, label: serviceDetailLabel(site.emergencyService) } : undefined
  }
  if ('service' in target) {
    const service = site.services.find((s) => s.slug === target.service)
    const href = service && site.serviceHref(service.id)
    return service && href ? { href, label: serviceDetailLabel(service) } : undefined
  }
  const post = site.posts.find((p) => p.slug === target.post)
  const href = post && site.postHref(post.id)
  return post && href ? { href, label: post.title } : undefined
}

/** Only cases whose service or article is part of this build; empty groups disappear. With a town, cases get its local notes. */
export function caseGroups(site: SiteModel, citySlug?: string): CaseGroup[] {
  return GROUPS.map(({ heading, cases }) => ({
    heading,
    cases: cases.flatMap(({ title, text, target, note: key }) => {
      const link = resolve(site, target)
      const note = localNote(citySlug, key)
      return link ? [{ title, text, link, ...(note && { note }) }] : []
    }),
  })).filter((group) => group.cases.length > 0)
}
