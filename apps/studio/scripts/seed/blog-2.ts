import type { PostSeed } from './blog'
import { callout, h2, h3, ol, p, pt, ul } from './pt'

/**
 * Ratgeber articles from the keyword research of 2026-12-03 (docs/seo/keyword-research.md).
 * Each article answers one search intent that the service and town pages do not cover.
 * Legal and technical statements link to the source they were checked against.
 * All linked sources were read on 2026-12-03.
 */

export const postsFromResearch: PostSeed[] = [
  {
    slug: 'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
    title: 'Rohrreinigung: Wer zahlt – Mieter, Vermieter oder Versicherung?',
    excerpt:
      'Der Abfluss ist verstopft, die Rechnung kommt bestimmt. Wer sie bezahlt, hängt davon ab, wo die Verstopfung sitzt und wodurch sie entstanden ist. Ein Überblick für Mieter, Vermieter, Eigentümergemeinschaften und Hausbesitzer.',
    categorySlug: 'kosten-und-verfahren',
    publishedAt: '2026-12-03T08:00:00Z',
    serviceSlugs: ['rohrreinigung', 'abflussreinigung', 'kanalinspektion'],
    citySlugs: [],
    seoTitle: 'Wer zahlt die Rohrreinigung? Mieter oder Vermieter',
    metaDescription:
      'Abfluss oder Rohr verstopft: wann der Vermieter zahlt, wann der Mieter, was in der WEG gilt und welche Versicherung bei Rückstau hilft.',
    body: pt(
      p(
        'In der Mietwohnung zahlt in den meisten Fällen der Vermieter. Anders ist es, wenn ein Mieter die Verstopfung nachweislich durch falschen Gebrauch verursacht hat. Im eigenen Haus zahlt der Eigentümer, in der Eigentümergemeinschaft kommt es darauf an, welche Leitung betroffen ist. Die folgenden Abschnitte zeigen, worauf es jeweils ankommt und wie Sie Streit vermeiden.',
      ),
      callout(
        'tip',
        'Das Wichtigste zuerst',
        'Melden Sie eine Verstopfung sofort, bevor Sie selbst eine Firma beauftragen. Und bitten Sie die Fachkraft, die Ursache auf dem Arbeitsbericht zu notieren. Dieser eine Satz entscheidet oft darüber, wer zahlt.',
      ),
      h2('Mietwohnung: Grundsätzlich ist der Vermieter zuständig'),
      p(
        'Der Vermieter muss die Wohnung während der gesamten Mietzeit in einem Zustand halten, in dem man sie normal nutzen kann. So steht es in [§ 535 BGB](https://www.gesetze-im-internet.de/bgb/__535.html). Dazu gehört ein Abfluss, der funktioniert. Das Fachportal [Haufe](https://www.haufe.de/id/beitrag/rohrverstopfung-mietrecht-HI639296.html) fasst es so zusammen: Die Beseitigung einer Rohrverstopfung ist immer Sache des Vermieters, auch dann, wenn ein Mieter sie verschuldet hat. In diesem Fall kann er sich die Kosten aber als Schadensersatz zurückholen.',
      ),
      h3('Wann der Mieter zahlen muss'),
      p(
        'Entscheidend ist, ob die Verstopfung beim normalen Wohnen entstanden ist. Haare beim Duschen gehören dazu. Nach Auskunft der [Stiftung Warentest](https://www.test.de/Abfluss-verstopft-Wer-zahlt-die-Reinigung-5253426-0/) haften Mieter weder für normalen Haarverlust noch für altersbedingte Verkalkung. Anders sieht es bei unsachgemäßer Nutzung aus, zum Beispiel wenn Feuchttücher, Windeln, Katzenstreu oder größere Mengen Fett im Abfluss gelandet sind.',
      ),
      ul([
        '**Vermieter zahlt:** Ablagerungen durch normalen Gebrauch, alte oder beschädigte Rohre, Verstopfung in der gemeinsamen Leitung, unklare Ursache.',
        '**Mieter zahlt:** Die Verstopfung geht nachweislich auf Gegenstände oder Stoffe zurück, die nicht in den Abfluss gehören.',
      ]),
      p(
        'Beweisen muss das der Vermieter. Lässt sich nicht klären, wer die Verstopfung verursacht hat, bleibt er auf den Kosten sitzen. Eine Klausel im Formularmietvertrag, nach der alle Mieter anteilig zahlen, wenn kein Verursacher gefunden wird, ist laut Haufe unwirksam.',
      ),
      h3('Darf die Rohrreinigung in die Nebenkosten?'),
      p(
        'Die Beseitigung einer akuten Verstopfung zählt zu den Instandsetzungskosten. Sie gehört nicht zu den umlagefähigen Betriebskosten. Taucht ein solcher Posten in Ihrer Abrechnung auf, lohnt sich eine Nachfrage beim Vermieter oder eine Beratung beim Mieterverein.',
      ),
      h3('So gehen Sie als Mieter vor'),
      ol([
        'Prüfen, ob nur ein Abfluss betroffen ist oder mehrere. Fragen Sie auch die Nachbarn.',
        'Vermieter oder Hausverwaltung sofort informieren, am besten schriftlich. Wer einen Mangel nicht anzeigt, kann nach [§ 536c BGB](https://www.gesetze-im-internet.de/bgb/__536c.html) selbst für Folgeschäden haften.',
        'Fotos machen und notieren, seit wann das Wasser steht.',
        'Keine chemischen Reiniger einfüllen. Sie lösen feste Pfropfen selten und erschweren die Arbeit danach.',
        'Eine Firma nur dann selbst beauftragen, wenn der Vermieter nicht reagiert oder sofort gehandelt werden muss, etwa weil Abwasser in die Wohnung läuft.',
      ]),
      p(
        'Für diesen letzten Fall sieht [§ 536a BGB](https://www.gesetze-im-internet.de/bgb/__536a.html) vor, dass Mieter den Mangel selbst beseitigen und den Ersatz der erforderlichen Kosten verlangen können. Dokumentieren Sie dann genau, wann Sie wen zu erreichen versucht haben.',
      ),
      h2('Eigentumswohnung: Welche Leitung ist verstopft?'),
      p(
        'In einer Wohnungseigentümergemeinschaft entscheidet die Lage der Leitung. Nach der Rechtsprechung des Bundesgerichtshofs gehören Leitungen, die im Bereich des Gemeinschaftseigentums verlaufen, zwingend der Gemeinschaft. Das gilt selbst dann, wenn ein Strang nur eine einzelne Wohnung versorgt ([Übersicht bei Haufe](https://www.haufe.de/id/beitrag/rohrleitungen-HI1148297.html)). Die Reinigung eines gemeinsamen Fallrohrs ist deshalb in der Regel Sache der Gemeinschaft. Der Siphon unter dem eigenen Waschbecken ist es nicht.',
      ),
      p(
        'Im Zweifel hilft der Blick in die Teilungserklärung. Rufen Sie bei einer Verstopfung, die mehrere Wohnungen betrifft, zuerst die Hausverwaltung an. Sie kann den Auftrag im Namen der Gemeinschaft erteilen.',
      ),
      h2('Eigenes Haus: Verantwortung bis zur Grenze der Satzung'),
      p(
        'Für die Abwasserleitungen auf dem eigenen Grundstück ist der Eigentümer zuständig. Wo diese Zuständigkeit endet, legt jede Gemeinde in ihrer Entwässerungssatzung fest. Das [Bayerische Landesamt für Umwelt](https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf) beschreibt drei Varianten: Die Gemeinde kümmert sich um den ganzen Anschluss, der Eigentümer kümmert sich bis zum Kanal in der Straße, oder die Grenze verläuft an der Grundstücksgrenze.',
      ),
      p(
        'Welche Regel bei Ihnen gilt, steht auf unseren Ortsseiten für Nürnberg und Umgebung. Liegt das Problem im öffentlichen Kanal, ist der Entwässerungsbetrieb der Gemeinde der richtige Ansprechpartner. Dann brauchen Sie keine Rohrreinigung zu bezahlen.',
      ),
      h2('Welche Versicherung hilft?'),
      p(
        'Die reine Reinigung eines verstopften Rohrs ist oft nicht versichert. Ob Folgeschäden durch ausgetretenes Wasser bezahlt werden, steht in den Bedingungen Ihrer Wohngebäude- oder Hausratversicherung. Für Wasser, das bei Starkregen aus dem Kanal zurück ins Haus drückt, brauchen Sie nach Angaben der [Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/versicherungsschutz-gegen-elementarschaeden-11440) meist eine Elementarschadenversicherung. Und auch die kann die Leistung verweigern, wenn keine funktionierende Rückstausicherung vorhanden ist.',
      ),
      h2('Kann man eine Rohrreinigung von der Steuer absetzen?'),
      p(
        'Für Handwerkerleistungen im eigenen Haushalt sieht [§ 35a EStG](https://www.gesetze-im-internet.de/estg/__35a.html) eine Steuerermäßigung vor: 20 Prozent der Arbeitskosten, höchstens 1.200 Euro im Jahr. Voraussetzung ist eine Rechnung und die Zahlung auf das Konto des Betriebs. Wer bar bezahlt, verliert den Anspruch. Der Bundesfinanzhof hat auch die [Dichtheitsprüfung einer Abwasserleitung](https://www.lto.de/recht/nachrichten/n/bfh-urteil-vir113-handwerkerleistung-steurbeguenstigung-gutachtertaetigkeit-dichtigkeitspruefung) als begünstigte Handwerkerleistung anerkannt. Ob Ihre Rechnung anerkannt wird, klärt das Finanzamt oder eine Steuerberatung.',
      ),
      h2('Wie eine Kamera beim Klären hilft'),
      p(
        'Streit entsteht meist dort, wo niemand weiß, was im Rohr passiert ist. Nach dem Reinigen zeigt eine [Kamerainspektion](intern:service/kanalinspektion), ob die Leitung beschädigt ist, ob Wurzeln eingewachsen sind oder ob Gegenstände die Ursache waren. Die Aufnahmen kann der Vermieter an die Verwaltung, an die Versicherung oder an den Mieter weitergeben.',
      ),
      p(
        'Wenn Sie uns anrufen, sagen Sie bitte, ob Sie Mieter, Eigentümer oder Verwalter sind und wer den Auftrag erteilt. Wir besprechen das Vorgehen und die Kosten, bevor die Arbeit beginnt. Wovon der Preis abhängt, lesen Sie im Beitrag [Was kostet eine professionelle Rohrreinigung?](intern:post/was-kostet-eine-professionelle-rohrreinigung)',
      ),
      p('Dieser Beitrag gibt einen Überblick und ersetzt keine Rechts- oder Steuerberatung.'),
    ),
  },
  {
    slug: 'serioese-rohrreinigung-in-der-naehe-finden',
    title: 'Rohrreinigung in der Nähe: Hilfe in Nürnberg und Umgebung',
    excerpt:
      'Abfluss, WC, Rohr oder Kanal verstopft? Wir helfen in Nürnberg und in den Städten und Gemeinden ringsum. Unsere Leistungen, unsere Orte und der Ablauf auf einen Blick.',
    categorySlug: 'rohrreinigung',
    publishedAt: '2026-12-03T08:10:00Z',
    serviceSlugs: ['rohrreinigung', 'notdienst', 'kanalreinigung'],
    citySlugs: [],
    seoTitle: 'Rohrreinigung in der Nähe – Nürnberg & Umgebung, 24 h',
    metaDescription:
      'Rohrreinigung in der Nähe gesucht? Wir helfen bei verstopftem Abfluss, WC, Rohr und Kanal in Nürnberg, Fürth, Erlangen und Umgebung, 24 h erreichbar.',
    body: pt(
      p(
        'Sie suchen eine Rohrreinigung in der Nähe, weil das Wasser nicht mehr abläuft? Dann sind Sie hier richtig. Wir befreien verstopfte Abflüsse, Toiletten, Rohre und Kanäle in Nürnberg und in den Städten und Gemeinden ringsum. In dringenden Fällen erreichen Sie uns rund um die Uhr am Telefon.',
      ),
      h2('Ihr Problem, unsere Lösung'),
      ul([
        '**Waschbecken, Dusche oder Spüle läuft nicht ab?** Unsere [Abflussreinigung](intern:service/abflussreinigung) entfernt Haare, Seife und Fett mechanisch, ganz ohne scharfe Chemie.',
        '**Das WC ist verstopft oder läuft fast über?** Wir beseitigen die [WC-Verstopfung](intern:service/wc-verstopfung) und prüfen auch die Leitung dahinter.',
        '**Mehrere Abflüsse stauen sich gleichzeitig?** Dann sitzt der Pfropfen tiefer. Unsere [Rohrreinigung](intern:service/rohrreinigung) macht Fallrohr und Hausleitung mit Spirale, Hochdruck oder Fräse frei.',
        '**Wasser steht im Keller oder im Schacht?** Mit der [Kanalreinigung](intern:service/kanalreinigung) spülen wir Grundleitung und Hausanschluss mit Hochdruck durch.',
        '**Dieselbe Stelle verstopft immer wieder?** Die [Kanalinspektion](intern:service/kanalinspektion) mit der Kamera zeigt die Ursache, damit Sie das Problem dauerhaft lösen können.',
        '**Es ist Nacht oder Wochenende?** Unser [24-Stunden-Notdienst](intern:service/notdienst) ist bei Rückstau und überlaufender Toilette rund um die Uhr am Telefon erreichbar.',
      ]),
      p(
        'Sie wissen nicht, was davon passt? Rufen Sie an und beschreiben Sie, was Sie sehen. Wir sagen Ihnen, welche Lösung infrage kommt.',
      ),
      h2('Rohrreinigung in der Nähe von Nürnberg: Hier arbeiten wir'),
      p(
        'Wir sind in ganz Nürnberg im Einsatz und in 24 weiteren Orten. Dazu gehören [Fürth](intern:city/fuerth), [Erlangen](intern:city/erlangen), [Schwabach](intern:city/schwabach), [Zirndorf](intern:city/zirndorf), [Lauf an der Pegnitz](intern:city/lauf-an-der-pegnitz), [Roth](intern:city/roth) und [Herzogenaurach](intern:city/herzogenaurach). Auch in [Bamberg](intern:city/bamberg), [Forchheim](intern:city/forchheim), [Ansbach](intern:city/ansbach), [Neumarkt](intern:city/neumarkt-in-der-oberpfalz) und [Amberg](intern:city/amberg) helfen wir Ihnen.',
      ),
      p(
        'Alle Orte mit Karte und Suche finden Sie in der [Übersicht unserer Einsatzgebiete](/einsatzgebiete/). Auf jeder Ortsseite lesen Sie, welche Abflussprobleme dort typisch sind und was hilft.',
      ),
      h2('So läuft die Rohrreinigung ab'),
      ol([
        '**Sie rufen an** oder schicken das Rückrufformular. Wir besprechen kurz, was passiert ist.',
        '**Wir klären Vorgehen und Kosten,** bevor die Arbeit beginnt.',
        '**Wir machen das Rohr frei:** mit der Spirale bei Haaren und Papier, mit Hochdruck bei Fett und Sand, mit der Fräse bei Wurzeln und Kalk.',
        '**Wir testen den Ablauf mit Ihnen** und sagen Ihnen, was die Ursache war und wie Sie vorbeugen.',
      ]),
      h2('Was Sie tun können, bis wir da sind'),
      ul([
        'Lassen Sie kein Wasser mehr laufen. Stoppen Sie auch Wasch- und Spülmaschine.',
        'Räumen Sie den Platz vor dem Abfluss frei und legen Sie Handtücher bereit.',
        'Füllen Sie keinen chemischen Reiniger ein. So können wir sicher arbeiten, und Ihre Rohre werden geschont.',
        'Ist nur ein einzelnes Becken betroffen, hilft oft die Saugglocke. Die Anleitung steht unter [Abfluss verstopft: Was können Sie selbst tun?](intern:post/abfluss-verstopft-was-koennen-sie-selbst-tun)',
      ]),
      h2('Diese Angaben helfen uns am Telefon'),
      ul([
        'Ort, Straße und Stockwerk',
        'Welche Abflüsse betroffen sind und seit wann',
        'Ob Wasser austritt oder nur langsam abläuft',
        'Ob es eine Reinigungsöffnung im Keller oder einen Schacht im Hof gibt',
      ]),
      p('Wenn Sie etwas davon nicht wissen, ist das kein Problem. Wir fragen nach und klären den Rest vor Ort.'),
      h2('Was kostet eine Rohrreinigung in der Nähe?'),
      p(
        'Das hängt davon ab, wo die Verstopfung sitzt, wie gut wir an die Leitung kommen und welche Technik nötig ist. Ein Haarknäuel im Bad ist schneller gelöst als eine zugewachsene Leitung unter dem Haus. Was den Preis bestimmt, erklärt der Beitrag [Was kostet eine professionelle Rohrreinigung?](intern:post/was-kostet-eine-professionelle-rohrreinigung) Wohnen Sie zur Miete, lesen Sie auch, [wer die Rohrreinigung zahlt](intern:post/rohrreinigung-wer-zahlt-mieter-oder-vermieter).',
      ),
      callout(
        'tip',
        'Es ist dringend?',
        'Läuft Abwasser aus oder steigt das Wasser weiter, rufen Sie direkt an. Unser Notdienst ist 24 Stunden am Tag telefonisch erreichbar.',
      ),
    ),
  },
  {
    slug: 'abfluss-gluckert-oder-stinkt',
    title: 'Abfluss gluckert oder stinkt: Ursachen und was wirklich hilft',
    excerpt:
      'Das Wasser läuft noch ab, aber es gluckert oder riecht nach Kanal. Beides hat fast immer mit Luft und mit dem Wasser im Siphon zu tun. So finden Sie heraus, was dahintersteckt.',
    categorySlug: 'abflussprobleme',
    publishedAt: '2026-12-03T08:20:00Z',
    serviceSlugs: ['abflussreinigung', 'rohrreinigung', 'kanalinspektion'],
    citySlugs: [],
    seoTitle: 'Abfluss gluckert oder stinkt: Ursachen & Lösungen',
    metaDescription:
      'Abfluss gluckert, obwohl das Wasser abläuft, oder stinkt trotz Reinigung? Ursachen Schritt für Schritt finden und wissen, wann Hilfe nötig ist.',
    body: pt(
      p(
        'Ein Abfluss, der gluckert, meldet sich früh. Das Wasser läuft noch ab, aber in der Leitung fehlt Luft oder Platz. Riecht es zusätzlich nach Kanal, ist meistens der Geruchsverschluss leer. Beide Zeichen sollten Sie ernst nehmen, solange sich die Ursache noch leicht beheben lässt.',
      ),
      h2('Was beim Gluckern passiert'),
      p(
        'Unter jedem Waschbecken, jeder Dusche und in jeder Toilette steht etwas Wasser in einem gebogenen Rohrstück. Dieser Geruchsverschluss, meist Siphon genannt, hält die Luft aus dem Kanal draußen. Fließt viel Wasser durch die Leitung, braucht sie Luft zum Nachströmen. Bekommt sie die nicht über die Entlüftung am Dach, zieht sie sie durch den nächsten Siphon. Sie hören dann die Luftblasen.',
      ),
      h2('Die Ursache eingrenzen'),
      p('Achten Sie darauf, wann es gluckert. Das sagt mehr als jede Vermutung.'),
      h3('Es gluckert nur dort, wo gerade Wasser abläuft'),
      p(
        'Dann sitzt die Engstelle wahrscheinlich nahe an diesem Abfluss. Im Bad sind es meist Haare und Seifenreste, in der Küche Fett. Reinigen Sie das Sieb und den Siphon. Wie das geht, zeigt die Anleitung [Abfluss verstopft: Was können Sie selbst tun?](intern:post/abfluss-verstopft-was-koennen-sie-selbst-tun)',
      ),
      h3('Es gluckert in der Dusche, wenn jemand die Toilette spült'),
      p(
        'Beide Abflüsse hängen an einer gemeinsamen Leitung. Dort ist entweder der Querschnitt verengt, oder die Entlüftung funktioniert nicht richtig. Hausmittel erreichen diese Stelle nicht.',
      ),
      h3('Es gluckert, obwohl Sie kein Wasser benutzen'),
      p(
        'In einem Mehrfamilienhaus kommt das Geräusch oft von den Nachbarn: Ihr Wasser läuft durch den gemeinsamen Strang und zieht Luft durch Ihren Siphon. Sagen Sie der Hausverwaltung Bescheid, damit die gemeinsame Leitung geprüft wird. Wer das bezahlt, steht im Beitrag [Rohrreinigung: Wer zahlt?](intern:post/rohrreinigung-wer-zahlt-mieter-oder-vermieter)',
      ),
      h3('Es gluckert bei starkem Regen'),
      p(
        'In vielen Straßen fließen Regen und Schmutzwasser durch denselben Kanal. Füllt er sich, drückt er Luft in die Hausleitungen. Gluckert es vor allem im Keller, prüfen Sie Ihre Rückstausicherung. Was sie leisten muss, erklärt der Beitrag [Wasser kommt aus dem Abfluss hoch](intern:post/wasser-kommt-aus-dem-abfluss-hoch-rueckstau).',
      ),
      h2('Abfluss stinkt, ist aber nicht verstopft'),
      p('Wenn das Wasser gut abläuft und es trotzdem riecht, kommen vor allem diese Ursachen infrage:'),
      ul([
        '**Ausgetrockneter Siphon:** In der Gästedusche oder im Kellerablauf verdunstet das Sperrwasser nach einigen Wochen. Lassen Sie einen Liter Wasser nachlaufen. Ein Schuss Speiseöl obenauf bremst das Verdunsten.',
        '**Leergesaugter Siphon:** Riecht es kurz nach dem Baden oder Waschen, wurde das Wasser vermutlich aus dem Siphon gezogen. Dann fehlt Luft in der Leitung.',
        '**Belag im Siphon und im Überlauf:** Seifenreste und Haare bilden einen Film, der nach faulen Eiern riechen kann. Der Überlauf am Waschbecken wird beim Putzen oft vergessen.',
        '**Anschluss von Spül- oder Waschmaschine:** Sitzt der Schlauch locker oder fehlt die Dichtung, riecht es beim Abpumpen.',
        '**Undichte Leitung:** Bleibt der Geruch dauerhaft, vor allem im Keller, kann eine Verbindung oder ein Rohr beschädigt sein.',
      ]),
      h2('In dieser Reihenfolge vorgehen'),
      ol([
        'In alle selten benutzten Abläufe Wasser nachfüllen und einen Tag abwarten.',
        'Sieb und Siphon am betroffenen Abfluss reinigen, den Überlauf mit einer kleinen Bürste säubern.',
        'Mit heißem Leitungswasser und etwas Spülmittel nachspülen.',
        'Beobachten, ob das Gluckern wiederkommt und welche anderen Abflüsse beteiligt sind.',
        'Wenn mehrere Abflüsse betroffen sind oder das Wasser langsamer wird, die Leitung professionell reinigen lassen.',
      ]),
      p(
        'Natron und Essig nehmen Gerüche und lösen frischen Belag. Einen Pfropfen aus Haaren oder Fett lösen sie in der Regel nicht. Von ätzenden Rohrreinigern raten wir ab, weil sie Dichtungen und ältere Metallrohre angreifen können.',
      ),
      h2('Wann Sie Hilfe holen sollten'),
      ul([
        'Es gluckert an mehreren Stellen im Haus.',
        'Das Wasser läuft spürbar langsamer ab als vor ein paar Wochen.',
        'Der Geruch kommt nach der Reinigung innerhalb weniger Tage zurück.',
        'Im Keller tritt Wasser aus einem Bodenablauf.',
      ]),
      p(
        'Wir reinigen zuerst die Leitung und prüfen dann, ob sie wieder frei durchläuft. Bleibt das Gluckern, schauen wir mit der [Kamera ins Rohr](intern:service/kanalinspektion). So lässt sich unterscheiden, ob Ablagerungen, ein Schaden oder die Entlüftung der Grund ist. Am Telefon hilft es uns, wenn Sie wissen, welche Abflüsse betroffen sind und wann das Geräusch auftritt.',
      ),
    ),
  },
  {
    slug: 'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
    title: 'Wasser kommt aus dem Abfluss hoch: Soforthilfe und Rückstauschutz',
    excerpt:
      'Wenn Wasser aus Bodenablauf, Dusche oder Toilette nach oben drückt, zählt zuerst das Richtige in der richtigen Reihenfolge. Danach klärt eine einfache Beobachtung, ob Ihre Leitung oder der Kanal die Ursache ist.',
    categorySlug: 'kanaltechnik',
    publishedAt: '2026-12-03T08:30:00Z',
    serviceSlugs: ['notdienst', 'kanalreinigung', 'rohrreinigung'],
    citySlugs: [],
    seoTitle: 'Wasser kommt aus dem Abfluss hoch – was tun?',
    metaDescription:
      'Wasser drückt aus Abfluss oder WC hoch: Soforthilfe, Ursache erkennen und den Keller mit Rückstauklappe oder Hebeanlage schützen.',
    body: pt(
      p(
        'Kommt Wasser aus einem Abfluss nach oben, findet es unten keinen Weg mehr hinaus. Entweder ist eine Leitung im Haus oder auf dem Grundstück verstopft, oder der Kanal in der Straße ist voll und drückt zurück. Beides verlangt zuerst dieselben Handgriffe.',
      ),
      h2('Was Sie jetzt sofort tun sollten'),
      ol([
        '**Kein Wasser mehr benutzen.** Nicht spülen, nicht duschen, Wasch- und Spülmaschine anhalten. In einem Mehrfamilienhaus auch die Nachbarn darüber informieren.',
        '**Auf Strom achten.** Steht Wasser in der Nähe von Steckdosen oder Geräten, den Raum nicht betreten und die Sicherung nur ausschalten, wenn Sie trocken an den Sicherungskasten kommen.',
        '**Rückstauverschluss schließen.** Wenn es einen Notverschluss gibt, von Hand verriegeln.',
        '**Wertvolles hochstellen** und Kinder und Haustiere fernhalten. Abwasser enthält Keime.',
        '**Fotos machen,** bevor Sie aufräumen. Die Versicherung wird danach fragen.',
      ]),
      callout(
        'warning',
        'Akuter Rückstau',
        'Läuft Abwasser in Wohnräume oder steigt es weiter, warten Sie nicht auf einen Rückruf. Rufen Sie direkt an. Bei großen Wassermengen im Keller hilft die Feuerwehr unter 112.',
      ),
      h2('Liegt es an Ihrer Leitung oder am Kanal?'),
      p('Die Antwort entscheidet, wer zuständig ist. Meistens genügt eine Beobachtung:'),
      ul([
        '**Das Wasser kommt, wenn Sie selbst Wasser benutzen:** Die Verstopfung sitzt in Ihrer Leitung. Was Sie oben einlaufen lassen, tritt am tiefsten Ablauf wieder aus.',
        '**Das Wasser kommt bei starkem Regen oder obwohl niemand im Haus Wasser benutzt:** Dann drückt wahrscheinlich der Kanal zurück.',
        '**Die Nachbarhäuser haben das gleiche Problem:** Auch das spricht für den öffentlichen Kanal. Melden Sie es dem Entwässerungsbetrieb Ihrer Gemeinde.',
        '**Der Kontrollschacht auf Ihrem Grundstück ist trocken:** Die Verstopfung liegt zwischen Haus und Schacht. Steht er voll, liegt sie dahinter in Richtung Straße.',
      ]),
      p(
        'Den Schachtdeckel sollten Sie nur öffnen, wenn er sich leicht abheben lässt. Steigen Sie niemals hinein, in Schächten können sich gefährliche Gase sammeln.',
      ),
      h2('Warum der Kanal zurückdrückt'),
      p(
        'Kein Kanalnetz ist so groß gebaut, dass es jeden Wolkenbruch sofort ableiten kann. Bei Starkregen staut sich das Wasser bis zur Straßenoberkante. Diese Höhe heißt Rückstauebene. Alles, was darunter liegt, also Kellerabläufe, Souterrain-Bäder oder die Waschküche, kann volllaufen, wenn es nicht gesichert ist. Auch ohne Regen kann das passieren, etwa durch einen Rohrbruch oder ein ausgefallenes Pumpwerk. So erklärt es zum Beispiel das [Merkblatt des Marktes Wendelstein](https://www.wendelstein.de/fileadmin/Dateien/Cross7/Startseite/import/Burgerservice_%26_Politik/_Formulare/Merkblatt-Schutz-gegen-Rueckstau-aus-dem-Abwasserkanal-1700696634.pdf).',
      ),
      p(
        'Für den Schutz sind die Eigentümer selbst verantwortlich. Wer entgegen der örtlichen Satzung keine Sicherung eingebaut hat, haftet nach Angaben der [Verbraucherzentrale NRW](https://www.verbraucherzentrale.nrw/aktuelle-meldungen/umwelt-haushalt/starkregen-und-rueckstau-so-laeuft-das-haus-nicht-voll-wasser-13669) selbst für den Schaden.',
      ),
      h2('Rückstauklappe oder Hebeanlage?'),
      h3('Rückstauverschluss'),
      p(
        'Eine Rückstauklappe schließt, sobald Wasser aus dem Kanal drückt. Solange sie geschlossen ist, kann aus dem gesicherten Bereich auch nichts abfließen. Sie passt deshalb für Räume, die man in dieser Zeit nicht braucht, zum Beispiel für den Ablauf im Keller. Für Toiletten unterhalb der Rückstauebene sind nur bestimmte Bauarten zugelassen.',
      ),
      h3('Hebeanlage'),
      p(
        'Eine Hebeanlage pumpt das Abwasser über die Rückstauebene und dann in den Kanal. Sie arbeitet weiter, während es draußen stürmt. Für bewohnte Räume unterhalb der Straße ist sie nach Einschätzung der Verbraucherzentrale NRW der einzige angemessene Schutz.',
      ),
      h3('Der häufigste Fehler beim Einbau'),
      p(
        'Der Verschluss gehört nicht in den Revisionsschacht vor dem Haus. Dort sperrt er bei Rückstau die gesamte Entwässerung ab, und das Wasser aus den oberen Stockwerken läuft in den Keller. Gesichert werden nur die Abläufe, die unter der Rückstauebene liegen.',
      ),
      h2('Wie oft muss eine Rückstauklappe gewartet werden?'),
      p(
        'Das genannte Merkblatt empfiehlt, den Verschluss einmal im Monat anzusehen und den Notverschluss zu betätigen. Gewartet wird er mindestens zweimal im Jahr: Schmutz entfernen, Dichtungen prüfen, Mechanik und Dichtheit testen. Notieren Sie Datum und Ergebnis. Versicherer können im Schadensfall einen Nachweis verlangen.',
      ),
      p(
        'Viele Klappen versagen, weil etwas darin hängt. Feuchttücher, Hygieneartikel und Haare halten den Verschluss einen Spalt offen. Deshalb hilft eine saubere Leitung auch dem Rückstauschutz.',
      ),
      h2('Welche Versicherung zahlt bei Rückstau?'),
      p(
        'Rückstau ist in der normalen Wohngebäude- und Hausratversicherung meist nicht enthalten. Sie brauchen dafür eine [Elementarschadenversicherung](https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/versicherungsschutz-gegen-elementarschaeden-11440). Fragen Sie Ihren Versicherer schriftlich, welche Sicherung und welche Wartung er voraussetzt.',
      ),
      h2('So helfen wir'),
      p(
        'Wir suchen die Stelle, an der das Wasser nicht weiterkommt, und machen die Leitung mit Spirale oder [Hochdruckspülung](intern:service/kanalreinigung) wieder frei. Liegt die Ursache im öffentlichen Kanal, sagen wir Ihnen das und nennen Ihnen den zuständigen Betrieb. Unser [24-Stunden-Notdienst](intern:service/notdienst) ist Tag und Nacht telefonisch erreichbar.',
      ),
    ),
  },
  {
    slug: 'wurzeln-im-abwasserrohr',
    title: 'Wurzeln im Abwasserrohr: erkennen, entfernen, dauerhaft lösen',
    excerpt:
      'Eine Verstopfung, die alle paar Monate wiederkommt, hat oft feine Wurzeln als Ursache. Warum sie den Weg ins Rohr finden, wie man sie entfernt und weshalb Fräsen allein selten reicht.',
    categorySlug: 'kanaltechnik',
    publishedAt: '2026-12-03T08:40:00Z',
    serviceSlugs: ['kanalreinigung', 'kanalinspektion', 'rohrreinigung'],
    citySlugs: [],
    seoTitle: 'Wurzeln im Abwasserrohr entfernen – was hilft?',
    metaDescription:
      'Wurzeln im Abwasserrohr: typische Anzeichen, Entfernen mit Fräse, Reparatur mit Inliner und wer zahlt, wenn der Baum nicht Ihnen gehört.',
    body: pt(
      p(
        'Wurzeln bohren kein Loch in ein dichtes Rohr. Sie folgen der Feuchtigkeit und wachsen dort ein, wo schon eine Fuge offen oder ein Rohr gerissen ist. Im Inneren finden sie Wasser und Nährstoffe und bilden mit der Zeit einen dichten Filz. Daran bleiben Papier und Fett hängen, bis nichts mehr durchläuft.',
      ),
      h2('Woran Sie Wurzeleinwuchs erkennen'),
      ul([
        'Die Verstopfung kommt immer wieder, oft im Abstand von einigen Monaten.',
        'Betroffen ist der tiefste Ablauf im Haus oder der Kontrollschacht, seltener ein einzelnes Waschbecken.',
        'Das Haus hat ältere Grundleitungen aus Steinzeug oder Beton mit vielen Rohrverbindungen.',
        'Bäume, große Sträucher oder eine Hecke stehen in der Nähe der Leitung.',
        'Im Schacht oder an der Spirale hängen feine, faserige Wurzeln.',
      ]),
      p(
        'Sicherheit gibt nur der Blick ins Rohr. Bei einer [Kamerainspektion](intern:service/kanalinspektion) sehen Sie, an welcher Stelle die Wurzeln eindringen, wie dicht sie sind und ob das Rohr selbst beschädigt ist.',
      ),
      h2('Wie Wurzeln entfernt werden'),
      ol([
        'Die Leitung wird so weit gespült, dass Wasser und Kamera wieder durchkommen.',
        'Ein Fräskopf schneidet die Wurzeln an der Rohrwand ab. Druck und Werkzeug richten sich nach Material und Zustand des Rohrs.',
        'Die Reste werden ausgespült und am Schacht entnommen, damit sie nicht weiter unten die nächste Verstopfung bilden.',
        'Eine zweite Kamerafahrt zeigt, ob die Leitung frei ist und wo die Eintrittsstelle liegt.',
      ]),
      p(
        'Hausmittel, Salz oder chemische Wurzelvernichter sind keine gute Idee. Sie gelangen in den Boden und in die Kläranlage und schließen die undichte Stelle nicht.',
      ),
      h2('Warum die Wurzeln wiederkommen'),
      p(
        'Fräsen entfernt die Wurzel im Rohr. Die Öffnung, durch die sie hereingekommen ist, bleibt. Deshalb wächst sie nach. Das [Bayerische Landesamt für Umwelt](https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf) stuft eingewachsene Wurzeln als Schaden mit mittlerer bis hoher Dringlichkeit ein. Wer regelmäßig fräsen lässt, gewinnt Zeit. Dauerhaft hilft es nur, die Stelle abzudichten.',
      ),
      h2('Dauerhaft abdichten: drei Wege'),
      p(
        'Welches Verfahren passt, hängt davon ab, wie viele Schadstellen es gibt und wie gut die Leitung erreichbar ist. Das Landesamt gibt zur Orientierung auch die übliche Nutzungsdauer an:',
      ),
      ul([
        '**Kurzliner:** Ein etwa 50 Zentimeter langes, harzgetränktes Schlauchstück wird auf die Schadstelle geklebt. Geeignet für einzelne undichte Verbindungen. Nutzungsdauer zwei bis 15 Jahre.',
        '**Schlauchliner:** Ein Schlauch wird in die ganze Leitung eingezogen und härtet aus. Es entsteht ein Rohr im Rohr ohne Fugen, meist ohne Graben. Nutzungsdauer 25 bis 50 Jahre.',
        '**Erneuern:** Bei stark beschädigten oder eingestürzten Rohren wird die Leitung neu verlegt. Nutzungsdauer 50 bis 100 Jahre.',
      ]),
      p(
        'Nach einer Sanierung gehört eine weitere Kamerafahrt dazu, nach Schlauchliner oder Neuverlegung auch eine Druckprüfung. Heben Sie das Protokoll auf. Viele Gemeinden verlangen ohnehin einen Nachweis, dass die Leitung dicht ist. Was dabei zu beachten ist, lesen Sie unter [Wann ist eine Kanalinspektion sinnvoll?](intern:post/wann-ist-eine-kanalinspektion-sinnvoll)',
      ),
      h2('Wer zahlt, wenn der Baum dem Nachbarn oder der Stadt gehört?'),
      p(
        'Für die Dichtheit der eigenen Leitung ist zuerst der Eigentümer verantwortlich. Ob der Besitzer eines Baums für Schäden aufkommt, ist eine Frage des Einzelfalls. Der [Bundesgerichtshof](https://www.lto.de/recht/nachrichten/n/bgh-iiizr57416-haftung-schaeden-rueckstau-kanalisation-wurzeln-baum) hat 2017 entschieden, dass eine Haftung unter besonderen Umständen möglich ist. Es kommt unter anderem darauf an, wie nah der Baum am Kanal steht, wie alt er ist und ob die Wurzeln bei einer ohnehin fälligen Kontrolle aufgefallen wären. Eine fehlende Rückstausicherung kann den Anspruch mindern (Az. III ZR 574/16).',
      ),
      p('Sichern Sie in solchen Fällen die Kameraaufnahmen und holen Sie rechtlichen Rat ein, bevor Sie die Leitung sanieren lassen.'),
      h2('Vorbeugen im Garten'),
      ul([
        'Vor dem Pflanzen im Entwässerungsplan nachsehen, wo die Leitungen liegen. Fehlt der Plan, hat ihn oft die Gemeinde.',
        'Über und direkt neben der Leitung keine Bäume und keine stark wurzelnden Sträucher setzen.',
        'Bei älteren Leitungen und vorhandenen Bäumen den Zustand von Zeit zu Zeit mit der Kamera prüfen lassen.',
      ]),
      p(
        'Kommt bei Ihnen dieselbe Verstopfung zum zweiten oder dritten Mal, sagen Sie es uns am Telefon. Dann planen wir die Kamera gleich mit ein, damit die nächste Reinigung nicht wieder nur ein Zwischenstopp ist.',
      ),
    ),
  },
]
