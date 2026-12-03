import { postsFromResearch } from './blog-2'
import { dichtheitspruefung } from './blog-dichtheit'
import { postsNuernberg } from './blog-nuernberg'
import { callout, h2, h3, ol, p, pt, ul, type Block } from './pt'

export const author = {
  name: 'Redaktion',
  role: 'Fachredaktion',
  bio: 'Die Redaktion erstellt die Ratgeber-Beiträge dieser Website. Fachliche Aussagen werden vor der Veröffentlichung geprüft.',
  isOrganization: true,
}

export const categories = [
  { slug: 'rohrreinigung', title: 'Rohrreinigung', description: 'Verfahren, Technik und Ablauf der Rohrreinigung.', order: 10 },
  {
    slug: 'abflussprobleme',
    title: 'Abflussprobleme',
    description: 'Verstopfte Abflüsse in Küche und Bad – Ursachen und Lösungen.',
    order: 20,
  },
  { slug: 'kanaltechnik', title: 'Kanaltechnik', description: 'Grundleitungen, Hausanschlüsse, Inspektion und Sanierung.', order: 30 },
  {
    slug: 'wartung-und-praevention',
    title: 'Wartung und Prävention',
    description: 'Wie Sie Verstopfungen und Schäden vorbeugen.',
    order: 40,
  },
  {
    slug: 'kosten-und-verfahren',
    title: 'Kosten und Verfahren',
    description: 'Wovon Kosten abhängen und wie Angebote zu lesen sind.',
    order: 50,
  },
]

/** Added 2026-12-03: „abfluss verstopft nichts hilft“ and „spirale hilft nicht“ are frequent searches. */
export const nothingHelps = (): Block[] =>
  pt(
    h2('Nichts hilft: Warum Saugglocke, Spirale und Reiniger scheitern'),
    p(
      'Wenn Sie alles versucht haben und das Wasser trotzdem steht, liegt es selten an Ihnen. Meist sitzt der Pfropfen an einer Stelle, die Hausmittel nicht erreichen.',
    ),
    ul([
      '**Die Saugglocke baut keinen Druck auf:** Der Überlauf ist offen, oder die Luft entweicht über einen zweiten Abfluss. Das ist bei Doppelspülen und bei Bad und Dusche an einer Leitung typisch. Verschließen Sie alle Öffnungen und versuchen Sie es noch einmal.',
      '**Die Spirale stößt an und kommt nicht weiter:** Sie steckt in einem engen Bogen oder an einem Abzweig. Drehen hilft manchmal, Drücken nie.',
      '**Die Spirale geht durch, aber es läuft trotzdem nicht:** Sie hat nur ein Loch in den Pfropfen gestochen. Bei Fett schließt es sich schnell wieder. Die ganze Rohrwand wird erst mit Wasserdruck sauber.',
      '**Siphon frei, Rohr trotzdem zu:** Die Verstopfung liegt in der Wand oder in der Leitung, die mehrere Abflüsse gemeinsam nutzen.',
      '**Der Rohrreiniger wirkt nicht:** Er steht über dem Pfropfen und kommt nicht an ihn heran. Gegen Kalk, Urinstein, Feuchttücher und Wurzeln richtet er nichts aus. Füllen Sie nicht nach.',
    ]),
    p(
      'Notieren Sie, was Sie ausprobiert haben und wie weit die Spirale gekommen ist. Mit dieser Angabe kann eine Fachkraft das Werkzeug passend wählen.',
    ),
  )

export interface PostSeed {
  slug: string
  title: string
  excerpt: string
  categorySlug: string
  publishedAt: string
  body: Block[]
  serviceSlugs: string[]
  citySlugs: string[]
  seoTitle: string
  metaDescription: string
}

export const posts: PostSeed[] = [
  {
    slug: 'abfluss-verstopft-was-koennen-sie-selbst-tun',
    title: 'Abfluss verstopft: Was können Sie selbst tun?',
    excerpt:
      'Viele Verstopfungen in Küche und Bad lassen sich ohne Fachfirma lösen. Welche Mittel wirklich helfen, wovon Sie die Finger lassen sollten und wann es Zeit für Profis ist.',
    categorySlug: 'abflussprobleme',
    publishedAt: '2026-11-04T08:00:00Z',
    serviceSlugs: ['abflussreinigung', 'wc-verstopfung', 'rohrreinigung'],
    citySlugs: [],
    seoTitle: 'Abfluss verstopft: Was Sie selbst tun können',
    metaDescription:
      'Abfluss verstopft? So gehen Sie Schritt für Schritt vor: Siphon reinigen, Saugglocke richtig einsetzen und erkennen, wann eine Fachfirma nötig ist.',
    body: pt(
      p(
        'Das Wasser im Waschbecken steht, die Dusche läuft nur noch zögerlich ab oder die Küchenspüle gluckert verdächtig: Ein verstopfter Abfluss kommt in fast jedem Haushalt irgendwann vor. Die gute Nachricht ist, dass sich ein großer Teil dieser Verstopfungen mit etwas Geduld und den richtigen Handgriffen selbst lösen lässt. Wichtig ist, systematisch vorzugehen und zu erkennen, wann die eigenen Möglichkeiten erschöpft sind.',
      ),
      h2('Erst eingrenzen: Wo sitzt die Verstopfung?'),
      p(
        'Bevor Sie zu Werkzeug greifen, lohnt ein kurzer Rundgang durch die Wohnung. Ist nur ein einzelner Abfluss betroffen, liegt die Ursache fast immer im Siphon oder in den ersten Zentimetern der Leitung dahinter. Das ist der Bereich, in dem Sie selbst gut arbeiten können.',
      ),
      p(
        'Laufen dagegen mehrere Abflüsse gleichzeitig schlecht ab, gluckert es beim Spülen der Toilette im Waschbecken oder tritt im Keller Wasser aus einem Bodenablauf, sitzt die Verstopfung tiefer – in einer Leitung, die mehrere Anschlüsse gemeinsam nutzen. In diesem Fall helfen Hausmittel nicht weiter, und Sie sollten das Wasser im Haus so wenig wie möglich benutzen.',
      ),
      h2('Schritt für Schritt: einen einzelnen Abfluss befreien'),
      h3('1. Sichtbare Rückstände entfernen'),
      p(
        'Im Bad sind es meist Haare, die sich direkt unter dem Stöpsel oder im Ablaufgitter der Dusche verfangen. Entfernen Sie den Stöpsel und ziehen Sie die Haare mit einer Pinzette oder einem schmalen Haken heraus. Für Duschen und Waschbecken gibt es außerdem günstige Kunststoffstreifen mit Widerhaken, die genau für diesen Zweck gemacht sind.',
      ),
      h3('2. Die Saugglocke richtig einsetzen'),
      p(
        'Die Saugglocke, auch Pümpel genannt, ist das wichtigste Werkzeug für Verstopfungen im Siphonbereich. Damit sie wirkt, braucht sie Druck – und der entweicht über den Überlauf, wenn Sie ihn nicht verschließen. Legen Sie deshalb einen feuchten Lappen fest auf die Überlauföffnung, lassen Sie etwas Wasser im Becken stehen, setzen Sie die Glocke dicht auf und arbeiten Sie mit mehreren kräftigen Zug- und Druckbewegungen.',
      ),
      h3('3. Den Siphon abschrauben und reinigen'),
      p(
        'Bringt die Saugglocke keinen Erfolg, sitzt der Pfropfen wahrscheinlich im Siphon selbst. Stellen Sie einen Eimer darunter, legen Sie ein Handtuch bereit und schrauben Sie die Überwurfmuttern von Hand auf. Reinigen Sie das Rohrstück mit einer Flaschenbürste, prüfen Sie die Dichtungen und setzen Sie alles wieder zusammen. Danach mit reichlich Wasser testen und auf Tropfen an den Verbindungen achten.',
      ),
      h3('4. Eine kleine Handspirale verwenden'),
      p(
        'Liegt die Verstopfung hinter dem Siphon in der Wandleitung, kann eine einfache Handspirale aus dem Baumarkt helfen. Führen Sie sie langsam ein und drehen Sie dabei gleichmäßig. Wenden Sie keine Gewalt an: Bei älteren Leitungen und engen Bögen kann eine zu forsch geführte Spirale das Rohr beschädigen.',
      ),
      h2('Was Sie besser nicht tun sollten'),
      p('Im Internet kursieren viele Tipps, die das Problem eher verschlimmern. Einige davon sind sogar gefährlich.'),
      ul([
        '**Chemische Abflussreiniger:** Sie lösen feste Verstopfungen selten vollständig, greifen aber Dichtungen und ältere Metallrohre an. Bleibt das ätzende Mittel im Becken stehen, wird jede weitere Arbeit am Abfluss riskant.',
        '**Kochendes Wasser in Kunststoffleitungen:** Moderne Abflussrohre sind oft nicht für Dauertemperaturen in diesem Bereich ausgelegt. Heißes Leitungswasser ist die bessere Wahl.',
        '**Drähte und Kleiderbügel:** Sie verkratzen Keramik und Emaille und können sich in Bögen verkeilen.',
        '**Mehrfaches Nachspülen bei verstopftem WC:** Jede Spülung erhöht den Wasserstand in der Schüssel – bis es überläuft.',
      ]),
      callout(
        'warning',
        'Wenn Sie bereits Chemie verwendet haben',
        'Sagen Sie es der Fachkraft unbedingt vor Beginn der Arbeiten. Spritzer ätzender Reiniger können Haut und Augen schwer verletzen.',
      ),
      h2('Hausmittel: Was sie können und was nicht'),
      p(
        'Natron und Essig sind ein beliebter Tipp. Die sprudelnde Reaktion sieht eindrucksvoll aus, hat aber nur begrenzte Wirkung: Bei leichten Gerüchen oder beginnenden Ablagerungen kann sie helfen, einen festen Pfropfen aus Haaren oder Fett löst sie in aller Regel nicht. Ähnliches gilt für Spülmittel mit heißem Wasser, das in Küchenleitungen frische Fettreste etwas lösen kann.',
      ),
      ...nothingHelps(),
      h2('Wann Sie eine Fachfirma rufen sollten'),
      p('Spätestens in diesen Situationen sind weitere eigene Versuche nicht mehr sinnvoll:'),
      ol([
        'Mehrere Abflüsse im Haus sind gleichzeitig betroffen.',
        'Abwasser tritt aus einem Bodenablauf, einer Dusche oder Toilette im Keller aus.',
        'Die Verstopfung kommt nach kurzer Zeit immer wieder.',
        'Saugglocke, Siphonreinigung und Handspirale haben nicht geholfen.',
        'Sie haben bereits einen chemischen Reiniger eingesetzt und das Wasser steht weiterhin.',
      ]),
      p(
        'Eine Fachkraft kann mit elektrischen Spiralen, Hochdruckspülung oder einer Kamera arbeiten und findet so auch Ursachen, die tiefer in der Leitung liegen. Fragen Sie bei der Anfrage, wie die Kosten berechnet werden, und lassen Sie sich vor Beginn der Arbeiten erklären, was gemacht werden soll.',
      ),
      h2('So beugen Sie neuen Verstopfungen vor'),
      ul([
        'Haarsiebe in Dusche und Badewanne verwenden und regelmäßig leeren.',
        'Fett und Bratreste nicht über die Spüle entsorgen, sondern abkühlen lassen und in den Restmüll geben.',
        'Feuchttücher, Wattestäbchen und Hygieneartikel nie in die Toilette werfen.',
        'Abflüsse, die selten genutzt werden, gelegentlich mit Wasser durchspülen, damit der Geruchsverschluss nicht austrocknet.',
      ]),
    ),
  },
  {
    slug: 'was-kostet-eine-professionelle-rohrreinigung',
    title: 'Was kostet eine professionelle Rohrreinigung?',
    excerpt:
      'Was eine Rohrreinigung kostet, hängt davon ab, wo es klemmt und welche Technik nötig ist. So setzt sich der Preis zusammen, und so finden wir die Leistung, die zu Ihrem Problem passt.',
    categorySlug: 'kosten-und-verfahren',
    publishedAt: '2026-11-11T08:00:00Z',
    serviceSlugs: ['rohrreinigung', 'kanalreinigung', 'kanalinspektion'],
    citySlugs: [],
    seoTitle: 'Rohrreinigung Kosten: wovon der Preis abhängt',
    metaDescription:
      'Was kostet eine Rohrreinigung? Wovon der Preis abhängt, was auf der Rechnung steht und welche Leistung zu Ihrem Problem passt.',
    body: pt(
      p(
        'Wer mit einem verstopften Abfluss oder Rückstau im Keller kämpft, möchte vor allem eines wissen: Was wird das kosten? Eine pauschale Antwort ist ehrlicherweise kaum möglich. Eine verstopfte Waschtischleitung und eine verwurzelte Grundleitung unter einem Mehrfamilienhaus sind völlig unterschiedliche Aufgaben. In diesem Beitrag nennen wir deshalb keine Preise, sondern erklären, wovon die Kosten abhängen und welche unserer Leistungen zu welchem Problem passt. Was es in Ihrem Fall kostet, besprechen wir mit Ihnen, bevor wir anfangen.',
      ),
      h2('Die wichtigsten Kostenfaktoren'),
      h3('Art und Lage der Verstopfung'),
      p(
        'Der größte Faktor ist, wo die Verstopfung sitzt und woraus sie besteht. Ein Haarknäuel im Siphon ist schnell entfernt. Fettablagerungen in einer langen Küchenleitung, Wurzeln in einer alten Grundleitung oder Bauschutt in einem Hausanschluss erfordern dagegen mehr Zeit und aufwendigere Technik.',
      ),
      h3('Eingesetzte Technik'),
      p(
        'Eine Handspirale verursacht andere Kosten als eine Hochdruckspülung mit einem Spülfahrzeug oder eine Kamerainspektion mit Bericht. Wir wählen die Technik nach der Leitung und der Ursache aus und erklären Ihnen vorab, warum. Für ein einzelnes verstopftes Becken reicht oft schon die Spirale.',
      ),
      h3('Arbeitszeit und Zugänglichkeit'),
      p(
        'Viele Betriebe rechnen nach Zeit ab, oft in Takten. Wie lange ein Einsatz dauert, hängt auch davon ab, wie gut die Leitung erreichbar ist: Gibt es eine Revisionsöffnung oder einen Kontrollschacht? Muss erst ein Siphon ausgebaut oder ein zugestellter Kellerraum freigeräumt werden?',
      ),
      h3('Anfahrt und Einsatzzeit'),
      p(
        'Für die Anfahrt wird häufig eine eigene Position berechnet. Einsätze am Abend, in der Nacht, am Wochenende oder an Feiertagen sind bei vielen Anbietern mit Zuschlägen verbunden. Wenn das Problem nicht akut ist, kann ein Termin zu den üblichen Zeiten deshalb günstiger sein.',
      ),
      h3('Entsorgung und Material'),
      p(
        'Werden größere Mengen Schlamm, Sand oder Fett abgesaugt, kommen Entsorgungskosten hinzu. Bei Reparaturen fallen zudem Materialkosten an, etwa für neue Dichtungen, Rohrstücke oder Inliner.',
      ),
      h3('Gebäude und Leitungslänge'),
      p(
        'In einem Einfamilienhaus mit kurzen, gut zugänglichen Leitungen ist ein Einsatz meist überschaubar. In Mehrfamilienhäusern, Gewerbeobjekten oder bei langen Grundleitungen bis zum Straßenkanal steigt der Aufwand, weil mehr Strecke gereinigt und häufig mehrere Zugänge genutzt werden müssen. Auch das Alter der Leitungen spielt eine Rolle: Bei älteren Rohren wird vorsichtiger gearbeitet, und oft ist eine Kamerakontrolle sinnvoll.',
      ),
      h2('Kostenvoranschlag oder Festpreis?'),
      p(
        'Bei größeren Arbeiten, etwa einer Sanierung nach einer Kamerainspektion, erhalten Sie in der Regel vorab einen Kostenvoranschlag. Er ist üblicherweise unverbindlich und beruht auf dem, was zu diesem Zeitpunkt bekannt ist. Ein Festpreis dagegen gilt unabhängig vom tatsächlichen Aufwand. Fragen Sie nach, welche Variante Ihnen angeboten wird. Zeichnet sich ab, dass ein Kostenvoranschlag deutlich überschritten wird, muss der Betrieb Sie darauf hinweisen, bevor er weiterarbeitet.',
      ),
      h2('Typische Positionen auf einer Rechnung'),
      p('Damit Sie eine Rechnung nachvollziehen können, sollten die Leistungen einzeln aufgeführt sein. Üblich sind zum Beispiel:'),
      ul([
        'Anfahrt bzw. Anfahrtspauschale',
        'Arbeitszeit, aufgeschlüsselt nach Zeiteinheiten',
        'Einsatz von Maschinen, etwa elektrische Spirale, Hochdruckspülgerät oder Kamera',
        'Zuschläge für Einsätze außerhalb der regulären Zeiten',
        'Entsorgung von abgesaugtem Material',
        'Dokumentation, zum Beispiel ein Inspektionsbericht',
        'Material und Ersatzteile',
      ]),
      p(
        'Auch auf unserer Rechnung stehen die Positionen einzeln. So sehen Sie, wofür Sie bezahlen, und können die Aufstellung an Vermieter, Hausverwaltung oder Versicherung weitergeben.',
      ),
      h2('Welche Leistung zu Ihrem Problem passt'),
      p(
        'Bezahlen sollen Sie nur die Arbeit, die Ihr Problem löst. Deshalb fragen wir zuerst, was bei Ihnen passiert. Danach schlagen wir die passende Leistung vor, vom kleinsten Aufwand bis zum größten:',
      ),
      ul([
        '**Ein einzelnes Becken läuft schlecht ab:** Hier genügt meist eine [Abflussreinigung](intern:service/abflussreinigung). Die Strecke ist kurz und gut erreichbar.',
        '**Das WC ist zu:** Eine [WC-Verstopfung](intern:service/wc-verstopfung) lösen wir in den meisten Fällen, ohne die Toilette auszubauen.',
        '**Bad und Küche stauen sich zugleich:** Dann liegt das Hindernis in der gemeinsamen Leitung. Für die [Rohrreinigung](intern:service/rohrreinigung) hilft eine zugängliche Revisionsöffnung im Keller, denn sie spart Arbeitszeit.',
        '**Im Keller oder im Schacht steht Wasser:** Die [Kanalreinigung](intern:service/kanalreinigung) spült die lange Leitung unter Haus und Grundstück mit Hochdruck frei.',
        '**Die Verstopfung kommt ständig wieder:** Eine [Kanalinspektion](intern:service/kanalinspektion) zeigt den Grund. Sie ist ein zusätzlicher Posten, kann Ihnen aber weitere Reinigungen an derselben Stelle ersparen.',
      ]),
      callout(
        'tip',
        'So schätzen wir den Aufwand am Telefon ein',
        'Sagen Sie uns, welche Abläufe betroffen sind, in welchem Stockwerk sie liegen und ob es eine Revisionsöffnung oder einen Schacht gibt. Wir erklären Ihnen dann, wie sich Anfahrt, Arbeitszeit und mögliche Zuschläge zusammensetzen. Gearbeitet wird erst, wenn Sie einverstanden sind.',
      ),
      h2('Wer trägt die Kosten?'),
      p(
        'Im Eigenheim zahlt in der Regel der Eigentümer. In Mietwohnungen hängt es davon ab, wo die Verstopfung liegt und wer sie verursacht hat. Betrifft sie eine gemeinsame Leitung oder lässt sich keinem Haushalt zuordnen, ist meist der Vermieter zuständig. Liegt die Ursache im öffentlichen Kanal, ist der Kanalnetzbetreiber der Gemeinde der richtige Ansprechpartner.',
      ),
      p(
        'Ob eine Versicherung Kosten übernimmt, etwa bei einem Rückstauschaden, hängt vom Vertrag ab. Die Reinigung einer verstopften Leitung selbst ist häufig nicht versichert, Folgeschäden durch austretendes Wasser unter Umständen schon. Dokumentieren Sie Schäden mit Fotos und sprechen Sie frühzeitig mit Ihrer Versicherung.',
      ),
      h2('Kosten sparen durch Vorbeugung'),
      p(
        'Die günstigste Rohrreinigung ist die, die gar nicht erst nötig wird. Wer Fett nicht über die Spüle entsorgt, Haarsiebe verwendet und Feuchttücher in den Restmüll wirft, vermeidet viele Einsätze. Bei älteren Grundleitungen kann eine Kamerainspektion helfen, Schäden zu erkennen, bevor sie zu einem teuren Notfall werden.',
      ),
    ),
  },
  {
    slug: 'wann-ist-eine-kanalinspektion-sinnvoll',
    title: 'Wann ist eine Kanalinspektion sinnvoll?',
    excerpt:
      'Eine Kamera zeigt, was in der Abwasserleitung los ist. In welchen Situationen sich eine Kanalinspektion lohnt, was dabei passiert und welche Pflichten Eigentümer in Bayern kennen sollten.',
    categorySlug: 'kanaltechnik',
    publishedAt: '2026-11-18T08:00:00Z',
    serviceSlugs: ['kanalinspektion', 'kanalreinigung'],
    citySlugs: [],
    seoTitle: 'Kanalinspektion: Wann sie sich lohnt',
    metaDescription:
      'Wann ist eine Kanalinspektion sinnvoll? Typische Anlässe, Ablauf der Kamerauntersuchung und Prüfpflichten für Abwasserleitungen in Bayern.',
    body: pt(
      p(
        'Abwasserleitungen arbeiten im Verborgenen. Solange alles abläuft, denkt kaum jemand an sie. Erst wenn Verstopfungen immer wiederkehren, sich Feuchtigkeit im Keller zeigt oder ein Hauskauf ansteht, stellt sich die Frage nach ihrem Zustand. Die Antwort liefert eine Kanalinspektion: Eine spezielle Kamera fährt durch die Leitung und macht sichtbar, was von außen verborgen bleibt.',
      ),
      h2('Typische Anlässe für eine Kanalinspektion'),
      h3('Wiederkehrende Verstopfungen'),
      p(
        'Wenn eine Leitung nach einer Reinigung nach kurzer Zeit wieder verstopft, steckt meist mehr dahinter als eine zufällige Ablagerung. Häufige Ursachen sind Versätze an Rohrverbindungen, an denen Material hängen bleibt, eingewachsene Wurzeln oder eine Stelle mit zu wenig Gefälle. Die Kamera zeigt, ob eine weitere Reinigung genügt oder ob die Leitung repariert werden muss.',
      ),
      h3('Kauf oder Verkauf einer Immobilie'),
      p(
        'Beim Kauf eines älteren Hauses lohnt es sich, nicht nur Dach und Heizung, sondern auch die Abwasserleitungen zu prüfen. Schäden an Grundleitungen sind oft aufwendig zu beheben, wenn dafür Böden geöffnet oder Gräben ausgehoben werden müssen. Für Verkäufer kann ein aktueller Inspektionsbericht Vertrauen schaffen.',
      ),
      h3('Vor Umbau und Sanierung'),
      p(
        'Wer ein Bad erneuert, einen Keller ausbaut oder den Garten neu gestaltet, sollte vorher wissen, in welchem Zustand die darunterliegenden Leitungen sind. Eine nachträgliche Reparatur unter einem neuen Fliesenboden ist deutlich aufwendiger als eine Sanierung im Zuge der ohnehin geplanten Arbeiten.',
      ),
      h3('Nach Rückstau oder Starkregen'),
      p(
        'Ist bei einem Unwetter Abwasser in den Keller zurückgedrückt worden, lohnt sich anschließend ein Blick in die Leitung. Die Kamera zeigt, ob Ablagerungen oder ein Schaden den Abfluss zusätzlich behindert haben und ob der Rückstauverschluss richtig angeschlossen ist. Für die Abstimmung mit der Versicherung kann eine Dokumentation des Leitungszustands ebenfalls hilfreich sein.',
      ),
      h3('Hinweise auf Schäden'),
      ul([
        'Feuchte Stellen an Kellerwänden oder -böden ohne erkennbare Ursache',
        'Absenkungen im Hof, auf der Einfahrt oder im Garten über der Leitung',
        'Ratten im Bereich des Hauses, die durch schadhafte Leitungen eindringen können',
        'Dauerhafter Abwassergeruch im Keller',
      ]),
      h2('Prüfpflichten für private Leitungen in Bayern'),
      p(
        'Für die Abwasserleitungen auf dem Grundstück ist der Eigentümer verantwortlich. Was genau zu prüfen ist, regelt in Bayern die Entwässerungssatzung der jeweiligen Gemeinde. Viele Gemeinden orientieren sich dabei an einer Mustersatzung des Bayerischen Staatsministeriums des Innern. Diese sieht vor, dass Grundstücksentwässerungsanlagen in Abständen von 20 Jahren von einem fachlich geeigneten Unternehmen auf Mängelfreiheit geprüft werden und die Bestätigung der Gemeinde vorgelegt wird.',
      ),
      p(
        'In Wasserschutzgebieten gelten deutlich kürzere Fristen. Die Gemeinden können außerdem eigene Regelungen treffen. Verlässliche Auskunft gibt deshalb nur die Satzung Ihrer Gemeinde oder deren Entwässerungsbetrieb. Technische Grundlage für Inspektion und Instandhaltung von Entwässerungsanlagen ist die Norm DIN 1986-30.',
      ),
      callout(
        'tip',
        'Satzung nachschlagen',
        'Die Entwässerungssatzung finden Sie meist auf der Website Ihrer Stadt oder Gemeinde im Bereich Ortsrecht oder Satzungen. Suchen Sie dort nach Abschnitten zur Überwachung oder Prüfung der Grundstücksentwässerungsanlage.',
      ),
      h2('So läuft eine Kanalinspektion ab'),
      ol([
        '**Vorbesprechung:** Welche Leitungen sollen untersucht werden, wo sind Revisionsöffnungen und Schächte, gibt es Pläne?',
        '**Reinigung:** Ablagerungen werden entfernt, damit die Kamera freie Sicht hat und Schäden nicht verdeckt werden.',
        '**Befahrung:** Je nach Durchmesser wird eine Schiebekamera oder eine fahrbare Kamera eingesetzt. Ein Zähler erfasst die Position.',
        '**Auswertung:** Auffälligkeiten werden beschrieben, fotografiert und üblicherweise nach DIN EN 13508-2 codiert.',
        '**Bericht:** Sie erhalten die Dokumentation und eine Einschätzung, ob und welche Maßnahmen nötig sind.',
      ]),
      h2('Was die Kamera zeigen kann – und was nicht'),
      p(
        'Eine Kamera macht Risse, Brüche, Versätze, Wurzeln, Ablagerungen und schadhafte Anschlüsse sichtbar. Sie zeigt aber nicht, ob eine Leitung tatsächlich dicht ist. Dafür gibt es die Dichtheitsprüfung mit Wasser oder Luft. Welche Prüfung in Ihrem Fall gefordert ist, ergibt sich aus der Satzung oder aus dem Anlass, zum Beispiel einer Auflage im Baugenehmigungsverfahren.',
      ),
      p(
        'Grenzen hat die Kamera auch bei stark verformten oder eingestürzten Rohren und bei sehr engen Bögen, die sie nicht passieren kann. Dann lässt sich der weitere Verlauf manchmal über eine zweite Öffnung untersuchen, oder die Leitung wird mit einem Ortungsgerät von oben verfolgt, um die Schadstelle einzugrenzen.',
      ),
      h2('Nach der Inspektion: Reparieren oder sanieren?'),
      p(
        'Nicht jeder Befund erfordert sofortiges Handeln. Kleine Ablagerungen lassen sich durch Reinigung beheben. Einzelne Schadstellen können oft punktuell mit Kurzlinern repariert werden. Bei durchgehenden Schäden kommt eine Sanierung mit Schlauchliner infrage, bei der ein neues Rohr im alten entsteht, ohne dass gegraben werden muss. Nur wenn eine Leitung stark beschädigt oder falsch verlegt ist, wird sie offen erneuert.',
      ),
      p(
        'Lassen Sie sich den Befund erklären und vergleichen Sie bei größeren Maßnahmen gerne mehrere Angebote. Die Videoaufzeichnung und der Bericht helfen dabei, weil andere Betriebe den Zustand ohne erneute Befahrung beurteilen können.',
      ),
      p(
        'Bewahren Sie den Bericht zusammen mit den Bauunterlagen des Hauses auf. Bei der nächsten Prüfung oder einem späteren Verkauf lässt sich so nachvollziehen, wie sich der Zustand der Leitungen entwickelt hat.',
      ),
    ),
  },
  {
    slug: 'rohrverstopfung-haeufige-ursachen-und-vorbeugung',
    title: 'Rohrverstopfung: Häufige Ursachen und Vorbeugung',
    excerpt:
      'Fett, Haare, Feuchttücher und Wurzeln: Die meisten Verstopfungen haben wenige, gut bekannte Ursachen. Mit diesen Gewohnheiten bleiben Ihre Leitungen frei.',
    categorySlug: 'wartung-und-praevention',
    publishedAt: '2026-11-25T08:00:00Z',
    serviceSlugs: ['rohrreinigung', 'abflussreinigung', 'kanalreinigung'],
    citySlugs: [],
    seoTitle: 'Rohrverstopfung: Ursachen und Vorbeugung',
    metaDescription:
      'Die häufigsten Ursachen für Rohrverstopfungen in Küche, Bad und Grundleitung – und einfache Gewohnheiten, mit denen Sie ihnen vorbeugen.',
    body: pt(
      p(
        'Eine Rohrverstopfung entsteht selten über Nacht. Meist sammeln sich über Wochen oder Monate Rückstände an, bis der Querschnitt so eng wird, dass das Wasser nicht mehr abfließt. Wer die typischen Ursachen kennt, kann viele Verstopfungen vermeiden. In diesem Beitrag zeigen wir, was in Küche, Bad und Grundleitung am häufigsten zu Problemen führt und wie Sie vorbeugen.',
      ),
      h2('Ursachen in der Küche'),
      h3('Fett und Öl'),
      p(
        'Fett ist der Klassiker unter den Verstopfungsursachen. Heiß und flüssig fließt es scheinbar problemlos ab. In der Leitung kühlt es jedoch ab, wird fest und legt sich an die Rohrwand. Dort bindet es weitere Rückstände wie Speisereste und Spülmittel. Mit der Zeit entsteht eine zähe Schicht, die den Durchmesser immer weiter verringert.',
      ),
      h3('Speisereste und Kaffeesatz'),
      p(
        'Auch kleine Mengen Reis, Nudeln oder Kaffeesatz können sich in Bögen und an Übergängen festsetzen, besonders in Kombination mit Fett. Ein Spülbeckensieb hält die meisten davon zurück. Hinzu kommen Haushaltsgeräte: Flusen und Waschmittelreste aus der Waschmaschine setzen sich vor allem in Leitungen mit geringem Gefälle ab.',
      ),
      h2('Ursachen im Bad'),
      h3('Haare und Pflegeprodukte'),
      p(
        'Im Bad sind Haare die häufigste Ursache. Zusammen mit Seifenresten, Conditioner und Hautpartikeln bilden sie feste Knäuel, die sich im Siphon oder direkt dahinter festsetzen. Bodengleiche Duschen sind besonders betroffen, weil die Ablaufrinne nur wenig Gefälle hat.',
      ),
      h3('Feuchttücher und Hygieneartikel'),
      p(
        'Feuchttücher sehen aus wie Toilettenpapier, verhalten sich aber völlig anders. Sie bestehen oft aus reißfesten Fasern, die sich im Wasser nicht auflösen. In den Leitungen verbinden sie sich zu festen Strängen, die nicht nur Hausleitungen, sondern auch Pumpen in der öffentlichen Kanalisation blockieren. Viele Städte und Entwässerungsbetriebe weisen deshalb ausdrücklich darauf hin, dass Feuchttücher in den Restmüll gehören.',
      ),
      callout(
        'tip',
        'Faustregel für die Toilette',
        'In die Toilette gehören nur Ausscheidungen und Toilettenpapier. Alles andere – auch als „spülbar“ beworbene Tücher – entsorgen Sie besser im Restmüll.',
      ),
      h3('Kalk und Urinstein'),
      p(
        'In Gebieten mit hartem Wasser lagert sich Kalk in Leitungen ab, in Toilettenanschlüssen kommt Urinstein hinzu. Diese Ablagerungen sind hart und verengen den Querschnitt dauerhaft. Leichte Beläge lassen sich mit geeigneten Reinigern lösen, starke Verkrustungen werden mechanisch abgefräst.',
      ),
      h2('Ursachen in Grundleitung und Hausanschluss'),
      h3('Wurzeleinwuchs'),
      p(
        'Bäume und Sträucher suchen nach Wasser und Nährstoffen. Undichte Muffen in älteren Leitungen sind für ihre Wurzeln ein idealer Weg ins Rohr. Dort wachsen sie zu dichten Geflechten heran, an denen sich weiteres Material sammelt. Wurzeln lassen sich ausfräsen, wachsen aber wieder nach, wenn die Schadstelle nicht saniert wird.',
      ),
      h3('Bauliche Mängel'),
      p(
        'Versätze, Risse, eingedrückte Rohre oder ein zu geringes Gefälle führen dazu, dass sich Feststoffe immer wieder an derselben Stelle absetzen. Solche Ursachen lassen sich nur mit einer Kamerainspektion sicher feststellen.',
      ),
      h3('Bauschutt und Sand'),
      p(
        'Nach Umbauten gelangen manchmal Mörtel, Fliesenkleber oder Sand in die Leitungen. Diese Materialien setzen sich am Rohrboden ab und härten zum Teil aus. Bei Bauarbeiten sollten offene Leitungsenden deshalb immer verschlossen und Baumaterialien so gelagert werden, dass Regen sie nicht in Abläufe spült.',
      ),
      h2('Besonderheiten in älteren Häusern'),
      p(
        'In Gebäuden, die vor einigen Jahrzehnten gebaut wurden, bestehen Grundleitungen häufig aus Steinzeug oder Gusseisen. Steinzeugrohre sind sehr beständig, ihre Verbindungsstellen können aber mit der Zeit undicht werden. Gusseiserne Leitungen korrodieren innen und bilden eine raue Oberfläche, an der sich Ablagerungen leichter festsetzen. Hinzu kommt, dass ältere Hausleitungen oft für deutlich weniger Anschlüsse geplant wurden, als nach mehreren Umbauten tatsächlich vorhanden sind.',
      ),
      p(
        'Wer ein älteres Haus besitzt oder kauft, sollte deshalb nicht erst bei der ersten Verstopfung an die Leitungen denken. Eine Bestandsaufnahme mit der Kamera schafft Klarheit darüber, ob nur gereinigt oder auch saniert werden muss.',
      ),
      h2('Vorbeugung: einfache Gewohnheiten mit großer Wirkung'),
      ul([
        'Fett abkühlen lassen und mit Küchenpapier im Restmüll entsorgen.',
        'Siebe in Spüle, Dusche und Badewanne verwenden und regelmäßig leeren.',
        'Feuchttücher, Wattestäbchen, Hygieneartikel und Essensreste nie über die Toilette entsorgen.',
        'Siphons in Bad und Küche gelegentlich abschrauben und reinigen.',
        'Bei Bauarbeiten Abläufe abdecken und Baumaterial nicht in Ausgüsse kippen.',
        'Bei älteren Häusern die Grundleitungen von Zeit zu Zeit mit der Kamera prüfen lassen.',
      ]),
      h2('Wann eine Kontrolle sinnvoll ist'),
      p(
        'Langsamer Abfluss, Gluckern und Geruch sind Frühwarnzeichen. Reagieren Sie darauf, bevor sich eine vollständige Verstopfung bildet. Wiederholen sich die Probleme trotz guter Gewohnheiten, kann eine Kamerainspektion klären, ob ein baulicher Mangel dahintersteckt. So lässt sich gezielt reparieren, statt immer wieder dieselbe Stelle reinigen zu lassen.',
      ),
      p(
        'Notieren Sie außerdem, wann und wo die Probleme auftreten. Zeigen sie sich etwa immer nach dem Wäschewaschen oder nach starkem Regen, ist das ein wichtiger Hinweis für die Fachkraft. Je genauer Ihre Beschreibung ist, desto gezielter lässt sich die Ursache eingrenzen.',
      ),
    ),
  },
  ...postsFromResearch,
  ...postsNuernberg,
  dichtheitspruefung,
]
