import { callout, faq, ol, p, section, ul } from './pt'
import type { ServiceSeed } from './services'

/**
 * Own page because people search for it (autocomplete 2026-12-04: „hochdruckspülung kosten“,
 * „kanalspülung in der nähe“, „kanal spülen firma“, „abwasserleitung spülen wie oft“).
 * It explains the method; the page „Kanalreinigung“ explains the pipes outside the house.
 * The owner confirmed the service on 2026-12-04. No prices, no fixed intervals.
 */
export const hochdruckspuelung: ServiceSeed = {
  slug: 'hochdruckspuelung',
  title: 'Hochdruckspülung für Rohre und Kanäle',
  shortTitle: 'Hochdruckspülung',
  summary:
    'Eine Düse spült Fett, Sand und Schlamm mit Wasserdruck aus der Leitung. So wird die ganze Rohrwand sauber, vom Fallrohr bis zum Hausanschluss.',
  icon: 'jet',
  heroTitle: 'Rohr oder Kanal spülen lassen: sauber bis an die Rohrwand',
  heroIntro:
    'Eine Spirale bohrt einen Weg durch den Pfropfen. Die Hochdruckspülung holt auch den Belag heraus, an dem sich der nächste bilden würde. Sie arbeitet nur mit Wasser, ganz ohne Chemie.',
  symptoms: [
    'Das Wasser läuft nach jeder Reinigung schon bald wieder langsamer ab',
    'Fett, Sand oder Schlamm haben sich in der Leitung abgesetzt',
    'Mehrere Abläufe im Haus gluckern oder stauen sich',
    'Vor einer Kamerabefahrung oder Dichtheitsprüfung muss die Leitung sauber sein',
  ],
  sections: [
    section(
      'So funktioniert die Hochdruckspülung',
      ol([
        'Wir öffnen einen Zugang, zum Beispiel die Reinigungsöffnung im Keller oder den Schacht im Hof.',
        'Ein Schlauch mit einer Düse wird in die Leitung geführt. Der Wasserdruck zieht die Düse von selbst vorwärts.',
        'Beim Zurückziehen spült sie den gelösten Schmutz zum Schacht. Dort wird er herausgeholt.',
        'Wir testen den Ablauf. Ist die Ursache noch unklar, sehen wir mit der [Kamera](intern:service/kanalinspektion) nach.',
      ]),
      callout(
        'tip',
        'Kanalspülung, Rohrspülung, Hochdruckspülung',
        'Gemeint ist dasselbe Verfahren. Kanalspülung heißt es meist bei Grundleitung und Hausanschluss, Rohrspülung bei den Leitungen im Haus.',
      ),
    ),
    section(
      'Hochdruck, Spirale oder Fräse: was passt?',
      ul([
        '**Hochdruck** löst Fett, Sand, Schlamm und weiche Beläge. Er ist die erste Wahl bei längeren Leitungen, etwa bei der [Kanalreinigung](intern:service/kanalreinigung) unter Haus und Hof.',
        '**Die Spirale** passt zu Haaren und Papier in kurzen, engen Leitungen. Damit arbeiten wir oft bei der [Abflussreinigung](intern:service/abflussreinigung).',
        '**Die Fräse** trägt ab, was festgewachsen ist: Wurzeln, Kalk und [Urinstein](intern:post/urinstein-kalk-im-abflussrohr-entfernen). Danach wird die Leitung gespült.',
      ]),
      p(
        'Druck, Wassermenge und Düse stellen wir auf Material und Zustand der Leitung ein. Bei alten oder beschädigten Rohren sehen wir zuerst mit der Kamera nach, ob sie eine Spülung vertragen.',
      ),
    ),
    section(
      'Abwasserleitung selbst spülen: wann das reicht',
      p(
        'Für Hochdruckreiniger gibt es Schläuche zur Rohrreinigung. Bei kurzen, gut zugänglichen Stücken im Freien kann das genügen, zum Beispiel beim Hofablauf. Im Haus raten wir davon ab. Der Schlauch kann in einem Bogen stecken bleiben, und hinter einem festen Pfropfen steigt das Wasser im nächsten Ablauf hoch.',
      ),
      p(
        'Rufen Sie uns an, wenn mehrere Abläufe betroffen sind, wenn die Leitung unter dem Haus liegt oder wenn es nach dem Spülen schnell wieder langsamer abläuft. Steht schon Abwasser im Raum, ist der [Notdienst](intern:service/notdienst) der richtige Weg.',
      ),
    ),
    section(
      'Was kostet eine Hochdruckspülung?',
      p('Einen Preis nennen wir hier nicht, weil jede Leitung anders ist. Diese Punkte entscheiden über den Aufwand:'),
      ul([
        'Länge und Durchmesser der Leitung',
        'Ob es einen Schacht oder eine Reinigungsöffnung gibt und wie gut man herankommt',
        'Was sich abgesetzt hat und wie fest es sitzt',
        'Ob danach eine Kamerabefahrung gewünscht ist',
      ]),
      p(
        'Wie abgerechnet wird, besprechen wir mit Ihnen, bevor wir anfangen. Mehr dazu steht im Beitrag [Was kostet eine professionelle Rohrreinigung?](intern:post/was-kostet-eine-professionelle-rohrreinigung)',
      ),
    ),
  ],
  faqs: [
    faq(
      'Wie oft sollte man die Abwasserleitung spülen lassen?',
      'Für Wohnhäuser gibt es keinen festen Abstand. Läuft alles gut ab, muss nicht vorsorglich gespült werden. Sinnvoll ist es, wenn sich eine Leitung immer wieder zusetzt, vor einer Kamerabefahrung und in Betrieben mit viel Fett im Abwasser.',
    ),
    faq(
      'Kann eine Hochdruckspülung alte Rohre beschädigen?',
      'Intakte Rohre halten eine richtig eingestellte Spülung aus. Bei Rissen, Scherben oder stark verrosteten Leitungen ist Vorsicht nötig. Nennen Sie uns deshalb das ungefähre Baujahr. Im Zweifel fährt zuerst die Kamera durch.',
    ),
    faq(
      'Was muss ich vor der Spülung vorbereiten?',
      'Machen Sie den Schacht und die Reinigungsöffnung frei. Lassen Sie während der Arbeit kein Wasser laufen und klappen Sie die WC-Deckel zu, denn in der Leitung entsteht Druck. In einem Mehrfamilienhaus sollten alle Parteien Bescheid wissen.',
    ),
  ],
  related: ['kanalreinigung', 'rohrreinigung', 'rohrwartung'],
  isEmergency: false,
  order: 35,
  seoTitle: 'Hochdruckspülung Nürnberg – Rohr & Kanal spülen',
  metaDescription:
    'Hochdruckspülung für Rohr und Kanal: wie sie funktioniert, wann sie besser hilft als die Spirale und wovon die Kosten abhängen. Ohne Chemie.',
  status: 'in_review',
}
