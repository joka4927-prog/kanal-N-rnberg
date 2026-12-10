import type { PostSeed } from './blog'
import { callout, faq, h2, ol, p, pt, source, table, ul } from './pt'

/**
 * Second half of „Tipps & Ratgeber rund um die Rohrreinigung“ (brief and rules: ratgeber-1.ts).
 * Repairing pipes is not offered until the owner confirms the Handwerksrolle entry: these texts
 * say that we clean, find and document the damage, and that a licensed firm repairs it.
 */
const LFU = 'https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf'
const SUN = 'https://www.nuernberg.de/internet/sun'
const UBA = 'https://www.umweltbundesamt.de/wanderratte'
const VERIVOX = 'https://www.verivox.de/wohngebaeudeversicherung/ratgeber/lohnt-es-sich-ableitungsrohre-mitzuversichern-1117883/'
const WENDELSTEIN =
  'https://www.wendelstein.de/fileadmin/Dateien/Cross7/Startseite/import/Burgerservice_%26_Politik/_Formulare/Merkblatt-Schutz-gegen-Rueckstau-aus-dem-Abwasserkanal-1700696634.pdf'
const VZ_NRW =
  'https://www.verbraucherzentrale.nrw/wissen/umwelt-haushalt/wasser/starkregenueberflutung-und-rueckstau-so-laeuft-das-haus-nicht-voll-wasser-13669'
const VZ =
  'https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/versicherungsschutz-gegen-elementarschaeden-11440'

export const defekt: PostSeed = {
  slug: 'abwasserrohr-defekt-erkennen',
  title: 'Abwasserrohr defekt? So erkennen Sie den Schaden früh',
  excerpt:
    'Ein wackelnder Stein in der Einfahrt, ein Geruch im Keller, die dritte Verstopfung in einem Jahr: Acht Anzeichen für ein undichtes Abwasserrohr und was Sie tun sollten, bevor es teuer wird.',
  categorySlug: 'kanaltechnik',
  publishedAt: '2026-12-04T09:00:00Z',
  serviceSlugs: ['kanalinspektion', 'hochdruckspuelung', 'kanalreinigung'],
  citySlugs: [],
  seoTitle: 'Abwasserrohr defekt oder undicht? 8 klare Anzeichen',
  metaDescription:
    'Abwasserrohr defekt oder undicht? Acht Anzeichen, die Sie selbst erkennen, wer repariert und zahlt und wie eine Kamera die Stelle findet.',
  body: pt(
    p('Ein Stein in der Einfahrt wackelt. Nach dem nächsten Regen steht dort eine Pfütze.'),
    p('Sie richten ihn wieder gerade. Im Frühjahr ist er erneut abgesackt, und diesmal sind es sechs.'),
    p('Unter der Einfahrt fehlt Erde. **Wohin ist sie verschwunden?**'),
    p(
      'Die Antwort liegt einen Meter tiefer, und sie erklärt, warum ein defektes Abwasserrohr so lange unbemerkt bleibt. Vorher die wichtigste Frage: Woran merken Sie es?',
    ),
    callout(
      'tip',
      'Kurz gesagt',
      'Typisch für ein defektes Abwasserrohr sind wiederkehrende Verstopfungen, Abwassergeruch, feuchte Stellen im Keller, abgesackte Platten und Ratten. Sicher ist es erst, wenn eine Kamera durch die Leitung gefahren ist.',
    ),
    h2('Acht Anzeichen für ein defektes oder undichtes Abwasserrohr'),
    table(
      'Anzeichen, mögliche Ursache und Dringlichkeit',
      ['Das fällt Ihnen auf', 'Das kann dahinterstecken', 'Wie eilig?'],
      [
        ['Dieselbe Leitung verstopft immer wieder', 'Versatz, Scherbe oder Wurzeln', 'Bald prüfen'],
        ['Es riecht dauerhaft nach Abwasser', 'Undichte Verbindung oder leerer Siphon', 'Bald prüfen'],
        ['Es gluckert trotz sauberem Abfluss', 'Engstelle oder fehlende Luft', 'Beobachten'],
        ['Rasen wächst über der Leitung auffällig kräftig', 'Abwasser sickert in den Boden', 'Bald prüfen'],
        ['Kellerwand oder Boden ist feucht', 'Wasser tritt aus dem Rohr aus', 'Schnell prüfen'],
        ['Platten oder Hof sacken ab', 'Erde wird ins Rohr gespült', 'Schnell prüfen, nicht befahren'],
        ['Ratten am oder im Haus', 'Offene Stelle an Rohr oder Anschluss', 'Schnell prüfen'],
        ['Erde oder Scherben im Schacht', 'Rohr ist gebrochen oder offen', 'Schnell prüfen'],
      ],
    ),
    p(
      `Ein Zeichen allein beweist noch nichts. Treffen zwei oder drei zusammen, sollten Sie nachsehen lassen. Das gilt auch für Ratten: Laut [Umweltbundesamt](${UBA}) dringen sie häufig über defekte Kanalanschlüsse in Wohnhäuser ein.`,
    ),
    h2('Warum bleibt ein undichtes Abwasserrohr so lange unbemerkt?'),
    p('Weil das Wasser weiterhin verschwindet. Nur eben nicht dorthin, wo es soll.'),
    p(
      `Das ist kein seltener Fall. Laut [Bayerischem Landesamt für Umwelt](${LFU}) können bis zu **80 Prozent der privaten Abwasserleitungen** beschädigt sein.`,
    ),
    p(
      'In Nürnberg prüft die Stadt ihre eigenen Kanäle laufend. Die Leitung unter Ihrem Haus prüft niemand, wenn Sie es nicht veranlassen.',
    ),
    h2('Wohin verschwindet die Erde?'),
    p('In das Rohr.'),
    p(
      `Durch einen Riss sickert Wasser aus dem Boden hinein und nimmt Erde mit. Das Abwasser trägt sie fort. Zurück bleibt ein Hohlraum, der mit jedem Jahr größer wird. Im schlimmsten Fall bricht laut [Landesamt](${LFU}) der Boden darüber ein.`,
    ),
    p('Der wackelnde Stein war also kein Pflasterproblem. Er war **die erste Meldung von unten**.'),
    h2('Was passiert, wenn man einfach abwartet?'),
    ul([
      '**Die Verstopfungen kommen öfter.** In die offene Stelle wachsen [Wurzeln](intern:post/wurzeln-im-abwasserrohr), an ihnen bleibt alles hängen.',
      '**Aus einer Stelle wird eine Strecke.** Ein kurzes Stück lässt sich von innen abdichten, eine eingebrochene Leitung nicht.',
      '**Das Haus wird nass.** Feuchte Wände trocknen nicht, solange Wasser nachkommt.',
      '**Der Verkauf wird schwierig.** Ohne Nachweis einer dichten Leitung kann der Wert eines Grundstücks laut Landesamt deutlich sinken.',
    ]),
    h2('Vier Denkfehler, die Zeit kosten'),
    ol([
      '**„Das Haus steht seit 50 Jahren, da hält auch das Rohr.“** Das Rohr ist genauso alt. Und im Gegensatz zum Dach hat es noch nie jemand angesehen.',
      '**„Wir lassen es einfach wieder reinigen.“** Reinigen macht den Weg frei. Den Riss schließt es nicht.',
      '**„Das wird schon das Grundwasser sein.“** Vielleicht. Mit einer Kamera wissen Sie es.',
      '**„Erst der Hof, dann die Leitung.“** Umgekehrt zahlen Sie das Pflaster nur einmal.',
    ]),
    h2('Abwasserrohr defekt: Was tun?'),
    ol([
      '**Aufschreiben:** Was fällt Ihnen auf, wo und seit wann? Wird es bei Regen schlimmer?',
      '**Absperren:** Befahren Sie abgesackte Stellen nicht mehr.',
      '**Reinigen und nachsehen:** Wir spülen die Leitung frei und fahren mit der Kamera hindurch. Bei der [Kanalinspektion](intern:service/kanalinspektion) sehen Sie, wo der Schaden sitzt und wie groß er ist.',
      '**Versicherung fragen:** Melden Sie den Schaden, bevor repariert wird, und heben Sie die Aufnahmen auf.',
      '**Reparieren lassen:** Das übernimmt ein dafür zugelassener Fachbetrieb. Mit unseren Aufnahmen weiß er, wo er ansetzen muss, statt auf Verdacht aufzugraben.',
    ]),
    h2('Wie schnell muss ein Schaden repariert werden?'),
    table(
      'Empfohlene Fristen nach dem Bayerischen Landesamt für Umwelt',
      ['Schaden', 'Empfohlene Frist'],
      [
        ['Gering', 'bis zur nächsten vorgeschriebenen Prüfung'],
        ['Mittel', 'innerhalb von höchstens fünf Jahren'],
        ['Groß', 'sofort oder kurzfristig, höchstens sechs Monate'],
      ],
    ),
    p('Liegt die Leitung im Grundwasser, halbieren sich die Fristen. Setzt Ihre Gemeinde eine eigene Frist, gilt diese.'),
    h2('Wer repariert und wer zahlt?'),
    p(
      'Auf dem eigenen Grundstück ist der Eigentümer zuständig. In Nürnberg reicht das bis zum Anschluss an den Straßenkanal, also auch unter die Fahrbahn. Im Mietshaus ist es Sache des Vermieters.',
    ),
    p(
      `Bei der **Wohngebäudeversicherung** kommt es auf den Vertrag an. Abwasserrohre außerhalb des Hauses müssen laut [Verivox](${VERIVOX}) meistens zusätzlich versichert werden. Suchen Sie in Ihren Unterlagen nach dem Wort „Ableitungsrohre“.`,
    ),
    h2('Wissen statt grübeln'),
    p('Vielleicht zeigt die Kamera einen Riss. Vielleicht zeigt sie ein sauberes, dichtes Rohr, und die Pfütze hat einen harmlosen Grund.'),
    p('In beiden Fällen ist das Rätselraten vorbei. **Sie wissen, woran Sie sind**, und entscheiden in Ruhe.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Erzählen Sie uns am Telefon, welche Anzeichen Sie bemerkt haben und wie alt das Haus ungefähr ist. Gibt es einen Entwässerungsplan oder einen Schacht, sagen Sie es dazu. Dann planen wir, wie wir in die Leitung schauen.',
    ),
    source(
      `Quellen: [Bayerisches Landesamt für Umwelt: Private Abwasserleitungen prüfen und sanieren](${LFU}), [Umweltbundesamt: Wanderratte](${UBA}), [Stadtentwässerung Nürnberg: Grundlagen der Grundstücksentwässerung](${SUN}/grundstuecksentwaesserung_grundlage.html), [Verivox: Ableitungsrohre](${VERIVOX})`,
    ),
  ),
  faqs: [
    faq(
      'Wie findet man eine undichte Stelle im Abwasserrohr?',
      'Mit einer Kamera. Zuerst wird die Leitung gereinigt, dann fährt die Kamera hindurch und zeigt Risse, offene Fugen und Wurzeln. Ein Zähler misst, wie weit die Stelle vom Einstieg entfernt ist.',
    ),
    faq(
      'Zahlt die Versicherung ein defektes Abwasserrohr?',
      'Das hängt vom Vertrag ab. Rohre im Haus sind in der Wohngebäudeversicherung oft enthalten, Rohre außerhalb des Hauses meist nur mit einem Zusatz. Fragen Sie nach, bevor die Reparatur beginnt.',
    ),
    faq(
      'Kann man ein Abwasserrohr reparieren, ohne aufzugraben?',
      'Oft ja. Einzelne Stellen lassen sich mit einem Kurzliner abdichten, längere Strecken mit einem Schlauch, der im alten Rohr aushärtet. Ist die Leitung eingebrochen, muss sie meist freigelegt werden.',
    ),
    faq(
      'Ist ein undichtes Abwasserrohr gefährlich?',
      'Auf Dauer ja. Abwasser kann Boden und Grundwasser verunreinigen, Wände durchfeuchten und den Boden unterspülen. Außerdem können Ratten durch offene Stellen ins Haus gelangen.',
    ),
  ],
}

export const rueckstau: PostSeed = {
  slug: 'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
  title: 'Warum kommt Wasser aus dem Abfluss hoch?',
  excerpt:
    'Das Wasser steigt, statt abzulaufen: Was Sie in den ersten Minuten tun, mit welcher Frage Sie die Ursache finden und wie Sie verhindern, dass der Keller beim nächsten Regen wieder vollläuft.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-12-03T08:30:00Z',
  serviceSlugs: ['notdienst', 'kanalreinigung', 'rohrreinigung'],
  citySlugs: [],
  seoTitle: 'Wasser kommt aus dem Abfluss hoch – was tun?',
  metaDescription:
    'Wasser kommt aus dem Abfluss hoch? Soforthilfe in fünf Schritten, die eine Frage zur Ursache und Schutz mit Rückstauklappe oder Hebeanlage.',
  body: pt(
    p('Draußen prasselt der Regen. Im Keller blubbert es.'),
    p('Sie machen Licht und sehen, wie das Wasser aus dem Bodenablauf **nach oben** kommt statt hinunter.'),
    p(
      'Jetzt zählen die nächsten Minuten. Und danach eine einzige Frage, mit der Sie erkennen, ob Ihr Rohr verstopft ist oder der Straßenkanal zurückdrückt.',
    ),
    p('Sie steht direkt nach der Soforthilfe. Denn die geht vor.'),
    h2('Wasser kommt aus dem Abfluss hoch: Was tun?'),
    ol([
      '**Wasser aus.** Nicht spülen, nicht duschen. Wasch- und Spülmaschine stoppen. Im Mehrfamilienhaus auch die Nachbarn warnen.',
      '**Strom beachten.** Steht Wasser an Steckdosen oder Geräten, betreten Sie den Raum nicht. Schalten Sie die Sicherung nur aus, wenn Sie trocken hinkommen.',
      '**Rückstauverschluss schließen,** falls es einen Notverschluss gibt.',
      '**Menschen und Dinge schützen.** Halten Sie Kinder und Haustiere fern, Abwasser enthält Keime. Stellen Sie hoch, was trocken bleiben soll.',
      '**Fotos machen,** bevor Sie aufräumen. Die Versicherung wird danach fragen.',
    ]),
    callout(
      'warning',
      'Das Wasser steigt weiter?',
      'Dann rufen Sie direkt an und füllen kein Formular aus. Unser Notdienst ist 24 Stunden am Tag telefonisch erreichbar. Bei großen Wassermengen im Keller hilft die Feuerwehr unter 112.',
    ),
    h2('Die eine Frage: Läuft bei Ihnen gerade irgendwo Wasser?'),
    p(
      'Kommt das Abwasser nur hoch, **wenn Sie selbst Wasser benutzen**, ist Ihre Leitung verstopft. Was oben hineinläuft, tritt am tiefsten Ablauf wieder aus.',
    ),
    p('Kommt es, **obwohl im Haus alles aus ist**, drückt wahrscheinlich der Kanal in der Straße zurück.'),
    table(
      'Wasser kommt hoch: Ursache und Zuständigkeit',
      ['Das Wasser kommt …', 'Wahrscheinliche Ursache', 'Wer hilft'],
      [
        ['wenn Sie duschen, spülen oder waschen', 'Verstopfung in Ihrer Leitung', 'Wir'],
        ['in der Dusche, wenn jemand die Toilette spült', 'Gemeinsames Rohr ist zu', 'Wir'],
        ['nur bei starkem Regen', 'Straßenkanal ist voll', 'Kanalbetrieb, danach Rückstauschutz'],
        ['auch in den Nachbarhäusern', 'Störung im öffentlichen Kanal', 'Kanalbetrieb der Gemeinde'],
      ],
    ),
    p(
      'Einen zweiten Hinweis gibt der Kontrollschacht auf Ihrem Grundstück. Ist er trocken, sitzt der Pfropfen zwischen Haus und Schacht. Ist er voll, liegt er weiter in Richtung Straße. Öffnen Sie den Deckel nur, wenn er leicht geht, und steigen Sie nie hinein.',
    ),
    h2('Warum drückt der Kanal zurück ins Haus?'),
    p(
      'Kein Kanal ist für jeden Wolkenbruch gebaut. Wird es zu viel, staut sich das Wasser bis zur Höhe der Straße. Diese Linie heißt **Rückstauebene**.',
    ),
    p(
      `Alles, was tiefer liegt, kann volllaufen: Kellerablauf, Waschküche, Bad im Souterrain. Auch ohne Regen ist das möglich, etwa nach einem Rohrbruch. So erklärt es das [Merkblatt des Marktes Wendelstein](${WENDELSTEIN}).`,
    ),
    h2('Fünf Fehler, die den Keller fluten'),
    ol([
      '**„Bei uns ist noch nie etwas passiert.“** Bis zu dem Regen, für den der Kanal zu klein ist.',
      '**Die Klappe nie anfassen.** Hängt ein Feuchttuch darin, schließt sie nicht. Das merken Sie erst, wenn sie gebraucht wird.',
      '**Den Verschluss in den Schacht vor dem Haus einbauen.** Dann sperrt er alles ab, und das Wasser aus den oberen Stockwerken läuft in den Keller.',
      '**Weiter spülen, weil es vielleicht doch abläuft.** Jeder Liter kommt unten wieder heraus.',
      '**Auf die Gemeinde hoffen.** Für den Schutz im Haus sind Eigentümer selbst verantwortlich.',
    ]),
    p(
      `Der letzte Punkt überrascht viele. Wer entgegen der Satzung keine Sicherung hat, trägt den Schaden nach Angaben der [Verbraucherzentrale NRW](${VZ_NRW}) selbst.`,
    ),
    h2('Rückstauklappe oder Hebeanlage?'),
    table(
      'Zwei Wege, den Keller zu schützen',
      ['Frage', 'Rückstauklappe', 'Hebeanlage'],
      [
        ['Was macht sie?', 'Schließt, sobald der Kanal drückt', 'Pumpt das Abwasser über die Straßenhöhe'],
        ['Können Sie währenddessen Wasser nutzen?', 'Im gesicherten Bereich nicht', 'Ja'],
        ['Passt zu', 'Kellerablauf und Waschküche', 'Bad und Wohnräume im Keller'],
      ],
    ),
    p(
      `Einmal im Monat ansehen, mindestens zweimal im Jahr warten: Das empfiehlt das [Merkblatt](${WENDELSTEIN}) für Rückstauverschlüsse. Schreiben Sie Datum und Ergebnis auf. Versicherer können danach fragen.`,
    ),
    h2('Zahlt die Versicherung bei Rückstau?'),
    p(
      `In der normalen Hausrat- und Wohngebäudeversicherung ist Rückstau meist nicht enthalten. Sie brauchen laut [Verbraucherzentrale](${VZ}) eine **Elementarschadenversicherung**. Fragen Sie dort nach, welche Sicherung und welche Wartung verlangt werden.`,
    ),
    h2('So helfen wir Ihnen'),
    ul([
      '**Ihr Rohr ist verstopft:** Wir suchen die Stelle und machen sie mit der [Rohrreinigung](intern:service/rohrreinigung) frei.',
      '**Die Leitung unter Haus oder Hof ist zu:** Mit der [Kanalreinigung](intern:service/kanalreinigung) spülen wir sie durch.',
      '**Es passiert mitten in der Nacht:** Unser [Notdienst](intern:service/notdienst) ist rund um die Uhr am Telefon.',
      '**Der Straßenkanal ist schuld:** Dann sagen wir Ihnen das und nennen Ihnen den zuständigen Betrieb.',
      '**Es ist wieder trocken:** Eine [Kanalinspektion](intern:service/kanalinspektion) zeigt, ob etwas im Rohr zurückgeblieben ist.',
    ]),
    h2('Der nächste Regen darf kommen'),
    p('Es prasselt wieder gegen die Scheibe. Sie hören es, drehen sich um und schlafen weiter.'),
    p('Die Leitung ist frei. Und im Keller bleibt es **still**.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns, aus welchem Ablauf das Wasser kommt, ob es gerade regnet und ob im Haus Wasser läuft. Mit diesen drei Angaben wissen wir meist schon, wo wir suchen müssen.',
    ),
    source(
      `Quellen: [Markt Wendelstein: Merkblatt Rückstau](${WENDELSTEIN}), [Verbraucherzentrale NRW: Starkregen und Rückstau](${VZ_NRW}), [Verbraucherzentrale: Elementarschäden](${VZ})`,
    ),
  ),
  faqs: [
    faq(
      'Warum kommt Wasser in der Dusche hoch, wenn ich die Toilette spüle?',
      'Weil beide an derselben Leitung hängen und diese hinter dem Abzweig verstopft ist. Das Wasser sucht sich den tiefsten Ausweg, und das ist meist die Dusche. Spülen Sie nicht weiter und lassen Sie das gemeinsame Rohr reinigen.',
    ),
    faq(
      'Was tun, wenn Wasser aus dem Abfluss kommt, sobald die Waschmaschine läuft?',
      'Halten Sie die Maschine an. Sie pumpt viel Wasser auf einmal ab, mehr als die verengte Leitung schafft. Reinigen Sie den Siphon. Hilft das nicht, sitzt der Belag tiefer im Rohr.',
    ),
    faq(
      'Warum kommt nur bei Regen Wasser aus dem Kellerabfluss?',
      'Dann ist wahrscheinlich der Kanal in der Straße voll und drückt zurück. Dagegen hilft keine Rohrreinigung, sondern ein Rückstauverschluss oder eine Hebeanlage.',
    ),
    faq(
      'Wen rufe ich in Nürnberg an, wenn der Kanal überläuft?',
      'Den Kanalbetrieb der Stadt: während der Dienstzeit 0911 231-4537, in Notfällen außerhalb der Dienstzeit 0911 231-3030 (Stand Dezember 2026). Ist die Straße trocken und nur Ihr Haus betroffen, rufen Sie uns an.',
    ),
  ],
}

export const inspektion: PostSeed = {
  slug: 'wann-ist-eine-kanalinspektion-sinnvoll',
  title: 'Wann ist eine Kanalinspektion mit Kamera sinnvoll?',
  excerpt:
    'Dach geprüft, Heizung geprüft, und was ist mit der Leitung unter dem Boden? Sieben Situationen, in denen sich die Kamera lohnt, und der Zeitpunkt, den viele verpassen.',
  categorySlug: 'kanaltechnik',
  publishedAt: '2026-11-18T08:00:00Z',
  serviceSlugs: ['kanalinspektion', 'hochdruckspuelung'],
  citySlugs: [],
  seoTitle: 'Kanalinspektion: wann die Kamera sinnvoll ist',
  metaDescription:
    'Wann ist eine Kanalinspektion sinnvoll oder Pflicht? Sieben Situationen, der beste Zeitpunkt, Ablauf und Kosten der Kanal-TV-Untersuchung.',
  body: pt(
    p('Der Kaufvertrag liegt bereit. Dach geprüft, Heizung geprüft, Fenster geprüft.'),
    p('Eine Leitung hat niemand angesehen. Sie liegt unter der Bodenplatte und ist so alt wie das Haus.'),
    p('Ob sie dicht ist, weiß an diesem Tag keiner am Tisch.'),
    p(
      'Dabei gibt es **einen Zeitpunkt, zu dem sich der Blick ins Rohr am meisten lohnt**. Viele verpassen ihn, manche um nur wenige Tage. Wir kommen gleich darauf zurück.',
    ),
    callout(
      'tip',
      'Kurz gesagt',
      'Eine Kanalinspektion ist sinnvoll, wenn eine Leitung immer wieder verstopft, wenn es feucht wird oder riecht, vor dem Hauskauf, vor einem Umbau und wenn die Gemeinde einen Nachweis verlangt. Die Kamera zeigt die Ursache, ohne dass jemand graben muss.',
    ),
    h2('Sieben Situationen, in denen sich die Kanalinspektion lohnt'),
    table(
      'Wann die Kamera hilft',
      ['Situation', 'Was sie klärt'],
      [
        ['Dieselbe Stelle verstopft immer wieder', 'Versatz, Wurzeln oder zu wenig Gefälle'],
        ['Feuchter Keller oder Abwassergeruch', 'Ob Wasser aus dem Rohr austritt'],
        ['Platten oder Hof sacken ab', 'Ob Erde in die Leitung gespült wird'],
        ['Sie kaufen ein älteres Haus', 'Ob bald eine Reparatur ansteht'],
        ['Bad, Keller oder Einfahrt werden erneuert', 'Ob das Rohr darunter noch hält'],
        ['Nach Rückstau oder Starkregen', 'Ob Schlamm oder Schäden zurückgeblieben sind'],
        ['Ein Schreiben der Gemeinde', 'Der Zustand der Leitung für den Nachweis'],
      ],
    ),
    h2('Wann ist der beste Zeitpunkt?'),
    p('**Bevor etwas darüberliegt.** Fliesen, Pflaster oder Ihre Unterschrift.'),
    p('Vor dem Umbau ist ein Riss eine Position auf dem Plan. Danach ist er ein aufgestemmter neuer Boden.'),
    p('Vor dem Kauf ist er ein Thema beim Preis. Danach ist er Ihr Problem.'),
    h2('Raten kostet mehr als nachsehen'),
    p('Kommt Ihnen das bekannt vor?'),
    ul([
      '**Die dritte Reinigung in einem Jahr.** Jedes Mal läuft es wieder, und jedes Mal nur ein paar Monate.',
      '**Die Wand wird gestrichen, der Fleck kommt zurück.** Niemand fragt, woher das Wasser stammt.',
      '**Es wird auf Verdacht aufgegraben.** An der falschen Stelle.',
    ]),
    p('Jeder dieser Schritte kostet Geld und Nerven. Und nach keinem wissen Sie mehr als vorher.'),
    h2('Ist eine Kanalinspektion Pflicht?'),
    p(
      'In vielen Gemeinden ja. In **Nürnberg** müssen private Leitungen im Erdreich alle 25 Jahre geprüft werden, im Wasserschutzgebiet alle zehn. Andere Orte der Region haben eigene Fristen.',
    ),
    p(
      'Welche für Sie gilt, steht in unserer Übersicht zur [Dichtheitsprüfung](intern:post/dichtheitspruefung-abwasserleitung-fristen-nuernberg).',
    ),
    h2('So läuft eine Kanal-TV-Untersuchung ab'),
    ol([
      '**Besprechen:** Welche Leitung ist betroffen? Gibt es Schacht, Reinigungsöffnung oder Plan?',
      '**Reinigen:** Nur ein sauberes Rohr zeigt seine Schäden. Meist geht eine [Hochdruckspülung](intern:service/hochdruckspuelung) voraus.',
      '**Befahren:** Eine Schiebekamera oder ein kleiner Fahrwagen fährt durch die Leitung. Ein Zähler misst die Strecke.',
      '**Zeigen:** Sie sehen die Aufnahmen, und wir erklären sie in normalen Worten.',
      '**Entscheiden:** Sie wissen, ob eine Reinigung genügt, ob man beobachten kann oder ob repariert werden muss.',
    ]),
    h2('Was zeigt die Kamera, und was nicht?'),
    ul([
      '**Sie zeigt** Risse, Brüche, Versätze, Wurzeln, Ablagerungen und falsche Anschlüsse.',
      '**Sie zeigt nicht,** ob jede Fuge unter Druck dicht ist. Dafür gibt es die Prüfung mit Wasser oder Luft.',
      '**Sie kommt nicht** durch eingestürzte Rohre und sehr enge Bögen. Oft hilft dann ein zweiter Zugang.',
    ]),
    h2('Was kostet eine Kanalinspektion?'),
    p(
      'Das hängt von der Länge der Leitung, den Abzweigen und dem Zugang ab. Rufen Sie uns an oder [fordern Sie einen Rückruf an](/kontakt/#rueckruf). Wir informieren Sie über Preis und Ablauf.',
    ),
    p(
      'Was den Preis außerdem beeinflusst, lesen Sie unter [Was kostet eine Rohrreinigung in Nürnberg?](intern:post/was-kostet-eine-professionelle-rohrreinigung)',
    ),
    h2('Ein Bild, und die Sorge ist vom Tisch'),
    p('Sie stehen neben dem Monitor. Meter für Meter zieht das Rohr vorbei.'),
    p(
      'Dann wissen Sie es. Entweder: **alles in Ordnung.** Oder: hier ist die Stelle, und sie ist kleiner, als Sie befürchtet haben. Oder größer, aber Sie erfahren es rechtzeitig.',
    ),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Nennen Sie uns den Anlass, den Ort und das ungefähre Baujahr des Hauses. Haben Sie einen Entwässerungsplan, halten Sie ihn bereit. Wir sagen Ihnen, wie wir in die Leitung kommen und womit Sie rechnen können.',
    ),
    source(`Quelle: [Stadtentwässerung Nürnberg: Wiederkehrende Überprüfung](${SUN}/grundstuecksentwaesserung_wuep.html)`),
  ),
  faqs: [
    faq(
      'Was ist eine Kanalinspektion?',
      'Bei einer Kanalinspektion fährt eine Kamera durch die Abwasserleitung und zeichnet ihren Zustand auf. Man nennt sie auch Kanal-TV-Untersuchung oder Kamerabefahrung. So findet man Schäden, ohne aufzugraben.',
    ),
    faq(
      'Wie oft sollte man eine Kanalinspektion machen?',
      'Mindestens so oft, wie es die Satzung Ihrer Gemeinde verlangt. In Nürnberg sind das alle 25 Jahre. Bei älteren Leitungen, Bäumen in der Nähe oder wiederkehrenden Verstopfungen ist es früher sinnvoll.',
    ),
    faq(
      'Muss für die Kamera etwas aufgegraben werden?',
      'In der Regel nicht. Die Kamera kommt über einen Schacht oder eine Reinigungsöffnung in die Leitung. Fehlt beides, suchen wir mit Ihnen einen anderen Zugang.',
    ),
    faq(
      'Lohnt sich eine Kanalinspektion vor dem Hauskauf?',
      'Bei älteren Häusern ja. Die Leitungen liegen unter dem Haus, und ihr Zustand steht selten im Exposé. Sprechen Sie den Termin mit dem Verkäufer ab, denn Schacht und Keller müssen zugänglich sein.',
    ),
  ],
}
