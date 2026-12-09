import { legalPages } from './legal'
import { h2, p, pt, ul, type Block } from './pt'

export interface PageSeed {
  slug: string
  title: string
  kind: 'company' | 'contact' | 'legal'
  intro?: string
  body: Block[]
  seoTitle: string
  metaDescription: string
}

export const pages: PageSeed[] = [
  {
    slug: 'ueber-uns',
    title: 'Über uns',
    kind: 'company',
    // Rewritten 2026-12-09 (owner: „rewrite the Über uns for Kanalreinigung Zentrale“): introduces the
    // company instead of the website. Only confirmed facts: own experienced Monteure, 24-h phone, the
    // service area; no prices, arrival times, years or staff numbers. The service area has its own block.
    intro:
      'Wir sind Kanalreinigung Zentrale, Ihr Team für Rohr- und Kanalreinigung in Nürnberg und Umgebung. Unsere eigenen Monteure machen verstopfte Abflüsse wieder frei, reinigen Kanäle und prüfen Leitungen mit der Kamera.',
    seoTitle: 'Über uns – Rohrreinigung im Großraum Nürnberg',
    metaDescription:
      'Kanalreinigung Zentrale im Großraum Nürnberg: worum es uns geht, wie wir Ihre Anfrage bearbeiten und in welchen Orten wir im Einsatz sind.',
    body: pt(
      h2('Wer wir sind'),
      p(
        'Wir kümmern uns um alles, was in Haus und Hof abfließen soll: Abflüsse in Küche und Bad, Fall- und Grundleitungen, Keller- und Hofabläufe. Wir arbeiten für Haushalte, Hausverwaltungen und Gewerbebetriebe in Nürnberg und in den Städten und Gemeinden der Umgebung.',
      ),
      p('Zu Ihnen kommen unsere eigenen, erfahrenen Monteure. Am Telefon erreichen Sie uns rund um die Uhr.'),
      h2('Wie wir arbeiten'),
      p(
        'Eine verstopfte Leitung ist ärgerlich genug. Deshalb sollen Sie bei uns schnell verstehen, was los ist, was wir tun und wie es weitergeht. Wir versprechen nur, was wir halten können.',
      ),
      p(
        'Wenn Sie anrufen, klären wir zuerst, was passiert ist und ob Ihr Einsatzort in unserem Einsatzgebiet liegt. Dann besprechen wir das Vorgehen und erklären, wovon der Preis abhängt. Erst wenn Sie einverstanden sind, vereinbaren wir den Einsatz.',
      ),
      p(
        'Im Ratgeber erklären wir, was Sie bei einer Verstopfung selbst tun können und wann Sie besser uns rufen. Auf den Leistungsseiten beschreiben wir unsere Verfahren und wofür sie geeignet sind.',
      ),
    ),
  },
  {
    slug: 'kontakt',
    title: 'Kontakt',
    kind: 'contact',
    // 2026-12-09 (owner: Kontakt like a reference page, in our style): the emergency advice moved into
    // the page's „Akuter Notfall?“ box (ContactPage.astro); the body keeps what to have ready for the call.
    intro:
      'Ob akute Verstopfung, geplante Kanalreinigung oder eine Frage zu den Kosten: Rufen Sie uns an und schildern Sie kurz Ihr Anliegen. Je genauer Sie es beschreiben, desto besser können wir die Situation einschätzen.',
    seoTitle: 'Kontakt – 24 h erreichbar',
    metaDescription:
      'Kontakt für Rohr- und Kanalreinigung in Nürnberg und Umgebung: Rufen Sie an, schildern Sie kurz das Problem. Wir sind 24 Stunden erreichbar.',
    body: pt(
      h2('Diese Angaben helfen bei der Einschätzung'),
      ul([
        'Ort oder Postleitzahl des Einsatzortes',
        'Welche Abläufe betroffen sind – einer oder mehrere?',
        'Seit wann das Problem besteht und ob Wasser ausgetreten ist',
        'Ob bereits chemische Reiniger verwendet wurden',
        'Ob es eine Revisionsöffnung oder einen Kontrollschacht gibt',
      ]),
    ),
  },
  ...legalPages,
]
