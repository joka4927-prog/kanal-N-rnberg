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
    intro:
      'Diese Website soll Menschen im Großraum Nürnberg helfen, bei Problemen mit Rohren, Abflüssen und Kanälen schnell die richtige Unterstützung zu finden – mit verständlichen Informationen und ehrlichen Angaben.',
    seoTitle: 'Über uns – Rohrreinigung im Großraum Nürnberg',
    metaDescription:
      'Kanalreinigung Zentrale im Großraum Nürnberg: worum es uns geht, wie wir Ihre Anfrage bearbeiten und in welchen Orten wir im Einsatz sind.',
    body: pt(
      h2('Worum es uns geht'),
      p(
        'Eine verstopfte Leitung ist ärgerlich genug. Umso wichtiger ist, dass Sie schnell verstehen, was los ist, wie wir helfen und womit Sie rechnen können. Deshalb gilt auf dieser Website ein einfacher Grundsatz: Wir veröffentlichen nur Angaben, die stimmen – zu Leistungen, Einsatzgebieten, Erreichbarkeit und Kosten.',
      ),
      p(
        'Im Ratgeber erklären wir, was Sie bei einer Verstopfung selbst tun können und wann eine Fachfirma nötig ist. Auf den Leistungsseiten beschreiben wir, welche Verfahren es gibt und wofür sie geeignet sind.',
      ),
      h2('Wie Ihre Anfrage bearbeitet wird'),
      p(
        'Wenn Sie anrufen oder das Rückrufformular nutzen, wird zuerst geklärt, worum es geht und ob Ihr Einsatzort im Einsatzgebiet liegt. Danach besprechen wir das voraussichtliche Vorgehen und wie die Kosten berechnet werden. Erst wenn Sie einverstanden sind, wird ein Termin vereinbart.',
      ),
      h2('Angaben zum Unternehmen'),
      p('Firmenname, Anschrift und Kontaktdaten des Unternehmens finden Sie im Impressum.'),
      h2('Einsatzgebiet'),
      p(
        'Unser Einsatzgebiet umfasst Nürnberg und die Umgebung, unter anderem Fürth, Erlangen, Schwabach und Zirndorf. Auf der Seite „Einsatzgebiete“ finden Sie alle Orte mit Karte und einer eigenen Seite für jede Stadt und Gemeinde.',
      ),
    ),
  },
  {
    slug: 'kontakt',
    title: 'Kontakt',
    kind: 'contact',
    intro:
      'Rufen Sie an oder fordern Sie einen Rückruf an. Je genauer Sie Ihr Anliegen beschreiben, desto besser kann die Situation eingeschätzt werden.',
    seoTitle: 'Kontakt – Rückruf anfordern',
    metaDescription:
      'Kontakt für Rohr- und Kanalreinigung in Nürnberg und Umgebung: 24 h anrufen oder einen Rückruf anfordern und kurz das Problem schildern.',
    body: pt(
      h2('Diese Angaben helfen bei der Einschätzung'),
      ul([
        'Ort oder Postleitzahl des Einsatzortes',
        'Welche Abläufe betroffen sind – einer oder mehrere?',
        'Seit wann das Problem besteht und ob Wasser ausgetreten ist',
        'Ob bereits chemische Reiniger verwendet wurden',
        'Ob es eine Revisionsöffnung oder einen Kontrollschacht gibt',
      ]),
      h2('Bei akutem Rückstau'),
      p(
        'Wenn Abwasser im Keller austritt, rufen Sie unseren 24-h-Notdienst an und nutzen Sie bis zum Einsatz möglichst kein Wasser mehr im Haus. Hinweise zu Sofortmaßnahmen finden Sie im Ratgeber.',
      ),
    ),
  },
  ...legalPages,
]
