import { callout, faq, h3, ol, p, section, ul } from './pt'
import type { ServiceSeed } from './services'

/**
 * Regular cleaning for businesses and property managers; confirmed by the owner on 2026-12-04.
 * Only pipes: emptying grease separators and servicing backflow valves are NOT confirmed.
 * No prices, no fixed intervals, nothing about passing the costs on to tenants (disputed).
 * Search words (autocomplete 2026-12-04): „regelmäßige rohrreinigung“, „wartung abwasserleitungen“,
 * „wartungsvertrag rohrreinigung“.
 */
export const rohrwartung: ServiceSeed = {
  slug: 'rohrwartung',
  title: 'Wartung und Vorbeugung für Rohre und Abwasserleitungen',
  shortTitle: 'Rohrwartung',
  summary:
    'Regelmäßige Rohrreinigung für Gastronomie, Gewerbe und Hausverwaltungen: Wir reinigen die Leitungen, bevor etwas verstopft und der Betrieb stillsteht.',
  icon: 'calendar',
  heroTitle: 'Reinigen, bevor es verstopft',
  heroIntro:
    'Ein Abfluss verstopft selten von heute auf morgen. Fett, Kalk und Papier setzen sich über Wochen und Monate ab. Wer die Leitungen rechtzeitig reinigen lässt, bestimmt den Termin selbst, statt mitten im Betrieb vor einem vollen Waschbecken zu stehen.',
  symptoms: [
    'Dieselbe Leitung verstopft mehrmals im Jahr',
    'Aus Küche oder Betrieb gelangt viel Fett oder Schmutz ins Abwasser',
    'In einem Mehrfamilienhaus melden Mieter immer wieder Störungen',
    'Ein Ausfall von WC oder Küche würde den Betrieb lahmlegen',
  ],
  sections: [
    section(
      'Für wen sich regelmäßige Rohrreinigung lohnt',
      h3('Gastronomie und Großküchen'),
      p(
        'Fett fließt heiß in den Abfluss und wird im kühlen Rohr fest. Wir reinigen die Leitungen von der Spüle bis zum Fettabscheider und dahinter. Das Leeren des Abscheiders übernimmt ein Entsorgungsbetrieb.',
      ),
      h3('Hausverwaltungen und Vermieter'),
      p(
        'In einem Mehrfamilienhaus teilen sich viele Haushalte ein Fallrohr. Was oben hineingerät, kommt unten hoch. Werden Küchenstränge und Grundleitung geplant gereinigt, klingelt das Telefon seltener am Wochenende.',
      ),
      h3('Gewerbe, Praxen und öffentliche Toiletten'),
      p(
        'Wo viele Menschen dieselben Toiletten benutzen, bilden sich schneller Ablagerungen. Besonders hartnäckig ist [Urinstein](intern:post/urinstein-kalk-im-abflussrohr-entfernen).',
      ),
      h3('Eigentümer älterer Häuser'),
      p(
        'Wachsen Wurzeln in die Grundleitung oder fehlt ihr das Gefälle, kommt die Verstopfung wieder. Bis das Rohr repariert ist, hält eine regelmäßige Reinigung den Weg frei.',
      ),
    ),
    section(
      'So läuft die Wartung ab',
      ol([
        '**Bestand aufnehmen:** Sie sagen uns, welche Leitungen Ärger machen und seit wann. Ein Entwässerungsplan hilft, ist aber kein Muss.',
        '**Einmal gründlich reinigen:** Meist mit der [Hochdruckspülung](intern:service/hochdruckspuelung). Auf Wunsch zeigt die [Kamera](intern:service/kanalinspektion) danach, in welchem Zustand das Rohr ist.',
        '**Abstand festlegen:** Wie schnell sich die Leitung zusetzt, sehen wir beim nächsten Termin. Danach richtet sich, wie oft gereinigt wird.',
        '**Termine planen:** Wir stimmen sie mit Ihnen ab, damit Küche, Praxis oder Mieter möglichst wenig davon merken.',
      ]),
    ),
    section(
      'Wie oft sollte gereinigt werden?',
      p(
        'Eine Zahl, die für alle gilt, gibt es nicht. Eine Restaurantküche belastet ihre Leitung stärker als ein Büro mit zwei Toiletten. Entscheidend ist, was sich zwischen zwei Terminen ansammelt. Ist die Leitung fast sauber, darf der Abstand länger werden. Ist sie schon wieder halb zu, muss er kürzer sein.',
      ),
      callout(
        'tip',
        'Das hilft uns bei der Planung',
        'Nennen Sie uns die Art des Betriebs oder die Zahl der Wohnungen, die betroffenen Stränge und die letzten Verstopfungen. Dann können wir den Aufwand einschätzen und erklären, wie abgerechnet wird.',
      ),
    ),
    section(
      'Was Sie zwischen den Terminen tun können',
      ul([
        'Pfannen und Teller auswischen, bevor sie in die Spüle kommen.',
        'Siebe in Spülen, Duschen und Bodenabläufen einsetzen und leeren.',
        'In Toiletten einen Behälter für Hygieneartikel und Feuchttücher aufstellen.',
        'Selten benutzte Abläufe ab und zu mit Wasser füllen, damit sie nicht riechen.',
      ]),
      p(
        'Mehr Tipps für den Alltag stehen im Beitrag [Rohrverstopfung: Häufige Ursachen und Vorbeugung](intern:post/rohrverstopfung-haeufige-ursachen-und-vorbeugung).',
      ),
    ),
  ],
  faqs: [
    faq(
      'Brauche ich einen Wartungsvertrag für die Rohrreinigung?',
      'Das kommt auf Ihre Leitungen an. Nach der ersten Reinigung besprechen wir, ob feste Abstände sinnvoll sind oder ob ein einzelner Termin genügt.',
    ),
    faq(
      'Was kostet die regelmäßige Rohrreinigung?',
      'Der Aufwand hängt von der Zahl und Länge der Leitungen, vom Zugang und vom Abstand der Termine ab. Wir sehen uns das an und sagen Ihnen vorher, wie abgerechnet wird.',
    ),
    faq(
      'Ersetzt die Wartung die vorgeschriebene Prüfung der Abwasserleitung?',
      'Nein. Die Dichtheitsprüfung ist eine eigene Pflicht und richtet sich nach der Satzung Ihrer Gemeinde. Beides lässt sich aber gut verbinden, denn vor der Kamerabefahrung muss die Leitung ohnehin sauber sein.',
    ),
  ],
  related: ['hochdruckspuelung', 'kanalinspektion', 'rohrreinigung'],
  isEmergency: false,
  order: 55,
  seoTitle: 'Rohrwartung Nürnberg – regelmäßige Rohrreinigung',
  metaDescription:
    'Regelmäßige Rohrreinigung für Gastronomie, Gewerbe und Hausverwaltungen in Nürnberg: wie die Wartung abläuft und wie oft sie sinnvoll ist.',
  status: 'in_review',
}
