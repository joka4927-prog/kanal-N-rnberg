import type { PostSeed } from './blog'
import { callout, faq, h2, ol, p, pt, source, table, ul } from './pt'

/**
 * „Tipps & Ratgeber rund um die Rohrreinigung“, part 3: toilet, home remedies, shower, sink
 * (brief and rules: ratgeber-1.ts). No prices and no other providers, see ratgeber-1.ts.
 */

export const toilette: PostSeed = {
  slug: 'toilette-verstopft-was-tun',
  title: 'Toilette verstopft: Was tun, wenn das Wasser steht?',
  excerpt:
    'Das Wasser steigt bis knapp unter den Rand, und die Hand liegt schon wieder auf der Spültaste. Was Sie jetzt tun, was Sie lassen und woran Sie merken, dass es nicht an der Toilette liegt.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-12-04T10:00:00Z',
  serviceSlugs: ['wc-verstopfung', 'rohrreinigung', 'notdienst'],
  citySlugs: [],
  seoTitle: 'Toilette verstopft – was tun? Soforthilfe in 5 Schritten',
  metaDescription:
    'Toilette verstopft und das Wasser steht? Fünf Schritte für jetzt, drei Fehler, die alles überlaufen lassen, und wann es kein WC-Problem ist.',
  body: pt(
    p('Sie drücken die Spülung. Das Wasser steigt.'),
    p('Es steigt weiter. Kurz unter dem Rand bleibt es stehen, und Sie halten die Luft an.'),
    p('Jetzt passiert bei vielen **der Reflex, der das Bad unter Wasser setzt**. Welcher das ist, steht im ersten Schritt.'),
    h2('Toilette verstopft: Was tun? Fünf Schritte'),
    ol([
      '**Nicht noch einmal spülen.** Das ist der Reflex. Jede Spülung bringt mehrere Liter in eine Schüssel, die nicht abläuft.',
      '**Wasser stoppen.** Läuft der Spülkasten nach, drehen Sie das Eckventil daneben zu.',
      '**Warten und abschöpfen.** Oft sinkt das Wasser nach einigen Minuten. Wenn nicht, schöpfen Sie mit einem Becher etwas in einen Eimer.',
      '**Spülmittel und warmes Wasser.** Einen kräftigen Schuss Spülmittel in die Schüssel, dann heißes, aber **nicht kochendes** Wasser vorsichtig nachgießen. Kurz einwirken lassen.',
      '**Pümpeln.** Eine Saugglocke mit Kragen dichtet am besten. Setzen Sie sie dicht auf und arbeiten Sie gleichmäßig mit Druck und Zug.',
    ]),
    p(
      'Bei zu viel Papier reicht das meistens. Backpulver mit Essig schäumt schön, löst eine echte Verstopfung in der Toilette aber in der Regel nicht.',
    ),
    h2('Drei Fehler, die es schlimmer machen'),
    ul([
      '**Rohrreiniger einfüllen.** Im stehenden Wasser kommt die Lauge kaum am Pfropfen an. Danach sitzt in der Schüssel ein ätzender Cocktail.',
      '**Mit Draht oder Kleiderbügel stochern.** Das zerkratzt die Keramik, und im Bogen bleibt der Draht gern stecken.',
      '**Eine Spirale hineinzwingen.** Im Abgang der Toilette verhakt sie sich leicht. Im schlimmsten Fall muss die Toilette abgebaut werden.',
    ]),
    source(
      'Quellen: [gesund.bund.de: Chemikalien im Haushalt](https://gesund.bund.de/chemikalien-im-haushalt), [Umweltbundesamt: Umweltfreundlich reinigen](https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/haushalt-wohnen/reinigung-im-haushalt)',
    ),
    h2('Liegt es an der Toilette oder am Rohr dahinter?'),
    p('Drehen Sie kurz am Waschbecken und an der Dusche das Wasser auf. Nur kurz. Was Sie sehen, verrät Ihnen fast alles.'),
    table(
      'Wo die Verstopfung sitzt',
      ['Das beobachten Sie', 'Das bedeutet es'],
      [
        ['Nur die Toilette läuft schlecht ab', 'Der Pfropfen sitzt direkt dahinter'],
        ['Wasser kommt in der Dusche hoch', 'Die gemeinsame Leitung ist zu'],
        ['Es gluckert im Waschbecken', 'Die gemeinsame Leitung oder das Fallrohr wird eng'],
        ['Auch die Nachbarn haben Probleme', 'Fallrohr oder Grundleitung im Haus ist verstopft'],
        ['Es verstopft alle paar Wochen', 'Urinstein, Fremdkörper oder ein Schaden im Rohr'],
      ],
    ),
    p(
      'Trifft eine der unteren vier Zeilen zu, bringt weiteres Pümpeln nichts. Sie kämpfen dann gegen etwas, das mehrere Meter entfernt liegt.',
    ),
    h2('Wenn die Toilette immer wieder verstopft'),
    p('Einmal ist Pech. **Dreimal ist eine Ursache.**'),
    ul([
      '**Feuchttücher:** Sie lösen sich nicht richtig auf, auch wenn [„spülbar“ auf der Packung steht](https://www.verbraucherzentrale.nrw/faq/feuchttuecher-in-der-toilette-entsorgen-109516).',
      '**Etwas ist hineingefallen:** ein Duftstein, eine Zahnbürste, ein Spielzeugauto. Daran bleibt jedes Papier hängen.',
      '**Eine harte Kruste:** Wie Sie sie loswerden, steht unter [Urinstein und Kalk im Abflussrohr entfernen](intern:post/urinstein-kalk-im-abflussrohr-entfernen).',
    ]),
    h2('Wann sollten Sie uns anrufen?'),
    ul([
      '**Sofort,** wenn das WC überläuft, mehrere Abflüsse betroffen sind oder Abwasser hochdrückt. Unser [Notdienst](intern:service/notdienst) ist rund um die Uhr erreichbar.',
      '**Heute,** wenn es Ihre einzige Toilette ist.',
      '**Zum nächsten Werktag,** wenn das Wasser langsam abläuft und es eine zweite Toilette gibt.',
    ]),
    p(
      'Bei einer [WC-Verstopfung](intern:service/wc-verstopfung) arbeiten unsere Monteure durch die Schüssel oder über eine Reinigungsöffnung. Ausgebaut wird die Toilette nur selten. Danach spülen wir gemeinsam zur Probe.',
    ),
    p(
      '**Was kostet das?** Rufen Sie uns an oder [fordern Sie einen Rückruf an](/kontakt/#rueckruf). Wir informieren Sie über Preis und Ablauf und beantworten Ihre Fragen.',
    ),
    h2('Das schönste Geräusch des Tages'),
    p('Sie drücken die Spülung. Es rauscht, es zieht ab, und der Wasserstand ist wieder dort, wo er hingehört.'),
    p('Mehr wollten Sie gar nicht.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns, ob das Wasser steht oder langsam sinkt, ob auch Dusche oder Waschbecken betroffen sind und was Sie schon versucht haben. Haben Sie Rohrreiniger benutzt, erwähnen Sie es bitte unbedingt.',
    ),
    source(
      'Quellen: [Stiftung Warentest: Abfluss verstopft – wer zahlt die Reinigung?](https://www.test.de/Abfluss-verstopft-Wer-zahlt-die-Reinigung-5253426-0/), [Gesetze im Internet: § 538 BGB](https://www.gesetze-im-internet.de/bgb/__538.html), [Haufe: Rohrverstopfung (Mietrecht)](https://www.haufe.de/id/beitrag/rohrverstopfung-mietrecht-HI639296.html)',
    ),
  ),
  faqs: [
    faq(
      'Was tun, wenn die Toilette verstopft ist und das Wasser bis oben steht?',
      'Spülen Sie nicht noch einmal und drehen Sie das Eckventil am Spülkasten zu. Warten Sie einige Minuten und schöpfen Sie dann etwas Wasser in einen Eimer. Erst danach sollten Sie mit der Saugglocke arbeiten.',
    ),
    faq(
      'Was hilft bei verstopfter Toilette ohne Pümpel?',
      'Geben Sie reichlich Spülmittel in die Schüssel und gießen Sie vorsichtig heißes, nicht kochendes Wasser nach. Lassen Sie es einige Minuten einwirken. Bei zu viel Papier genügt das oft.',
    ),
    faq(
      'Hilft Cola oder Backpulver gegen eine verstopfte Toilette?',
      'Kaum. Beides sprudelt, löst aber einen festen Pfropfen aus Papier oder Feuchttüchern in der Regel nicht. Warmes Wasser mit Spülmittel und eine Saugglocke sind die bessere Wahl.',
    ),
    faq(
      'Wer zahlt, wenn in der Mietwohnung die Toilette verstopft ist?',
      'Bei normaler Nutzung zahlt meist der Vermieter. Hat ein Mieter die Verstopfung nachweislich verursacht, etwa mit Feuchttüchern, kann der Vermieter die Kosten zurückverlangen.',
    ),
  ],
}

export const hausmittel: PostSeed = {
  slug: 'abfluss-verstopft-was-koennen-sie-selbst-tun',
  title: 'Abfluss verstopft: Diese Hausmittel helfen wirklich',
  excerpt:
    'Natron, Essig, Cola, Spülmaschinentabs: Was davon löst einen verstopften Abfluss, was schäumt nur schön? Die richtige Reihenfolge und der Punkt, an dem Sie besser aufhören.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-11-04T08:00:00Z',
  serviceSlugs: ['abflussreinigung', 'rohrreinigung', 'hochdruckspuelung'],
  citySlugs: [],
  seoTitle: 'Abfluss verstopft: Hausmittel, die wirklich helfen',
  metaDescription:
    'Abfluss verstopft? Welche Hausmittel wirken, was nur schäumt, wie Sie Siphon und Saugglocke richtig nutzen und was zu tun ist, wenn nichts hilft.',
  body: pt(
    p('Das Waschbecken ist halb voll. In der Küche steht das Natron, daneben der Essig.'),
    p('Es zischt und schäumt, dass es eine Freude ist. Dann ist es wieder still. **Und das Wasser steht noch genauso hoch wie vorher.**'),
    p('Was ist schiefgegangen? Meistens gar nichts. Das Mittel war nur für ein anderes Problem gedacht.'),
    p(
      'Welches Hausmittel zu welcher Verstopfung passt, sehen Sie gleich auf einen Blick. Vorher brauchen Sie zehn Sekunden für eine Probe.',
    ),
    h2('Die Zehn-Sekunden-Probe: Wo sitzt es?'),
    p('Öffnen Sie den Hahn am nächsten Waschbecken oder an der Dusche.'),
    ul([
      '**Dort läuft alles normal ab:** Die Verstopfung sitzt im Siphon oder kurz dahinter. Hier können Sie selbst viel erreichen.',
      '**Dort steht es auch:** Sie sitzt in der gemeinsamen Leitung. Hausmittel kommen dort nicht an. Lassen Sie kein Wasser mehr laufen.',
    ]),
    h2('Welche Hausmittel helfen bei einem verstopften Abfluss?'),
    table(
      'Hausmittel im Vergleich',
      ['Hausmittel', 'Hilft bei', 'Hilft nicht bei'],
      [
        ['Spülmittel und heißes Wasser', 'frischem Fett in der Küche', 'Haaren und altem Belag'],
        ['Natron oder Backpulver mit Essig', 'Geruch und leichtem Belag', 'festen Pfropfen'],
        ['Aufgelöste Spülmaschinentabs', 'Fett und Speiseresten', 'Haaren und Gegenständen'],
        ['Cola', 'sehr leichtem Belag, nur bedingt', 'echten Verstopfungen'],
        ['Saugglocke', 'Pfropfen nahe am Abfluss', 'Verstopfungen tief im Rohr'],
      ],
    ),
    p('Von der Mischung aus Cola und Minzbonbons raten wir ab. Sie spritzt, hilft kaum und kann im schlimmsten Fall das Rohr beschädigen.'),
    h2('Abfluss frei machen: die richtige Reihenfolge'),
    ol([
      '**Haare herausziehen.** Stöpsel oder Gitter abnehmen und alles entfernen, was Sie sehen. Es ist mehr, als Sie denken.',
      '**Saugglocke benutzen.** Verschließen Sie den Überlauf mit einem nassen Lappen. Sonst entweicht der Druck, und Sie pumpen umsonst.',
      '**Siphon reinigen.** Eimer darunter, Muttern von Hand lösen, ausbürsten, wieder zuschrauben. Dabei taucht übrigens auch verlorener Schmuck auf.',
      '**Handspirale versuchen.** Langsam einführen und gleichmäßig drehen. Nie mit Gewalt.',
      '**Nachspülen.** Mit heißem Leitungswasser. Kochendes Wasser kann Kunststoffrohre und Dichtungen belasten.',
    ]),
    h2('Drei Dinge, die Sie besser lassen'),
    ul([
      '**Chemische Rohrreiniger:** Sie lösen feste Pfropfen selten und können Rohre und Dichtungen angreifen.',
      '**Zwei Mittel mischen:** Treffen Säure und Chlorreiniger aufeinander, entsteht giftiges Chlorgas.',
      '**Immer weiter probieren:** Nach dem dritten Versuch ist der Pfropfen meistens nur fester.',
    ]),
    h2('Abfluss verstopft und nichts hilft: Warum?'),
    p('Dann liegt es selten an Ihnen. Der Pfropfen sitzt nur dort, wo Hausmittel nicht hinkommen.'),
    ul([
      '**Die Saugglocke zieht nicht:** Irgendwo entweicht Luft. Verschließen Sie auch das zweite Becken der Doppelspüle.',
      '**Die Spirale kommt nicht weiter:** Sie steckt in einem engen Bogen.',
      '**Die Spirale geht durch, es läuft trotzdem nicht:** Sie hat nur ein Loch in das Fett gestochen. Es schließt sich schnell wieder.',
      '**Der Siphon ist sauber, das Rohr trotzdem zu:** Die Verstopfung sitzt in der Wand oder in der gemeinsamen Leitung.',
    ]),
    p(
      'Wie Sie die Stelle weiter eingrenzen, zeigt der Beitrag [Rohr verstopft: So finden Sie heraus, wo es sitzt](intern:post/rohr-verstopft-was-tun).',
    ),
    h2('Wann ist es ein Fall für uns?'),
    ul([
      'Mehrere Abflüsse laufen gleichzeitig schlecht ab.',
      'Abwasser kommt aus Dusche, Bodenablauf oder Toilette hoch.',
      'Es verstopft nach kurzer Zeit schon wieder.',
      'Im Becken steht ein chemischer Reiniger, und nichts bewegt sich.',
    ]),
    p(
      'Bei der [Abflussreinigung](intern:service/abflussreinigung) holen wir heraus, was das Rohr verengt. Bei Fett in langen Leitungen nehmen wir die [Hochdruckspülung](intern:service/hochdruckspuelung), weil sie die ganze Rohrwand sauber macht.',
    ),
    h2('Hahn auf, Wasser weg'),
    p('Kein Warten, bis es endlich abgelaufen ist. Kein grauer Rand im Becken. Keine Flasche Rohrreiniger mehr unter der Spüle.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns, welcher Abfluss betroffen ist, was Sie schon versucht haben und wie weit die Spirale gekommen ist. Mit diesen Angaben bringt der Monteur gleich das passende Werkzeug mit.',
    ),
    source('Quelle: [gesund.bund.de: Chemikalien im Haushalt](https://gesund.bund.de/chemikalien-im-haushalt)'),
  ),
  faqs: [
    faq(
      'Wie lange muss Backpulver mit Essig im Abfluss einwirken?',
      'Etwa 15 bis 30 Minuten. Decken Sie den Abfluss mit einem feuchten Tuch ab und spülen Sie danach mit heißem Leitungswasser nach. Gegen einen festen Pfropfen aus Haaren hilft es kaum.',
    ),
    faq(
      'Hilft Cola bei einem verstopften Abfluss?',
      'Nur bei ganz leichtem Belag, und auch dann nur bedingt. Haare, Fett und Feuchttücher löst Cola nicht auf.',
    ),
    faq(
      'Warum hilft der Pümpel nicht?',
      'Meist entweicht die Luft über den Überlauf oder über ein zweites Becken. Verschließen Sie beides mit einem nassen Lappen. Sitzt die Verstopfung tief im Rohr, reicht der Druck der Saugglocke nicht bis dorthin.',
    ),
    faq(
      'Darf ich kochendes Wasser in den Abfluss gießen?',
      'Besser nicht. Viele Abflussrohre sind aus Kunststoff, und kochendes Wasser kann Rohre und Dichtungen belasten. Heißes Wasser aus der Leitung genügt.',
    ),
  ],
}

export const dusche: PostSeed = {
  slug: 'dusche-verstopft-was-tun',
  title: 'Dusche verstopft? So läuft das Wasser wieder ab',
  excerpt:
    'Nach zwei Minuten stehen Sie bis zu den Knöcheln im Wasser. Wie Sie den Duschabfluss öffnen und reinigen, was bei bodengleichen Duschen anders ist und wann es nicht an den Haaren liegt.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-12-04T10:10:00Z',
  serviceSlugs: ['abflussreinigung', 'rohrreinigung', 'hochdruckspuelung'],
  citySlugs: [],
  seoTitle: 'Dusche verstopft – was tun? Abfluss schnell frei',
  metaDescription:
    'Dusche läuft nicht ab? So reinigen Sie den Duschabfluss in fünf Schritten, auch bei bodengleichen Duschen, und erkennen ein tieferes Problem.',
  body: pt(
    p('Das Wasser ist warm, der Kopf noch halb im Schlaf. Dann merken Sie es.'),
    p('Es steht Ihnen bis zu den Knöcheln.'),
    p('Sie duschen schneller. Morgen auch. Übermorgen legen Sie ein Handtuch vor die Tür, weil es überläuft.'),
    p(
      'Dabei sitzt die Ursache meistens nur **eine Handbreit unter dem Gitter**. Und wenn nicht, verrät es Ihnen ein einziges Geräusch. Dazu gleich mehr.',
    ),
    h2('Dusche läuft nicht ab: Woran liegt es?'),
    p(
      'Fast immer an zwei Dingen, die einzeln harmlos sind: **Haare und Seife**. Zusammen mit dem Kalk aus dem Wasser werden sie zu einem grauen Filz. Er fängt alles ein, was danach kommt.',
    ),
    h2('Duschabfluss reinigen in fünf Schritten'),
    ol([
      '**Gitter abnehmen.** Meist lässt es sich einfach herausheben oder mit einer Schraube lösen.',
      '**Geruchverschluss herausziehen.** Das ist der Becher darunter. Oft sitzt er nur gesteckt.',
      '**Haare entfernen.** Handschuhe an, alles heraus und in den Restmüll. Nicht in die Toilette.',
      '**Becher bürsten.** Mit warmem Wasser und Spülmittel, gegen Kalk mit etwas Zitronensäure.',
      '**Einsetzen und testen.** Der Becher muss dicht sitzen und mit Wasser gefüllt sein. Sonst riecht es bald nach Kanal.',
    ]),
    p(
      'Läuft es danach nur wenig besser, versuchen Sie die Saugglocke. Verschließen Sie dabei den Abfluss am Waschbecken, denn beide hängen oft an derselben Leitung.',
    ),
    source('Quelle: [Bundesstadt Bonn: Belästigung durch Kanalgerüche](https://www.bonn.de/vv/produkte/Belaestigung-durch-Kanalgerueche)'),
    h2('Was ist bei bodengleichen Duschen anders?'),
    p(
      'Das Wasser fließt hier über eine **fast ebene Fläche** ab, und der Ablauf ist oft flach gebaut. Deshalb bleibt mehr liegen, und er setzt sich schneller zu.',
    ),
    table(
      'Duschwanne und bodengleiche Dusche im Vergleich',
      ['Merkmal', 'Duschwanne', 'Bodengleiche Dusche'],
      [
        ['Gefälle', 'Wanne leitet das Wasser zum Ablauf', 'Boden fast eben'],
        ['Reinigen', 'Sieb alle paar Wochen', 'Rinne und Einsatz häufiger'],
        ['Wenn es überläuft', 'Die Wanne hält Wasser zurück', 'Es läuft sofort ins Bad'],
      ],
    ),
    p(
      'Steht das Wasser schon auf den Fliesen, warten Sie nicht bis zum Wochenende. Unter dem Boden sieht man Feuchtigkeit erst, wenn sie längst da ist.',
    ),
    h2('Das Geräusch, das alles verrät'),
    p('Spülen Sie die Toilette und hören Sie zur Dusche hin.'),
    p(
      '**Gluckert es?** Dann sitzt das Problem nicht unter dem Gitter. Es sitzt in der Leitung, die Dusche, WC und Waschbecken gemeinsam benutzen. Steigt sogar Wasser auf, ist sie fast zu.',
    ),
    h2('Vier Gewohnheiten, die Duschen verstopfen'),
    ul([
      '**Das Sieb herausnehmen, weil es „nur stört“.** Ohne Sieb landet jede Haarwäsche im Rohr.',
      '**Nach dem Renovieren die Eimer in der Dusche ausspülen.** Fugenmörtel wird im Rohr wieder hart.',
      '**Rohrreiniger auf Vorrat.** Einen festen Pfropfen aus Haaren lösen sie oft nicht, und manchen Rohren schaden sie.',
      '**Warten, bis gar nichts mehr geht.** Ein langsamer Abfluss ist schneller gereinigt als ein verschlossener.',
    ]),
    source(
      'Quellen: [Verbraucherzentrale NRW: Rohrverstopfung vorbeugen](https://www.verbraucherzentrale.nrw/wissen/umwelt-haushalt/abfall/rohrverstopfung-vorbeugen-kein-fett-ins-waschbecken-kippen-45979), [ÖKO-TEST: Abflussreiniger im Test](https://www.oekotest.de/bauen-wohnen/Abflussreiniger-im-Test-Nur-ein-Rohrreiniger-ueberzeugt-in-der-Praxis_15196_1.html), [Stadt Nürnberg: Entwässerungssatzung, § 15](https://www.nuernberg.de/imperia/md/zentral/dokumente/stadtrecht/800_120.pdf)',
    ),
    h2('So helfen wir'),
    ul([
      '**Haare und Seife im Rohr:** Unsere Monteure lösen sie bei der [Abflussreinigung](intern:service/abflussreinigung) mechanisch.',
      '**Die gemeinsame Leitung ist zu:** Dann reicht die [Rohrreinigung](intern:service/rohrreinigung) bis zur Engstelle.',
      '**Es kommt immer wieder:** Die [Kanalinspektion](intern:service/kanalinspektion) zeigt, ob Gefälle fehlt oder Mörtel im Rohr sitzt.',
    ]),
    h2('Duschen, so lange Sie wollen'),
    p('Das Wasser trifft auf den Boden und ist weg. Sie stehen auf Fliesen statt in einer Pfütze.'),
    p('Und das Handtuch vor der Tür hängt wieder am Haken.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns, ob es eine Duschwanne oder eine bodengleiche Dusche ist, ob es beim Spülen der Toilette gluckert und ob kürzlich renoviert wurde. Dann wissen wir, womit wir anfangen.',
    ),
    source(
      'Quellen: [gesund.bund.de: Chemikalien im Haushalt](https://gesund.bund.de/chemikalien-im-haushalt), [Stiftung Warentest: Abfluss verstopft – wer zahlt die Reinigung?](https://www.test.de/Abfluss-verstopft-Wer-zahlt-die-Reinigung-5253426-0/)',
    ),
  ),
  faqs: [
    faq(
      'Was tun, wenn die Dusche trotz Rohrreiniger nicht abläuft?',
      'Füllen Sie nichts nach. Einen festen Haarpfropfen lösen Rohrreiniger oft nicht. Spülen Sie mit viel Wasser nach, sofern es abläuft, und lassen Sie den Pfropfen mechanisch entfernen. Sagen Sie dem Monteur, welches Mittel im Rohr ist.',
    ),
    faq(
      'Wie bekomme ich Haare aus dem Duschabfluss?',
      'Nehmen Sie das Gitter und den Einsatz heraus und ziehen Sie die Haare mit Handschuhen ab. Tiefer sitzende Haare erreichen Sie mit einem Kunststoffstreifen mit Widerhaken.',
    ),
    faq(
      'Warum läuft die bodengleiche Dusche so langsam ab?',
      'Die Fläche ist fast eben, und der Ablauf ist oft flach gebaut. Schon eine dünne Schicht aus Haaren und Seife bremst das Wasser. Reinigen Sie Rinne und Einsatz deshalb öfter als bei einer Duschwanne.',
    ),
    faq(
      'Dusche verstopft: Wer zahlt, Mieter oder Vermieter?',
      'Haare gehören zur normalen Nutzung. Deshalb zahlt meist der Vermieter, wenn das Rohr gereinigt werden muss. Halten Sie das Sieb trotzdem sauber, dann kommt es gar nicht erst so weit.',
    ),
  ],
}

export const spuele: PostSeed = {
  slug: 'spuele-verstopft-kuechenabfluss-frei-machen',
  title: 'Spüle verstopft? So wird der Küchenabfluss wieder frei',
  excerpt:
    'Der Abwasch wartet, und im Becken schwimmt das Nudelwasser. Wie Sie den Küchenabfluss ohne Chemie frei bekommen und warum die Spüle manchmal nicht abläuft, obwohl der Siphon sauber ist.',
  categorySlug: 'abflussprobleme',
  publishedAt: '2026-12-04T10:20:00Z',
  serviceSlugs: ['abflussreinigung', 'hochdruckspuelung', 'rohrwartung'],
  citySlugs: [],
  seoTitle: 'Spüle verstopft – was tun? Küchenabfluss frei machen',
  metaDescription:
    'Spüle verstopft? Küchenabfluss Schritt für Schritt frei machen, ohne Chemie. Und warum sie nicht abläuft, obwohl der Siphon frei ist.',
  body: pt(
    p('Das Essen war gut. Die Küche sieht entsprechend aus.'),
    p('Sie lassen Wasser ein, und es bleibt. Obenauf schwimmen zwei Nudeln und ein Stück Petersilie.'),
    p('Also schrauben Sie den Siphon ab, putzen ihn blank und setzen ihn wieder ein. Hahn auf. **Und das Wasser steht immer noch.**'),
    p('Das ist der Moment, in dem viele an sich zweifeln. Zu Unrecht. Warum, lesen Sie nach den ersten Schritten.'),
    h2('Spüle verstopft: Was tun?'),
    ol([
      '**Wasser abschöpfen** und die Spülmaschine ausschalten. Sie pumpt oft in dieselbe Leitung.',
      '**Heißes Leitungswasser mit viel Spülmittel** hineingeben und einige Minuten warten. Das löst frisches Fett.',
      '**Saugglocke ansetzen.** Bei einer Doppelspüle das zweite Becken und den Überlauf mit nassen Lappen verschließen.',
      '**Siphon reinigen.** Eimer darunter, von Hand aufschrauben, ausbürsten und Dichtungen richtig einsetzen.',
      '**Prüfen,** ob auch der Schlauch der Spülmaschine frei ist. Er wird gern vergessen.',
    ]),
    h2('Warum läuft die Spüle nicht ab, obwohl der Siphon frei ist?'),
    p('Weil das Fett nicht im Siphon wohnt. Es wohnt **dahinter**.'),
    p(
      'Im Siphon ist es noch warm und flüssig. In der Wand [kühlt es ab und setzt sich fest](https://www.verbraucherzentrale.nrw/wissen/umwelt-haushalt/abfall/rohrverstopfung-vorbeugen-kein-fett-ins-waschbecken-kippen-45979). Monat für Monat, bis aus einem dicken Rohr ein dünnes geworden ist.',
    ),
    table(
      'Was dahintersteckt, wenn der Siphon sauber ist',
      ['Das passiert', 'Wahrscheinliche Ursache', 'Das hilft'],
      [
        ['Läuft langsam ab und gluckert', 'Fettschicht im Rohr', 'Leitung spülen'],
        ['Läuft kurz ab, dann steht es', 'Pfropfen einige Meter weiter', 'Spirale oder Hochdruck'],
        ['Spülmaschine drückt ins Becken', 'Gemeinsame Leitung ist zu', 'Leitung reinigen'],
        ['Gluckert laut, Siphon ist frei', 'Möglicherweise fehlt Luft im Rohr', 'Leitung und Entlüftung prüfen lassen'],
        ['Auch Nachbarn haben Probleme', 'Küchenstrang im Haus', 'Hausverwaltung anrufen'],
      ],
    ),
    h2('Die Spirale kommt durch, und trotzdem steht das Wasser'),
    p(
      'Auch das ist typisch für die Küche. Eine Spirale bohrt ein Loch in das Fett. Danach läuft es ein paar Tage, und das Loch wächst wieder zu.',
    ),
    p(
      'Deshalb nehmen wir bei Küchenleitungen oft die [Hochdruckspülung](intern:service/hochdruckspuelung). Das Wasser löst das Fett **rundherum von der Rohrwand**.',
    ),
    h2('Sechs Dinge, die nie in die Spüle gehören'),
    ul([
      '**Bratfett und Öl,** auch nicht mit heißem Wasser dahinter',
      '**Kaffeesatz,** er verklumpt mit dem Fett im Rohr',
      '**Reis und Nudeln,** sie quellen im Rohr weiter',
      '**Mehl und Teig,** sie werden zu Kleister',
      '**Soßenreste,** sie enthalten viel Fett',
      '**Katzenstreu und Farbreste:** Streu wird im Rohr fest, Farbe schadet Kanal und Kläranlage',
    ]),
    p(
      'Haben Sie bei zwei davon kurz weggeschaut? Dann sind Sie in guter Gesellschaft. Ab heute gehört ein Sieb in den Ausguss und das Fett in den Restmüll.',
    ),
    source(
      'Quellen: [Stadtentwässerung Nürnberg: Welche Stoffe gehören nicht ins Abwasser?](https://www.nuernberg.de/imperia/md/sun/dokumente/sun/info_stoffe.pdf), [Verbraucherzentrale NRW: Rohrverstopfung vorbeugen](https://www.verbraucherzentrale.nrw/wissen/umwelt-haushalt/abfall/rohrverstopfung-vorbeugen-kein-fett-ins-waschbecken-kippen-45979), [ÖKO-TEST: Diese Dinge gehören keinesfalls in den Abfluss](https://www.oekotest.de/freizeit-technik/diese-dinge-gehoren-keinesfalls-in-den-abfluss_13219_1.html), [Umweltbundesamt: Was darf nicht in die Toilette?](https://www.umweltbundesamt.de/themen/was-darf-nicht-in-die-toilette)',
    ),
    h2('So helfen wir in der Küche'),
    ul([
      '**Ein einzelnes Becken:** Die [Abflussreinigung](intern:service/abflussreinigung) macht Siphon und Anschluss frei.',
      '**Altes Fett in der Wand:** Wir spülen die Leitung mit Hochdruck.',
      '**Restaurant, Kantine oder Imbiss:** Mit der regelmäßigen [Rohrwartung](intern:service/rohrwartung) steht die Küche nicht mitten im Mittagsgeschäft still.',
    ]),
    h2('Kochen, essen, fertig'),
    p('Der letzte Teller ist abgespült. Sie ziehen den Stöpsel, und das Wasser verschwindet mit einem zufriedenen Schlürfen.'),
    p('Die Küche ist sauber. Und der Abend ist noch lang.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns, ob Sie Siphon und Spirale schon versucht haben, ob die Spülmaschine am selben Abfluss hängt und in welchem Stockwerk die Küche liegt. Unsere Monteure bringen das passende Werkzeug mit und hinterlassen Ihre Küche sauber.',
    ),
    source(
      'Quellen: [Haufe: Rohrverstopfung (Mietrecht)](https://www.haufe.de/id/beitrag/rohrverstopfung-mietrecht-HI639296.html), [Gesetze im Internet: § 538 BGB](https://www.gesetze-im-internet.de/bgb/__538.html)',
    ),
  ),
  faqs: [
    faq(
      'Warum läuft die Spüle nicht ab, obwohl der Siphon frei ist?',
      'Meist sitzt eine Schicht aus Fett in der Leitung hinter dem Siphon. Seltener fehlt Luft im Rohr. Gluckert es beim Ablaufen, ist beides möglich. Dann hilft eine Reinigung der Leitung.',
    ),
    faq(
      'Hilft Natron bei einer verstopften Spüle?',
      'Gegen Gerüche und leichten Belag kann Natron mit Essig helfen. Eine dicke Fettschicht löst es nicht. Besser wirken heißes Leitungswasser mit Spülmittel und die Saugglocke.',
    ),
    faq(
      'Was tun, wenn die Küchenleitung trotz Spirale verstopft bleibt?',
      'Die Spirale sticht oft nur ein Loch in das Fett. Lassen Sie die Leitung mit Hochdruck spülen, damit die ganze Rohrwand sauber wird.',
    ),
    faq(
      'Küchenabfluss verstopft: Wer zahlt in der Mietwohnung?',
      'In der Regel der Vermieter, solange die Verstopfung durch normales Kochen entstanden ist. Hat ein Mieter nachweislich größere Mengen Fett hineingeschüttet, kann er zur Kasse gebeten werden.',
    ),
  ],
}
