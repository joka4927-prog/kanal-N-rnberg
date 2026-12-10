import type { PostSeed } from './blog'
import { callout, faq, h2, h3, ol, p, pt, source, table, ul } from './pt'

/**
 * „Tipps & Ratgeber rund um die Rohrreinigung“, rewritten on 2026-12-04 to the owner's brief:
 * problem → consequences → our service (PAS), an open loop in the intro, short paragraphs,
 * lists, tables, spoken questions. Everyday scenes are written as scenes, never as customer
 * cases: no invented clients, results or reviews. URLs of the older articles are kept.
 * No prices and no market ranges (owner, 2026-12-04): readers call or ask for a callback and
 * hear the price and the process from us.
 * 2026-12-10 (Phase 3 §7): the price table also names type and severity, diagnosis and follow-up work, and
 * the article says how a quote is given – still no figures, surcharges or guarantees.
 */
const LFU = 'https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf'

export const kosten: PostSeed = {
  slug: 'was-kostet-eine-professionelle-rohrreinigung',
  title: 'Was kostet eine Rohrreinigung in Nürnberg?',
  excerpt:
    'Wovon der Preis einer Rohrreinigung abhängt, welche fünf Fehler sie teurer machen und wie Sie schon am Telefon erfahren, womit Sie rechnen können.',
  categorySlug: 'kosten-und-verfahren',
  publishedAt: '2026-11-11T08:00:00Z',
  serviceSlugs: ['rohrreinigung', 'hochdruckspuelung', 'kanalinspektion'],
  citySlugs: ['nuernberg'],
  seoTitle: 'Rohrreinigung Kosten Nürnberg: Das bestimmt den Preis',
  metaDescription:
    'Was kostet eine Rohrreinigung in Nürnberg? Wovon der Preis abhängt, fünf teure Fehler und wie Sie Preis und Ablauf am Telefon erfahren.',
  body: pt(
    p('Samstagabend, kurz nach acht. Die Gäste sitzen am Tisch, und in der Küche steigt das Wasser im Spülbecken.'),
    p('Sie greifen zum Telefon. Und dann kommt die Frage, die fast jeden zögern lässt: **Was kostet eine Rohrreinigung?**'),
    p(
      'Viele legen wieder auf und versuchen es noch einmal selbst. Das ist verständlich. Oft ist es auch der Moment, in dem es teurer wird.',
    ),
    p('Warum, lesen Sie gleich. Zuerst die kurze Antwort.'),
    callout(
      'tip',
      'Kurz gesagt',
      'Der Preis hängt davon ab, wo die Verstopfung sitzt, welche Technik nötig ist und wann wir kommen. Rufen Sie uns an. Wir informieren Sie über Preis und Ablauf, bevor Sie sich entscheiden.',
    ),
    h2('Wovon hängt der Preis einer Rohrreinigung ab?'),
    p(
      'Ein Haarknäuel im Siphon und eine zugewachsene Leitung unter dem Haus haben kaum etwas gemeinsam. Deshalb gibt es keinen Preis, der für alle passt. Diese Punkte entscheiden:',
    ),
    table(
      'Was den Preis einer Rohrreinigung bestimmt',
      ['Punkt', 'Weniger Aufwand', 'Mehr Aufwand'],
      [
        ['Ort der Verstopfung', 'Direkt hinter dem Waschbecken', 'In der Leitung unter dem Haus'],
        ['Art und Schwere', 'Haare, Seife, frischer Belag', 'Wurzeln, Kalk oder Fett über viele Meter'],
        ['Technik', 'Spirale', 'Hochdruck, Fräse oder Kamera'],
        ['Zugang', 'Freie Reinigungsöffnung', 'Zugestellter Keller, versteckter Schacht'],
        ['Diagnose', 'Die Ursache ist sofort klar', 'Erst die Kamera zeigt, warum die Leitung zugeht'],
        ['Zeitpunkt', 'Termin am Werktag', 'Nacht, Wochenende oder Feiertag'],
        ['Gebäude', 'Einfamilienhaus', 'Mehrfamilienhaus mit langen Wegen'],
        ['Folgearbeiten', 'Nur reinigen', 'Danach reparieren oder prüfen lassen'],
      ],
    ),
    h2('So erfahren Sie, was es bei Ihnen kostet'),
    ol([
      '**Melden Sie sich.** Rufen Sie uns an oder [fordern Sie einen Rückruf an](/kontakt/#rueckruf).',
      '**Beschreiben Sie das Problem.** Zwei, drei Sätze genügen.',
      '**Erfahren Sie Preis und Ablauf.** Wir erklären Ihnen beides in klaren Worten.',
      '**Entscheiden Sie.** Erst danach fangen wir an.',
    ]),
    p(
      'Zeigt sich vor Ort, dass mehr nötig ist als geplant, etwa eine Kamerainspektion oder eine Reparatur, sagen wir Ihnen das, bevor wir weitermachen. Für größere Arbeiten wie eine [Rohrsanierung](intern:service/abwasserrohre-erneuern) erhalten Sie vorher ein schriftliches Angebot, in dem jede Arbeit einzeln steht.',
    ),
    h2('Fünf Fehler, die eine Rohrreinigung teurer machen'),
    p('Vielleicht erkennen Sie sich in einem davon wieder. Das geht den meisten so.'),
    ol([
      '**„Es läuft ja noch.“** Ein langsamer Abfluss lässt sich an einem Werktag in Ruhe reinigen. Steht er am Sonntag ganz, wird daraus ein Notfall.',
      '**Noch eine Flasche Rohrreiniger.** Hat die erste nicht geholfen, hilft die zweite auch nicht. Die Lauge steht dann im Rohr und macht die Arbeit gefährlicher.',
      '**Die Spirale mit Gewalt drehen.** Sie kann sich im Bogen verhaken oder eine alte Verbindung beschädigen.',
      '**Den Schacht erst suchen müssen.** Arbeitszeit läuft auch, während jemand den Deckel unter dem Laub freilegt.',
      '**Immer nur das Symptom beseitigen.** Wer dieselbe Stelle dreimal im Jahr reinigen lässt, bezahlt dreimal. Eine [Kanalinspektion](intern:service/kanalinspektion) zeigt, warum sie immer wieder zugeht.',
    ]),
    p(
      'Erinnern Sie sich an den Samstagabend? Teuer hat ihn nicht der Anruf gemacht. Teuer waren **die Wochen davor**, in denen das Wasser schon langsamer ablief.',
    ),
    h2('Welche Leistung löst Ihr Problem?'),
    p(
      'Bezahlen sollen Sie nur die Arbeit, die Ihnen hilft. Deshalb fragen wir zuerst, was passiert, und schlagen dann den kleinsten passenden Schritt vor.',
    ),
    ul([
      '**Ein einzelnes Becken läuft schlecht ab:** Meist genügt eine [Abflussreinigung](intern:service/abflussreinigung).',
      '**Das WC ist zu:** Eine [WC-Verstopfung](intern:service/wc-verstopfung) lösen wir meistens, ohne die Toilette auszubauen.',
      '**Bad und Küche stauen sich zugleich:** Dann reicht die [Rohrreinigung](intern:service/rohrreinigung) bis in die gemeinsame Leitung.',
      '**Fett, Sand oder Schlamm im Rohr:** Die [Hochdruckspülung](intern:service/hochdruckspuelung) macht die ganze Rohrwand sauber.',
    ]),
    h2('Wer zahlt, und was gibt es zurück?'),
    ul([
      '**Zur Miete:** Häufig zahlt der Vermieter. Die Ausnahmen stehen im Beitrag [Wer zahlt die Rohrreinigung?](intern:post/rohrreinigung-wer-zahlt-mieter-oder-vermieter)',
      '**Steuer:** Nach [§ 35a EStG](https://www.gesetze-im-internet.de/estg/__35a.html) senken 20 Prozent der Arbeitskosten Ihre Steuer, höchstens 1.200 Euro im Jahr. Dafür brauchen Sie eine Rechnung und müssen überweisen.',
      '**Versicherung:** Die Reinigung selbst zahlt sie meist nicht. Schäden durch ausgetretenes Wasser können versichert sein.',
    ]),
    h2('Ein Anruf, und der Abend gehört wieder Ihnen'),
    p('Denken Sie noch einmal an das volle Spülbecken. Sie rufen an und beschreiben, was los ist.'),
    p(
      'Sie hören, wie wir vorgehen und wie abgerechnet wird. Dann gurgelt es kurz, das Wasser läuft ab, und Sie setzen sich wieder zu Ihren Gästen.',
    ),
    p('So soll es sich anfühlen: **ein Problem weniger.**'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns am Telefon, welche Abläufe betroffen sind, in welchem Stockwerk sie liegen und ob es eine Reinigungsöffnung oder einen Schacht gibt. Dann können wir den Aufwand einschätzen und die Kosten vorher mit Ihnen besprechen.',
    ),
    source('Quelle: [Gesetze im Internet: § 35a EStG](https://www.gesetze-im-internet.de/estg/__35a.html)'),
  ),
  faqs: [
    faq(
      'Was kostet eine Rohrreinigung pro Stunde?',
      'Ein Stundensatz allein sagt wenig, denn auch Anfahrt, Geräte und Uhrzeit zählen. Rufen Sie uns an. Wir erklären Ihnen, wie wir abrechnen und womit Sie rechnen können.',
    ),
    faq(
      'Was kostet es, eine verstopfte Toilette reinigen zu lassen?',
      'Das hängt davon ab, wo sie sitzt. Direkt hinter der Toilette ist der Aufwand klein, in der Fallleitung größer. Sagen Sie uns am Telefon, was passiert, dann nennen wir Ihnen Preis und Ablauf.',
    ),
    faq(
      'Ist eine Rohrreinigung am Wochenende teurer?',
      'Meistens ja. Kann es bis zum nächsten Werktag warten, vereinbaren wir gern einen Termin. Läuft Abwasser aus, sollten Sie nicht warten. Den Preis erfahren Sie in beiden Fällen vorher.',
    ),
    faq(
      'Wie erfahre ich den Preis für meine Rohrreinigung?',
      'Rufen Sie uns an oder fordern Sie einen Rückruf an. Sagen Sie uns, welche Abflüsse betroffen sind und wo das Haus steht. Wir informieren Sie über Preis und Ablauf, bevor die Arbeit beginnt.',
    ),
  ],
}

export const werZahlt: PostSeed = {
  slug: 'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
  title: 'Wer zahlt die Rohrreinigung: Mieter oder Vermieter?',
  excerpt:
    'Das Rohr ist frei, die Rechnung liegt auf dem Tisch, und keiner will sie haben. Wer wann zahlt, welche vier Fehler Sie teuer zu stehen kommen und welcher Satz auf dem Arbeitsbericht oft alles entscheidet.',
  categorySlug: 'kosten-und-verfahren',
  publishedAt: '2026-12-03T08:00:00Z',
  serviceSlugs: ['rohrreinigung', 'wc-verstopfung', 'kanalinspektion'],
  citySlugs: [],
  seoTitle: 'Wer zahlt die Rohrreinigung? Mieter oder Vermieter',
  metaDescription:
    'Abfluss oder Rohr verstopft: wann der Vermieter zahlt, wann der Mieter, was in der WEG gilt und welcher Satz auf dem Bericht oft alles klärt.',
  body: pt(
    p('Sonntagmorgen. Die Toilette läuft über, und der Vermieter geht nicht ans Telefon.'),
    p('Sie rufen selbst jemanden. Das Rohr wird frei, und alle atmen auf.'),
    p('Zwei Wochen danach liegt die Rechnung auf dem Tisch. Und keiner will sie bezahlen.'),
    p('Ob Sie darauf sitzen bleiben, hängt oft an **einem einzigen Satz**. Welcher das ist, lesen Sie weiter unten. Zuerst die Regel.'),
    callout(
      'tip',
      'Kurz gesagt',
      'In der Mietwohnung zahlt meistens der Vermieter. Der Mieter zahlt, wenn er die Verstopfung nachweislich durch falschen Gebrauch verursacht hat. Im eigenen Haus zahlt der Eigentümer.',
    ),
    h2('Rohrreinigung: Wer zahlt wann?'),
    table(
      'Wer die Rohrreinigung in der Regel bezahlt',
      ['Situation', 'Wer zahlt'],
      [
        ['Haare, Seife oder Kalk durch normales Wohnen', 'Vermieter'],
        ['Feuchttücher, Windeln, Katzenstreu oder viel Fett, nachweisbar', 'Mieter, der es verursacht hat'],
        ['Verursacher lässt sich nicht feststellen', 'Vermieter'],
        ['Gemeinsames Fallrohr in der Eigentümergemeinschaft', 'Eigentümergemeinschaft'],
        ['Siphon in der eigenen Eigentumswohnung', 'Wohnungseigentümer'],
        ['Leitung auf dem eigenen Grundstück', 'Hauseigentümer, bis zur Grenze laut Satzung'],
        ['Verstopfung im öffentlichen Kanal', 'Kanalbetrieb der Gemeinde'],
      ],
    ),
    h2('Warum zahlt meistens der Vermieter?'),
    p(
      'Der Vermieter muss die Wohnung in einem Zustand halten, in dem man sie normal nutzen kann. So steht es in [§ 535 BGB](https://www.gesetze-im-internet.de/bgb/__535.html). Dazu gehört ein Abfluss, der funktioniert.',
    ),
    p(
      'Haare beim Duschen sind normales Wohnen. Nach Auskunft der [Stiftung Warentest](https://www.test.de/Abfluss-verstopft-Wer-zahlt-die-Reinigung-5253426-0/) haften Mieter weder für üblichen Haarverlust noch für Verkalkung durch das Alter.',
    ),
    h2('Wann muss der Mieter die Rohrreinigung zahlen?'),
    p('Wenn im Rohr etwas steckt, das dort nichts zu suchen hat. **Und wenn das jemand beweisen kann.**'),
    p(
      'Den Beweis muss der Vermieter führen. Bleibt unklar, wer es war, trägt er die Kosten. Eine Klausel im Formularmietvertrag, nach der dann alle Mieter anteilig zahlen, ist laut [Haufe](https://www.haufe.de/id/beitrag/rohrverstopfung-mietrecht-HI639296.html) unwirksam.',
    ),
    h2('Vier Fehler, durch die Sie auf der Rechnung sitzen bleiben'),
    ol([
      '**Zu spät Bescheid sagen.** Wer einen Mangel nicht meldet, kann nach [§ 536c BGB](https://www.gesetze-im-internet.de/bgb/__536c.html) für Folgeschäden haften. Der Fleck an der Decke darunter wird dann auch Ihr Problem.',
      '**Sofort selbst beauftragen.** Als Mieter rufen Sie zuerst den Vermieter oder die Hausverwaltung an. Das gilt nicht, wenn Abwasser in die Wohnung läuft und niemand erreichbar ist.',
      '**Nichts festhalten.** Ohne Foto und Uhrzeit steht später Aussage gegen Aussage.',
      '**Die Ursache nicht aufschreiben lassen.** Das ist der teuerste Fehler. Und der, der sich am leichtesten vermeiden lässt.',
    ]),
    h2('Der Satz, der oft alles entscheidet'),
    p('Bitten Sie die Fachkraft, **die Ursache auf dem Arbeitsbericht zu notieren**.'),
    p(
      '„Pfropfen aus Haaren und Seife im gemeinsamen Fallrohr“ führt zu einem anderen Ergebnis als „Feuchttücher im WC-Anschluss der Wohnung im zweiten Stock“.',
    ),
    p(
      'Reicht das nicht aus, hilft ein Bild. Eine [Kanalinspektion](intern:service/kanalinspektion) zeigt, ob das Rohr beschädigt ist, ob Wurzeln eingewachsen sind oder ob Gegenstände die Ursache waren. Über Aufnahmen streitet man seltener als über Vermutungen.',
    ),
    h2('So gehen Sie als Mieter vor'),
    ol([
      '**Nachsehen:** Ist nur ein Abfluss betroffen oder mehrere? Fragen Sie auch die Nachbarn.',
      '**Melden:** Rufen Sie den Vermieter an und schreiben Sie zusätzlich eine kurze Nachricht.',
      '**Festhalten:** Machen Sie Fotos und notieren Sie, seit wann das Wasser steht.',
      '**Keine Chemie einfüllen.** Sie löst feste Pfropfen selten und erschwert die Arbeit danach.',
      '**Im Notfall handeln:** Läuft Abwasser aus und niemand ist erreichbar, dürfen Sie nach [§ 536a BGB](https://www.gesetze-im-internet.de/bgb/__536a.html) selbst beauftragen und die nötigen Kosten zurückverlangen. Notieren Sie, wann Sie wen angerufen haben.',
    ]),
    h2('Eigentumswohnung und eigenes Haus'),
    p(
      'In der Eigentümergemeinschaft entscheidet die Lage der Leitung. Das gemeinsame Fallrohr ist Sache der Gemeinschaft, der Siphon unter Ihrem Waschbecken nicht. Eine gute Übersicht gibt [Haufe](https://www.haufe.de/id/beitrag/rohrleitungen-HI1148297.html).',
    ),
    p(
      'Im eigenen Haus sind Sie für die Leitungen auf Ihrem Grundstück zuständig. Wo das endet, legt jede Gemeinde selbst fest. Für Nürnberg und 24 weitere Orte steht es auf unseren [Ortsseiten](/einsatzgebiete/).',
    ),
    h2('Nebenkosten, Steuer und Versicherung'),
    ul([
      '**Nebenkosten:** Eine akute Verstopfung zu beseitigen ist Instandsetzung. Das gehört nicht in die Betriebskosten.',
      '**Steuer:** 20 Prozent der Arbeitskosten lassen sich nach [§ 35a EStG](https://www.gesetze-im-internet.de/estg/__35a.html) absetzen, höchstens 1.200 Euro im Jahr. Voraussetzung sind Rechnung und Überweisung.',
      '**Versicherung:** Die Reinigung ist oft nicht versichert. Für Rückstau bei Starkregen brauchen Sie laut [Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/versicherungsschutz-gegen-elementarschaeden-11440) meist eine Elementarschadenversicherung.',
    ]),
    h2('Frei im Rohr und ohne Streit im Haus'),
    p('Das Wasser läuft wieder. Die Ursache steht auf dem Papier, und jeder weiß, woran er ist.'),
    p('Keine Diskussion im Treppenhaus. Keine Rechnung, die drei Wochen hin- und hergeschoben wird.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Sagen Sie uns am Telefon, ob Sie Mieter, Eigentümer oder Verwalter sind und wer den Auftrag erteilt. Wir besprechen Vorgehen und Kosten vorher und halten die Ursache fest.',
    ),
    p(
      'Womit Sie rechnen können, lesen Sie unter [Was kostet eine Rohrreinigung in Nürnberg?](intern:post/was-kostet-eine-professionelle-rohrreinigung)',
    ),
    p('Dieser Beitrag gibt einen Überblick und ersetzt keine Rechts- oder Steuerberatung.'),
  ),
  faqs: [
    faq(
      'Wer zahlt, wenn der Verursacher der Verstopfung unklar ist?',
      'Dann zahlt in der Regel der Vermieter. Er müsste beweisen, welcher Mieter die Verstopfung durch falschen Gebrauch verursacht hat.',
    ),
    faq(
      'Darf ich als Mieter selbst eine Rohrreinigung beauftragen?',
      'Melden Sie das Problem zuerst dem Vermieter oder der Hausverwaltung. Selbst beauftragen sollten Sie nur, wenn niemand erreichbar ist und sofort gehandelt werden muss, etwa weil Abwasser in die Wohnung läuft.',
    ),
    faq(
      'Wer zahlt bei einer verstopften Toilette in der Mietwohnung?',
      'Bei normaler Nutzung der Vermieter. Stecken nachweislich Feuchttücher, Hygieneartikel oder Katzenstreu im Rohr, kann er die Kosten vom Verursacher zurückverlangen.',
    ),
    faq(
      'Wer zahlt die Rohrreinigung in der Eigentümergemeinschaft?',
      'Für gemeinsame Leitungen wie das Fallrohr zahlt in der Regel die Gemeinschaft. Für den Siphon und die Anschlüsse in der eigenen Wohnung zahlt der einzelne Eigentümer. Im Zweifel hilft die Teilungserklärung.',
    ),
  ],
}

export const vorbeugen: PostSeed = {
  slug: 'rohrverstopfung-haeufige-ursachen-und-vorbeugung',
  title: 'Rohrverstopfung vermeiden: So schützen Sie Abfluss, Rohr und Kanal',
  excerpt:
    'Zwischen dem ersten Gluckern und dem stinkenden Keller liegen oft Monate. Welche Gewohnheit Rohre am häufigsten verstopft und mit welcher Checkliste Sie der nächsten Verstopfung zuvorkommen.',
  categorySlug: 'wartung-und-praevention',
  publishedAt: '2026-11-25T08:00:00Z',
  serviceSlugs: ['rohrwartung', 'hochdruckspuelung', 'kanalinspektion'],
  citySlugs: [],
  seoTitle: 'Rohrverstopfung vorbeugen: Tipps für Rohr & Kanal',
  metaDescription:
    'Rohrverstopfung vermeiden: die häufigsten Ursachen, eine Checkliste für Küche, Bad und Kanal und die Gewohnheit, die am meisten schadet.',
  body: pt(
    p('Es beginnt mit einem Geräusch. Ein leises Gluckern, nachdem Sie die Pfanne abgespült haben.'),
    p('Sie denken sich nichts dabei. Das Wasser läuft ja noch.'),
    p('Ein paar Monate später steht die Spüle, die Dusche blubbert, und im Keller riecht es nach Abwasser.'),
    p(
      'Dazwischen lag keine Katastrophe. Dazwischen lag **eine kleine Gewohnheit**, die es in fast jedem Haushalt gibt. Welche das ist, verraten wir gleich.',
    ),
    callout(
      'tip',
      'Kurz gesagt',
      'Die meisten Rohrverstopfungen lassen sich vermeiden: kein Fett in den Abfluss, nur Papier in die Toilette, Siebe in Spüle und Dusche. Bei älteren Häusern gehört ein Blick mit der Kamera in die Grundleitung dazu.',
    ),
    h2('Die häufigsten Ursachen für eine Rohrverstopfung'),
    p('Ein Rohr wächst langsam zu. Jede Schicht macht es der nächsten leichter.'),
    table(
      'Was Rohre verstopft und wie Sie vorbeugen',
      ['Ursache', 'Was im Rohr passiert', 'So beugen Sie vor'],
      [
        ['Fett und Öl', 'Wird im kühlen Rohr fest und klebt an der Wand', 'Auswischen, ab in den Restmüll'],
        ['Haare und Seife', 'Bilden ein zähes Knäuel hinter dem Ablauf', 'Haarsieb nutzen und leeren'],
        ['Feuchttücher', 'Lösen sich nicht auf und verfilzen zu Strängen', 'Restmüll, auch wenn „spülbar“ draufsteht'],
        ['Reis und Kaffeesatz', 'Setzen sich in Bögen fest', 'Sieb in die Spüle'],
        ['Kalk und Urinstein', 'Bilden eine harte Kruste', 'Öfter die große Spültaste drücken'],
        ['Wurzeln', 'Wachsen durch undichte Fugen', 'Keine Bäume über der Leitung'],
      ],
    ),
    h2('Welche Gewohnheit schadet dem Abfluss am meisten?'),
    p('**Heißes Wasser hinter dem Fett herschütten.**'),
    p(
      'Es sieht aus, als wäre das Problem weg. In Wahrheit schieben Sie es nur weiter. Ein paar Meter später ist das Rohr kühl, das Fett wird fest und hält alles fest, was danach kommt.',
    ),
    p('Die Lösung dauert zehn Sekunden: Pfanne mit Küchenpapier auswischen, Papier in den Restmüll.'),
    h2('Fünf Sätze, die Rohre verstopfen'),
    p('Wie viele davon haben Sie schon gesagt?'),
    ul([
      '**„Das bisschen Fett.“** Jeden Tag ein Löffel ergibt in einem Jahr eine dicke Schicht.',
      '**„Auf der Packung steht spülbar.“** Durch die Toilette passt es. Durch den Bogen dahinter oft nicht mehr.',
      '**„Es läuft ja noch.“** Ja, durch den Rest, der noch frei ist.',
      '**„Das war letztes Jahr auch schon mal.“** Dann liegt es vermutlich am Rohr und nicht am Zufall.',
      '**„Darum kümmern wir uns nach dem Umbau.“** Danach liegt die Leitung unter neuen Fliesen.',
    ]),
    h2('Checkliste: So beugen Sie Verstopfungen vor'),
    h3('Jeden Tag'),
    ul([
      'Fett und Speisereste in den Müll geben.',
      'Nur Toilettenpapier in die Toilette werfen.',
      'Bei der Toilette ruhig öfter die große Spültaste drücken.',
    ]),
    h3('Jeden Monat'),
    ul([
      'Siebe in Spüle und Dusche herausnehmen und reinigen.',
      'Wasser in Abläufe gießen, die selten benutzt werden. Sonst trocknet der Siphon aus, und es riecht.',
      'Einen Rückstauverschluss ansehen und den Notverschluss bewegen.',
    ]),
    h3('Jedes Jahr und vor jedem Umbau'),
    ul([
      'Siphons abschrauben und säubern.',
      'Den Revisionsschacht öffnen, wenn der Deckel leicht geht. Steigen Sie nie hinein.',
      'Vor einem neuen Bad oder einer gepflasterten Einfahrt die Leitung darunter prüfen lassen.',
    ]),
    h2('Das Rohr, das niemand sieht'),
    p('Gute Gewohnheiten schützen das Rohr von innen. Gegen Risse und offene Fugen helfen sie nicht.'),
    p(
      `Nach Untersuchungen, auf die sich das [Bayerische Landesamt für Umwelt](${LFU}) stützt, können **bis zu 80 Prozent der privaten Abwasserleitungen** beschädigt sein. Bei den öffentlichen Kanälen sind es rund 15 Prozent.`,
    ),
    p(
      'Das Landesamt nennt auch den Grund: Private Leitungen wurden oft nicht von Fachfirmen gebaut und nach dem Einbau häufig nicht geprüft.',
    ),
    p(
      'Wie es unter Ihrem Haus aussieht, wissen Sie also erst, wenn jemand nachsieht. Woran Sie einen Schaden früh bemerken, lesen Sie unter [Abwasserrohr defekt?](intern:post/abwasserrohr-defekt-erkennen)',
    ),
    h2('Wann Vorbeugen allein nicht mehr reicht'),
    p('Läuft es trotz Sieb und Küchenpapier immer wieder langsam ab, steckt mehr dahinter. Dann übernehmen wir:'),
    ul([
      '**Alte Beläge lösen:** Die [Hochdruckspülung](intern:service/hochdruckspuelung) holt Fett und Schlamm von der ganzen Rohrwand.',
      '**Die Ursache finden:** Eine [Kanalinspektion](intern:service/kanalinspektion) zeigt Versätze, Wurzeln und Risse.',
      '**Dauerhaft vorsorgen:** Für Gastronomie, Gewerbe und Hausverwaltungen gibt es die regelmäßige [Rohrwartung](intern:service/rohrwartung).',
    ]),
    h2('Das gute Gefühl, nicht daran denken zu müssen'),
    p(
      'Sie drehen den Hahn auf, und das Wasser verschwindet. Kein Gluckern. Kein Geruch. Kein Blick in den Keller, bevor der Besuch kommt.',
    ),
    p('Mehr muss ein Abfluss nicht können.'),
    callout(
      'tip',
      'Geben Sie es an unser Team ab',
      'Gluckert es schon oder läuft es langsamer als früher? Rufen Sie uns an, solange es noch kein Notfall ist. Sagen Sie uns, welcher Ablauf betroffen ist und seit wann. Dann finden wir den passenden ersten Schritt.',
    ),
    source(`Quelle: [Bayerisches Landesamt für Umwelt: Private Abwasserleitungen prüfen und sanieren](${LFU})`),
  ),
  faqs: [
    faq(
      'Wie kann ich einer Rohrverstopfung in der Küche vorbeugen?',
      'Wischen Sie Pfannen und Teller mit Küchenpapier aus, bevor Sie sie spülen. Setzen Sie ein Sieb in die Spüle und geben Sie Kaffeesatz, Reis und Öl in den Müll. Damit vermeiden Sie die häufigsten Ursachen.',
    ),
    faq(
      'Hilft es, regelmäßig heißes Wasser in den Abfluss zu gießen?',
      'Heißes Leitungswasser löst frisches Fett ein wenig. Weiter hinten im kühlen Rohr wird es aber wieder fest. Besser ist es, das Fett gar nicht erst hineinzugießen.',
    ),
    faq(
      'Wie oft sollte man Abflussrohre reinigen lassen?',
      'In Wohnhäusern gibt es dafür keinen festen Abstand. Läuft alles gut ab, ist keine vorsorgliche Reinigung nötig. Setzt sich eine Leitung immer wieder zu, sollte man zuerst die Ursache klären.',
    ),
    faq(
      'Was kann ich gegen Wurzeln im Kanal tun?',
      'Pflanzen Sie keine Bäume und großen Sträucher über der Leitung. Sind schon Wurzeln im Rohr, werden sie herausgefräst. Wo sie hineinwachsen, ist eine undichte Stelle. Sie muss abgedichtet werden, sonst kommen sie wieder.',
    ),
  ],
}
