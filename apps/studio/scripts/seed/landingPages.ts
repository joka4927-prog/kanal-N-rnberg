import { landingPagesEast } from './landingPages-east'
import { landingPagesNorth } from './landingPages-north'
import { landingPagesSouth } from './landingPages-south'
import { landingPagesWest } from './landingPages-west'
import { faq, p, pt, section, ul, type Block } from './pt'

export interface LandingPageSeed {
  citySlug: string
  h1: string
  seoTitle: string
  metaDescription: string
  intro: Block[]
  localServiceInfo: Block[]
  sections: Block[]
  faqs: Block[]
  serviceSlugs: string[]
  postSlugs: string[]
  nearbySlugs: string[]
  status: 'draft' | 'in_review'
  reviewNotes: string
}

/**
 * Sample city pages. Each page has its own editorial angle; shared technical
 * explanations live on the service pages and are linked, not copied.
 * Every local statement is listed in reviewNotes with its source.
 */
const corePages: LandingPageSeed[] = [
  {
    citySlug: 'fuerth',
    h1: 'Rohrreinigung Fürth',
    seoTitle: 'Rohrreinigung Fürth – 24-h-Notdienst, Abfluss & Kanal',
    metaDescription:
      'Abfluss oder Kanal verstopft in Fürth? Hilfe für Altbau und Siedlung, 24 h erreichbar. Mit Störungsnummer, Prüfpflicht und Wasserhärte je Stadtteil.',
    intro: pt(
      p(
        'Fürth grenzt unmittelbar an Nürnberg und hat doch einen ganz eigenen Gebäudebestand: Weil die Stadt im Zweiten Weltkrieg deutlich weniger zerstört wurde als ihre Nachbarstadt, prägen bis heute viele Häuser aus der Gründerzeit und dem frühen 20. Jahrhundert das Stadtbild. Für Eigentümer und Hausverwaltungen bedeutet das häufig Abwasserleitungen, die deutlich älter sind als Bad und Küche darüber.',
      ),
      p(
        'Hier erfahren Sie, worauf es bei Verstopfungen in älteren Fürther Gebäuden ankommt, wo Ihre private Leitung endet und wie Sie eine Anfrage für Ihren Einsatzort in Fürth stellen.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Wir sind in Fürth für Sie im Einsatz – von der Altstadt und der Südstadt bis nach Stadeln, Vach und Burgfarrnbach. Wir reinigen verstopfte Abflüsse und Rohre, spülen Grundleitungen und sehen mit der Kamera nach, wenn die Ursache unklar bleibt.',
      ),
      p(
        'Sagen Sie uns bei der Anfrage, wie alt das Haus ungefähr ist und ob schon einmal Leitungen erneuert wurden. In Fürther Altbauten hilft das, das passende Verfahren zu wählen. Vorgehen und Kosten besprechen wir mit Ihnen, bevor die Arbeit beginnt.',
      ),
    ),
    sections: [
      section(
        'Alte Leitungen in Fürther Gründerzeithäusern',
        p(
          'In vielen Fürther Altbauten liegen unter dem Kellerboden noch die ursprünglichen Grundleitungen. Je nach Baujahr bestehen sie aus Steinzeug oder Gusseisen und sind über Muffen verbunden, die nach Jahrzehnten undicht werden können. Durch solche Fugen dringen Wurzeln ein, Rohrstücke verschieben sich gegeneinander, und an jeder Kante bleibt Material hängen.',
        ),
        p(
          'Typisch sind deshalb Verstopfungen, die nach einer Reinigung nach einiger Zeit wiederkehren. Bevor in einem älteren Haus das Bad saniert oder eine Wohnung umgebaut wird, lohnt sich eine Kamerainspektion der Grund- und Anschlussleitungen. Dann wissen Sie, ob die neuen Sanitärobjekte an eine Leitung angeschlossen werden, die noch lange hält.',
        ),
        p(
          'Ist ein Haus als Baudenkmal eingetragen, brauchen bauliche Veränderungen in der Regel eine Erlaubnis nach dem Bayerischen Denkmalschutzgesetz. Ansprechpartner ist die Untere Denkmalschutzbehörde der Stadt Fürth. Grabenlose Sanierungsverfahren, bei denen ein Schlauch in die alte Leitung eingezogen wird, kommen oft ohne Aufbrechen von Böden aus.',
        ),
      ),
      section(
        'Wer ist in Fürth für welchen Teil zuständig?',
        p(
          'Für das öffentliche Kanalnetz ist die Stadtentwässerung Fürth (StEF) zuständig. Sie sammelt und reinigt das Abwasser aus dem Stadtgebiet und betreibt die Kläranlage. Für die Leitungen auf Ihrem Grundstück sind Sie als Eigentümer verantwortlich.',
        ),
        p(
          'Wo genau die Grenze liegt, regelt die Entwässerungssatzung der Stadt Fürth. Danach reicht der Grundstücksanschluss von der öffentlichen Entwässerungseinrichtung bis zum ersten Einsteigschacht auf dem Grundstück; fehlt ein solcher Schacht, endet er an der Grundstücksgrenze. Wenn Sie wissen, ob es auf Ihrem Grundstück einen Kontrollschacht gibt, lässt sich eine Verstopfung meist schneller zuordnen.',
        ),
        p(
          'Wer in Fürth einen neuen Anschluss bauen oder die Entwässerung eines Hauses verändern will, reicht die Planunterlagen bei der Stadtentwässerung ein. Vorher ist eine Kanalauskunft nötig.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Fürth für den Abwasserkanal in der Straße zuständig?',
        'Das ist die Stadtentwässerung Fürth (StEF), ein Eigenbetrieb der Stadt. Vermuten Sie die Ursache eines Rückstaus im öffentlichen Kanal, melden Sie sich dort. Für die Leitungen auf dem eigenen Grundstück bleibt der Eigentümer verantwortlich.',
      ),
      faq(
        'Wo endet in Fürth meine private Abwasserleitung?',
        'Laut Entwässerungssatzung der Stadt Fürth reicht der Grundstücksanschluss bis zum ersten Einsteigschacht auf dem Grundstück. Gibt es keinen Schacht, endet er an der Grundstücksgrenze. Im Zweifel gibt die Stadtentwässerung Fürth Auskunft.',
      ),
      faq(
        'Darf in einem denkmalgeschützten Haus in Fürth eine Leitung einfach erneuert werden?',
        'Bauliche Eingriffe an einem Baudenkmal sind in der Regel erlaubnispflichtig. Klären Sie das vorab mit der Unteren Denkmalschutzbehörde der Stadt Fürth. Reinigung und Kamerainspektion sind davon normalerweise nicht betroffen, weil dabei nichts verändert wird.',
      ),
      faq(
        'Kommen Sie auch in die Fürther Außenbezirke wie Vach oder Burgfarrnbach?',
        'Ja. Unser Einsatzgebiet umfasst das ganze Fürther Stadtgebiet. Nennen Sie bei der Anfrage Straße und Hausnummer sowie das Problem, dann stimmen wir den Termin direkt mit Ihnen ab.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalinspektion', 'kanalreinigung', 'abflussreinigung'],
    postSlugs: [
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'abfluss-gluckert-oder-stinkt',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: ['zirndorf', 'oberasbach', 'stein', 'nuernberg', 'erlangen'],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Fürth vom Betrieb bestätigt? (Ort → „Einsatzgebiet bestätigt?“)',
      '- Aussage „im Zweiten Weltkrieg deutlich weniger zerstört“ / Gründerzeit-Bestand: Quellen sind Reiseführer und Wikipedia (de.wikivoyage.org/wiki/Fürth, de.wikipedia.org/wiki/Fürth) – redaktionell prüfen.',
      '- StEF-Zuständigkeit: bayernportal.de/dokumente/behoerde/9111645089525 (geprüft 30.11.2026).',
      '- Definition Grundstücksanschluss: Entwässerungssatzung (EWS) der Stadt Fürth, fuerth.de/fileadmin/redaktion/01-Rathaus/Ortsrecht/70_1_entwaesserungssatzung_ews_der_stadt_fuerth.pdf (Fassung 2017; auf Änderungen prüfen).',
      '- Kanalauskunft vor neuem Anschluss / Planvorlage bei StEF: Merkblatt Planvorlage Entwässerungsgesuche (fuerth.de).',
      '- Erlaubnispflicht bei Baudenkmälern: Art. 6 BayDSchG – allgemeine Aussage, keine Rechtsberatung.',
    ].join('\n'),
  },
  {
    citySlug: 'erlangen',
    h1: 'Rohrreinigung Erlangen',
    seoTitle: 'Rohrreinigung Erlangen – Notdienst, Abfluss & Kanal',
    metaDescription:
      'Abfluss oder Küchenstrang verstopft in Erlangen? 24 h erreichbar. Dazu: wer für die Leitung unter der Straße zahlt und wo es alte Pläne gibt.',
    intro: pt(
      p(
        'Erlangen ist Universitätsstadt, und das prägt auch die Gebäude: Neben der barocken Neustadt, die ab 1686 als Planstadt für hugenottische Glaubensflüchtlinge angelegt wurde, gibt es viele Mehrfamilienhäuser, Wohnanlagen und Wohnheime. Wo sich viele Haushalte eine Fallleitung teilen, betrifft eine Verstopfung schnell mehrere Wohnungen auf einmal.',
      ),
      p(
        'Diese Seite richtet sich an Mieterinnen und Mieter, Eigentümergemeinschaften und Hausverwaltungen in Erlangen. Sie erklärt, wie Sie eine Verstopfung eingrenzen, wen Sie zuerst informieren und welche Stelle in Erlangen für das öffentliche Kanalnetz zuständig ist.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Erlangen gehört fest zu unserem Einsatzgebiet. Wir kümmern uns um verstopfte Abflüsse und Toiletten, um Fallleitungen in Mehrfamilienhäusern und um Rohre, bei denen nur eine Kamera die Ursache zeigt – in der Altstadt ebenso wie in Büchenbach, Frauenaurach oder Eltersdorf.',
      ),
      p(
        'Sind mehrere Wohnungen betroffen, stimmen Sie sich am besten zuerst mit der Hausverwaltung ab: Sie kann den Zugang zu Keller und Revisionsöffnungen ermöglichen. Wohnen Sie zur Miete, nennen Sie uns bitte auch, wer den Auftrag erteilt.',
      ),
    ),
    sections: [
      section(
        'Verstopfung im Mehrfamilienhaus: so gehen Sie in Erlangen vor',
        p(
          'Ob nur Ihre Wohnung betroffen ist oder das ganze Haus, zeigt ein einfacher Test: Läuft nur ein einzelnes Becken schlecht ab, liegt die Ursache meist im Siphon oder in Ihrer Anschlussleitung. Steigt dagegen in der Dusche Wasser auf, wenn oben jemand die Toilette spült, oder melden Nachbarn dasselbe Problem, sitzt die Verstopfung in der gemeinsamen Fall- oder Grundleitung.',
        ),
        ul([
          'In Mietwohnungen zuerst die Hausverwaltung oder den Vermieter informieren – gemeinsame Leitungen gehören zum Gebäude.',
          'Bis zur Klärung möglichst wenig Wasser verwenden, besonders in den unteren Etagen.',
          'Fotos und Uhrzeit notieren: Das hilft bei der Frage, wo die Verstopfung begonnen hat.',
        ]),
        p(
          'Gerade in Häusern mit vielen kleinen Haushalten landen Dinge im Abfluss, die dort nicht hingehören. Die Stadt Erlangen informiert auf ihrer Website ausdrücklich darüber, dass Feuchttücher in den Restmüll und nicht in die Toilette gehören.',
        ),
      ),
      section(
        'Der Entwässerungsbetrieb der Stadt Erlangen (EBE)',
        p(
          'Das öffentliche Kanalnetz in Erlangen betreibt der Entwässerungsbetrieb der Stadt Erlangen, kurz EBE – ein Eigenbetrieb der Stadt. Er ist auch der richtige Ansprechpartner, wenn Sie wissen möchten, wo der Kanal vor Ihrem Haus verläuft: Das Kanalkataster für das Stadtgebiet ist beim EBE erhältlich.',
        ),
        p(
          'Anschlüsse an das öffentliche Netz und Fragen zur Grundstücksentwässerung laufen ebenfalls über den EBE. Um alles, was auf dem Grundstück liegt, und um den Grundstücksanschluss bis zum öffentlichen Kanal kümmern sich laut Entwässerungssatzung die Eigentümerinnen und Eigentümer. Bei Bauarbeiten am Haus lohnt ein Blick auf einen Hinweis der Stadt: Baumaterialien wie Sand oder Zementreste sollten so gelagert werden, dass sie nicht in die Kanalisation gespült werden.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer betreibt in Erlangen das öffentliche Kanalnetz?',
        'Der Entwässerungsbetrieb der Stadt Erlangen (EBE), ein Eigenbetrieb der Stadt. Dort erhalten Sie auch Auskunft aus dem Kanalkataster, etwa zum Verlauf des Kanals vor Ihrem Grundstück.',
      ),
      faq(
        'Was mache ich in einer Erlanger Mietwohnung, wenn der Abfluss verstopft ist?',
        'Lässt sich ein einzelnes Becken mit Saugglocke oder Siphonreinigung nicht befreien, informieren Sie die Hausverwaltung oder den Vermieter. Sind mehrere Wohnungen betroffen, liegt die Ursache fast immer in einer gemeinsamen Leitung, um die sich die Verwaltung kümmert.',
      ),
      faq(
        'Woran erkenne ich in einem Erlanger Mehrfamilienhaus eine Verstopfung der Fallleitung?',
        'Typisch sind Gluckern oder aufsteigendes Wasser in Dusche und Waschbecken, wenn in einer anderen Wohnung Wasser abgelassen wird. Dann bitte nicht selbst mit Spiralen arbeiten, sondern die Reinigung über eine Revisionsöffnung beauftragen lassen.',
      ),
    ],
    serviceSlugs: ['abflussreinigung', 'wc-verstopfung', 'rohrreinigung', 'kanalinspektion'],
    postSlugs: [
      'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
      'abfluss-gluckert-oder-stinkt',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Erlangen vom Betrieb bestätigt?',
      '- Neustadt ab 1686 als Planstadt für Hugenotten: en.visit-erlangen.de/barocke_planstadt/ (Tourismusseite der Stadt).',
      '- EBE als Eigenbetrieb, Kanalkataster beim EBE, Anschlüsse über EBE/Kanalunterhaltung: erlangen.de/en/themenseite/informationsservice/eigenbetriebe/ebe und erlangen.de/en/service/bauen-grundstuecksentwaesserung.',
      '- Hinweis Feuchttücher: erlangen.de/en/aktuelles/feuchttuecher-entsorgen – Wortlaut vor Freigabe prüfen.',
      '- Hinweis Baumaterialien/Kanalverstopfung: erlangen.de/en/aktuelles/kanalverstopfung-baumaterialien-sicher-lagern – Wortlaut prüfen.',
    ].join('\n'),
  },
  {
    citySlug: 'schwabach',
    h1: 'Rohrreinigung Schwabach',
    seoTitle: 'Rohrreinigung Schwabach – Notdienst & Kanalprüfung',
    metaDescription:
      'Abfluss, WC oder Kanal verstopft in Schwabach? 24 h erreichbar. Dazu: Bäder im Altbau, hartes Wasser und die Leitungsprüfung alle 20 Jahre.',
    intro: pt(
      p(
        'Schwabach liegt südlich von Nürnberg und ist seit 1972 kreisfreie Stadt. Bekannt als Goldschlägerstadt, verbindet sie eine historische Innenstadt rund um den Marktplatz mit insgesamt 15 Stadtteilen, von dicht bebauten Wohngebieten bis zu Ortsteilen mit dörflichem Charakter. Entsprechend unterschiedlich sind die Abwassersituationen, auf die man bei einer Rohrreinigung in Schwabach trifft.',
      ),
      p(
        'Auf dieser Seite geht es um die Besonderheiten vor Ort: wer in Schwabach das Kanalnetz betreibt, was beim Bauen und Umbauen zu beachten ist und was für Grundstücke gilt, die nicht an den Kanal angeschlossen sind.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Für Schwabach nehmen wir Aufträge im gesamten Stadtgebiet an, von der Altstadt über Eichwasen bis Limbach, Penzendorf und Dietersdorf. Wir beseitigen Verstopfungen, reinigen Grundleitungen und untersuchen Rohre mit der Kamera, etwa vor einem Umbau.',
      ),
      p(
        'Geben Sie bei der Anfrage bitte an, ob Ihr Grundstück an den öffentlichen Kanal angeschlossen ist oder eine Sammelgrube hat. Davon hängt ab, wohin die Leitung führt und wie sie sich reinigen lässt.',
      ),
    ),
    sections: [
      section(
        'Stadtentwässerung Schwabach: die Stadt als Kanalnetzbetreiber',
        p(
          'In Schwabach kümmert sich die Stadt selbst um das Abwasser. Die Stadtentwässerung ist im städtischen Tiefbauamt angesiedelt und betreibt auch die Kläranlage, die an der Rednitz liegt. Rechtliche Grundlage für Anschluss und Gebühren ist die Entwässerungssatzung der Stadt Schwabach.',
        ),
        p(
          'Für Hauseigentümer heißt das: Bei Problemen im öffentlichen Kanal ist die Stadtentwässerung der richtige Ansprechpartner. Für die Grundstücksentwässerungsanlage – also alle Leitungen auf dem eigenen Grundstück – trägt der Eigentümer die Verantwortung. Die Stadt hat dazu eine Informationsbroschüre über Grundstücksentwässerungsanlagen veröffentlicht, die einen guten ersten Überblick gibt.',
        ),
      ),
      section(
        'Bauen und Umbauen in Schwabach: Dichtheit nachweisen',
        p(
          'Wer in Schwabach neu baut oder die Entwässerung eines Gebäudes verändert, braucht eine Entwässerungsgenehmigung der Stadtentwässerung. Für Bauvorhaben stellt die Stadt außerdem ein Formular für das Prüfprotokoll einer Dichtigkeitsprüfung samt Merkblatt bereit.',
        ),
        p(
          'Praktisch bedeutet das: Neue oder veränderte Leitungen werden vor der Inbetriebnahme auf Dichtheit geprüft, und das Ergebnis wird dokumentiert. Bevor eine Leitung geprüft werden kann, muss sie frei von Bauschutt und Ablagerungen sein. Planen Sie die Reinigung und Prüfung deshalb früh in den Bauablauf ein, damit sie nicht erst kurz vor dem Einzug zum Engpass wird.',
        ),
      ),
      section(
        'Grundstücke mit Sammelgrube oder Kleinkläranlage',
        p(
          'Nicht jedes Grundstück im Stadtgebiet ist an das Kanalnetz angeschlossen. Die Stadt Schwabach hat eine eigene Satzung für die öffentliche Fäkalschlammentsorgung erlassen; sie regelt, wie der Inhalt von Gruben und Kleinkläranlagen abgeholt und entsorgt wird.',
        ),
        p(
          'Auch bei solchen Anlagen können die Zuleitungen vom Haus zur Grube verstopfen – durch Fett, Feuchttücher oder abgesackte Rohrstücke. Eine Rohrreinigung befreit diese Leitungen. Das Leeren der Grube selbst ist dagegen eine eigene Aufgabe, die über die städtische Fäkalschlammentsorgung läuft. Sagen Sie uns bei einer Anfrage deshalb bitte, welche Art der Entwässerung Ihr Grundstück hat.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer betreibt in Schwabach die Abwasserkanäle?',
        'Die Stadt Schwabach selbst. Die Stadtentwässerung gehört zum Tiefbauamt und betreibt neben dem Kanalnetz auch die Kläranlage an der Rednitz.',
      ),
      faq(
        'Brauche ich beim Hausbau in Schwabach eine Dichtheitsprüfung?',
        'Für Bauvorhaben stellt die Stadt Schwabach ein Formular für das Prüfprotokoll einer Dichtigkeitsprüfung bereit. Welche Nachweise für Ihr Vorhaben genau verlangt werden, klärt die Stadtentwässerung im Genehmigungsverfahren.',
      ),
      faq(
        'Mein Haus in Schwabach hat eine Sammelgrube – kann trotzdem eine Rohrreinigung helfen?',
        'Ja, wenn die Leitung zwischen Haus und Grube verstopft ist. Das Abpumpen der Grube gehört dagegen zur Fäkalschlammentsorgung, die in Schwabach in einer eigenen städtischen Satzung geregelt ist.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalreinigung', 'kanalinspektion'],
    postSlugs: [
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'wann-ist-eine-kanalinspektion-sinnvoll',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Schwabach vom Betrieb bestätigt?',
      '- Kreisfreie Stadt seit 1972, Goldschlägerstadt, 15 Stadtteile: Wikipedia / Tourismusbroschüre der Stadt – prüfen.',
      '- Stadtentwässerung im Tiefbauamt, Kläranlage an der Rednitz: schwabach.de (Flyer Kläranlage, Tiefbauamt).',
      '- Entwässerungssatzung: schwabach.de/images/referate/referat_2/ortsrecht/EWS_Stand_12-2017.pdf (auf aktuelle Fassung prüfen).',
      '- Infobroschüre Grundstücksentwässerungsanlagen (2016) und Formular „Prüfprotokoll der Dichtigkeitsprüfung“: schwabach.de Downloads Tiefbauamt.',
      '- Satzung für die öffentliche Fäkalschlammentsorgung: schwabach.de Ortsrecht.',
    ].join('\n'),
  },
  {
    citySlug: 'zirndorf',
    h1: 'Rohrreinigung Zirndorf',
    seoTitle: 'Rohrreinigung Zirndorf – WC, Abfluss & Kanal, 24 h',
    metaDescription:
      'WC, Dusche oder Kanal verstopft in Zirndorf? 24 h erreichbar. Dazu: Tipps bei hartem Wasser, Fristen für die Prüfung und der Blick in den Schacht.',
    intro: pt(
      p(
        'Zirndorf liegt im Landkreis Fürth, zwischen Fürth, Oberasbach und Stein, westlich von Nürnberg. Durch Leichendorf und die Kernstadt fließt die Bibert, die auf ihrem letzten Abschnitt die Grenze zu Oberasbach bildet. Zum Stadtgebiet gehören neben Zirndorf selbst Ortsteile wie Weiherhof, Weinzierlein, Leichendorf und Anwanden.',
      ),
      p(
        'Für Hausbesitzer in Zirndorf steht auf dieser Seite ein Thema im Mittelpunkt, das oft erst nach einem Schaden auffällt: der Schutz des Kellers vor Rückstau aus dem Kanal. Außerdem erfahren Sie, an wen Sie sich bei Fragen zum öffentlichen Kanal wenden.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Sie erreichen uns für Einsätze in ganz Zirndorf, auch in Weiherhof, Weinzierlein, Leichendorf, Bronnamberg und Wintersdorf. Wir reinigen verstopfte Rohre und Grundleitungen und prüfen mit der Kamera, in welchem Zustand sie sind.',
      ),
      p(
        'Steht Wasser im Keller oder gluckert der Bodenablauf, lassen Sie bis zur Klärung im Haus möglichst kein Wasser ablaufen. Teilen Sie uns mit, ob eine Rückstausicherung vorhanden ist und wann sie zuletzt gewartet wurde.',
      ),
    ),
    sections: [
      section(
        'Rückstau in Zirndorf: den Keller richtig absichern',
        p(
          'Bei starkem Regen kann sich der öffentliche Kanal so weit füllen, dass Abwasser in die angeschlossenen Hausleitungen zurückdrückt. Gefährdet sind alle Abläufe, die unterhalb der sogenannten Rückstauebene liegen – in der Regel ist das die Oberkante der Straße vor dem Haus. Bodenabläufe, Duschen oder Toiletten im Keller laufen dann über.',
        ),
        p(
          'Entwässerungssatzungen verpflichten Grundstückseigentümer üblicherweise, sich selbst gegen Rückstau zu schützen. Technisch geschieht das mit einem Rückstauverschluss oder, bei Abläufen, die dauerhaft genutzt werden, mit einer Hebeanlage. Beide Systeme funktionieren nur zuverlässig, wenn sie regelmäßig gewartet werden: Klappen können durch Ablagerungen blockieren und schließen dann im entscheidenden Moment nicht.',
        ),
        ul([
          'Prüfen Sie, ob alle Abläufe im Keller unterhalb der Straßenoberkante gesichert sind.',
          'Lassen Sie Rückstauverschlüsse nach den Vorgaben des Herstellers warten.',
          'Halten Sie den Zugang zum Rückstauverschluss frei, damit er im Ernstfall erreichbar ist.',
        ]),
      ),
      section(
        'Bibert und Starkregen: Gefahrenkarten nutzen',
        p(
          'Rückstau aus dem Kanal und Hochwasser eines Gewässers sind zwei verschiedene Dinge, treten bei Unwettern aber oft gemeinsam auf. Für die Bibert im Bereich Zirndorf hat das Bayerische Landesamt für Umwelt Hochwassergefahren- und Hochwasserrisikokarten veröffentlicht. Darin können Sie nachsehen, ob Ihr Grundstück in einem Bereich liegt, der bei einem Hochwasser überflutet werden könnte.',
        ),
        p(
          'Liegt Ihr Haus in der Nähe der Bibert, lohnt es sich, den Rückstauschutz besonders gründlich zu prüfen und Lichtschächte, Kellertüren und Leitungsdurchführungen im Blick zu behalten. Eine Kamerainspektion zeigt außerdem, ob durch undichte Grundleitungen Grundwasser oder Schmutz eindringen kann.',
        ),
      ),
      section(
        'Ansprechpartner für den öffentlichen Kanal in Zirndorf',
        p(
          'Träger der Abwasserbeseitigung ist in Bayern die Gemeinde. Bei Fragen zum Kanal in Ihrer Straße oder zur Entwässerungssatzung ist deshalb die Stadtverwaltung Zirndorf die erste Anlaufstelle. Nach Angaben des BayernPortals betreut die Stadtentwässerung Fürth neben dem Fürther Stadtgebiet auch Nachbargemeinden, darunter Zirndorf.',
        ),
        p(
          'Für alle Leitungen auf Ihrem Grundstück und für den Anschluss bis zum Hauptkanal in der Straße sind Sie als Eigentümer verantwortlich. Laut Satzung gehören die Grundstücksanschlüsse in Zirndorf nicht zur städtischen Anlage. Genau dort setzen Rohrreinigung und Inspektion an. Halten Sie bei einer Anfrage nach Möglichkeit bereit, ob es auf Ihrem Grundstück einen Kontrollschacht gibt und wo er liegt.',
        ),
      ),
    ],
    faqs: [
      faq(
        'An wen wende ich mich in Zirndorf bei Problemen mit dem öffentlichen Kanal?',
        'Erste Anlaufstelle ist die Stadtverwaltung Zirndorf als Trägerin der Abwasserbeseitigung. Sie kann Ihnen auch sagen, welche Regeln der örtlichen Entwässerungssatzung für Ihr Grundstück gelten.',
      ),
      faq(
        'Brauche ich in Zirndorf einen Rückstauverschluss im Keller?',
        'Wenn sich im Keller Abläufe, Duschen oder Toiletten unterhalb der Straßenoberkante befinden, ist ein Schutz gegen Rückstau dringend zu empfehlen und nach Entwässerungssatzungen meist Pflicht. Welche Lösung passt, hängt davon ab, wie die Abläufe genutzt werden.',
      ),
      faq(
        'Wie finde ich heraus, ob mein Grundstück in Zirndorf hochwassergefährdet ist?',
        'Das Bayerische Landesamt für Umwelt stellt Hochwassergefahrenkarten für die Bibert bereit, die Sie online im UmweltAtlas Bayern einsehen können. Sie zeigen, welche Flächen bei unterschiedlichen Hochwasserereignissen überflutet werden können.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'kanalreinigung', 'rohrreinigung'],
    postSlugs: [
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'abfluss-verstopft-was-koennen-sie-selbst-tun',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Zirndorf vom Betrieb bestätigt?',
      '- Lage, Bibert durch Leichendorf und Zirndorf, Grenze zu Oberasbach: dewiki.de/Lexikon/Bibert; Ortsteile laut Postleitzahlenverzeichnis/Wikipedia – prüfen.',
      '- StEF betreut Nachbargemeinden inkl. Zirndorf: bayernportal.de/dokumente/behoerde/9111645089525 – Umfang der Zusammenarbeit (Kanalnetz oder nur Klärung?) mit der Stadt Zirndorf klären.',
      '- Gemeinde als Trägerin der Abwasserbeseitigung: Art. 34 BayWG (allgemein).',
      '- Rückstau-Pflicht laut Satzung: allgemeine Aussage („üblicherweise“) – Zirndorfer EWS nicht eingesehen.',
      '- Hochwasserkarten Bibert: lfu.bayern.de (HWGK/HWRK Bibert, Beiblatt 573134 Zirndorf).',
    ].join('\n'),
  },
]

/**
 * All city pages: the four above plus one researched page for every other place
 * in the service area (grouped by direction from Nürnberg). Local facts and their
 * sources are listed in each page's reviewNotes.
 */
export const landingPages: LandingPageSeed[] = [
  ...corePages,
  ...landingPagesWest,
  ...landingPagesNorth,
  ...landingPagesEast,
  ...landingPagesSouth,
]
