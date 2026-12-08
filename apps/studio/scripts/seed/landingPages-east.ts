import type { LandingPageSeed } from './landingPages'
import { faq, p, pt, section, ul } from './pt'

/**
 * City pages east of Nürnberg (Pegnitztal, Nürnberger Land, Amberg).
 * Each page has its own editorial angle, based on the local drainage statute
 * and official sources. Every local statement is listed in reviewNotes with
 * its source (checked 2026-12-01).
 */
export const landingPagesEast: LandingPageSeed[] = [
  {
    citySlug: 'lauf-an-der-pegnitz',
    h1: 'Rohrreinigung Lauf an der Pegnitz',
    seoTitle: 'Rohrreinigung Lauf an der Pegnitz – Kanal & Dichtheit',
    metaDescription:
      'Rohrreinigung in Lauf an der Pegnitz: Abfluss verstopft oder Kanaluntersuchung fällig? 24-h-Notdienst, Reinigung und Kamera. Jetzt anrufen!',
    intro: pt(
      p(
        'Lauf an der Pegnitz ist Sitz des Landratsamts Nürnberger Land. Die Pegnitz durchfließt die Stadt von Ost nach West, und auf einer Insel im Fluss steht das Wenzelschloss. Zum Stadtgebiet gehören neben der Kernstadt zahlreiche Ortsteile, etwa Bullach oder Simmelberg. Das öffentliche Kanalnetz betreibt die Stadt selbst.',
      ),
      p(
        'Für Hauseigentümer in Lauf steht derzeit ein Thema im Vordergrund: Die Stadt verlangt einen Nachweis, dass die privaten Abwasserleitungen im Erdreich dicht sind. Hier lesen Sie, was dazugehört, wie eine Kamerabefahrung dabei hilft und wo Sie Auskunft über die städtischen Kanäle an Ihrem Grundstück bekommen.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Eigentümer in Lauf an der Pegnitz können uns mit der Reinigung und der Kamerabefahrung ihrer Grundleitungen beauftragen. Auch bei verstopften Rohren kommen wir, in die Kernstadt und in Ortsteile wie Heuchling, Schönberg, Neunhof oder Beerbach.',
      ),
      p(
        'Geht es um den Dichtheitsnachweis der Stadt, halten Sie das Schreiben mit der Frist und vorhandene Leitungspläne bereit. Wir besprechen dann mit Ihnen, welche Leitungen gereinigt und mit der Kamera befahren werden sollen.',
      ),
    ),
    sections: [
      section(
        'Dichtheitsnachweis in Lauf: was die Stadt verlangt',
        p(
          'Grundlage ist die Entwässerungssatzung der Stadt Lauf. Nachzuweisen ist die Dichtheit aller Teile der Grundstücksentwässerung, die im Erdreich oder unter dem Gebäude liegen – Leitungen ebenso wie Kontroll- und Übergabeschächte oder Reinigungsöffnungen. Die Leitungen innerhalb des Hauses sind nach Angaben der Stadt ausgenommen. Auch Hauskläranlagen und Gruben müssen geprüft werden, eigenständige Regenwasseranlagen ohne Anschluss an den öffentlichen Kanal dagegen nicht.',
        ),
        p(
          'Die Stadt begründet die Pflicht unter anderem damit, dass über undichte Leitungen Grundwasser in das Netz gelangt und Kanäle und Kläranlage zusätzlich belastet. Das unterschriebene Prüfprotokoll war samt Lageplan bis zum 31. Dezember 2025 einzureichen. Seit Januar 2026 leitet die Stadt bei fehlenden Nachweisen ein Verwaltungsverfahren ein, das mit einer Anhörung beginnt. Danach ist laut Stadt bei häuslichem Abwasser alle 30 Jahre eine Wiederholungsprüfung fällig, bei gewerblichem Abwasser alle zehn Jahre.',
        ),
      ),
      section(
        'Kamerabefahrung und Lageplan: so entsteht der Nachweis',
        p(
          'Für bestehende Leitungen lässt die Stadt Lauf eine Kamerauntersuchung nach DIN 1986-30 als Dichtheitsnachweis zu; neu verlegte Anschlüsse werden mit Wasser oder Luft unter Druck geprüft. Bei Schächten genügt eine optische Inspektion mit Dokumentation. Damit die Kamera aussagekräftige Bilder liefert, müssen die Rohre frei von Ablagerungen, Wurzeln und Fett sein – eine Reinigung geht der Befahrung deshalb häufig voraus.',
        ),
        p(
          'Zum Nachweis gehört außerdem ein Plan, der die tatsächliche Lage der privaten Leitungen zeigt. Gerade daran scheitert es bei älteren Häusern oft: Aufzeichnungen über den Verlauf von Hausanschlussleitungen gibt es laut Stadt nur selten, am ehesten für Gebäude, die nach 1990 errichtet wurden. Während der Befahrung lässt sich der Leitungsverlauf in der Regel mit einer Ortungssonde verfolgen und anschließend in den Lageplan übertragen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Bis wohin muss ich in Lauf meine Abwasserleitung selbst unterhalten?',
        'Laut Entwässerungssatzung der Stadt Lauf gehört der Grundstücksanschluss – die Leitung vom öffentlichen Kanal bis zum Kontrollschacht – nicht zur städtischen Einrichtung, sondern wird vom Eigentümer hergestellt und unterhalten. Die Stadt weist darauf hin, dass das auch den Abschnitt im öffentlichen Grund bis zum Anschluss an den Kanal umfasst.',
      ),
      faq(
        'Wie erfahre ich, wo in Lauf an der Pegnitz der städtische Kanal an meinem Grundstück verläuft?',
        'Die Stadt Lauf bietet auf ihrer Website ein Formular für eine Kanalauskunft an, für das Sie die Flurnummer Ihres Grundstücks angeben. Die Auskunft betrifft nur die städtischen Kanäle; Angaben zu Lage und Tiefe der Schächte macht die Stadt ohne Gewähr.',
      ),
      faq(
        'Was passiert in Lauf, wenn der Dichtheitsnachweis fehlt?',
        'Nach einer Mitteilung der Stadt vom Januar 2026 erhalten Eigentümer ohne Nachweis zunächst ein Anhörungsschreiben. Bleibt der Nachweis aus, folgt ein Bescheid mit einer Frist von drei Monaten, für den Verwaltungsgebühren anfallen; wird auch diese Frist versäumt, wird ein Zwangsgeld fällig.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'kanalreinigung', 'rohrreinigung'],
    postSlugs: [
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'wurzeln-im-abwasserrohr',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Lauf an der Pegnitz vom Betrieb bestätigt?',
      '- Sitz des Landratsamts, Pegnitz von Ost nach West, Wenzelschloss auf Pegnitzinsel, Ortsteile Bullach und Simmelberg: de.wikipedia.org/wiki/Lauf_an_der_Pegnitz (geprüft 01.12.2026) – Wikipedia, redaktionell prüfen.',
      '- Stadt betreibt die Entwässerungseinrichtung; Grundstücksanschluss = Leitung vom Kanal bis zum Kontrollschacht, gehört nicht zur Einrichtung, wird vom Eigentümer hergestellt und unterhalten (§§ 1, 3 Nr. 8, 8 Abs. 1 EWS vom 03.08.2015, in Kraft 01.01.2016): lauf.de/media/pdfs_downloads/bauamt/abwasser/entwässerungssatzung-seit-2016.pdf (geprüft 01.12.2026). Änderungssatzung 2018 nicht eingesehen – prüfen.',
      '- Prüfumfang (Leitungen, Schächte, Reinigungsöffnungen im Erdreich; Leitungen im Haus ausgenommen), Hauskläranlagen/Gruben ebenfalls, reine Regenwasseranlagen ausgenommen, Wiederholung alle 30 bzw. 10 Jahre, Kamera nach DIN 1986-30, Druckprüfung DIN EN 1610 bei Neuanschlüssen, Schächte optisch, Grundwasser belastet Kanalnetz/Kläranlage: lauf.de/bürgerservice/bauen-und-wohnen/abwasser (geprüft 01.12.2026). Achtung: § 12 EWS 2015 nennt noch 20 Jahre – vermutlich durch Änderung 2018 angepasst; Wortlaut prüfen.',
      '- Frist 31.12.2025, Formblatt „Prüfprotokoll Wiederkehrende Überprüfungspflicht“ + Lageplan, Unterhaltslast bis zum Anstich am städtischen Kanal inkl. Abschnitt im öffentlichen Grund: Pressemitteilung Stand 20.02.2024, lauf.de/aktuelles/pressemitteilungen/pressemitteilung_-dichtheitsprüfung-von-grundstücksentwässerungsanlagen-bis-ende-2025 (geprüft 01.12.2026).',
      '- Verwaltungsverfahren nach Fristablauf (Anhörung, Bescheid mit 3-Monats-Frist und Verwaltungsgebühren, Zwangsgeld): Pressemitteilung Stand 05.01.2026, lauf.de/aktuelles/pressemitteilungen/pressemitteilung_-dichtheitsprüfung-von-grundstücksentwässerungsanlagen_-bei-fristversäumnis-wird-ein-verwaltungsverfahren-eingeleitet (geprüft 01.12.2026).',
      '- Kanalauskunft online mit Flurnummer, nur städtische Kanäle, Schachtangaben ohne Gewähr, Verlauf von Hausanschlüssen selten dokumentiert (am ehesten nach 1990): lauf.de/bürgerservice/bauen-und-wohnen/kanalauskunft (geprüft 01.12.2026) – Wortlaut „nach 1990“ prüfen.',
      '- Ortungssonde bei Befahrung: allgemeine fachliche Aussage („in der Regel“), keine Zusage des Betriebs.',
    ].join('\n'),
  },
  {
    citySlug: 'roethenbach-an-der-pegnitz',
    h1: 'Rohrreinigung Röthenbach an der Pegnitz',
    seoTitle: 'Rohrreinigung Röthenbach an der Pegnitz – Notdienst',
    metaDescription:
      'Rohrreinigung in Röthenbach an der Pegnitz: Abfluss verstopft? 24-h-Notdienst. Wir finden die Stelle, ob Wohnung, Haus oder Kanal. Jetzt anrufen!',
    intro: pt(
      p(
        'Röthenbach an der Pegnitz liegt am linken Ufer der Pegnitz zwischen Nürnberg und Lauf. Die Stadt ist stark von Industrie geprägt, deren Anfänge auf die Fabrik von Conrad Conradty im 19. Jahrhundert zurückgehen; die zwischen 1892 und 1914 gebaute Conradty-Siedlung gilt als Denkmal der Industriegeschichte. Zum Stadtgebiet gehören außerdem Ortsteile wie Haimendorf, Renzenhof, Rockenbrunn und Moritzberg.',
      ),
      p(
        'Diese Seite zeigt, wie die Verantwortung für Abwasserleitungen in Röthenbach verteilt ist: was die Stadt selbst betreibt, welcher Leitungsabschnitt nach der örtlichen Satzung zum Grundstück gehört und was das für Reinigung, Inspektion und Reparatur bedeutet.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Wir arbeiten in Röthenbach an der Pegnitz und in Haimendorf, Renzenhof, Rockenbrunn, Himmelgarten und Moritzberg. Unsere Leistungen reichen vom Lösen einer Verstopfung über die Reinigung des Anschlusskanals bis zur Untersuchung mit der Kamera.',
      ),
      p(
        'Wissen Sie, ob auf Ihrem Grundstück ein Kontrollschacht liegt und wo die Leitung verläuft? Pläne oder eine Auskunft des Bauamts sparen vor Ort Sucharbeit. Fehlen sie, lässt sich der Verlauf oft mit der Kamera nachvollziehen.',
      ),
    ),
    sections: [
      section(
        'Kanalnetz, Kläranlage und Bauamt: was die Stadt Röthenbach betreibt',
        p(
          'In Röthenbach liegt die Abwasserbeseitigung in städtischer Hand. Nach ihrer Entwässerungssatzung betreibt die Stadt eine öffentliche Entwässerungsanlage für das Stadtgebiet. Dazu gehört eine eigene Kläranlage am Mittelbügweg, die auf 30.000 Einwohner beziehungsweise Einwohnerwerte ausgelegt ist und das gereinigte Wasser in die Pegnitz leitet.',
        ),
        p(
          'Ansprechpartner ist das Bauamt. Der Bereich Technik Tiefbau plant Kanalbau und Kanalunterhalt, überwacht Kanalnetz, Pumpstationen, Regenüberläufe und Regenrückhaltebecken, führt die Kanaldatenbank und prüft die Entwässerungspläne für Hausanschlüsse. Wer umbaut oder einen Anschluss verändern will, stimmt die Planung also mit dieser Stelle ab.',
        ),
      ),
      section(
        'Der Anschlusskanal gehört in Röthenbach zum Grundstück',
        p(
          'Eine wichtige Regel der Röthenbacher Satzung betrifft das Leitungsstück zwischen Haus und Straßenkanal. Als Grundstücksanschluss, dort auch Anschlusskanal genannt, gilt die Leitung vom Kanal bis zum Kontrollschacht. Dieser Abschnitt gehört ausdrücklich nicht zur städtischen Anlage: Herstellung, Erneuerung und Unterhalt liegen beim Eigentümer. Zahl, Nennweite und Führung der Anschlüsse bestimmt dagegen die Stadt.',
        ),
        p(
          'Praktisch heißt das: Verstopft oder bricht die Leitung zwischen Kontrollschacht und Straßenkanal, ist das in der Regel Sache des Eigentümers – auch wenn dieses Stück unter dem Gehweg oder der Fahrbahn liegt. Eine Kamerainspektion vom Kontrollschacht aus zeigt, wo genau der Schaden sitzt. Fehlt einem tief liegenden Grundstück das natürliche Gefälle zum Kanal, kann die Stadt eine Hebeanlage verlangen. Vor Rückstau aus dem Netz muss jeder Anschlussnehmer sein Haus selbst schützen; für Rückstauschäden haftet die Stadt laut Satzung nicht.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer betreibt in Röthenbach an der Pegnitz Kanalnetz und Kläranlage?',
        'Die Stadt Röthenbach selbst. Sie betreibt die öffentliche Entwässerungsanlage für das Stadtgebiet und die Kläranlage am Mittelbügweg. Fragen zu Kanälen und Hausanschlüssen beantwortet der Bereich Technik Tiefbau im Bauamt.',
      ),
      faq(
        'Gehört in Röthenbach die Leitung bis zum Straßenkanal dem Hauseigentümer?',
        'Nach der Entwässerungssatzung der Stadt reicht der Grundstücksanschluss vom Kanal bis zum Kontrollschacht und wird vom Eigentümer hergestellt und unterhalten. Ob Ihr Grundstück einen Kontrollschacht hat und wo die Leitung verläuft, klären Sie am besten mit dem Bauamt.',
      ),
      faq(
        'Gibt es in Röthenbach an der Pegnitz eine Hochwasserkarte für den Röthenbach?',
        'Ja. Das Bayerische Landesamt für Umwelt hat für den Bach Röthenbach, der im Stadtgebiet in die Pegnitz mündet, eine eigene Hochwassergefahrenkarte veröffentlicht. Aktuelle Ergebnisse für einzelne Grundstücke zeigt der UmweltAtlas Bayern; weitere Auskünfte gibt das Wasserwirtschaftsamt Nürnberg.',
      ),
    ],
    serviceSlugs: ['kanalreinigung', 'kanalinspektion', 'rohrreinigung'],
    postSlugs: [
      'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
      'abfluss-gluckert-oder-stinkt',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Röthenbach an der Pegnitz vom Betrieb bestätigt?',
      '- Lage links der Pegnitz, Conradty-Fabrik, Conradty-Siedlung 1892–1914 als Denkmal der Industriegeschichte, Ortsteile, Bach Röthenbach mündet im Stadtgebiet in die Pegnitz: de.wikipedia.org/wiki/Röthenbach_an_der_Pegnitz (geprüft 01.12.2026) – Wikipedia, redaktionell prüfen.',
      '- Stadt betreibt Entwässerungsanlage für das Stadtgebiet (§ 1), Grundstücksanschlüsse (Anschlusskanäle) = Leitungen vom Kanal bis zum Kontrollschacht (§ 3), Herstellung/Unterhalt durch Eigentümer, Stadt bestimmt Zahl/Nennweite/Führung (§ 8), Hebeanlage bei fehlendem natürlichem Gefälle, Rückstauschutz Eigentümersache, keine Haftung der Stadt (§ 9 Abs. 4, 5): EWS vom 15.07.1993 mit Änderungen bis 21.05.2007, roethenbach.de/media/uploads/dokumente/rathaus/rathaus_e50dfdd101b99aad2c71650dab1ebae4.pdf (geprüft 01.12.2026). Fassung von 2007 – mit der Stadt klären, ob eine neuere Satzung gilt.',
      '- „auch wenn dieses Stück unter dem Gehweg oder der Fahrbahn liegt“ ist eine Ableitung aus der Definition (Kanal bis Kontrollschacht), steht so nicht in der Satzung – prüfen.',
      '- Kläranlage Mittelbügweg 10, ausgelegt für 30.000 Einwohner bzw. Einwohnerwerte, Einleitung in die Pegnitz: roethenbach.de/rathaus-einrichtungen;klaeranlage;329;14;1.html (geprüft 01.12.2026).',
      '- Aufgaben Technik Tiefbau (Kanalbau/-unterhalt, Überwachung Kanalnetz, Pumpstationen, Regenüberläufe, Regenrückhaltebecken, Kanaldatenbank, Prüfung Entwässerungspläne für Hausanschlüsse): roethenbach.de/rathaus-einrichtungen;technik-tiefbau-sb-31-3;284;14;1.html (geprüft 01.12.2026).',
      '- Hochwassergefahrenkarte Risikogewässer Röthenbach, Blatt 24228_ROTHE1_K01, Kommunen Brunn, Haimendorfer Forst, Röthenbach a.d.Pegnitz, WWA Nürnberg, Datenstand 16.05.2025, Verweis auf umweltatlas.bayern.de: lfu.bayern.de/gdi/download/karte/HWGK_ETW_24228_ROTHE1_K01.pdf (geprüft 01.12.2026).',
    ].join('\n'),
  },
  {
    citySlug: 'altdorf-bei-nuernberg',
    h1: 'Rohrreinigung Altdorf bei Nürnberg',
    seoTitle: 'Rohrreinigung Altdorf bei Nürnberg – 24-h-Notdienst',
    metaDescription:
      'Rohrreinigung in Altdorf bei Nürnberg: Abfluss verstopft? 24-h-Notdienst. Wir klären, ob Regen oder eine Verstopfung dahintersteckt. Jetzt anrufen!',
    intro: pt(
      p(
        'Altdorf bei Nürnberg liegt rund 25 Kilometer südöstlich von Nürnberg im Landkreis Nürnberger Land. Geprägt hat die Stadt ihre Vergangenheit als Hochschulort: Ab 1575 bestand hier eine Hohe Schule, die später Universitätsrang erhielt und 1809 aufgelöst wurde. Am Marktplatz stehen bis heute zwei Stadttore, und zur Stadt gehören 25 Gemeindeteile, darunter Rasch, Ludersheim, Eismannsberg und Grünsberg.',
      ),
      p(
        'Weil das Stadtgebiet so weit verzweigt ist, ist die Abwasserentsorgung nicht überall gleich organisiert. Diese Seite erklärt, welche Träger es in Altdorf gibt, was die städtische Satzung beim Anschluss an den Kanal verlangt und wann eine Kamerabefahrung dabei eine Rolle spielt.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'In Altdorf bei Nürnberg stehen wir Ihnen in der Kernstadt und in den Gemeindeteilen zur Verfügung, etwa in Rasch, Ludersheim, Eismannsberg, Grünsberg oder Hagenhausen. Wir beheben Verstopfungen, reinigen Grundleitungen und führen Kamerabefahrungen durch.',
      ),
      p(
        'Nennen Sie uns bitte immer den Gemeindeteil, denn davon hängt ab, ob die Stadt oder ein Zweckverband für den öffentlichen Kanal zuständig ist. Liegt die Störung dort und nicht in Ihrer Leitung, sagen wir Ihnen das offen.',
      ),
    ),
    sections: [
      section(
        'Stadt Altdorf oder Zweckverband Schwarzachgruppe?',
        p(
          'Die Stadt Altdorf betreibt nach ihrer Entwässerungssatzung von 2019 eine öffentliche Entwässerungseinrichtung für das Gebiet, das über die städtischen Kanäle entsorgt wird. Daneben gibt es den Kanalisations-Zweckverband „Schwarzachgruppe“, dem die Gemeinden Burgthann und Schwarzenbruck sowie Teile der Stadt Altdorf angehören. Der Verband reinigt das Abwasser seines Gebiets in einer gemeinsamen Kläranlage und hat eine eigene Beitrags- und Gebührensatzung, die auch auf der Website der Stadt Altdorf veröffentlicht ist.',
        ),
        p(
          'Für Ihr Haus bedeutet das: Welcher Träger zuständig ist, hängt davon ab, wo es liegt. Wird Schmutzwasser zwar über einen Kanal abgeleitet, aber keiner Sammelkläranlage zugeführt, verlangt die städtische Satzung eine eigene Abwasserbehandlungsanlage auf dem Grundstück; für Kleinkläranlagen gelten dann zusätzlich die wasserrechtlichen Vorschriften. Klären Sie im Zweifel mit der Stadtverwaltung, welches System für Ihr Grundstück gilt.',
        ),
      ),
      section(
        'Neuer Anschluss oder Umbau in Altdorf: Anstich, Kontrollschacht, Kamera',
        p(
          'Den Grundstücksanschluss – die Leitung vom Kanal bis zum Kontrollschacht – stellt in Altdorf der Eigentümer her und unterhält ihn auch. Zahl, Art, Nennweite und Führung legt die Stadt fest. Am Ende der privaten Entwässerungsanlage ist ein Kontrollschacht vorgeschrieben; fehlt er, endet der Grundstücksanschluss an der Grenze zum öffentlichen Straßengrund.',
        ),
        p(
          'Besonders genau nimmt es die Satzung beim Anstich, also beim Anschließen an den öffentlichen Kanal: Er darf nur unter Aufsicht eines Beauftragten des städtischen Tiefbauamts erfolgen. Ist das nicht geschehen, kann die Stadt verlangen, den Anstich nachträglich zu dokumentieren, etwa durch eine Kamerabefahrung, und die Leitung notfalls freilegen zu lassen – auf Kosten des Eigentümers. Außerdem sind Anlagen, die an Misch- oder Schmutzwasserkanäle angeschlossen sind, alle 20 Jahre von einem Fachbetrieb auf Mängel zu prüfen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Gehört mein Haus in Altdorf zum Zweckverband Schwarzachgruppe?',
        'Das hängt von der Lage ab: Der Kanalisations-Zweckverband „Schwarzachgruppe“ umfasst neben Burgthann und Schwarzenbruck nur Teile der Stadt Altdorf. Welcher Träger für Ihr Grundstück zuständig ist, erfahren Sie bei der Stadtverwaltung Altdorf.',
      ),
      faq(
        'Darf ich in Altdorf bei Nürnberg Regenwasser in jeden Kanal einleiten?',
        'Nein. Nach der städtischen Satzung darf in Schmutzwasserkanäle nur Schmutzwasser und in Regenwasserkanäle nur Niederschlagswasser fließen; Mischwasserkanäle nehmen beides auf. Seit 2015 rechnet die Stadt Schmutz- und Niederschlagswasser außerdem in getrennten Gebühren ab.',
      ),
      faq(
        'Wie oft muss die Grundstücksentwässerung in Altdorf geprüft werden?',
        'Laut Entwässerungssatzung der Stadt Altdorf alle 20 Jahre ab Inbetriebnahme, wenn die Anlage an einen Misch- oder Schmutzwasserkanal angeschlossen ist. In Wasserschutzgebieten gelten kürzere Abstände. Die Stadt kann verlangen, dass Sie ihr die Bestätigung des Fachbetriebs vorlegen.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'rohrreinigung', 'kanalreinigung'],
    postSlugs: [
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'serioese-rohrreinigung-in-der-naehe-finden',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Altdorf bei Nürnberg vom Betrieb bestätigt?',
      '- Lage rund 25 km südöstlich von Nürnberg, Hohe Schule ab 1575 mit späterem Universitätsrang, Auflösung 1809, Tore am Marktplatz, 25 Gemeindeteile (u. a. Rasch, Ludersheim, Eismannsberg, Grünsberg): de.wikipedia.org/wiki/Altdorf_bei_Nürnberg (geprüft 01.12.2026) – Wikipedia, redaktionell prüfen.',
      '- EWS vom 05.04.2019 inkl. Änderung vom 26.09.2019: § 1 (Einrichtung für das von der städtischen Entwässerungseinrichtung entsorgte Gebiet), § 3 Nr. 7 (Grundstücksanschluss bis Kontrollschacht, sonst bis Grenze Straßengrund), § 8 Abs. 1, 2, 5 (Eigentümer; Stadt bestimmt Zahl/Art/Nennweite/Führung; Anstich nur unter Aufsicht Tiefbauamt, sonst Dokumentation z. B. Kamerabefahrung, ggf. Freilegen auf Kosten des Eigentümers), § 9 Abs. 1, 3 (Abwasserbehandlungsanlage, Kontrollschacht), § 12 Abs. 1, 2 (20 Jahre bei Misch-/Schmutzwasserkanal, Wasserschutzgebiete kürzer, Kleinkläranlagen Art. 60 BayWG), § 14 (Kanalarten): altdorf.de/eigene_dateien/rathaus-verwaltung/pdf-satzungen/entwaesserung/ews_05.04.2019_inkl._der_ersten_aenderungen_vom_str_26.09.2019_.pdf (geprüft 01.12.2026).',
      '- KZV „Schwarzachgruppe“ umfasst Burgthann, Schwarzenbruck und Teile der Stadt Altdorf, gemeinsame Verbandskläranlage: Güteschutz-Kanalbau-Presseinfo 2023, kanalbau.com/files/kanalbau/upload/pdf/presseinfo/2023/ka2310.pdf (geprüft 01.12.2026). Welche Altdorfer Ortsteile betroffen sind, nicht gefunden – mit der Stadt klären.',
      '- BGS-EWS des KZV „Schwarzachgruppe“ vom 11.05.2021, veröffentlicht auf altdorf.de: altdorf.de/eigene_dateien/rathaus-verwaltung/bekanntmachungen_2014/2021_bgs-ews_kzv_11-05-2021.pdf (geprüft 01.12.2026).',
      '- Gesplittete Abwassergebühr (Schmutz-/Niederschlagswassergebühr) seit 01.01.2015: Broschüre der Stadt, altdorf.de/eigene_dateien/rathaus-verwaltung/pdf-sonstiges/2014/niederschlagswasser-broschuere_2025.pdf (geprüft 01.12.2026).',
      '- Hinweis: HTML-Seiten von altdorf.de waren beim Abruf gesperrt (Länderfilter); die PDFs wurden direkt geladen.',
    ].join('\n'),
  },
  {
    citySlug: 'feucht',
    h1: 'Rohrreinigung Feucht',
    seoTitle: 'Rohrreinigung Feucht – Abfluss, WC & Kanal, 24 h',
    metaDescription:
      'Rohrreinigung in Feucht: Abfluss oder WC verstopft? 24-h-Notdienst. Wir lösen Haare, Feuchttücher und Fett aus dem Rohr. Jetzt anrufen!',
    intro: pt(
      p(
        'Der Markt Feucht grenzt direkt an den südöstlichen Stadtrand von Nürnberg und ist rundum vom Reichswald umgeben. Durch den Ort fließt der Gauchsbach, am westlichen Rand verläuft die A9. Zum Gemeindegebiet gehören neben Feucht selbst Moosbach, Weiherhaus, Hahnhof und die Gauchsmühle.',
      ),
      p(
        'Im Mittelpunkt dieser Seite steht die Leitung zwischen Haus und Kanal: wem sie in Feucht gehört, was der Markt bei Sanierungen des öffentlichen Kanals übernimmt und welche Arbeiten an der Hausentwässerung genehmigt werden müssen – etwa wenn im Untergeschoss ein Bad oder eine Waschküche entstehen soll.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Der Markt Feucht grenzt an Nürnberg und gehört zu den Orten, in denen wir arbeiten. Wir kommen nach Feucht, Moosbach, Weiherhaus und Hahnhof, reinigen verstopfte Abflüsse und Rohre und sehen mit der Kamera nach, wo es in der Leitung hakt.',
      ),
      p(
        'Soll im Untergeschoss ein Bad oder eine Waschküche entstehen, können Sie die vorhandene Leitung vorher prüfen lassen. Sagen Sie uns dazu, welche Räume geplant sind und ob die Abläufe tiefer liegen als die Straße.',
      ),
    ),
    sections: [
      section(
        'Anschlusskanal und Kanalanstich im Markt Feucht',
        p(
          'Nach der Entwässerungssatzung des Marktes Feucht ist der Grundstücksanschluss, dort auch Anschlusskanal genannt, die Leitung vom öffentlichen Kanal bis zum Kontrollschacht. Ausdrücklich dazu gehört der Kanalanstich, also die Verbindungsstelle mit dem gemeindlichen Kanal. Hergestellt, erneuert und unterhalten wird der Anschluss grundsätzlich vom Eigentümer.',
        ),
        p(
          'Für den Kanalanstich gilt eine Besonderheit: Saniert der Markt den öffentlichen Kanal, werden die Anstiche dabei vom Markt in Kommunalregie mitsaniert, und Eigentümer müssen das dulden. Der Rest der Leitung bis zum Kontrollschacht bleibt davon unberührt. Wer weiß, dass der eigene Anschluss in die Jahre gekommen ist, kann eine anstehende Sanierung in der Straße zum Anlass nehmen, das eigene Leitungsstück per Kamera prüfen zu lassen. Unabhängig davon schreibt die Satzung eine wiederkehrende Prüfung auf Mängel vor: bei Hausabwasser alle 25 Jahre, bei gewerblichem Abwasser alle zehn Jahre.',
        ),
      ),
      section(
        'Umbau im Untergeschoss: was in Feucht genehmigungspflichtig ist',
        p(
          'Wer in Feucht im Keller eine Dusche, ein WC oder einen Bodenablauf einbauen möchte, sollte die Satzung vorher kennen. Genehmigungspflichtig sind dort unter anderem Herstellung und Änderung von Entwässerungseinrichtungen in Gebäuden unterhalb der Rückstauebene, mindestens jedoch aller Entwässerungseinrichtungen unterhalb des Erdgeschossbodens. Die Rückstauebene liegt laut Satzung auf Höhe der Oberkante von Straße oder Gelände an der Stelle, an der das Abwasser in den öffentlichen Kanal eingeleitet wird.',
        ),
        p(
          'Auch für Arbeiten am Anschluss selbst gibt es klare Vorgaben: Der Zeitpunkt eines Anstichs ist dem Markt mindestens drei Werktage vorher per Formblatt anzuzeigen, und angestochen werden darf nur unter Aufsicht eines Beauftragten des Marktes. Vor der Inbetriebnahme müssen neue Leitungen von Bauschutt und Fremdstoffen gereinigt und durchgespült werden. Wo Regen- und Schmutzwasser getrennt abgeleitet werden, kann der Markt zusätzlich eine Prüfung verlangen, ob beide Leitungen richtig angeschlossen sind.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer betreibt in Feucht Kanalnetz und Kläranlage?',
        'Der Markt Feucht selbst. Er betreibt die öffentliche Entwässerungseinrichtung und die Kläranlage westlich der A9, die für 28.000 Einwohnergleichwerte ausgelegt ist und das gereinigte Abwasser in den Gauchsbach einleitet. Ansprechpartner für Anschlussfragen ist das Bauamt.',
      ),
      faq(
        'Was gilt in Feucht für Grundstücke ohne Kanalanschluss?',
        'Kanalentwässerung und Fäkalschlammentsorgung bilden in Feucht laut Satzung eine gemeinsame öffentliche Einrichtung. Wo kein öffentlicher Kanal liegt, sind die Eigentümer für die ordnungsgemäße Entsorgung zuständig, in der Regel über eine Kleinkläranlage. Für die Abfuhr des Schlamms gibt es eine eigene Satzung des Marktes.',
      ),
      faq(
        'Wo liegt in Feucht die Rückstauebene?',
        'Die Entwässerungssatzung des Marktes Feucht legt sie auf Höhe der Oberkante der Straße bzw. des Geländes an der Stelle fest, an der Ihr Abwasser in den öffentlichen Kanal gelangt. Abläufe, die tiefer liegen, sollten gegen Rückstau gesichert sein, denn diesen Schutz muss jeder Anschlussnehmer selbst sicherstellen.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalinspektion', 'abflussreinigung'],
    postSlugs: [
      'rohrreinigung-wer-zahlt-mieter-oder-vermieter',
      'abfluss-verstopft-was-koennen-sie-selbst-tun',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Feucht vom Betrieb bestätigt?',
      '- Lage am südöstlichen Stadtrand von Nürnberg, Reichswald, Gauchsbach durch den Ort, A9 am westlichen Rand, Gemeindeteile Feucht, Moosbach, Weiherhaus, Hahnhof, Gauchsmühle: de.wikipedia.org/wiki/Feucht_(Mittelfranken) (geprüft 01.12.2026) – Wikipedia, redaktionell prüfen.',
      '- EWS des Marktes Feucht vom 7. April 2015: § 1 (Markt betreibt Einrichtung; Entwässerung und Fäkalschlammentsorgung = eine öffentliche Einrichtung), § 3 Nr. 9 und 15 (Grundstücksanschluss/Anschlusskanal bis Kontrollschacht, Kanalanstich gehört dazu), § 8 Abs. 1 und 5 (Eigentümer; Kanalanstiche bei gemeindlicher Kanalsanierung in Kommunalregie, Duldungspflicht), § 9 Abs. 5 (Rückstauschutz, Rückstauebene = Oberkante Straße bzw. Gelände an der Einleitungsstelle), § 10 Abs. 1 Nr. 2 (Genehmigungspflicht unterhalb Rückstauebene/Erdgeschossboden), § 11 Abs. 6–8 (Anstich 3 Werktage vorher, Aufsicht, Reinigen/Durchspülen, Leitfähigkeitsversuche bei Trennkanalisation), § 12 Abs. 1 (25 bzw. 10 Jahre): feucht.de/fileadmin/Dateien/Dateien/Rathaus_und_Service/Ortsrecht/150407_Satzung_Entwaesserung.pdf (geprüft 01.12.2026) – auf spätere Änderungen prüfen.',
      '- Kläranlage des Marktes westlich der A9, Ausbaugröße 28.000 EGW, Abwasser aus Feucht und Ortsteilen: feucht.de/rathaus-service/gemeindeeinrichtungen/klaeranlage (geprüft 01.12.2026).',
      '- Einleitung des gereinigten Abwassers in den Gauchsbach (wasserrechtliches Verfahren 2025): Bekanntgabe LRA Nürnberger Land, uvp-verbund.de/documents-ige-ng/igc_by/9cafbe3a-0f82-4519-8f41-4e713afbe5b1/KA%20Feucht%20Bekanntgabe.pdf (geprüft 01.12.2026).',
      '- Ohne öffentlichen Kanal Eigentümer zuständig, meist Kleinkläranlage; Bauamt als Ansprechpartner: feucht.de/rathaus-service/buergerservice/dienstleistungen/592/abwasserentsorgung-durchfuehrung (geprüft 01.12.2026).',
      '- Eigene Satzung zur Fäkalschlammentsorgung (FES) mit Gebührenregelung: BGS/EWS und BGS/FES, Stand 7. Änderung vom 18.12.2025, feucht.de/fileadmin/Dateien/Dateien/Rathaus_und_Service/Ortsrecht/251218__bgs-ews_und_bgs-fes.pdf (geprüft 01.12.2026). FES selbst nicht eingesehen.',
      '- Meldungen des Marktes zu Inliner-Sanierungen (2021–2023) waren nicht mehr abrufbar und wurden nicht verwendet.',
    ].join('\n'),
  },
  {
    citySlug: 'hersbruck',
    h1: 'Rohrreinigung Hersbruck',
    seoTitle: 'Rohrreinigung Hersbruck – 24-h-Notdienst & Kanal',
    metaDescription:
      'Rohrreinigung in Hersbruck: Abfluss oder Kanal verstopft? 24-h-Notdienst. Wir lösen Tücher im Rohr und helfen bei Rückstau. Jetzt anrufen!',
    intro: pt(
      p(
        'Hersbruck liegt an der Pegnitz im Osten des Landkreises Nürnberger Land. Den Kern bildet die Altstadt mit dem Rathaus und drei historischen Tortürmen – Nürnberger Tor, Spitaltor und Wassertor. Zur Stadt gehören außerdem Ortsteile wie Altensittenbach, wo der Sittenbach in die Pegnitz mündet, Ellenbach, Kühnhofen und Großviehberg.',
      ),
      p(
        'Für den Abwasserkanal sind in Hersbruck die Stadtwerke zuständig. Diese Seite fasst zusammen, was die Stadt zum Schutz vor Rückstau empfiehlt, und erklärt, warum Rückstau nicht nur bei Starkregen, sondern auch bei einer verstopften Leitung auftreten kann.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Hersbruck ist einer unserer Einsatzorte im Nürnberger Land. Wir helfen in der Altstadt, in Altensittenbach, Ellenbach, Kühnhofen, Großviehberg, Leutenbach und Weiher, wenn ein Rohr verstopft ist, eine Grundleitung gereinigt oder mit der Kamera untersucht werden soll.',
      ),
      p(
        'Kommt Wasser aus dem Bodenablauf im Keller, beobachten Sie bitte, ob das nur bei Regen geschieht oder auch dann, wenn im Haus Wasser abläuft. Daran lässt sich oft erkennen, ob der Kanal zurückstaut oder die eigene Leitung verstopft ist.',
      ),
    ),
    sections: [
      section(
        'Rückstau in Hersbruck: was das städtische Merkblatt erklärt',
        p(
          'Auf der Website der Stadt Hersbruck steht ein Merkblatt zum Schutz gegen Rückstau aus dem Abwassernetz (Stand August 2023). Darin heißt es, dass bei kräftigem Regen deutlich mehr Wasser in die Kanalisation gelangt, als die Rohre sofort ableiten können – kein öffentliches Netz ist auf einen Wolkenbruch ausgelegt. Rückstau kann aber auch an trockenen Tagen entstehen, wenn der öffentliche Kanal oder die private Leitung verstopft ist.',
        ),
        p(
          'Nach der Entwässerungssatzung der Stadtwerke Hersbruck müssen Eigentümer alle Räume und Außenflächen unterhalb der Rückstauebene sichern und die Sicherungen regelmäßig warten. Das Merkblatt nennt Punkte, die in der Praxis oft übersehen werden:',
        ),
        ul([
          'Ein WC im Keller darf nur über eine Hebeanlage abgesichert werden, ein Rückstauverschluss ist dafür nicht zulässig.',
          'Ein Rückstauverschluss gehört nie in den Anschlusskanal, weil er sonst bei Rückstau die gesamte Hausentwässerung absperrt.',
          'Drainagen rund um den Keller dürfen nicht an einen Misch- oder Schmutzwasserkanal angeschlossen werden.',
          'Der Einbau eines Rückstauverschlusses oder einer Hebeanlage muss von den Stadtwerken Hersbruck genehmigt werden.',
        ]),
      ),
      section(
        'Pegnitz-Hochwasser und die Hersbrucker Altstadt',
        p(
          'Vom Rückstau im Kanal zu unterscheiden ist Hochwasser aus dem Fluss. Das Bayerische Landesamt für Umwelt führt die Pegnitz in Hersbruck als Risikogewässer und hat dafür Hochwassergefahren- und Hochwasserrisikokarten erstellt. Im Beiblatt für die Stadt (Stand Dezember 2025) ist das Bauensemble Altstadt Hersbruck bei häufigem, hundertjährlichem und extremem Hochwasser als potenziell betroffenes Kulturgut aufgeführt.',
        ),
        p(
          'Ob Ihr eigenes Grundstück in einer Gefahrenfläche liegt, zeigt der UmweltAtlas Bayern. Liegt es dort oder in der Nähe, sind ein funktionierender Rückstauschutz, druckwasserdichte Deckel bei Schächten unterhalb der Rückstauebene und dicht schließende Reinigungsöffnungen im Gebäude besonders wichtig – die beiden letzten Punkte nennt auch das städtische Merkblatt. Eine Kamerainspektion zeigt zusätzlich, ob Grundleitungen undicht sind.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Hersbruck für den Abwasserkanal zuständig?',
        'Für Kanal und Hausanschlüsse sind die Stadtwerke Hersbruck zuständig, die auch eine eigene Entwässerungssatzung haben. Kontaktdaten für Kanalfragen finden Sie auf der Website der Stadt Hersbruck unter Wasser und Abwasser.',
      ),
      faq(
        'Reicht in einem Hersbrucker Keller mit WC ein Rückstauverschluss?',
        'Nein. Laut dem Rückstau-Merkblatt der Stadt Hersbruck dürfen WC-Anlagen im Keller nur mit einer Hebeanlage abgesichert werden. Auch Bäder und Duschen im Untergeschoss brauchen nach dem Merkblatt in der Regel eine Hebeanlage.',
      ),
      faq(
        'Ist meine Straße in Hersbruck vom Pegnitz-Hochwasser betroffen?',
        'Das zeigen die Hochwassergefahrenkarten des Bayerischen Landesamts für Umwelt. Die aktuellsten Ergebnisse und Angaben zu einzelnen Grundstücken finden Sie im Online-Kartendienst UmweltAtlas Bayern; weitere Auskünfte gibt das Wasserwirtschaftsamt Nürnberg.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalinspektion', 'kanalreinigung'],
    postSlugs: ['wurzeln-im-abwasserrohr', 'wasser-kommt-aus-dem-abfluss-hoch-rueckstau', 'was-kostet-eine-professionelle-rohrreinigung'],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Hersbruck vom Betrieb bestätigt?',
      '- Lage an der Pegnitz, Rathaus, Nürnberger Tor, Spitaltor, Wassertor, Ortsteile, Sittenbach mündet bei Altensittenbach in die Pegnitz: de.wikipedia.org/wiki/Hersbruck (geprüft 01.12.2026) – Wikipedia, redaktionell prüfen.',
      '- Zuständigkeit Stadtwerke Hersbruck (Kanal) bzw. HEWA GmbH für Wasser/Abwasser, Kanal-Kontakt: hersbruck.de/rathaus-politik/ver-und-entsorgung/wasser-und-abwasser (geprüft 01.12.2026). Aufgabenteilung HEWA/Stadtwerke dort nicht beschrieben.',
      '- Merkblatt „Schutz gegen Rückstau aus dem Abwassernetz“, Stand 2023-08 (Ursachen, Rückstau auch bei Verstopfung, Pflicht laut Entwässerungssatzung der Stadtwerke, WC im Keller nur Hebeanlage, Bäder/Duschen i. d. R. Hebeanlage, Rückstauverschluss nie im Anschlusskanal, Drainage nicht an Misch-/Schmutzwasserkanal, Schachtdeckel unter Rückstauebene druckwasserdicht, Reinigungsöffnungen dicht, Genehmigung durch Stadtwerke): hersbruck.de/fileadmin/Gemeinde/Dateien/Hochwasserschutz/Info_Rueckstauschutz_Stand-2023-08.pdf (geprüft 01.12.2026).',
      '- Entwässerungssatzung der Stadtwerke Hersbruck selbst nicht eingesehen (Download-Seite nicht erreichbar) – Existenz nur über das Merkblatt belegt.',
      '- Pegnitz als Risikogewässer, Bauensemble „Altstadt Hersbruck“ in HQhäufig, HQ100 und HQextrem als gefährdetes Objekt, WWA Nürnberg, Stand Dezember 2025: LfU-Beiblatt Stadt Hersbruck – Pegnitz, lfu.bayern.de/gdi/download/beiblatt/574132_Beiblatt_Hersbruck_Pegnitz.pdf (geprüft 01.12.2026).',
      '- UmweltAtlas Bayern für grundstücksgenaue Ergebnisse: Hinweis auf den LfU-Hochwassergefahrenkarten (z. B. lfu.bayern.de/gdi/download/karte/HWGK_ETW_24228_ROTHE1_K01.pdf).',
    ].join('\n'),
  },
  {
    citySlug: 'amberg',
    h1: 'Rohrreinigung Amberg',
    seoTitle: 'Rohrreinigung Amberg – 24-h-Notdienst & Kanalreinigung',
    metaDescription:
      'Rohrreinigung in Amberg: Abfluss oder Kanal verstopft? 24-h-Notdienst. Wir lösen festes Fett in Küche und Grundleitung. Jetzt anrufen!',
    intro: pt(
      p(
        'Amberg ist kreisfreie Stadt in der Oberpfalz und liegt an der Vils, rund 55 Kilometer östlich von Nürnberg. Die Altstadt ist von einer weitgehend erhaltenen Ringmauer umgeben; über die Vils führt die Stadtbrille, ein Torbau, dessen Bögen sich im Wasser zu zwei Kreisen ergänzen. Zum Stadtgebiet gehören 23 Gemeindeteile, darunter Raigering, Gailoh, Karmensölden und Oberammersricht.',
      ),
      p(
        'Beim Abwasser arbeiten in Amberg zwei Stellen zusammen: Die Stadt betreibt die Kanäle, ein Zweckverband reinigt das Abwasser. Diese Seite erklärt, wer wofür zuständig ist, welche Pflichten die Amberger Entwässerungssatzung Eigentümern auferlegt und wie Regenwasser von Dächern und Höfen in die Gebühr eingeht.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Amberg liegt rund 55 Kilometer östlich von Nürnberg und ist Teil unseres Einsatzgebiets. Wir reinigen hier Abflüsse, Rohre und Grundleitungen, in der Altstadt und in Gemeindeteilen wie Raigering, Gailoh, Karmensölden oder Oberammersricht.',
      ),
      p(
        'Beschreiben Sie uns, welche Abläufe betroffen sind und ob Regenwasser vom Dach oder Hof in dieselbe Leitung fließt. Damit lässt sich besser einschätzen, ob das Problem im Haus oder weiter draußen in der Grundleitung liegt. Danach vereinbaren wir einen Termin mit Ihnen.',
      ),
    ),
    sections: [
      section(
        'Kanal von der Stadt, Kläranlage vom Zweckverband',
        p(
          'Nach ihrer Entwässerungssatzung von 2013 betreibt die Stadt Amberg die öffentliche Entwässerungseinrichtung. Gereinigt wird das Abwasser vom Zweckverband zur Abwasserbeseitigung der Stadt Amberg und der Gemeinde Kümmersbruck, dem auch die Gemeinde Freudenberg angehört. Zu seinen Anlagen zählen laut Verbandssatzung die Kläranlage bei Theuern, der Sammler von Amberg nach Theuern und die Regenüberlaufbecken, die unmittelbar mit der Verbandsanlage verbunden sind.',
        ),
        p(
          'Die Verbandsmitglieder erlassen gleichlautende Entwässerungssatzungen, und Beauftragte des Zweckverbands dürfen im Einvernehmen mit der Gemeinde Einleitungen und Abwasser überprüfen. Ihre eigenen Leitungen betreut keiner der beiden Träger: Den Grundstücksanschluss vom Kanal bis zum Kontrollschacht stellt laut Amberger Satzung der Eigentümer her und hält ihn instand. Auch gegen Rückstau aus dem Kanal sichert jeder Anschlussnehmer sein Gebäude selbst.',
        ),
      ),
      section(
        'Regenwasser von Dach und Hof in Amberg',
        p(
          'Amberg berechnet für Niederschlagswasser eine eigene Gebühr. Maßgeblich sind die überbauten und befestigten Flächen, von denen Regen in die städtische Entwässerungseinrichtung gelangt – auch dann, wenn er über die Straße oder die Leitung eines Nachbargrundstücks dorthin fließt. Jede Fläche wird mit einem Abflussfaktor gewichtet: 0,9 für Dächer, Asphalt oder eng verfugtes Pflaster, 0,5 für Pflaster mit Fugen von 0,5 bis 2,5 Zentimetern und 0,3 etwa für Gründächer, Schotter oder Rasengittersteine.',
        ),
        p(
          'Für Zisternen und Versickerungsanlagen gilt laut Hinweisblatt der Stadt: Haben sie einen Überlauf in den Kanal, werden die angeschlossenen Flächen vollständig angerechnet. Ein solcher Überlauf bedeutet auch, dass Laub, Sand und Moos von Dach und Hof bis in die Grundleitung gelangen können. Wer Dachrinnen, Hofabläufe und Sinkkästen regelmäßig reinigt, beugt Verstopfungen vor, die sich sonst erst beim nächsten kräftigen Schauer bemerkbar machen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer reinigt das Abwasser aus Amberg?',
        'Der Zweckverband zur Abwasserbeseitigung der Stadt Amberg und der Gemeinde Kümmersbruck. Er betreibt das Klärwerk Theuern auf dem Gebiet der Gemeinde Kümmersbruck. Das Kanalnetz in den Straßen gehört dagegen zur Entwässerungseinrichtung der Stadt Amberg.',
      ),
      faq(
        'Ist die Amberger Altstadt durch Hochwasser der Vils gefährdet?',
        'Das Bayerische Landesamt für Umwelt führt die Vils in Amberg als Risikogewässer. Im Beiblatt für die Stadt (Stand Dezember 2025) ist das Bauensemble Altstadt Amberg bei einem hundertjährlichen und einem extremen Hochwasser als potenziell betroffen aufgeführt. Grundstücksgenaue Angaben zeigt der UmweltAtlas Bayern.',
      ),
      faq(
        'Wie oft muss ich in Amberg meine Grundstücksentwässerung prüfen lassen?',
        'Die Entwässerungssatzung der Stadt Amberg verlangt alle 20 Jahre ab Inbetriebnahme eine Prüfung auf Mängelfreiheit durch einen fachlich geeigneten Betrieb. Die Bestätigung legen Sie der Stadt innerhalb von vier Wochen unaufgefordert vor; festgestellte Mängel sind unverzüglich zu beheben.',
      ),
    ],
    serviceSlugs: ['abflussreinigung', 'kanalreinigung', 'rohrreinigung'],
    postSlugs: [
      'rohrverstopfung-haeufige-ursachen-und-vorbeugung',
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Amberg vom Betrieb bestätigt?',
      '- Kreisfreie Stadt in der Oberpfalz an der Vils, rund 55 km östlich von Nürnberg, Ringmauer, Stadtbrille (Bögen + Spiegelung = zwei Kreise), 23 Gemeindeteile (u. a. Raigering, Gailoh, Karmensölden, Oberammersricht): de.wikipedia.org/wiki/Amberg (geprüft 01.12.2026) – Wikipedia, redaktionell prüfen.',
      '- Stadt betreibt Entwässerungseinrichtung (§ 1), Grundstücksanschluss vom Kanal bis Kontrollschacht durch Eigentümer (§ 3 Nr. 7, § 8 Abs. 1), Rückstauschutz Eigentümersache (§ 9 Abs. 5), Prüfung alle 20 Jahre, Bestätigung binnen vier Wochen, Mängel unverzüglich beheben (§ 12 Abs. 1): EWS vom 14.10.2013 (Amtsblatt Nr. 23 vom 06.12.2013), amberg.de/fileadmin/Stadtrecht/5306.pdf (geprüft 01.12.2026) – Änderungstabelle am Ende nicht ausgewertet; auf aktuelle Fassung prüfen.',
      '- Zweckverband: Mitglieder Amberg, Kümmersbruck, Freudenberg; Anlagen Kläranlage bei Theuern, Sammler Amberg–Theuern, direkt verbundene Regenüberlaufbecken; gleichlautende Entwässerungssatzungen; Beauftragte dürfen Einleitungen prüfen: Verbandssatzung Stand 22.04.2022, Amtsblatt der Regierung der Oberpfalz Nr. 9/2022, ropf.bayern.de/mam/service/regierungsamtsblatt/2022/r2022_09.pdf, sowie bayernportal.de/dokumente/behoerde/9162949509108 (geprüft 01.12.2026).',
      '- Klärwerk Theuern, Vilstalstr. 325, 92245 Kümmersbruck: Bekanntmachung LRA Amberg-Sulzbach vom 02.04.2024, uvp-verbund.de/documents-ige-ng/igc_by/c0d23f8d-9b23-4709-b8d7-94c14d7421f5/20240408_Ver%C3%B6ffentlichung_UVP.pdf (geprüft 01.12.2026).',
      '- Niederschlagswassergebühr nach überbauten/befestigten Flächen, auch Einleitung über Straße oder Nachbarleitungen, Abflussfaktoren 0,9/0,5/0,3 mit Beispielen, Zisterne/Versickerung mit Überlauf = volle Anrechnung: Hinweisblatt der Stadt, amberg.de/fileadmin/Inhalte/Tiefbauamt/Formulare/Hinweisblatt_zur_Niederschlagswassergebuehr.pdf (geprüft 01.12.2026). Gebührensatz bewusst nicht übernommen (Beispiel nennt Satz 2019).',
      '- Vils als Risikogewässer, Bauensemble „Altstadt Amberg“ bei HQ100 und HQextrem als gefährdetes Objekt, WWA Weiden, Stand Dezember 2025: LfU-Beiblatt Stadt Amberg – Vils, lfu.bayern.de/gdi/download/beiblatt/361000_Beiblatt_Amberg_Vils.pdf (geprüft 01.12.2026).',
      '- Hinweis zu Laub/Sand im Überlauf und Reinigung von Rinnen und Sinkkästen: allgemeine fachliche Aussage, keine Quelle der Stadt.',
    ].join('\n'),
  },
]
