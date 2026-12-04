import type { PostSeed } from './blog'
import { callout, h2, ol, p, pt, source, ul } from './pt'

/**
 * Search demand (autocomplete 2026-12-04): „urinstein im abflussrohr entfernen“,
 * „kalk im abflussrohr entfernen“. Water hardness: townResearch.json (facts with quote and
 * URL per town); check the figures once a year.
 */
export const urinstein: PostSeed = {
  slug: 'urinstein-kalk-im-abflussrohr-entfernen',
  title: 'Urinstein und Kalk im Abflussrohr entfernen',
  excerpt:
    'Die Toilette spült immer schwächer, und kein Reiniger hilft? Dann wächst das Rohr dahinter oft langsam zu. Woran Sie Urinstein und Kalk erkennen, was Sie selbst lösen können und wie wir die harte Kruste entfernen.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-12-04T08:00:00Z',
  serviceSlugs: ['rohrreinigung', 'wc-verstopfung', 'hochdruckspuelung'],
  citySlugs: [],
  seoTitle: 'Urinstein im Abflussrohr entfernen – auch Kalk',
  metaDescription:
    'Urinstein und Kalk im Abflussrohr entfernen: Anzeichen, was Zitronensäure schafft und wie Fräse und Hochdruck die harte Kruste lösen.',
  body: pt(
    p(
      'Haare und Papier verstopfen ein Rohr an einem Tag. Urinstein und Kalk brauchen Jahre. Sie bilden eine harte Schicht an der Rohrwand, bis der Durchgang so eng ist, dass schon etwas Papier genügt. Deshalb kommt die Verstopfung immer wieder, obwohl Sie alles richtig machen.',
    ),
    h2('Wie Urinstein und Kalk ins Rohr kommen'),
    p(
      'Urinstein entsteht, wenn sich Bestandteile des Urins mit dem Kalk aus dem Spülwasser verbinden. Er ist gelb bis braun, sehr hart und sitzt gern direkt hinter der Toilette. In Dusche und Waschbecken bildet Kalk zusammen mit Seife einen grauen Belag, an dem Haare hängen bleiben.',
    ),
    p(
      'Je härter das Wasser, desto schneller geht es. In [Forchheim](intern:city/forchheim) hat das Trinkwasser rund 22 °dH, in [Zirndorf](intern:city/zirndorf) je nach Gebiet 16,5 bis 21,4 °dH. In Nürnberg sind es 9,5 bis 13,6 °dH, in [Feucht](intern:city/feucht) nur 4,9 °dH. Dort ist Kalk selten der Hauptgrund.',
    ),
    h2('Daran erkennen Sie es'),
    ul([
      'Die Spülung zieht über Monate immer schwächer ab.',
      'Es riecht nach Urin, obwohl die Toilette geputzt ist.',
      'Am Rand und im Knick der Schüssel sitzen braune, raue Stellen.',
      'Die Toilette verstopft schon bei normaler Papiermenge.',
      'Nach dem Einsatz mit der Saugglocke läuft es nur kurze Zeit besser.',
    ]),
    h2('Was Sie selbst tun können'),
    p(
      'Frische, dünne Beläge in der Schüssel lösen Sie mit Zitronensäure in kaltem Wasser oder mit einem Urinsteinlöser. Lassen Sie ihn so lange einwirken, wie es auf der Packung steht, und lüften Sie dabei.',
    ),
    callout(
      'warning',
      'Nie mit Chlorreiniger mischen',
      'Treffen saure Mittel wie Zitronensäure oder Entkalker auf Chlorreiniger, entsteht giftiges Chlorgas. Benutzen Sie immer nur ein Mittel und spülen Sie gründlich nach.',
    ),
    p(
      'Im Rohr dahinter kommt davon wenig an. Das Mittel fließt an der dicken Kruste vorbei, statt sie aufzulösen. Versuchen Sie auch nicht, sie mit Draht oder Schraubendreher abzukratzen. Das beschädigt die Keramik und die Dichtung.',
    ),
    h2('So entfernen wir Urinstein und Kalk'),
    ol([
      '**Nachsehen:** Die [Kamera](intern:service/kanalinspektion) zeigt, wie dick die Schicht ist, wie weit sie reicht und in welchem Zustand das Rohr ist.',
      '**Lösen:** Harte Krusten tragen wir bei der [Rohrreinigung](intern:service/rohrreinigung) mit der Fräse ab. Weichere Beläge schafft die [Hochdruckspülung](intern:service/hochdruckspuelung).',
      '**Ausspülen:** Die gelösten Stücke werden herausgespült, damit sie nicht an der nächsten Engstelle hängen bleiben.',
      '**Prüfen:** Wir testen die Spülung und sagen Ihnen, ob das Rohr in Ordnung ist.',
    ]),
    p(
      'Alte Rohre vertragen nicht jeden Druck und nicht jedes Werkzeug. Nennen Sie uns am Telefon das ungefähre Baujahr des Hauses. Ist die Toilette schon ganz zu, hilft die Seite [WC verstopft](intern:service/wc-verstopfung) weiter.',
    ),
    h2('So beugen Sie vor'),
    ul([
      'Drücken Sie regelmäßig die große Spültaste. Viel Wasser spült weg, was sich sonst absetzt.',
      'Putzen Sie auch unter dem Rand, bevor der Belag hart wird.',
      'Entkalken Sie die Schüssel bei hartem Wasser öfter.',
      'In Betrieben mit vielen Toiletten lohnt sich eine regelmäßige [Rohrwartung](intern:service/rohrwartung).',
    ]),
    source(
      'Quellen: [gesund.bund.de: Chemikalien im Haushalt](https://gesund.bund.de/chemikalien-im-haushalt), [N-ERGIE: Analysewerte Trinkwasser 2026](https://www.n-ergie.de/public/remotemedien/media/n_ergie/internet/privatkunden/produkte/wasser_1/neugestaltung_seite/Trinkwasser-Analysewerte.pdf). Die Quellen zur Wasserhärte der anderen Orte stehen auf den Ortsseiten.',
    ),
  ),
}
