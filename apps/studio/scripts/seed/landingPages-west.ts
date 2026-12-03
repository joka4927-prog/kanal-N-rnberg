import type { LandingPageSeed } from './landingPages'
import { faq, p, pt, section, ul } from './pt'

/**
 * City pages west of Nürnberg: Oberasbach, Stein, Ansbach, Neustadt an der Aisch.
 * Each page has its own editorial angle based on local sources; every local
 * statement is listed in reviewNotes with its source (checked 01.12.2026).
 */
export const landingPagesWest: LandingPageSeed[] = [
  {
    citySlug: 'oberasbach',
    h1: 'Rohrreinigung Oberasbach',
    seoTitle: 'Rohrreinigung Oberasbach – Abfluss, Kanal & Notdienst',
    metaDescription:
      'Abfluss oder Kanal verstopft in Oberasbach? 24 h erreichbar. Dazu: Rückstau bei Gewitter, Wurzeln im Rohr und die Prüfung alle 25 Jahre.',
    intro: pt(
      p(
        'Oberasbach im Landkreis Fürth wurde am 30. April 1994 zur Stadt erhoben und zählt damit zu den jüngsten Städten Bayerns. Sie ist aus mehreren Dörfern zusammengewachsen: Altenberg, Kreutles, Neumühle, Oberasbach und Unterasbach wurden im 19. Jahrhundert vereinigt, Rehdorf kam 1976 hinzu, ab 1993 entstand die Linder Siedlung. An Neumühle fließt die Rednitz vorbei, durch Rehdorf der Asbach.',
      ),
      p(
        'Entsprechend unterschiedlich alt können die Abwasserleitungen unter den Grundstücken sein. Diese Seite erklärt eine Regel der städtischen Entwässerungssatzung, die für Eigentümer in Oberasbach besonders wichtig ist: Der Grundstücksanschluss bis zum Kanal in der Straße gehört nicht zur öffentlichen Anlage. Außerdem geht es um die wiederkehrende Prüfung privater Leitungen.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Ob Altenberg, Kreutles, Rehdorf, Unterasbach oder Linder Siedlung: Wir arbeiten in allen Teilen von Oberasbach. Wir lösen Verstopfungen, reinigen Leitungen auf dem Grundstück und untersuchen sie bei Bedarf mit der Kamera.',
      ),
      p(
        'Weil der Grundstücksanschluss hier bis zum Kanal in der Straße in Ihrer Verantwortung liegt, fragen wir nach dem Kontrollschacht und dem Alter der Leitung. Wissen Sie beides nicht, ist das kein Hindernis: Vieles lässt sich mit der Kamera klären.',
      ),
    ),
    sections: [
      section(
        'Oberasbach: Den Anschluss bis zum Straßenkanal unterhalten Sie selbst',
        p(
          'Nach der Entwässerungssatzung der Stadt Oberasbach gehören die Grundstücksanschlüsse ausdrücklich nicht zur städtischen Entwässerungsanlage. Als Grundstücksanschluss gilt die Leitung vom öffentlichen Kanal in der Straße bis zum Kontrollschacht; fehlt ein solcher Schacht, reicht er bis zur Grundstücksgrenze. Auch die Verbindung mit dem städtischen Kanal, der sogenannte Kanalanstich, zählt dazu.',
        ),
        p(
          'Herstellen, erneuern, ändern und unterhalten müssen diese Anschlüsse laut Satzung die Grundstückseigentümer. Die Stadt bestimmt dabei unter anderem Nennweite, Werkstoff, Gefälle und Führung der Leitung und legt fest, an welchen Kanal angeschlossen wird. Sitzt eine Verstopfung oder ein Schaden im Abschnitt unter Gehweg oder Fahrbahn, ist das deshalb nicht automatisch Sache der Stadt. Wer im Einzelfall wofür aufkommt, klären Sie am besten mit dem Tiefbauamt.',
        ),
        p(
          'Wichtigster Zugang für Reinigung und Inspektion ist der Kontrollschacht. Die Satzung sieht ihn am Ende der privaten Entwässerungsanlage vor, höchstens einen Meter von der Grundstücksgrenze entfernt. Ist der Deckel frei zugänglich, kann eine Spülung oder Kamerafahrt von dort aus in Richtung Haus und in Richtung Straße ansetzen.',
        ),
      ),
      section(
        'Wiederkehrende Prüfung privater Leitungen in Oberasbach',
        p(
          'Die Oberasbacher Satzung verpflichtet Eigentümer, ihre Grundstücksentwässerungsanlage und den Grundstücksanschluss in festen Abständen von einem fachlich geeigneten Unternehmen auf Bauzustand, Dichtigkeit und Funktionsfähigkeit untersuchen zu lassen. Die Stadt erhält darüber eine Bestätigung des beauftragten Unternehmens, ebenso über die Beseitigung festgestellter Mängel.',
        ),
        ul([
          'Grundstücke im Wasserschutzgebiet und Grundstücke mit gewerblichem oder industriellem Abwasser: Folgeuntersuchung alle zehn Jahre.',
          'Alle übrigen Grundstücke: Folgeuntersuchung alle 25 Jahre.',
          'Bei begründetem Verdacht auf schadhafte Anschlüsse oder Grundleitungen kann die Stadt eine Kamerabefahrung auf Kosten des Eigentümers anordnen.',
        ]),
        p(
          'Auch wer auf einem bereits bebauten Grundstück neu baut, muss an den alten Anschluss denken: Soll er weiterverwendet werden, ist er laut Satzung vor dem Einreichen der Planunterlagen auf Dichtigkeit zu prüfen, und das Ergebnis geht mit der Planvorlage an die Stadt. Damit die Kamera brauchbare Bilder liefert, sollte die Leitung vorher gereinigt sein.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Oberasbach für die Leitung zwischen Haus und Straßenkanal zuständig?',
        'Laut Entwässerungssatzung der Stadt Oberasbach gehört der Grundstücksanschluss nicht zur öffentlichen Anlage. Ihn stellen die Eigentümer her und unterhalten ihn – vom Kanal in der Straße bis zum Kontrollschacht. Größere Arbeiten daran sind dem Tiefbauamt der Stadt vorher schriftlich anzuzeigen.',
      ),
      faq(
        'Wie oft müssen private Abwasserleitungen in Oberasbach geprüft werden?',
        'Die Satzung sieht Folgeuntersuchungen alle 25 Jahre vor, im Wasserschutzgebiet und bei gewerblichem Abwasser alle zehn Jahre. Prüfen darf ein fachlich geeignetes Unternehmen, das der Stadt das Ergebnis bestätigt.',
      ),
      faq(
        'Ab welcher Höhe droht in Oberasbach Rückstau aus dem Kanal?',
        'Als Rückstauebene legt die Oberasbacher Satzung die Oberkante der Straße im Bereich des Kanalanstichs fest. Gegen Rückstau unterhalb dieser Ebene muss sich jeder Anschlussnehmer selbst schützen, zum Beispiel mit einem Rückstauverschluss oder einer Hebeanlage.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'kanalreinigung', 'rohrreinigung'],
    postSlugs: ['wasser-kommt-aus-dem-abfluss-hoch-rueckstau', 'wurzeln-im-abwasserrohr', 'was-kostet-eine-professionelle-rohrreinigung'],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Oberasbach vom Betrieb bestätigt?',
      '- Stadterhebung 30.04.1994; Vereinigung von Altenberg, Kreutles, Neumühle, Oberasbach, Unterasbach im 19. Jh.; Rehdorf 1976; Linder Siedlung ab 1993: oberasbach.de/unsere-stadt/entdecken/historisches (geprüft 01.12.2026).',
      '- „Eine der jüngsten Städte Bayerns“, Rednitz an Neumühle, Asbach durch Rehdorf/Asbachgrund: oberasbach.de/unsere-stadt/entdecken/portraet-rundgang (geprüft 01.12.2026).',
      '- Satz „unterschiedlich alt können die Abwasserleitungen sein“ ist eine redaktionelle Schlussfolgerung aus der Ortsgeschichte, keine Quellenangabe.',
      '- EWS der Stadt Oberasbach vom 23.03.2004, nichtamtliche Fassung gültig ab 01.10.2016 (2. ÄndS vom 20.07.2016): oberasbach.de/fileadmin/Gemeinde/Buergerservice_und_Politik/Rathaus/Satzungen/Entwaesserungssatzung_2016.pdf (geprüft 01.12.2026) – vor Freigabe auf spätere Änderungen prüfen (Ortsrecht-Seite listet nur diese Fassung).',
      '  · Grundstücksanschlüsse nicht Teil der Entwässerungsanlage: § 1 Abs. 3.',
      '  · Definition Grundstücksanschluss bis Kontrollschacht bzw. Grundstücksgrenze, inkl. Kanalanstich; Rückstauebene = Straßenoberkante im Bereich des Kanalanstichs: § 3.',
      '  · Herstellung/Erneuerung/Änderung/Unterhalt durch Eigentümer; Stadt bestimmt Nennweite, Werkstoff, Gefälle, Führung: § 8 Abs. 1–2.',
      '  · Dichtigkeitsprüfung vor Planvorlage bei Wiederverwendung des alten Anschlusses: § 8 Abs. 6.',
      '  · Kontrollschacht max. 1 m zur Grundstücksgrenze: § 9 Abs. 3; Selbstschutz gegen Rückstau: § 9 Abs. 5.',
      '  · Schriftliche Anzeige an die Stadt (Tiefbauamt) bei Herstellung, Änderung, größeren Unterhaltsarbeiten: § 11 Abs. 1 (gilt für Anschlüsse über § 8 Abs. 1).',
      '  · Wiederkehrende Untersuchung 10 Jahre (WSG/gewerblich) bzw. 25 Jahre, Bestätigung an die Stadt, Kamerabefahrung bei Verdacht: § 12 Abs. 2.',
      '- Tiefbauamt als Ansprechpartner (Starkregenvorsorge): oberasbach.de/buergerservice-politik/ver-entsorgung/wasserversorgung (geprüft 01.12.2026).',
      '- „Wer im Einzelfall wofür aufkommt“ bewusst offen gelassen – keine Rechtsberatung.',
    ].join('\n'),
  },
  {
    citySlug: 'stein',
    h1: 'Rohrreinigung Stein',
    seoTitle: 'Rohrreinigung Stein bei Nürnberg – 24-h-Notdienst',
    metaDescription:
      'Abfluss oder Fallrohr verstopft in Stein bei Nürnberg? 24 h erreichbar. Mit Tipps für Hochhaus und Hofstelle und zur Leitung unter der Straße.',
    intro: pt(
      p(
        'Stein liegt im Landkreis Fürth am südwestlichen Stadtrand von Nürnberg, am linken Ufer der Rednitz. Bekannt ist die Stadt durch den Schreibwarenhersteller Faber-Castell und das Faberschloss. Städtisch geprägt sind vor allem Stein selbst und Deutenbach, während Ortsteile wie Eckershof, Loch, Gutzberg sowie Unter- und Oberbüchlein noch landwirtschaftlich ausgerichtet sind und ihren dörflichen Charakter weitgehend bewahrt haben.',
      ),
      p(
        'Wer in Stein ein Haus modernisiert, den Keller ausbaut oder neu baut, hat es schnell mit der städtischen Entwässerungssatzung zu tun. Hier lesen Sie, welche Arbeiten an Abwasserleitungen eine Genehmigung brauchen, wo Sie die Kanalauskunft bekommen, wie neue Leitungen geprüft werden und was die Stadt beim Regenwasser anstrebt.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Stein liegt direkt am Nürnberger Stadtrand und gehört zu unserem Einsatzgebiet, einschließlich Deutenbach, Oberweihersbuch, Unterweihersbuch, Gutzberg, Loch und Eckershof. Wir reinigen verstopfte Abflüsse, Rohre und Grundleitungen und prüfen Leitungen mit der Kamera.',
      ),
      p(
        'Planen Sie einen Kellerausbau oder ein neues Bad, lassen Sie den Zustand der vorhandenen Leitungen am besten vorher ansehen. Für die Anfrage reichen das Baujahr, die geplanten Arbeiten und, falls vorhanden, die Kanalauskunft der Stadt.',
      ),
    ),
    sections: [
      section(
        'Keller ausbauen in Stein: Abläufe unterhalb der Rückstauebene',
        p(
          'Ein Duschbad im Untergeschoss, eine Waschküche oder ein Bodenablauf im Hobbyraum: Solche Pläne berühren in Stein die Entwässerungssatzung. Genehmigungspflichtig ist danach nicht nur die Grundstücksentwässerung außerhalb des Gebäudes, sondern auch das Herstellen und Ändern von Entwässerungsanlagen im Gebäude unterhalb der Rückstauebene – also unterhalb der Höhe der Straßenoberkante an der Anschlussstelle, mindestens aber aller Einrichtungen unter dem Erdgeschossfußboden.',
        ),
        p(
          'Bevor Sie anfangen, ist beim Stadtbauamt Stein eine Kanalauskunft über Art, Nennweite und Führung des öffentlichen Kanals einzuholen. Gegen Rückstau aus dem Kanal muss sich laut Satzung jeder Anschlussnehmer selbst schützen. Für neue Kellerabläufe heißt das in der Regel, den Rückstauverschluss oder eine Hebeanlage gleich mitzuplanen, statt sie später mühsam nachzurüsten.',
        ),
      ),
      section(
        'Neue Leitungen in Stein: prüfen, bevor sie verschwinden',
        p(
          'Die Steiner Satzung verlangt, dass neue oder geänderte Grundstücksentwässerungsanlagen vor dem Verdecken der Leitungen und vor der Inbetriebnahme geprüft werden – durch ein fachlich geeignetes Unternehmen, das nicht an der Bauausführung beteiligt war. Sind die Rohre schon verfüllt oder einbetoniert, bevor geprüft wurde, müssen sie mit einer Kanalkamera befahren werden.',
        ),
        p(
          'Vor der Inbetriebnahme sind außerdem hineingelangte Bau- und Fremdstoffe zu entfernen und die Leitungen durchzuspülen. Mörtelreste, Fliesenkleber oder Sand können frisch verlegte Rohre sonst schon bald zusetzen. Danach gilt eine wiederkehrende Prüfpflicht: für die meisten Grundstücke alle 25 Jahre ab Inbetriebnahme, bei gewerblichem oder industriellem Abwasser alle 15 Jahre.',
        ),
      ),
      section(
        'Regenwasser in Stein: versickern statt in den Kanal',
        p(
          'Nach Angaben der Stadt Stein wird ein modernes Regenwassermanagement bei Bauprojekten wichtiger. Für das Baugebiet Blumenstraße-Lilienstraße und das Wohnquartier Krügelpark nennt die Stadt das Schwammstadt-Prinzip: Regenwasser soll nicht vorrangig über die Kanalisation abfließen, sondern vor Ort zwischengespeichert werden, versickern oder verdunsten.',
        ),
        p(
          'Die Entwässerungssatzung passt dazu. Ein Recht, Niederschlagswasser in den Kanal einzuleiten, besteht nicht, soweit es ordnungsgemäß versickert oder anderweitig beseitigt werden kann. Wer Fallrohre, Hofabläufe oder eine Zisterne neu anschließt, sollte deshalb früh mit der Stadt klären, wohin das Wasser fließen darf. Sickerschächte und Überläufe brauchen ebenso Pflege wie Schmutzwasserleitungen, sonst setzen Laub und Schlamm sie zu.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wo bekomme ich in Stein eine Kanalauskunft?',
        'Beim Stadtbauamt Stein. Laut Entwässerungssatzung ist dort vor dem Herstellen oder Ändern einer Grundstücksentwässerungsanlage eine Auskunft über Art, Nennweite und Führung des öffentlichen Kanals einzuholen.',
      ),
      faq(
        'Brauche ich in Stein eine Genehmigung für ein neues Bad im Keller?',
        'In vielen Fällen ja. Die Steiner Satzung macht das Herstellen und Ändern von Entwässerungsanlagen in Gebäuden unterhalb der Rückstauebene genehmigungspflichtig, mindestens aber aller Einrichtungen unter dem Erdgeschossfußboden. Klären Sie Ihr Vorhaben vorab mit der Stadt.',
      ),
      faq(
        'Muss Regenwasser in Stein in den Kanal geleitet werden?',
        'Nicht unbedingt. Der Anschluss- und Benutzungszwang gilt laut Entwässerungssatzung nicht für Niederschlagswasser, soweit es ordnungsgemäß versickert oder anderweitig beseitigt werden kann. Was auf Ihrem Grundstück möglich ist, klärt die Stadt Stein.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'kanalreinigung', 'abflussreinigung', 'rohrreinigung'],
    postSlugs: [
      'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
      'abfluss-gluckert-oder-stinkt',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Stein vom Betrieb bestätigt?',
      '- Lage am südwestlichen Stadtrand von Nürnberg, linkes Rednitzufer, Landkreis Fürth, bekannt durch Faber-Castell und Faberschloss: de.wikipedia.org/wiki/Stein_(Mittelfranken) (geprüft 01.12.2026) – prüfen; die Stadt-Website nennt Faber-Castell und „Schloss Faber-Castell“ nur als Kapitel/Bild unter stadt-stein.de/unsere-stadt/herzlich-willkommen/geschichte.',
      '- Ortsteile und Charakter (Stein mit Deutenbach städtisch geprägt; Eckershof, Loch, Gutzberg, Unter-/Oberbüchlein noch landwirtschaftlich ausgerichtet, dörflicher Charakter): stadt-stein.de/unsere-stadt/herzlich-willkommen/ortsteile (geprüft 01.12.2026).',
      '- EWS der Stadt Stein vom 03.12.2013, in Kraft 01.01.2014: stadt-stein.de/fileadmin/Dateien/Bilder_und_Dateien/Rathaus_und_Buergerservice/Ortsrecht_und_Service/Satzungen/Entwaesserungssatzung_2014.pdf; 1. ÄndS vom 16.11.2015 (ändert nur § 17 Abs. 2): stadt-stein.de/fileadmin/Dateien/_upload/041-10-EntwaessgS2014_1AES.pdf (beide geprüft 01.12.2026). Online-Sammlung ist laut Stadt nicht amtlich – Amtsblatt maßgeblich.',
      '  · Kein Benutzungsrecht/-zwang für versickerbares Niederschlagswasser: § 4 Abs. 5, § 5 Abs. 6.',
      '  · Selbstschutz gegen Rückstau: § 9 Abs. 5.',
      '  · Genehmigungspflicht inkl. Anlagen in Gebäuden unterhalb der Rückstauebene (Straßenoberkante an der Anschlussstelle), mind. unterhalb Erdgeschossfußboden: § 10 Abs. 1 Nr. 2.',
      '  · Kanalauskunft beim Stadtbauamt Stein: § 10 Abs. 2.',
      '  · Prüfung vor Verdeckung/Inbetriebnahme durch nicht an der Ausführung beteiligten Unternehmer, sonst Kanalkamera: § 11 Abs. 3.',
      '  · Reinigen und Durchspülen vor Ingebrauchnahme: § 11 Abs. 11.',
      '  · Wiederkehrende Prüfung alle 25 Jahre, gewerblich alle 15 Jahre: § 12 Abs. 1.',
      '- Schwammstadt, Baugebiet Blumenstraße-Lilienstraße, Wohnquartier Krügelpark, „modernes Regenwassermanagement“: stadt-stein.de/stadtentwicklung-und-wirtschaft/klima-umweltschutz/schwammstadt (geprüft 01.12.2026).',
      '- Hinweis Mörtelreste/Laub als Verstopfungsursache ist allgemeine Fachaussage, keine Ortsquelle.',
    ].join('\n'),
  },
  {
    citySlug: 'ansbach',
    h1: 'Rohrreinigung Ansbach',
    seoTitle: 'Rohrreinigung Ansbach – 24-h-Notdienst & Kanalreinigung',
    metaDescription:
      'Abfluss oder Kanal verstopft in Ansbach? 24 h erreichbar. Dazu: Belag oder Rückstau erkennen, Kanalauskunft und Störungsnummer der awean.',
    intro: pt(
      p(
        'Ansbach ist kreisfreie Stadt. Neben der Altstadt mit der Residenz gehören Stadtteile wie Meinhardswinden, Wasserzell, Katterbach und Käferbach dazu. Die Fränkische Rezat durchfließt das Stadtgebiet auf 8,6 Kilometern – von der Stadtgrenze nordwestlich von Wasserzell bis zur Stadtgrenze südöstlich von Eyb. So führt sie das Landesamt für Umwelt in seiner Übersicht der Gewässer mit potenziell signifikantem Hochwasserrisiko.',
      ),
      p(
        'Für das Abwasser ist in Ansbach ein eigenes Kommunalunternehmen zuständig. Auf dieser Seite erfahren Sie, an wen Sie sich bei Fragen zum Kanal wenden, was für Grundstücke mit eigener Kläranlage gilt und was die Stadt Hauseigentümern zum Schutz vor Starkregen und Rückstau empfiehlt.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Wir fahren auch nach Ansbach: in die Altstadt mit der Residenz genauso wie nach Eyb, Hennenbach, Katterbach oder Elpersdorf. Vor Ort lösen wir Verstopfungen, spülen Grundleitungen und machen Schäden mit der Kamera sichtbar.',
      ),
      p(
        'Wichtig für die Vorbereitung ist die Art der Entwässerung: Hängt das Haus am öffentlichen Kanal oder an einer eigenen Kläranlage? Mit der Entleerung einer Grundstückskläranlage beauftragen Sie ein Abfuhrunternehmen; um eine verstopfte Zuleitung vom Haus kümmern wir uns.',
      ),
    ),
    sections: [
      section(
        'awean: das Kommunalunternehmen für Ansbachs Abwasser',
        p(
          'Seit dem 1. Januar 2005 liegt die Abwasserbeseitigung für das Stadtgebiet bei der Abwasserentsorgung Ansbach, kurz awean. Das selbstständige Kommunalunternehmen ist eine Anstalt des öffentlichen Rechts der Stadt und ist aus dem früheren städtischen Regiebetrieb hervorgegangen. Es darf anstelle der Stadt Satzungen über die Benutzung seiner Einrichtungen sowie über Gebühren und Beiträge erlassen.',
        ),
        p(
          'Vermuten Sie die Ursache eines Problems im öffentlichen Kanal, ist die awean deshalb die richtige Stelle. Laut Beteiligungsbericht der Stadt hat sie 2024 unter anderem mit der Kanalerneuerung in der Finken- und Waldstraße in Meinhardswinden begonnen und Kanäle in Teilen der Welser- und Feuerbachstraße überwiegend in geschlossener Bauweise saniert. Seit 2005 gilt außerdem eine gesplittete Gebühr: Schmutzwasser wird nach dem Frischwasserverbrauch abgerechnet, Niederschlagswasser nach der befestigten und an den Kanal angeschlossenen Fläche.',
        ),
      ),
      section(
        'Grundstückskläranlagen im Ansbacher Stadtgebiet',
        p(
          'Für Grundstücke, deren Abwasser nicht in eine Sammelkanalisation mit Kläranlage geleitet werden kann, gilt die Fäkalschlammentsorgungssatzung der awean – und zwar im gesamten Stadtgebiet. Danach sind Grundstückskläranlagen bei Bedarf, mindestens jedoch einmal im Jahr zu entleeren. Der Fäkalschlamm darf nur im Klärwerk der awean entsorgt werden. Den Abholtermin vereinbaren Sie direkt mit einem Abfuhrunternehmen, und die Entleerung weisen Sie der awean schriftlich nach.',
        ),
        p(
          'Verstopft die Zulaufleitung zwischen Haus und Grube, staut sich das Abwasser bis in die Sanitärräume zurück; häufige Auslöser sind Fettablagerungen und Hygieneartikel, die nicht in die Toilette gehören. Wird ein Stadtteil an das Kanalnetz angebunden – wie zuletzt Katterbach an die Zentrale Kläranlage Ansbach und Käferbach an die Anlage in Elpersdorf –, ist die Grundstückskläranlage laut Satzung ordnungsgemäß außer Betrieb zu setzen. Vor dem Umschluss lohnt eine Kamerainspektion der vorhandenen Leitungen.',
        ),
      ),
      section(
        'Rezat und Starkregen: was die Stadt Ansbach empfiehlt',
        p(
          'Für die Altstadt plant das Wasserwirtschaftsamt Ansbach einen Hochwasserschutz an der Fränkischen Rezat, der vor einem 100-jährlichen Hochwasser schützen soll; das wasserrechtliche Verfahren dauert nach Angaben der Stadt noch an. Starkregen kann laut Landesamt für Umwelt dagegen grundsätzlich überall auftreten, auch fern von Gewässern. Auf ihrer Seite mit Tipps zum Hochwasserschutz rät die Stadt Ansbach unter anderem:',
        ),
        ul([
          'Eine Rückstauklappe einbauen und regelmäßig warten – sie verhindert, dass Wasser aus dem Kanal ins Haus dringt.',
          'Lichtschächte mit Aufkantungen versehen.',
          'Hauseingänge und Einfahrten in Garagen mit Schwellen schützen.',
        ]),
        p(
          'Eine Rückstauklappe schließt nur dann sicher, wenn Dichtflächen und Klappe frei von Ablagerungen sind. Bei der Wartung ist es deshalb sinnvoll, auch die angrenzende Leitung reinigen zu lassen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Ansbach für den öffentlichen Abwasserkanal zuständig?',
        'Die Abwasserentsorgung Ansbach (awean), ein selbstständiges Kommunalunternehmen der Stadt in der Rechtsform einer Anstalt des öffentlichen Rechts. Sie hat die Abwasserbeseitigung für das Stadtgebiet zum 1. Januar 2005 übernommen.',
      ),
      faq(
        'Wie oft muss eine Grundstückskläranlage in Ansbach geleert werden?',
        'Nach der Fäkalschlammentsorgungssatzung der awean bei Bedarf, mindestens aber einmal pro Jahr. Den Termin vereinbaren Sie selbst mit einem Abfuhrunternehmen; die Entleerung ist der awean schriftlich nachzuweisen.',
      ),
      faq(
        'Fördert die Stadt Ansbach Zisternen für Regenwasser?',
        'Ja, die Stadt fördert Regenwasseranlagen an Wohngebäuden, wenn sie nicht nur der Gartenbewässerung, sondern auch der WC-Spülung oder der Waschmaschine dienen. Der Antrag muss vor Beginn der Arbeiten beim Amt für Stadtentwicklung und Klimaschutz eingehen; einen Rechtsanspruch gibt es nicht.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalreinigung', 'kanalinspektion'],
    postSlugs: [
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'serioese-rohrreinigung-in-der-naehe-finden',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Ansbach vom Betrieb bestätigt?',
      '- Kreisfreie Stadt; Fränkische Rezat als Risikogewässer von Stadtgrenze NW Wasserzell bis Stadtgrenze SO Eyb, 8,6 km: LfU, Risikokulisse 2024 (Berichtsstand 22.12.2024), lfu.bayern.de/wasser/hw_risikomanagement_umsetzung/forschreibung_risikokulisse/risikokulisse/doc/an.pdf (geprüft 01.12.2026).',
      '- awean gegründet 01.01.2005 aus dem Regiebetrieb, Anstalt des öffentlichen Rechts, Abwasserbeseitigung Stadtgebiet, Satzungsbefugnis, gesplittete Gebühr seit 01.01.2005; 2024: Kanalerneuerung Finken-/Waldstraße (Meinhardswinden), Sanierung Welser-/Feuerbachstraße überwiegend geschlossene Bauweise, Anschluss Käferbach an „BKA Elpersdorf“, Katterbach an „ZKA Ansbach“ (Zentrale Kläranlage): Beteiligungsbericht 2025 der Stadt Ansbach, Abschnitt 6, ansbach.de/media/custom/2595_7788_1.PDF (geprüft 01.12.2026). Abkürzung „BKA“ nicht aufgelöst – im Text neutral als „Anlage in Elpersdorf“; Stadtteile Meinhardswinden, Wasserzell, Katterbach, Käferbach aus derselben Quelle.',
      '- Residenz/Altstadt, Hochwasserschutz Rezat (WWA Ansbach, HQ100, Verfahren dauert an): ansbach.de/Bürger/Umwelt-Natur/Wasser/Hochwasserschutz-Rezat/ und ansbach.de/Bürger/Bauen-Wohnen/Städtebauliche-Projekte/Hochwasserschutz-Altstadt/ (geprüft 01.12.2026) – Verfahrensstand vor Freigabe erneut prüfen.',
      '- Fäkalschlammentsorgungssatzung (FES) der awean vom 10.01.2005: ansbach.de/media/custom/2595_72_1.PDF (geprüft 01.12.2026) – § 1 Abs. 3 (gesamtes Stadtgebiet), § 4 Abs. 2, § 11 (Stilllegung bei Kanalanschluss), § 12 Abs. 1–3 (mind. 1× jährlich, nur Klärwerk awean, Termin mit Unternehmer, schriftlicher Nachweis). Auf aktuelle Fassung prüfen.',
      '- EWS der awean (ansbach.de/media/custom/2595_70_1.PDF) ist ein Scan ohne Textebene und wurde NICHT ausgewertet – daher keine Aussagen zu Grundstücksanschluss, Kontrollschacht oder Dichtheitsprüfung.',
      '- Tipps Rückstauklappe, Lichtschächte, Schwellen: ansbach.de/Bürger/Umwelt-Natur/Wasser/Tipps-zum-Hochwasserschutz/ (geprüft 01.12.2026).',
      '- Starkregen grundsätzlich überall, auch fern von Gewässern: lfu.bayern.de/wasser/starkregen_und_sturzfluten/index.htm (geprüft 01.12.2026).',
      '- Förderung Regenwasseranlagen (nicht nur Garten, auch WC/Waschmaschine; Antrag vor Beginn beim Amt für Stadtentwicklung und Klimaschutz; kein Rechtsanspruch): ansbach.de/Bürger/Bauen-Wohnen/Regenwasseranlagen/ (geprüft 01.12.2026).',
      '- Aussagen zu Fett/Hygieneartikeln und zur Wartung der Rückstauklappe sind allgemeine Fachhinweise, keine Ortsquelle.',
    ].join('\n'),
  },
  {
    citySlug: 'neustadt-an-der-aisch',
    h1: 'Rohrreinigung Neustadt an der Aisch',
    seoTitle: 'Rohrreinigung Neustadt an der Aisch – 24-h-Notdienst',
    metaDescription:
      'Abfluss verstopft in Neustadt an der Aisch? 24 h erreichbar. Dazu: Kanalsanierung in der Altstadt, Keller am Hang und im Tal, Dichtheitsnachweis.',
    intro: pt(
      p(
        'Neustadt an der Aisch ist seit 1972 Kreisstadt des Landkreises Neustadt a.d.Aisch-Bad Windsheim, der damals aus drei früheren Landkreisen gebildet wurde. Die Stadtgeschichte reicht weit zurück: Im Zweiten Markgrafenkrieg brannte die Stadt 1553 nieder; beim Wiederaufbau ab 1557 entstand das Neue Schloss. In den 1980er- und 1990er-Jahren wurde die Altstadt mit Städtebauförderungsmitteln revitalisiert.',
      ),
      p(
        'Zur Stadt gehören außerdem zehn Ortsteile, von Birkenfeld und Diebach bis Schellert und Unternesselbach. Diese Seite zeigt, wer in Neustadt für das Abwasser zuständig ist, was über die Hochwassergefahr an Strahlbach und Aisch bekannt ist und wie Sie Keller und Leitungen darauf vorbereiten.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Neustadt an der Aisch bedienen wir mit der Kernstadt und allen Ortsteilen, von Diebach, Birkenfeld und Schauerheim bis Herrnneuses und Unternesselbach. Wir reinigen Abflüsse und Kanäle auf dem Grundstück und suchen Schäden mit der Kamera.',
      ),
      p(
        'Nach einem Hochwasser an Strahlbach oder Aisch lohnt sich ein Blick in die Grundleitung, bevor der Keller wieder genutzt wird. Schildern Sie uns, wie hoch das Wasser stand und welche Abläufe seitdem langsamer laufen.',
      ),
    ),
    sections: [
      section(
        'Kommunalbetriebe Neustadt a.d.Aisch: zuständig für das Abwasser',
        p(
          'In Neustadt an der Aisch hat die Stadt die Beseitigung des Abwassers im Stadtgebiet einem eigenen Kommunalunternehmen übertragen: den Kommunalbetrieben Neustadt a.d.Aisch, einer Anstalt des öffentlichen Rechts der Stadt. Sie betreiben außerdem den städtischen Bauhof und dürfen anstelle der Stadt die Satzungen für die Entwässerungseinrichtung erlassen, etwa die Beitrags- und Gebührensatzung.',
        ),
        p(
          'Auch die Kläranlage gehört zu ihren Aufgaben. Sie leitet das gereinigte Abwasser in die Aisch ein; laut einer Bekanntmachung des Landratsamts von 2023 soll sie mit einer Ausbaugröße von 32.500 Einwohnerwerten weiterbetrieben werden. Übertragen ist den Kommunalbetrieben zudem die Abgabe für sogenannte Kleineinleiter. Sie betrifft nach dem Abwasserabgabengesetz Einwohner, die nicht an die Kanalisation angeschlossen sind. Ob Ihr Grundstück am Kanal hängt oder eine eigene Kläranlage hat, klären Sie im Zweifel mit den Kommunalbetrieben.',
        ),
      ),
      section(
        'Strahlbach und Aisch: Hochwassergefahr in Neustadt',
        p(
          'Für den Strahlbach hat das Wasserwirtschaftsamt Ansbach ein Überschwemmungsgebiet auf dem Gebiet der Stadt ermittelt, vom Flusskilometer 0,000 bis 2,940. Grundlage ist ein 100-jährliches Hochwasser. Das bedeutet nicht, dass zwischen zwei solchen Ereignissen hundert Jahre liegen müssen – als statistischer Wert kann es auch mehrfach in einem Jahrhundert eintreten. Die Ergebnisse wurden 2023 bekannt gemacht; Pläne gibt es laut Bekanntmachung beim Landratsamt, bei der Stadt und online beim Landkreis.',
        ),
        p(
          'Auch die Aisch selbst führt das Landesamt für Umwelt als Gewässer mit potenziell signifikantem Hochwasserrisiko. Für Ihr Haus heißt das vor allem: den Keller im Blick behalten. Läuft bei Hochwasser oder Starkregen der Kanal voll, kann Abwasser über tief liegende Abläufe zurückdrücken. Auf der Abwasserseite helfen ein gewarteter Rückstauschutz, dichte Leitungsdurchführungen in der Kellerwand und Grundleitungen ohne Ablagerungen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Neustadt an der Aisch für den Abwasserkanal zuständig?',
        'Die Kommunalbetriebe Neustadt a.d.Aisch, ein Kommunalunternehmen der Stadt in der Rechtsform einer Anstalt des öffentlichen Rechts. Ihnen ist die Abwasserbeseitigung im Stadtgebiet übertragen, einschließlich des Betriebs der Kläranlage.',
      ),
      faq(
        'Wo kann ich in Neustadt an der Aisch das Überschwemmungsgebiet des Strahlbachs einsehen?',
        'Laut Bekanntmachung im Landratsamt Neustadt a.d.Aisch-Bad Windsheim, bei der Stadt Neustadt a.d.Aisch und online auf der Website des Landkreises. Für die Aisch stellt das Landesamt für Umwelt zusätzlich Hochwassergefahrenkarten bereit, die auch im UmweltAtlas Bayern zu sehen sind.',
      ),
      faq(
        'Was hilft nach einem Hochwasser in Neustadt an der Aisch gegen verschlammte Leitungen?',
        'Nach einer Überflutung können Schlamm und Sand in Grund- und Anschlussleitungen zurückbleiben. Eine Reinigung mit anschließender Kamerainspektion zeigt, ob die Leitungen wieder frei und unbeschädigt sind.',
      ),
    ],
    serviceSlugs: ['kanalreinigung', 'kanalinspektion', 'abflussreinigung'],
    postSlugs: [
      'serioese-rohrreinigung-in-der-naehe-finden',
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Neustadt an der Aisch vom Betrieb bestätigt?',
      '- Kreisstadt seit 1972 (aus drei ehemaligen Landkreisen), Niederbrennung 1553 im 2. Markgrafenkrieg, Wiederaufbau ab 1557 mit Neuem Schloss, Städtebauförderungsmittel zur Revitalisierung der Altstadt (1980er/90er): rathaus.neustadt-aisch.de/stadtinfo/stadtgeschichte (geprüft 01.12.2026) – Jahresangaben redaktionell prüfen.',
      '- Zehn Ortsteile (Birkenfeld mit Weiherhof … Unternesselbach): rathaus.neustadt-aisch.de/stadtinfo/ortsteile (geprüft 01.12.2026).',
      '- Kommunalbetriebe Neustadt a.d.Aisch AöR: Aufgaben Abwasserbeseitigung im Stadtgebiet, Bauhof, Kleineinleiterabgabe; Satzungsbefugnis: Unternehmenssatzung vom 25.01.2017, § 2, rathaus.neustadt-aisch.de/fileadmin/Dokumente/Stadtportal/Ortsrecht/Ortsrecht_NEU/9.1._Unternehmenssatzung_Kommunalbetriebe_NEA_AöR.pdf (geprüft 01.12.2026).',
      '- BGS-EWS vom Kommunalunternehmen erlassen: Ortsrecht 5.1.1 auf rathaus.neustadt-aisch.de (laut Suchtreffer/Titel; Volltext nicht ausgewertet).',
      '- EWS (Ortsrecht 5.1, „Satzung über die öffentliche Entwässerungseinrichtung des Kommunalunternehmens“) ist ein Scan ohne Textebene und wurde NICHT ausgewertet – daher keine Aussagen zu Grundstücksanschluss, Rückstau-Regelung oder Prüfpflichten.',
      '- Kläranlage: Einleitung in die Aisch, Weiterbetrieb mit 32.500 EW, Betreiber Kommunalbetriebe: Bekanntmachung Landratsamt NEA vom 09.10.2023, uvp-verbund.de/documents-ige-ng/igc_by/f3c2889f-a073-46c3-bd24-7d7bdf6c57fb/UVP%20Bekanntmachung%20KA%20NEA.pdf (geprüft 01.12.2026).',
      '- Kleineinleitungen = nicht an die Kanalisation angeschlossene Einwohner: § 8 Abs. 1 AbwAG, gesetze-im-internet.de/abwag/__8.html (geprüft 01.12.2026).',
      '- Ermitteltes Überschwemmungsgebiet Strahlbach Fluss-km 0,000–2,940, WWA Ansbach, HQ100, Unterlagen vom 01.02.2023, Einsicht Landratsamt/Stadt/kreis-nea.de/lebenslagen/ueberschwemmungsgebiete: Bekanntmachung kreis-nea.de/fileadmin/0_Kreis-Nea/Dokumente/Broschueren_Dokumente/UEberschwemmungsgebiete/20230606_bekanntmachung_ermitteltes_ueberschwgebiet_strahlbach.pdf (geprüft 01.12.2026).',
      '- Aisch (und Strahlbach) als Risikogewässer: LfU, Risikokulisse 2024 (Berichtsstand 22.12.2024), lfu.bayern.de/wasser/hw_risikomanagement_umsetzung/forschreibung_risikokulisse/risikokulisse/doc/nea.pdf (geprüft 01.12.2026).',
      '- Hochwassergefahrenkarten für Risikogewässer, Einsicht im UmweltAtlas Bayern: lfu.bayern.de/wasser/hw_risikomanagement_umsetzung/faq_karten/index.htm (geprüft 01.12.2026).',
      '- Hinweise zu Rückstauschutz, Leitungsdurchführungen und Schlamm nach Überflutung sind allgemeine Fachhinweise, keine Ortsquelle.',
    ].join('\n'),
  },
]
