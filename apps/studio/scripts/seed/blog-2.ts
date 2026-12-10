import type { PostSeed } from './blog'
import { callout, h2, h3, ol, p, pt, source, ul } from './pt'

/**
 * Ratgeber articles from the keyword research of 2026-12-03 (docs/seo/keyword-research.md).
 * Each article answers one search intent that the service and town pages do not cover.
 * Legal and technical statements link to the source they were checked against.
 * All linked sources were read on 2026-12-03; the sources added to „Rohrreinigung in der Nähe“
 * and „Abfluss gluckert oder stinkt“ were read on 2026-12-10
 * (reports/phase3-2026-12-10/research/sources-A2.md).
 */

export const postsFromResearch: PostSeed[] = [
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
      'Rohrreinigung in der Nähe gesucht? Hilfe bei verstopftem Abfluss, WC und Kanal in Nürnberg, Fürth, Erlangen und Umgebung, 24 h erreichbar.',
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
      source(
        'Quellen: [Verbraucherzentrale: Abfälle nicht in Toilette und Waschbecken entsorgen](https://www.verbraucherzentrale.de/wissen/umwelt-haushalt/abfall/abfaelle-kein-fall-fuer-den-abfluss-10508), [gesund.bund.de: Chemikalien im Haushalt](https://gesund.bund.de/chemikalien-im-haushalt)',
      ),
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
      'Das Wasser läuft noch ab, aber es gluckert oder riecht nach Kanal. Beides hat häufig mit Luft und mit dem Wasser im Siphon zu tun. So finden Sie heraus, was dahintersteckt.',
    categorySlug: 'abflussprobleme',
    publishedAt: '2026-12-03T08:20:00Z',
    serviceSlugs: ['abflussreinigung', 'rohrreinigung', 'kanalinspektion'],
    citySlugs: [],
    seoTitle: 'Abfluss gluckert oder stinkt: Ursachen & Lösungen',
    metaDescription:
      'Abfluss gluckert, obwohl das Wasser abläuft, oder stinkt trotz Reinigung? Ursachen Schritt für Schritt finden und wissen, wann Hilfe nötig ist.',
    body: pt(
      p(
        'Ein Abfluss, der gluckert, meldet sich früh. Das Wasser läuft noch ab, aber in der Leitung fehlt Luft oder Platz. Riecht es zusätzlich nach Kanal, ist häufig der Geruchsverschluss leer. Leises Gluckern ist oft harmlos. Gluckert es laut, an mehreren Abflüssen oder riecht es danach nach Kanal, sollten Sie die Ursache klären, solange sie sich noch leicht beheben lässt.',
      ),
      h2('Was beim Gluckern passiert'),
      p(
        'Unter jedem Waschbecken, jeder Dusche und in jeder Toilette steht etwas Wasser in einem gebogenen Rohrstück. Dieser Geruchsverschluss, meist Siphon genannt, hält die Luft aus dem Kanal draußen. Fließt viel Wasser durch die Leitung, braucht sie Luft zum Nachströmen. Bekommt sie die nicht über die Entlüftung am Dach, zieht sie sie durch den nächsten Siphon. Sie hören dann die Luftblasen.',
      ),
      source(
        'Quellen: [Bundesstadt Bonn: Belästigung durch Kanalgerüche](https://www.bonn.de/vv/produkte/Belaestigung-durch-Kanalgerueche), [Abwasserbeseitigungsbetrieb Wolfenbüttel: Spülunfälle und Entlüftung](https://www.stadtwerke-wf.de/_Resources/Persistent/4fe33e7d5bc8d5856bc385307dd845bcbe388d88/ABW-Abwasser-Info_Entlueftung.pdf)',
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
        'In vielen Straßen fließen Regen und Schmutzwasser durch denselben Kanal. Füllt er sich, kann das Wasser aus dem Haus schlechter abfließen, und es staut sich zurück. Gluckert es vor allem im Keller, prüfen Sie Ihre Rückstausicherung. Was sie leisten muss, erklärt der Beitrag [Wasser kommt aus dem Abfluss hoch](intern:post/wasser-kommt-aus-dem-abfluss-hoch-rueckstau).',
      ),
      source(
        'Quellen: [Abwasserbeseitigungsbetrieb Wolfenbüttel: Spülunfälle und Entlüftung](https://www.stadtwerke-wf.de/_Resources/Persistent/4fe33e7d5bc8d5856bc385307dd845bcbe388d88/ABW-Abwasser-Info_Entlueftung.pdf), [Stadtentwässerung Nürnberg: Kanalnetz – Kurzbeschreibung](https://www.nuernberg.de/imperia/md/sun/dokumente/sun/info_kanal_jugendl.pdf), [Stadtentwässerung Nürnberg: Schutz vor Rückstau](https://www.nuernberg.de/internet/sun/grundstuecksentwaesserung_rueckstau.html)',
      ),
      h2('Abfluss stinkt, ist aber nicht verstopft'),
      p('Wenn das Wasser gut abläuft und es trotzdem riecht, kommen vor allem diese Ursachen infrage:'),
      ul([
        '**Ausgetrockneter Siphon:** In der Gästedusche oder im Kellerablauf verdunstet das Sperrwasser mit der Zeit. Lassen Sie einen Liter Wasser nachlaufen. Füllen Sie selten genutzte Abläufe regelmäßig nach.',
        '**Leergesaugter Siphon:** Riecht es kurz nach dem Baden oder Waschen, wurde das Wasser vermutlich aus dem Siphon gezogen. Dann fehlt Luft in der Leitung.',
        '**Belag im Siphon und im Überlauf:** Seifenreste und Haare bilden einen Film, der nach faulen Eiern riechen kann. Der Überlauf am Waschbecken wird beim Putzen oft vergessen.',
        '**Anschluss von Spül- oder Waschmaschine:** Sitzt der Schlauch locker oder fehlt die Dichtung, riecht es beim Abpumpen.',
        '**Undichte Leitung:** Bleibt der Geruch dauerhaft, vor allem im Keller, kann eine Verbindung oder ein Rohr beschädigt sein.',
      ]),
      source(
        'Quellen: [Bundesstadt Bonn: Belästigung durch Kanalgerüche](https://www.bonn.de/vv/produkte/Belaestigung-durch-Kanalgerueche), [Abwasserbeseitigungsbetrieb Wolfenbüttel: Spülunfälle und Entlüftung](https://www.stadtwerke-wf.de/_Resources/Persistent/4fe33e7d5bc8d5856bc385307dd845bcbe388d88/ABW-Abwasser-Info_Entlueftung.pdf), [Bayerisches Landesamt für Umwelt: Gerüche und Geruchsbelästigungen](https://www.lfu.bayern.de/buerger/doc/uw_23_geruchsbelaestigungen.pdf)',
      ),
      h2('In dieser Reihenfolge vorgehen'),
      ol([
        'In alle selten benutzten Abläufe Wasser nachfüllen und einen Tag abwarten.',
        'Sieb und Siphon am betroffenen Abfluss reinigen, den Überlauf mit einer kleinen Bürste säubern.',
        'Mit heißem Leitungswasser und etwas Spülmittel nachspülen.',
        'Beobachten, ob das Gluckern wiederkommt und welche anderen Abflüsse beteiligt sind.',
        'Wenn mehrere Abflüsse betroffen sind oder das Wasser langsamer wird, die Leitung professionell reinigen lassen.',
      ]),
      p(
        'Natron und Essig können Gerüche mildern und frischen Belag lösen. Einen Pfropfen aus Haaren oder Fett lösen sie in der Regel nicht. Von ätzenden Rohrreinigern raten wir ab, weil sie laut [Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/umwelt-haushalt/abfall/abfaelle-kein-fall-fuer-den-abfluss-10508) Rohre und Dichtungen angreifen können.',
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
