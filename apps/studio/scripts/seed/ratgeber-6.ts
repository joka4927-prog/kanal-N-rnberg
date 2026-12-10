import type { PostSeed } from './blog'
import { callout, faq, h2, ol, p, pt, source, table, ul } from './pt'

/**
 * „Rohrreinigung mit Spirale oder Hochdruck – Welche Methode ist sinnvoll?“ (owner's Phase 3 brief of 2026-12-10,
 * approved topic; written for local preparation, status in_review). Facts from the research of 2026-12-10
 * (reports/phase3-2026-12-10/research/article-facts.md, article 1): every figure carries its source and date.
 * Not used: manufacturer catalogues (not an allowed source type), test results that name products.
 * No equipment claim beyond what our service pages already describe (Spirale, Hochdruck, Fräse, Kamera):
 * no robot, no pressure values for our own machines, no asbestos-cement procedure.
 * Open: a licensed header photo (articlePhotos.json has none for this slug yet).
 */
const LFU = 'https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf'
const ERFT = 'https://www.erftverband.de/wp-content/uploads/2026/06/buergerinfo-kanalreinigung-2026_web.pdf'
const IKT_WURZEL = 'https://www.lanuv.nrw.de/fileadmin/forschung/wasser/kanal/Abschlussbericht_Wurzel.pdf'
const IKT_DRUCK = 'https://www.lanuv.nrw.de/fileadmin/forschung/wasser/kanal/Kurzbericht_Abwasserdruck.pdf'
const BOCHUM = 'https://www.lanuv.nrw.de/fileadmin/tx_mmkresearchprojects/Abschlussbericht_klein.pdf'
const ETH = 'https://www.baulinks.de/webplugin/2003/0586.php4'
const ASBEST = 'https://gewerbeaufsicht.bayern.de/gefahrenschutz/doc/infoblatt_asbestzementkanaele_2306.pdf'
const OEKOTEST = 'https://www.oekotest.de/bauen-wohnen/Abfluss-reinigen-mit-Hausmitteln-Tipps-bei-Verstopfungen-_600956_1.html'
const BMG = 'https://gesund.bund.de/chemikalien-im-haushalt'
const MUENSTER = 'https://www.stadt-muenster.de/tiefbauamt/abwasser/zustands-und-funktionspruefung'

export const spiraleOderHochdruck: PostSeed = {
  slug: 'rohrreinigung-spirale-oder-hochdruck',
  title: 'Rohrreinigung mit Spirale oder Hochdruck – Welche Methode ist sinnvoll?',
  excerpt:
    'Spirale oder Hochdruckspülung: Welche Methode zu Fett, Sand, Wurzeln oder einem Pfropfen im Rohr passt, wo ihre Grenzen liegen und wann die Kamera dazugehört.',
  categorySlug: 'rohrreinigung',
  publishedAt: '2026-12-10T08:00:00Z',
  serviceSlugs: ['rohrreinigung', 'hochdruckspuelung', 'kanalinspektion'],
  citySlugs: [],
  seoTitle: 'Rohrreinigung: Spirale oder Hochdruck – was ist sinnvoll?',
  metaDescription:
    'Rohrreinigung mit Spirale oder Hochdruck? Welche Methode zu Fett, Sand oder Wurzeln passt, wo die Grenzen liegen und wann die Kamera hilft.',
  body: pt(
    p('Dienstagmorgen. Die Dusche läuft langsam ab, das Waschbecken daneben auch. Am Wochenende hat es im Keller nach Kanal gerochen.'),
    p(
      'Sie rufen an und hören zwei Wörter, die Sie schon oft gelesen haben: Spirale oder Hochdruck. **Welche Methode ist bei Ihnen die richtige?**',
    ),
    p('Die Antwort hängt weniger vom Gerät ab als davon, was im Rohr sitzt. Genau darum geht es hier.'),
    callout(
      'tip',
      'Kurz gesagt',
      'Die Spirale bricht eine Verstopfung auf und folgt den Bögen einer Hausleitung. Bei der Hochdruckspülung treffen Wasserstrahlen auf die Rohrwand, lösen haftende Beläge wie Fett und spülen Sand aus der Leitung. Gegen Wurzeln hilft Schneidwerkzeug, und wenn die Ursache unklar ist, zeigt die Kamera, was los ist.',
    ),
    h2('Wie arbeitet eine Rohrreinigungsspirale?'),
    p(
      'Eine Maschine dreht eine Stahlspirale, die bis zur Verstopfung in die Leitung geschoben wird. Das Werkzeug an der Spitze bricht das Hindernis auf oder holt es heraus.',
    ),
    p('Weil die Spirale biegsam ist, folgt sie auch den Bögen einer Hausleitung.'),
    p(
      'Auch bei starken Verschmutzungen, die eine Hochdruckspülung nicht beseitigt, kommt die Spiralmaschine zum Einsatz. So steht es in einem [Forschungsbericht des IKT](' +
        IKT_WURZEL +
        ') für das Umweltministerium Nordrhein-Westfalen von 2007.',
    ),
    p(
      'Mit Gefühl geführt, ist die Spirale ein schonendes Werkzeug. Mit Gewalt gedreht kann sie das Rohr beschädigen, darauf weist auch [ÖKO-TEST](' +
        OEKOTEST +
        ') hin.',
    ),
    h2('Was macht die Hochdruckspülung anders?'),
    p(
      'Eine Düse am Schlauch schiebt sich durch das Rohr. Das Wasser tritt nach hinten aus und treibt sie voran. Beim langsamen Zurückziehen lösen die Wasserstrahlen die Beläge, und das Wasser spült sie zum Schacht. So beschreibt es der [Erftverband](' +
        ERFT +
        '), ein öffentlicher Wasserverband, im Januar 2026.',
    ),
    p(
      'Die Düse richtet die Wasserstrahlen **auf die Rohrwand**. Haftende Beläge wie Fett lösen sich, leichte Ablagerungen wie Sand werden fortgespült. So steht es in einem [Bericht des IKT über Reinigungsverfahren](' +
        IKT_DRUCK +
        ') von 2006. Schwere Ablagerungen wie Kies lassen sich dagegen schlecht wegspülen.',
    ),
    p(
      'Gespült wird meist vom Kontrollschacht oder einer Reinigungsöffnung aus, erklärt die [Stadt Münster](' +
        MUENSTER +
        '). Vor jeder Kamerainspektion ist die Spülung ohnehin der erste Schritt: Nach dem [Bayerischen Landesamt für Umwelt](' +
        LFU +
        ') werden die Leitungen vorher mit Hochdruck-Spüldüsen gereinigt.',
    ),
    h2('Welche Methode passt zu welcher Verstopfung?'),
    table(
      'Spirale oder Hochdruck: was zu welchem Problem passt',
      ['Im Rohr sitzt …', 'Meist sinnvoll', 'Warum'],
      [
        ['Haare und Seife direkt am Ablauf', 'Sieb und Siphon reinigen, Saugglocke', 'Der Pfropfen sitzt oft gleich hinter dem Ablauf'],
        ['Fett und schmierige Beläge', 'Hochdruckspülung', 'Die Strahlen lösen haftende Beläge von der Rohrwand'],
        ['Sand und Schlamm', 'Hochdruckspülung', 'Leichte Ablagerungen werden zum Schacht gespült'],
        ['Kies und schwere Ablagerungen', 'Spiralmaschine', 'Was sich schlecht wegspülen lässt, wird mechanisch gelöst'],
        ['Eingewachsene Wurzeln', 'Schneidwerkzeug, danach Kamera', 'Spülen allein ändert an Wurzeln kaum etwas'],
        ['Unklare oder wiederkehrende Verstopfung', 'Kamerainspektion', 'Erst das Bild zeigt Riss, Versatz oder Wurzel'],
      ],
    ),
    source(
      `Quellen: [ÖKO-TEST: Abfluss reinigen mit Hausmitteln](${OEKOTEST}), [IKT: Abwasserdruckleitungen – Möglichkeiten und Verfahren zur Reinigung](${IKT_DRUCK}), [IKT: Betriebs- und Sanierungsmaßnahmen bei Wurzelschäden](${IKT_WURZEL})`,
    ),
    h2('Kann Hochdruck dem Rohr schaden?'),
    p(
      'Ja, wenn der Druck nicht zum Rohr passt. In einem Laborversuch der ETH Zürich bestanden fast alle neun geprüften Rohrarten eine Spülung mit 120 bar. Bei 340 bar versagten fünf von neun, Kunststoffrohre wurden vom Strahl durchschossen. Darüber berichtete [Baulinks](' +
        ETH +
        ') am 6. Juni 2003.',
    ),
    p(
      'Ist eine Leitung schon in schlechtem Zustand, sollte der Düsendruck sinken, um das Rohr zu schonen. Das empfiehlt ein [Forschungsbericht der Ruhr-Universität Bochum und des IKT](' +
        BOCHUM +
        ') vom Mai 2015.',
    ),
    p(
      'Besondere Regeln gelten für alte Faserzementrohre. Wurden sie vor 1993 verlegt, ist nach dem [Merkblatt der Bayerischen Gewerbeaufsicht](' +
        ASBEST +
        ') (Stand Juni 2023) von Asbest auszugehen. Druckreinigen und Abbürsten sind dann grundsätzlich verboten, außer mit anerkannten emissionsarmen Verfahren.',
    ),
    p(
      'Auch mechanisches Werkzeug braucht Gefühl: Eine Kettenschleuder richtete im Test des IKT große Schäden an Rohren und Anschlüssen an.',
    ),
    h2('Drei Fehler, die eine Verstopfung schlimmer machen'),
    p('Vielleicht kommt Ihnen einer davon bekannt vor. Das geht vielen so.'),
    ol([
      '**Die Spirale aus dem Baumarkt gegen den Widerstand drücken.** Sie kann sich im Bogen festsetzen oder das Rohr beschädigen.',
      '**Rohrreiniger nachkippen.** Chemische Abflussreiniger gehören laut [gesund.bund.de](' +
        BMG +
        ') zu den besonders gefährlichen Haushaltsprodukten und können Haut und Schleimhäute verätzen. Steht die Lauge im Rohr, wird jede weitere Arbeit gefährlicher.',
      '**Nur das Loch freimachen lassen.** Wer bei Fett oder Wurzeln jedes Mal nur durchstößt, hat die Verstopfung bald wieder. Wurzeln wachsen nach dem Entfernen meist schon im folgenden Jahr nach, so der Forschungsbericht des IKT von 2007.',
    ]),
    p('Die Folge ist fast immer dieselbe: Die Leitung geht wieder zu, und oft im ungünstigsten Moment.'),
    h2('Wann gehört die Kamera dazu?'),
    p(
      'Wenn dieselbe Stelle immer wieder verstopft, wenn Wurzeln im Spiel sind oder wenn das Haus älter ist. In Schadstellen können Wurzeln und Erde eindringen und die Leitung verstopfen, schreibt das [Landesamt für Umwelt](' +
        LFU +
        ').',
    ),
    p(
      'Mit dem Bild lässt sich entscheiden, ob Reinigen genügt oder ob eine Stelle repariert werden sollte. Mehr dazu lesen Sie bei der [Kanalinspektion](intern:service/kanalinspektion).',
    ),
    h2('Wie gehen wir bei Ihnen vor?'),
    p(
      'Am Telefon fragen wir, welche Abläufe betroffen sind, seit wann und ob es eine Reinigungsöffnung oder einen Schacht gibt. Daraus ergibt sich der erste Schritt.',
    ),
    ul([
      '**Verstopfung im Haus:** Die [Rohrreinigung](intern:service/rohrreinigung) beginnt meist mit der Spirale an der Stelle, die zugeht.',
      '**Fett, Sand oder Schlamm in längeren Leitungen:** Die [Hochdruckspülung](intern:service/hochdruckspuelung) löst Beläge von der Rohrwand und spült sie hinaus.',
      '**Unklare Ursache oder wiederkehrende Verstopfung:** Die [Kanalinspektion](intern:service/kanalinspektion) zeigt, was im Rohr steckt.',
    ]),
    p('Bevor wir anfangen, erfahren Sie, was wir vorhaben und wie abgerechnet wird.'),
    h2('Wie fühlt es sich danach an?'),
    p('Das Wasser läuft wieder ab, und Sie wissen, warum es zugegangen ist. Kommt die Verstopfung wieder, kennen Sie die Ursache schon.'),
    p('So soll es sein: **Sie duschen wieder, ohne auf den Abfluss zu schauen.**'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns am Telefon, welche Abläufe betroffen sind, ob es schon einmal verstopft war und wie alt das Haus ist. Dann wissen wir, ob Spirale, Spülung oder Kamera der erste Schritt ist.',
    ),
    source(
      `Quellen: [Erftverband: Bürgerinformation Kanalreinigung (Januar 2026)](${ERFT}), [Bayerisches Landesamt für Umwelt: Private Abwasserleitungen prüfen und sanieren](${LFU}), [Ruhr-Universität Bochum und IKT: Bedarfsorientierte Kanalreinigung (2015)](${BOCHUM}), [Bayerische Gewerbeaufsicht: Umgang mit Asbestzementkanälen (06/2023)](${ASBEST}), [gesund.bund.de: Chemikalien im Haushalt](${BMG})`,
    ),
  ),
  faqs: [
    faq(
      'Ist eine Hochdruckspülung besser als die Spirale?',
      'Nicht grundsätzlich. Die Spirale bricht einen Pfropfen auf, die Spülung löst haftende Beläge wie Fett und spült Sand hinaus. Welche Methode passt, hängt davon ab, was im Rohr sitzt.',
    ),
    faq(
      'Kann eine Hochdruckspülung das Rohr beschädigen?',
      'Bei zu hohem Druck ja, vor allem bei Kunststoff und bei Leitungen, die schon beschädigt sind. Deshalb muss der Druck zu Material und Zustand des Rohrs passen. Für Faserzementrohre aus der Zeit vor 1993 gelten wegen Asbest besondere Regeln.',
    ),
    faq(
      'Hilft Hochdruck gegen Wurzeln im Rohr?',
      'Spülen allein ändert an eingewachsenen Wurzeln wenig, dafür gibt es Schneidwerkzeug. Weil Wurzeln durch Schadstellen eindringen und oft nachwachsen, gehört danach eine Kamerainspektion dazu.',
    ),
    faq(
      'Wann sollte nach der Reinigung eine Kamera ins Rohr?',
      'Wenn dieselbe Stelle immer wieder verstopft, wenn Wurzeln oder Sand im Rohr waren oder wenn Sie ein älteres Haus kaufen. Die Aufnahmen zeigen, ob die Leitung in Ordnung ist oder wo etwas zu tun ist.',
    ),
  ],
}
