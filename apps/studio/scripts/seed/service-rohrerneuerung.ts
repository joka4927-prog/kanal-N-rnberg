import articlePhotos from './articlePhotos.json' with { type: 'json' }
import { photo } from './photos'
import { callout, faq, h3, ol, p, section, ul } from './pt'
import type { ServiceSeed } from './services'

/**
 * Draft, not to be approved before the owner confirms the entry in the Handwerksrolle:
 * laying and repairing pipes is part of the licensed Installateur- und Heizungsbauer trade
 * (HwO Anlage A no. 24); a pure „Rohr- und Kanalreiniger“ (Anlage B2) may only clean and
 * inspect. Source: Handwerkskammer Flensburg, Tätigkeitsverzeichnis Rohr- und Kanalreiniger.
 * Search demand: people type „Abwasserrohr erneuern/verlegen“, hardly „Rohrinstallation“.
 * Methods and service lives: Bayerisches Landesamt für Umwelt, UmweltWissen 110 (read 2026-12-03).
 *
 * 2026-12-10 (owner's Phase 3, approved for local preparation): the page targets „Rohrsanierung Nürnberg“ –
 * the same service the 24 town pages call „Rohrsanierung {Ort}“ (routing.ts maps the slug). Title, H1 and the
 * link label changed; URL, canonical and links stay. No new claims: which methods our own Monteure carry out
 * (Kurzliner, Schlauchliner/Inliner, grabenlose Verfahren, Neuverlegung im Graben) is NOT confirmed – the
 * methods section explains them as possibilities, it does not promise them. Open list: docs/seo/phase3-content.md.
 */
export const rohrerneuerung: ServiceSeed = {
  slug: 'abwasserrohre-erneuern',
  title: 'Rohrsanierung in Nürnberg und Umgebung',
  shortTitle: 'Rohrsanierung',
  summary:
    'Rohrinstallation für Abwasser: Beschädigte Leitungen im Haus und auf dem Grundstück werden repariert, ausgekleidet oder neu verlegt, je nachdem, was die Kamera zeigt.',
  icon: 'wrench',
  heroTitle: 'Abwasserrohr erneuern: reparieren, auskleiden oder neu verlegen',
  heroIntro:
    'Wenn Reinigen nicht mehr reicht, ist meist das Rohr selbst der Grund. Wir zeigen Ihnen die Schadstelle, erklären, welche Verfahren infrage kommen, und planen die Rohrinstallation so, dass möglichst wenig aufgegraben oder aufgestemmt werden muss.',
  symptoms: [
    'Dieselbe Leitung verstopft trotz Reinigung immer wieder',
    'Feuchte Stellen oder Geruch im Keller ohne erkennbare Ursache',
    'Abgesackte Platten im Hof oder auf der Einfahrt über der Leitung',
    'Bad, Küche oder Keller werden umgebaut und brauchen neue Anschlüsse',
  ],
  sections: [
    section(
      'Wann ein Abwasserrohr erneuert werden sollte',
      p(
        'Ein altes Rohr muss nicht ausgetauscht werden, nur weil es alt ist. Steinzeug hält sehr lange, wenn die Verbindungen dicht sind. Gusseisen wird innen mit den Jahren rau und kann durchrosten. Entscheidend ist der Zustand, und den zeigt die [Kamerainspektion](intern:service/kanalinspektion).',
      ),
      ul([
        '**Reinigen genügt,** wenn nur Ablagerungen den Weg versperren.',
        '**Reparieren genügt,** wenn eine einzelne Verbindung undicht oder ein kurzes Stück gerissen ist.',
        '**Auskleiden oder erneuern** ist sinnvoll, wenn sich Schäden über die ganze Strecke ziehen, das Gefälle nicht stimmt oder das Rohr eingebrochen ist.',
      ]),
      p(
        'Der beste Zeitpunkt ist vor einer anderen Baustelle. Wer zuerst das Bad fliest und danach die Leitung darunter öffnen muss, zahlt doppelt. Prüfen Sie die Rohre deshalb vor einem Umbau, vor dem Pflastern der Einfahrt und beim Kauf eines älteren Hauses.',
      ),
    ),
    section(
      'Welche Verfahren es gibt',
      p(
        'Reparieren, auskleiden oder neu verlegen: Alle drei Wege sind Rohrsanierung, bei Grundleitungen und Hausanschlüssen spricht man auch von Kanalsanierung. Das [Bayerische Landesamt für Umwelt](https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf) unterscheidet sie und nennt zur Orientierung, wie lange das Ergebnis üblicherweise hält.',
      ),
      h3('Reparatur einzelner Stellen'),
      p(
        'Ein kurzes Rohrstück wird ausgetauscht oder von innen mit einem Kurzliner abgedichtet. Das passt zu wenigen, kleinen Schäden. Nutzungsdauer: zwei bis 15 Jahre.',
      ),
      h3('Auskleiden ohne Graben'),
      p(
        'Beim Schlauchliner wird ein harzgetränkter Schlauch in die alte Leitung eingezogen und ausgehärtet. Danach liegt ein neues Rohr ohne Fugen im alten. Hof, Garten und Kellerboden bleiben in der Regel geschlossen. Nutzungsdauer: 25 bis 50 Jahre.',
      ),
      h3('Neu verlegen'),
      photo(articlePhotos['abwasserrohre-erneuern']),
      p(
        'Ist die Leitung eingestürzt, zu klein oder falsch verlegt, wird sie ersetzt. Das geschieht im offenen Graben oder, wo es möglich ist, entlang der Kellerdecke. Eine Leitung, die man sehen kann, lässt sich später leichter reinigen und prüfen. Nutzungsdauer: 50 bis 100 Jahre.',
      ),
    ),
    section(
      'So läuft eine Rohrerneuerung ab',
      ol([
        'Leitung reinigen und mit der Kamera befahren. Sie sehen die Aufnahmen und bekommen eine Einschätzung.',
        'Verlauf, Tiefe und Anschlüsse klären. Hilfreich ist der Entwässerungsplan aus Ihren Bauunterlagen oder vom Bauamt.',
        'Verfahren vergleichen und ein schriftliches Angebot erhalten, bevor etwas beauftragt wird.',
        'Mit der Gemeinde abstimmen, was angezeigt oder genehmigt werden muss. Das regelt die örtliche Entwässerungssatzung.',
        'Arbeiten ausführen. Während dieser Zeit können betroffene Abflüsse nicht benutzt werden, das planen wir vorher mit Ihnen.',
        'Leitung erneut mit der Kamera prüfen und nach Auskleiden oder Neuverlegung zusätzlich auf Dichtheit. Sie erhalten die Unterlagen für Ihre Hausakte.',
      ]),
      callout(
        'tip',
        'Gleich mitdenken',
        'Wenn ohnehin am Rohr gearbeitet wird, lässt sich oft auch ein fehlender Rückstauschutz oder ein Kontrollschacht nachrüsten. Das ist günstiger als eine zweite Baustelle.',
      ),
    ),
    section(
      'Wovon die Kosten abhängen',
      p('Preise pro Meter aus dem Internet helfen selten weiter, weil jede Leitung anders liegt. Diese Punkte bestimmen den Aufwand:'),
      ul([
        'Länge und Durchmesser der Leitung, Zahl der Abzweige und Bögen',
        'Tiefe im Boden und was darüber liegt: Rasen, Pflaster, Garage oder Kellerboden',
        'Verfahren: einzelne Reparatur, Schlauchliner oder Neuverlegung',
        'Wiederherstellung von Boden, Wand oder Hof nach der Arbeit',
        'Vorgaben der Gemeinde, zum Beispiel ein Kontrollschacht oder eine Dichtheitsprüfung',
      ]),
      p(
        'Deshalb steht am Anfang die Kamera. Erst mit den Aufnahmen lässt sich sagen, welches Verfahren passt und welche Arbeiten dazugehören. Danach erhalten Sie ein schriftliches Angebot, in dem jede Arbeit einzeln steht.',
      ),
      p('Rufen Sie uns an oder [fordern Sie einen Rückruf an](/kontakt/#rueckruf). Wir informieren Sie über Preis und Ablauf.'),
    ),
  ],
  faqs: [
    faq(
      'Was kostet es, ein Abwasserrohr zu erneuern?',
      'Das hängt vor allem von Länge, Tiefe und Verfahren ab. Eine einzelne undichte Verbindung ist deutlich weniger Aufwand als eine neue Grundleitung unter dem Kellerboden. Nach der Kamerainspektion bekommen Sie ein schriftliches Angebot, in dem die einzelnen Arbeiten stehen.',
    ),
    faq(
      'Welches Gefälle braucht ein Abwasserrohr?',
      'Als Richtwert gelten ein bis zwei Zentimeter pro Meter. Mit zu wenig Gefälle bleiben Feststoffe liegen. Anschlussleitungen ohne eigene Belüftung brauchen mindestens ein Prozent. Die genauen Werte richten sich nach Durchmesser und Lage der Leitung und stehen in der DIN 1986-100.',
    ),
    faq(
      'Muss für neue Abwasserrohre gegraben werden?',
      'Nicht immer. Ist das alte Rohr noch stabil, kann es von innen ausgekleidet werden. Gegraben wird, wenn die Leitung eingebrochen ist, das Gefälle nicht stimmt oder ein neuer Verlauf nötig ist. Im Haus lassen sich Leitungen oft unter der Kellerdecke neu führen.',
    ),
    faq(
      'Brauche ich für die Erneuerung eine Genehmigung der Stadt?',
      'Viele Entwässerungssatzungen verlangen, dass Änderungen an der Grundstücksentwässerung vorher angezeigt oder genehmigt werden, besonders am Anschluss zum Straßenkanal. Fragen Sie beim Tiefbauamt oder Entwässerungsbetrieb nach. Wir sagen Ihnen, welche Unterlagen dafür üblich sind.',
    ),
  ],
  related: ['kanalinspektion', 'kanalreinigung', 'rohrreinigung'],
  isEmergency: false,
  order: 45,
  seoTitle: 'Rohrsanierung Nürnberg – Abwasserrohre fachgerecht sanieren',
  metaDescription:
    'Rohrsanierung in Nürnberg: Rohr undicht oder gerissen? Wir zeigen den Schaden per Kamera und erklären, was passt. Jetzt anrufen!',
  status: 'in_review',
}
