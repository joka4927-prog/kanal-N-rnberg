import type { PostSeed } from './blog'
import { callout, faq, h2, ol, p, pt, source, table, ul } from './pt'

/**
 * „Tipps & Ratgeber rund um die Rohrreinigung“, part 4: locating a blockage, sewer cleaning,
 * emergency or not, pipes in old houses (brief and rules: ratgeber-1.ts). The emergency article
 * answers „is this an emergency?“; the service itself is /notdienst/.
 */
const LFU = 'https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf'
const LFU_AGE = 'https://www.lfu.bayern.de/wasser/schaudrauf/bayerns_rohrleitungsnetze/schaeden/index.htm'
const LFU_PIPES = 'https://www.lfu.bayern.de/abfall/schadstoffratgeber_gebaeuderueckbau/suchregister/doc/435.pdf'
const SUN = 'https://www.nuernberg.de/internet/sun'
const SUN_REPORT = 'https://www.nuernberg.de/imperia/md/sun/dokumente/sun/jahresbericht_sun_2025.pdf'

export const rohrVerstopft: PostSeed = {
  slug: 'rohr-verstopft-was-tun',
  title: 'Rohr verstopft: So finden Sie heraus, wo es sitzt',
  excerpt:
    'Siphon, Wand, Fallrohr oder Kanal? Mit drei kurzen Proben grenzen Sie eine Rohrverstopfung in wenigen Minuten ein und wissen, was Sie selbst schaffen und was nicht.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-12-04T10:30:00Z',
  serviceSlugs: ['rohrreinigung', 'hochdruckspuelung', 'kanalinspektion'],
  citySlugs: [],
  seoTitle: 'Rohr verstopft – was tun? Die Stelle schnell finden',
  metaDescription:
    'Rohr verstopft? Drei Proben zeigen, ob es im Siphon, in der Wand, im Fallrohr oder im Kanal sitzt und was jetzt hilft: Hausmittel oder Profi.',
  body: pt(
    p('Sie haben alles richtig gemacht. Siphon geputzt, gepümpelt, nachgespült.'),
    p('Das Wasser steht trotzdem.'),
    p(
      'Vielleicht arbeiten Sie seit einer Stunde **an der falschen Stelle**. Denn zwischen Ihrem Waschbecken und dem Kanal in der Straße liegen viele Meter Rohr, und der Pfropfen kann überall sitzen.',
    ),
    p('Mit drei kurzen Proben finden Sie den Abschnitt. Ohne Werkzeug.'),
    h2('Rohr verstopft: Die drei Proben'),
    ol([
      '**Die Nachbar-Probe:** Öffnen Sie im selben Raum einen zweiten Hahn. Läuft es dort normal ab, sitzt es nur an Ihrem Abfluss.',
      '**Die WC-Probe:** Spülen Sie einmal die Toilette, aber nur, wenn sie selbst normal abläuft. Gluckert es in Dusche oder Waschbecken, ist die gemeinsame Leitung eng.',
      `**Die Keller-Probe:** Gehen Sie zum tiefsten Ablauf im Haus. Steht dort Wasser über dem Gitter, sitzt die Verstopfung meist in der Grundleitung. Regnet es gerade stark, kann das Wasser auch [aus dem öffentlichen Kanal zurückdrücken](${SUN}/grundstuecksentwaesserung_rueckstau.html).`,
    ]),
    p('Hören Sie auf, sobald irgendwo Wasser hochkommt. Dann wissen Sie genug.'),
    h2('Wo sitzt die Verstopfung? Das Ergebnis'),
    table(
      'Vom Waschbecken bis zum Kanal',
      ['Betroffen ist …', 'Die Verstopfung sitzt …', 'Das hilft'],
      [
        ['ein einzelner Abfluss', 'im Siphon oder kurz dahinter', 'Saugglocke, Siphon reinigen'],
        ['ein Abfluss, Siphon ist sauber', 'im Rohr in der Wand', 'Spirale vom Fachmann'],
        ['ein ganzes Bad', 'in der gemeinsamen Anschlussleitung', 'Rohrreinigung'],
        ['mehrere Wohnungen übereinander', 'im Fallrohr', 'Hausverwaltung anrufen, Rohrreinigung'],
        ['der tiefste Ablauf im Keller', 'in der Grundleitung', 'Kanalreinigung mit Hochdruck'],
        ['auch die Nachbarhäuser', 'im öffentlichen Kanal', 'Kanalbetrieb der Gemeinde'],
      ],
    ),
    source(
      `Quellen: [Stadtentwässerung Nürnberg: Grundlagen der Grundstücksentwässerung](${SUN}/grundstuecksentwaesserung_grundlage.html), [Gesetze im Internet: § 536c BGB](https://www.gesetze-im-internet.de/bgb/__536c.html)`,
    ),
    h2('Abflussrohr in der Wand verstopft: Was geht noch selbst?'),
    p('Wenig, und das ist keine Schande. Hinter der Wand sehen Sie weder den Bogen noch den Abzweig.'),
    p(
      'Eine Handspirale darf vorsichtig hinein. Stößt sie an, hören Sie auf. **Wer drückt, verhakt sie.** Dann steckt zusätzlich zum Pfropfen noch eine Spirale im Rohr.',
    ),
    h2('Warum ist das Rohr überhaupt verstopft?'),
    ul([
      '**Küche:** Fett, das im Rohr wieder fest wird.',
      '**Bad:** Haare, Seife und Kalk.',
      '**WC:** Feuchttücher, Hygieneartikel und [Urinstein](intern:post/urinstein-kalk-im-abflussrohr-entfernen).',
      '**Keller und Hof:** Sand, Wurzeln oder ein [defektes Abwasserrohr](intern:post/abwasserrohr-defekt-erkennen).',
    ]),
    source(
      `Quellen: [Bayerisches Landesamt für Umwelt: Private Abwasserleitungen prüfen und sanieren](${LFU}), [Verbraucherzentrale NRW: Rohrverstopfung vorbeugen](https://www.verbraucherzentrale.nrw/wissen/umwelt-haushalt/abfall/rohrverstopfung-vorbeugen-kein-fett-ins-waschbecken-kippen-45979)`,
    ),
    h2('Was aus „Das schaue ich mir morgen an“ wird'),
    p('Heute steht ein Waschbecken. Das ist lästig.'),
    p(
      'Übermorgen duscht jemand im ersten Stock, und unten im Flur wird der Teppich dunkel. Eine Verstopfung im Fallrohr gehört allen im Haus, der Wasserschaden aber nur dem, der ganz unten wohnt.',
    ),
    p('Deshalb gilt: **Sind mehrere Abflüsse betroffen, sofort das Wasser abdrehen** und alle im Haus informieren.'),
    h2('So machen wir verstopfte Rohre wieder frei'),
    ol([
      '**Zuhören:** Ihre drei Proben sparen uns die Suche.',
      '**Den richtigen Zugang nehmen:** Siphon, Reinigungsöffnung oder Schacht.',
      '**Passend arbeiten:** Bei der [Rohrreinigung](intern:service/rohrreinigung) nutzen unsere Monteure Spirale, Fräse oder [Hochdruck](intern:service/hochdruckspuelung), je nachdem, was im Rohr steckt.',
      '**Nachsehen:** Kommt es immer wieder, zeigt die [Kanalinspektion](intern:service/kanalinspektion) den Grund.',
      '**Testen und aufräumen:** Wir lassen Wasser laufen, bis klar ist, dass es bleibt, wie es soll.',
    ]),
    h2('Von „Wo ist es bloß?“ zu „Ach so“'),
    p('Das Schlimmste an einer Verstopfung ist das Nichtwissen. Ist es der Siphon? Muss die Wand auf?'),
    p('Sobald die Stelle gefunden ist, wird aus dem großen Rätsel eine Aufgabe. Und die ist bei uns gut aufgehoben.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Erzählen Sie uns einfach, was die drei Proben ergeben haben. Sie sprechen rund um die Uhr persönlich mit uns, und wir sagen Ihnen, welcher Schritt der nächste ist.',
    ),
  ),
  faqs: [
    faq(
      'Was tun, wenn das Abflussrohr in der Wand verstopft ist?',
      'Versuchen Sie es höchstens vorsichtig mit einer Handspirale und wenden Sie keine Gewalt an. Bleibt sie hängen oder hilft sie nur kurz, muss das Rohr mit einer elektrischen Spirale oder mit Hochdruck gereinigt werden. Die Wand bleibt dabei in der Regel zu.',
    ),
    faq(
      'Woran erkenne ich ein verstopftes Fallrohr?',
      'Es gluckert in mehreren Abflüssen, oder Wasser kommt in einer unteren Wohnung hoch, wenn oben gespült wird. Drehen Sie das Wasser ab und rufen Sie die Hausverwaltung an.',
    ),
    faq(
      'Helfen Hausmittel, wenn das Rohr verstopft ist?',
      'Nur, wenn die Verstopfung nahe am Abfluss sitzt. Weiter hinten im Rohr kommen Natron, Essig oder Spülmittel stark verdünnt an und richten kaum etwas aus.',
    ),
    faq(
      'Welcher Handwerker hilft bei einem verstopften Rohr?',
      'Ein Betrieb für Rohr- und Kanalreinigung. Er hat Spirale, Hochdruck und Kamera und findet auch Verstopfungen, die weit hinter dem Siphon sitzen.',
    ),
  ],
}

export const kanalreinigungKosten: PostSeed = {
  slug: 'kanalreinigung-kosten-ablauf',
  title: 'Kanalreinigung: Wann ist sie nötig und was kostet sie?',
  excerpt:
    'Der Schacht im Hof ist voll, und keiner weiß, wie lange schon. Woran Sie merken, dass die Leitung unter Haus und Hof gereinigt werden muss, wie das abläuft und wovon die Kosten abhängen.',
  categorySlug: 'kosten-und-verfahren',
  publishedAt: '2026-12-04T10:40:00Z',
  serviceSlugs: ['kanalreinigung', 'hochdruckspuelung', 'kanalinspektion'],
  citySlugs: [],
  seoTitle: 'Kanalreinigung Kosten & Ablauf fürs Einfamilienhaus',
  metaDescription:
    'Was kostet eine Kanalreinigung? Anzeichen, Ablauf in fünf Schritten, was den Preis bestimmt und wer für die Leitung zuständig ist.',
  body: pt(
    p('Im Haus läuft alles. Ein bisschen langsamer als früher vielleicht.'),
    p(
      'Dann heben Sie im Hof den Schachtdeckel an, weil Sie etwas suchen. Und schauen auf **stehendes Abwasser, eine Handbreit unter dem Rand**.',
    ),
    p('Wie lange das schon so ist? Niemand weiß es. Wie lange es noch gut geht? Bis zur nächsten vollen Badewanne.'),
    p('Es gibt ein Zeichen, das sich meist schon Wochen vorher zeigt. Fast alle überhören es. Dazu gleich.'),
    callout(
      'tip',
      'Kurz gesagt',
      'Eine Kanalreinigung macht die Leitung unter Haus und Grundstück mit Hochdruck frei. Nötig ist sie bei Rückstau, vollem Schacht, wiederkehrenden Verstopfungen und vor einer Kamerabefahrung. Preis und Ablauf erfahren Sie am Telefon.',
    ),
    h2('Wann ist eine Kanalreinigung nötig?'),
    table(
      'Anzeichen für eine verschmutzte Grundleitung',
      ['Anzeichen', 'Was Sie tun sollten'],
      [
        ['Der tiefste Ablauf gluckert', 'Termin vereinbaren'],
        ['Im Schacht bleibt Papier oder Schlamm liegen', 'Termin vereinbaren'],
        ['Mehrere Abflüsse laufen langsam', 'Bald reinigen lassen'],
        ['Im Schacht steht das Wasser', 'Wasser sparen und anrufen'],
        ['Abwasser kommt im Keller hoch', 'Wasser abdrehen, Notdienst rufen'],
      ],
    ),
    p(
      'Das überhörte Zeichen steht in der ersten Zeile. **Der tiefste Ablauf gluckert**, meistens im Keller oder in der Dusche im Erdgeschoss. Wer darauf reagiert, bestimmt den Termin selbst.',
    ),
    h2('Rohrreinigung oder Kanalreinigung: Wo ist der Unterschied?'),
    ul([
      '**Rohrreinigung** heißt es im Haus: Waschbecken, Dusche, WC und Fallrohr.',
      '**Kanalreinigung** heißt es unter dem Haus und im Hof: Grundleitung, Schacht und Hausanschluss.',
    ]),
    p(
      'Die Rohre dort sind dicker und länger. Eine Spirale allein reicht selten. Gearbeitet wird vor allem mit der [Hochdruckspülung](intern:service/hochdruckspuelung).',
    ),
    h2('So läuft eine Kanalreinigung ab'),
    ol([
      '**Zugang finden:** Wir arbeiten über den Schacht oder eine Reinigungsöffnung. Aufgegraben wird dafür nicht.',
      '**Spülen:** Eine Düse zieht sich mit Wasserdruck durch die Leitung und löst Fett, Sand und Schlamm.',
      '**Herausholen:** Der Schmutz wird am Schacht entnommen, damit er nicht weiter vorn liegen bleibt.',
      '**Fräsen, wenn nötig:** Gegen [Wurzeln](intern:post/wurzeln-im-abwasserrohr) und harte Krusten.',
      '**Nachsehen:** Auf Wunsch zeigt die [Kamera](intern:service/kanalinspektion), in welchem Zustand das Rohr ist.',
    ]),
    h2('Was kostet eine Kanalreinigung im Einfamilienhaus?'),
    p(
      'Das hängt von Ihrer Leitung ab. Rufen Sie uns an oder [fordern Sie einen Rückruf an](/kontakt/#rueckruf). Wir informieren Sie über Preis und Ablauf.',
    ),
    p('Vor allem diese vier Punkte zählen:'),
    ul([
      '**Länge der Leitung** vom Haus bis zur Straße',
      '**Zugang:** freier Schacht oder Deckel unter dem Blumenkübel',
      '**Inhalt:** weicher Schlamm oder festgewachsene Wurzeln',
      '**Zeitpunkt:** geplanter Termin oder Sonntagnacht',
    ]),
    p('Erst wenn Sie einverstanden sind, geht der Schlauch in den Schacht.'),
    h2('Wer ist für den Kanal zuständig?'),
    p(
      `Für die Straße die Gemeinde. Für Haus und Grundstück der Eigentümer. Wo genau die Grenze liegt, steht in der Satzung. In **Nürnberg** gehört Ihnen die Leitung [laut Stadtentwässerung](${SUN}/grundstuecksentwaesserung_grundlage.html) bis zum Anschluss an den Straßenkanal.`,
    ),
    p('Für 24 weitere Orte haben wir es auf den [Ortsseiten](/einsatzgebiete/) zusammengestellt.'),
    h2('Drei Ausreden, die teuer werden'),
    ul([
      '**„Im Haus läuft es doch.“** Die Leitung füllt sich von unten. Das Haus merkt es zuletzt.',
      '**„Der Schacht war noch nie offen.“** Eben.',
      '**„Das macht bestimmt die Stadt.“** Sie reinigt ihre Kanäle. Ihren nicht.',
    ]),
    h2('Deckel drauf, Thema erledigt'),
    p('Sie schauen noch einmal in den Schacht. Unten läuft klares Wasser über eine saubere Rinne.'),
    p('Dann schließen Sie den Deckel, stellen den Blumenkübel daneben statt darauf und denken lange nicht mehr daran.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns, ob es einen Schacht gibt, ob Wasser darin steht und wann die Leitung zuletzt gereinigt wurde. Mit modernem Equipment von der Düse bis zur Kamera finden wir heraus, was Ihre Leitung braucht.',
    ),
    source(`Quelle: [Stadtentwässerung Nürnberg: Grundlagen der Grundstücksentwässerung](${SUN}/grundstuecksentwaesserung_grundlage.html)`),
  ),
  faqs: [
    faq(
      'Wie oft sollte man im Einfamilienhaus eine Kanalreinigung machen?',
      'Einen festen Abstand gibt es nicht. Läuft alles gut ab, genügt die Reinigung vor der vorgeschriebenen Prüfung. Bei Bäumen, wenig Gefälle oder früheren Verstopfungen ist es öfter sinnvoll.',
    ),
    faq(
      'Was kostet eine Kanalreinigung pro Meter?',
      'Die Länge ist nur ein Teil. Auch Zugang, Verschmutzung und Technik zählen. Rufen Sie uns an, dann erfahren Sie, wie wir abrechnen und womit Sie rechnen können.',
    ),
    faq(
      'Muss für eine Kanalreinigung gegraben werden?',
      'Nein. Gereinigt wird über den Schacht oder eine Reinigungsöffnung. Gegraben wird höchstens, wenn ein Rohr eingebrochen ist.',
    ),
    faq(
      'Kann ich meinen Kanal selbst reinigen?',
      'Kurze, gut zugängliche Stücke im Hof manchmal. Für die Leitung unter dem Haus fehlen Druck, Wassermenge und der Blick ins Rohr. Steigen Sie nie in einen Schacht, dort können sich gefährliche Gase sammeln.',
    ),
  ],
}

export const notfall: PostSeed = {
  slug: 'rohrreinigung-notdienst-wann-anrufen',
  title: 'Rohrreinigung Notdienst: Ist das schon ein Notfall?',
  excerpt:
    'Anrufen oder bis Montag warten? Mit einer einfachen Ampel entscheiden Sie in einer Minute, ob Sie den Notdienst brauchen, und wissen, was Sie tun, bis Hilfe da ist.',
  categorySlug: 'rohrreinigung',
  publishedAt: '2026-12-04T10:50:00Z',
  serviceSlugs: ['notdienst', 'rohrreinigung', 'wc-verstopfung'],
  citySlugs: [],
  seoTitle: 'Rohrreinigung Notdienst: Wann ist es ein Notfall?',
  metaDescription:
    'Notdienst für Rohrreinigung: Die Ampel zeigt, wann Sie sofort anrufen und was warten kann. Dazu fünf Handgriffe, bis Hilfe kommt.',
  body: pt(
    p('Halb elf am Abend. Aus der Dusche kommt ein Geräusch, das dort nicht hingehört.'),
    p('Sie stehen im Flur, das Telefon in der Hand, und überlegen. **Ist das ein Notfall? Oder mache ich mich lächerlich?**'),
    p('Über dieser Frage vergeht leicht eine halbe Stunde. In einer halben Stunde kann viel Wasser laufen.'),
    p('Eine Minute genügt. Hier ist die Ampel.'),
    h2('Notfall oder nicht? Die Ampel'),
    table(
      'Wann Sie den Rohrreinigungs-Notdienst rufen sollten',
      ['Was passiert', 'Wie eilig es ist'],
      [
        ['Abwasser läuft aus oder steigt weiter', 'Rot: sofort anrufen'],
        ['Mehrere Abflüsse stehen gleichzeitig', 'Rot: sofort anrufen'],
        ['Wasser nähert sich Steckdosen oder Geräten', 'Rot: Raum verlassen und anrufen'],
        ['Die einzige Toilette ist verstopft', 'Gelb: noch heute anrufen'],
        ['Es gluckert, und es läuft langsam ab', 'Gelb: bald einen Termin vereinbaren'],
        ['Ein Waschbecken steht, der Rest läuft', 'Grün: kann bis zum Werktag warten'],
      ],
    ),
    p('Die wichtigste Zeile ist die erste. **Solange Wasser steigt, wächst der Schaden** mit jeder Minute.'),
    p('Und wenn Sie unsicher sind? Dann rufen Sie an. Lieber eine Frage zu viel als ein Keller zu nass.'),
    h2('Fünf Handgriffe, bis Hilfe da ist'),
    ol([
      '**Wasser aus.** Hähne, Waschmaschine, Spülmaschine. Im Mehrfamilienhaus auch bei den Nachbarn klingeln.',
      '**Strom im Blick behalten.** Steht Wasser in der Nähe, bleiben Sie draußen.',
      '**Aufhalten und auffangen.** Handtücher an die Türschwelle, Eimer unter den Siphon.',
      '**Weg frei machen.** Zum Abfluss, zur Reinigungsöffnung im Keller, zum Schacht im Hof.',
      '**Fotos machen.** Für Vermieter und Versicherung.',
    ]),
    source(
      'Quellen: [Stadt Nürnberg: Starkregen und Hochwasser](https://www.nuernberg.de/internet/hinweis_zum_selbstschutz_fuer_die_bevoelkerung/starkregen_hochwasser.html), [GDV – Die Versicherer: Wasserschäden](https://dieversicherer.de/versicherer/haus-garten/news/wasserschaden-versicherung-29296)',
    ),
    h2('Die vier Sätze, die am Telefon Zeit sparen'),
    p('In der Aufregung vergisst man die Hälfte. Lesen Sie einfach diese vier Zeilen vor:'),
    ul([
      '**Wo:** „Ich rufe aus Nürnberg-Gostenhof an, zweiter Stock. Die Adresse ist …“',
      '**Was:** „Das Wasser kommt aus der Dusche und steigt.“',
      '**Seit wann:** „Seit ungefähr zwanzig Minuten.“',
      '**Was noch:** „Das WC gluckert auch. Rohrreiniger habe ich nicht benutzt.“',
    ]),
    h2('Was passiert, wenn man bis morgen wartet?'),
    p('Bei einem einzelnen Waschbecken: nichts Schlimmes.'),
    p(
      'Bei Rot sieht es anders aus. Abwasser zieht in Estrich, Türrahmen und Wände. Es trocknet langsamer, als es gekommen ist, und der Geruch bleibt. **Der Anruf um halb elf ist dann der günstigste Teil der ganzen Geschichte.**',
    ),
    h2('Was kostet der Notdienst?'),
    p('Rufen Sie uns an. Wir informieren Sie über Preis und Ablauf, **bevor Sie den Einsatz beauftragen**.'),
    h2('24/7 persönlich erreichbar'),
    p(
      'Bei unserem [24-Stunden-Notdienst](intern:service/notdienst) sprechen Sie mit einem Menschen, der sich mit Rohren auskennt. Er hört zu, stellt drei, vier Fragen und sagt Ihnen, was jetzt zählt.',
    ),
    p(
      'Manchmal ist das schon die halbe Lösung. Weil Sie das Richtige abdrehen. Oder weil sich zeigt, dass es **bis morgen warten kann** und Sie ruhig schlafen dürfen.',
    ),
    h2('Das Licht im Bad geht aus'),
    p('Es ist spät geworden. Das Wasser ist weg, der Boden trocken, das Geräusch verstummt.'),
    p('Sie legen das Telefon weg. Und sind froh, dass Sie nicht länger überlegt haben.'),
    callout(
      'warning',
      'Bei Ihnen steht die Ampel gerade auf Rot?',
      'Dann lesen Sie nicht weiter. Drehen Sie das Wasser ab und rufen Sie uns an. Wir sind Tag und Nacht am Telefon.',
    ),
  ),
  faqs: [
    faq(
      'Wann sollte ich den Rohrreinigungs-Notdienst rufen?',
      'Sofort, wenn Abwasser austritt, das Wasser weiter steigt oder mehrere Abflüsse gleichzeitig stehen. Läuft nur ein einzelnes Waschbecken schlecht ab, genügt meist ein Termin am nächsten Werktag.',
    ),
    faq(
      'Ist eine verstopfte Toilette ein Notfall?',
      'Wenn sie überläuft oder die einzige in der Wohnung ist, ja. Gibt es eine zweite Toilette und sinkt das Wasser langsam, kann es bis zum nächsten Werktag warten.',
    ),
    faq(
      'Was mache ich, bis der Notdienst kommt?',
      'Drehen Sie das Wasser ab und halten Sie Abstand zu nassen Steckdosen. Legen Sie Handtücher aus, machen Sie den Weg zu Abfluss und Schacht frei und fotografieren Sie den Schaden.',
    ),
    faq(
      'Darf ich als Mieter den Notdienst rufen?',
      'Versuchen Sie zuerst, Vermieter oder Hausverwaltung zu erreichen. Läuft Abwasser aus und niemand geht ans Telefon, dürfen Sie nach § 536a BGB selbst handeln. Notieren Sie, wann Sie wen angerufen haben.',
    ),
  ],
}

export const altesHaus: PostSeed = {
  slug: 'altes-haus-abwasserrohre-lebensdauer',
  title: 'Altes Haus, alte Rohre: So beugen Sie teuren Schäden vor',
  excerpt:
    'Mit jedem Jahr, das ein Haus älter wird, steigt das Risiko für Rohrschäden. Wie lange Abwasserrohre halten, woran Sie das Material erkennen und wie Vorsorge teure Folgeschäden verhindert.',
  categorySlug: 'wartung-und-praevention',
  publishedAt: '2026-12-04T11:00:00Z',
  serviceSlugs: ['kanalinspektion', 'rohrwartung', 'hochdruckspuelung'],
  citySlugs: ['nuernberg'],
  seoTitle: 'Wie lange halten Abwasserrohre? Altbau im Check',
  metaDescription:
    'Altes Haus, alte Rohre: Wie lange Abwasserrohre halten, woran Sie das Material erkennen und wie Vorsorge teure Folgeschäden verhindert.',
  body: pt(
    p('Das Haus hat schon viel gesehen. Drei Generationen, zwei neue Heizungen, ein neues Dach.'),
    p('Nur eines ist noch original: **die Rohre unter dem Keller**.'),
    p(
      'Sie tun seit Jahrzehnten ihren Dienst, ohne dass jemand danke sagt. Genau das ist das Problem. Denn Rohre beschweren sich nicht, bevor sie aufgeben.',
    ),
    p('Es gibt aber **ein Alter, ab dem Sie einmal nachsehen sollten**. Viele Häuser in Nürnberg haben es längst erreicht.'),
    callout(
      'tip',
      'Kurz gesagt',
      'Abwasserrohre halten laut Bayerischem Landesamt für Umwelt etwa 50 bis 80 Jahre. Ist Ihr Haus älter als 50 Jahre und die Grundleitung noch die erste, sollte einmal eine Kamera hindurchfahren. Das kostet wenig im Vergleich zu einem Schaden unter dem Kellerboden.',
    ),
    h2('Wie lange halten Abwasserrohre?'),
    p(
      `Das [Landesamt für Umwelt](${LFU_AGE}) gibt für Trinkwasser- und Abwasserrohre eine erwartete Lebensdauer von **50 bis 80 Jahren** an.`,
    ),
    p(
      'Das ist kein Ablaufdatum auf den Tag genau. Ein gut verlegtes Rohr kann länger halten. Eines mit einer Wurzel in der Fuge gibt früher auf.',
    ),
    p(
      `Zum Vergleich: In Nürnberg sind rund 41 Prozent der öffentlichen Kanäle älter als 60 Jahre, so der [Jahresbericht 2025 der Stadtentwässerung](${SUN_REPORT}). Die Stadt prüft sie laufend. Und wer prüft Ihre?`,
    ),
    h2('Welche Rohre liegen in Ihrem Haus?'),
    table(
      'Alte Abwasserrohre erkennen',
      ['Material', 'So sieht es aus', 'Darauf sollten Sie achten'],
      [
        ['Steinzeug (Ton)', 'Braun, glasiert, kurze Stücke', 'Undichte Fugen, Wurzeln'],
        ['Gusseisen', 'Schwarz oder rostbraun, schwer', 'Rost, raue Innenwand'],
        ['Beton', 'Grau, dickwandig, meist im Hof', 'Risse, offene Verbindungen'],
        ['Asbestzement', 'Hellgrau, hart, matt', 'Nie sägen oder bohren'],
        ['Kunststoff', 'Orange im Boden, grau im Haus', 'Verformung, fehlendes Gefälle'],
      ],
    ),
    p(
      `Asbestzement wurde laut [Landesamt](${LFU_PIPES}) bis in die 1990er Jahre auch für Abwasserleitungen verwendet. Solange das Rohr heil ist, lassen Sie es in Ruhe. Arbeiten daran gehören in die Hände von Fachleuten.`,
    ),
    h2('Was sich im Alter verändert'),
    ul([
      '**Fugen werden spröde.** Was früher dicht war, lässt Feuchtigkeit durch. Wurzeln finden sie zuerst.',
      '**Wände werden rau.** Im Gusseisen setzt sich Rost an, daran bleibt Papier hängen.',
      '**Der Boden arbeitet.** Das Rohr sackt ab, und in der Senke steht Wasser.',
      '**Das Haus verändert sich.** Aus einem Bad wurden drei. Die Leitung ist dieselbe geblieben.',
    ]),
    h2('Warum ein Schaden im alten Haus so teuer wird'),
    p('Nicht wegen des Rohrs. Wegen allem, was darüberliegt.'),
    p('Der Kellerboden, den Sie gerade gestrichen haben. Die Einfahrt. Die Terrasse mit den guten Platten.'),
    p(
      `Private Abwasserleitungen können laut [Landesamt](${LFU}) zu **bis zu 80 Prozent** beschädigt sein. Viele Besitzer wissen nichts davon. Sie erfahren es an einem Tag, den sie sich nicht ausgesucht haben.`,
    ),
    h2('Vorsorge in fünf Schritten'),
    ol([
      '**Baujahr und Umbauten notieren.** Wann wurde zuletzt etwas am Abwasser gemacht?',
      '**Entwässerungsplan suchen.** In den Bauunterlagen oder bei der Gemeinde. In Nürnberg hilft die Stadtentwässerung.',
      '**Einmal nachsehen lassen.** Bei der [Kanalinspektion](intern:service/kanalinspektion) sehen Sie Ihre Rohre vermutlich zum ersten Mal.',
      '**Reinigen, was sich abgesetzt hat.** Die [Hochdruckspülung](intern:service/hochdruckspuelung) stellen wir auf alte Rohre ein. Was sie nicht mehr aushalten, muten wir ihnen nicht zu.',
      '**Nach dem Befund planen.** Kleine Schäden können oft warten, bis ohnehin gebaut wird. Große nicht.',
    ]),
    p(
      'Für Mehrfamilienhäuser und Betriebe lohnt sich danach eine regelmäßige [Rohrwartung](intern:service/rohrwartung). Dann bleibt der gute Zustand auch einer.',
    ),
    h2('Der Zeitpunkt, den Sie nicht verpassen sollten'),
    p('Erinnern Sie sich an das Alter vom Anfang? **50 Jahre.** Und noch ein zweiter Zeitpunkt zählt: vor dem nächsten Umbau.'),
    p('Wer zuerst das Bad fliest und danach das Rohr darunter erneuert, bezahlt das Bad zweimal.'),
    p(
      'Woran Sie erkennen, dass es vielleicht schon eilt, lesen Sie unter [Abwasserrohr defekt?](intern:post/abwasserrohr-defekt-erkennen)',
    ),
    h2('Das Haus darf alt sein. Die Sorgen nicht.'),
    p('Sie gehen abends durch den Keller und machen das Licht aus. Unten im Boden liegt ein Rohr, von dem Sie wissen, wie es aussieht.'),
    p('Kein Verdacht mehr, kein „Hoffentlich hält es noch“. Nur ein altes Haus, das gut versorgt ist.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Nennen Sie uns das Baujahr, die letzten Umbauten und ob es schon Verstopfungen gab. Unsere erfahrenen Monteure wissen, was sie in Rohren aus den 1950er- oder 1970er-Jahren erwartet, und wählen Werkzeug und Druck danach aus.',
    ),
    source(
      `Quellen: [Bayerisches Landesamt für Umwelt: Schäden am Rohrnetz](${LFU_AGE}), [LfU: Private Abwasserleitungen prüfen und sanieren](${LFU}), [LfU: Schadstoffratgeber Rohre](${LFU_PIPES}), [Stadtentwässerung Nürnberg: Jahresbericht 2025](${SUN_REPORT})`,
    ),
  ),
  faqs: [
    faq(
      'Wie lange halten Abwasserrohre im Haus?',
      'Das Bayerische Landesamt für Umwelt nennt eine erwartete Lebensdauer von 50 bis 80 Jahren. Wie lange ein Rohr wirklich hält, hängt von Material, Verlegung und Nutzung ab. Sicherheit gibt nur der Blick mit der Kamera.',
    ),
    faq(
      'Müssen alte Abwasserrohre im Altbau erneuert werden?',
      'Nicht wegen des Alters allein. Ist das Rohr dicht und läuft gut ab, darf es bleiben. Bei Rissen, offenen Fugen oder eingebrochenen Stellen muss repariert werden.',
    ),
    faq(
      'Woran erkenne ich alte Abwasserrohre aus Asbestzement?',
      'Sie sind hellgrau, hart und matt und wurden bis in die 1990er Jahre eingebaut. Mit bloßem Auge lässt sich Asbest nicht sicher erkennen. Sägen, bohren oder brechen Sie solche Rohre deshalb nie selbst.',
    ),
    faq(
      'Kann man alte Rohre mit Hochdruck reinigen?',
      'Ja, wenn der Druck zum Material und Zustand passt. Bei sehr alten oder beschädigten Rohren sollte vorher eine Kamera hindurchfahren.',
    ),
  ],
}
