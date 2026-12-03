import type { LandingPageSeed } from './landingPages'
import { faq, p, pt, section, ul } from './pt'

/**
 * City pages south of Nürnberg (Roth, Wendelstein, Burgthann, Neumarkt i. d. OPf.,
 * Hilpoltstein). Each page has its own editorial angle based on the local
 * drainage statute and official sources; every local statement is listed in
 * reviewNotes with its source (checked 01.12.2026).
 */
export const landingPagesSouth: LandingPageSeed[] = [
  {
    citySlug: 'roth',
    h1: 'Rohrreinigung Roth',
    seoTitle: 'Rohrreinigung Roth – 24-h-Notdienst, Abfluss & Kanal',
    metaDescription:
      'Abfluss in Roth immer wieder verstopft? 24 h erreichbar. So grenzen Sie die Stelle ein, das zeigt die Kamera und dafür ist die Stadt zuständig.',
    intro: pt(
      p(
        'Roth ist Kreisstadt des gleichnamigen Landkreises und liegt am Zusammenfluss von Roth, Rednitz und Aurach, gut 20 Kilometer südlich von Nürnberg. In der städtischen Kläranlage am Büchenbacher Weg, deren Grundstein in den 1960er-Jahren gelegt wurde, wird nicht nur Rother Abwasser gereinigt: Die Stadt nimmt auch Abwasser aus der Nachbarschaft auf, etwa vom Zweckverband Rothsee mit dem Markt Allersberg, von der Gemeinde Büchenbach und vom Abwasserzweckverband Aurachtal.',
      ),
      p(
        'Diese Seite stellt ein Alltagsthema in den Mittelpunkt, das Küchenabflüsse in Haushalten wie in Gastronomiebetrieben gleichermaßen trifft: Fett und Speisereste in der Leitung. Sie erfahren, was die Entwässerungssatzung der Stadt Roth dazu vorschreibt, was für Fettabscheider gilt und wer für welchen Abschnitt zwischen Spüle und Straßenkanal verantwortlich ist.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Roth und seine Ortsteile zählen zu unserem Einsatzgebiet. Wir reinigen Küchen- und Badabflüsse, Fallrohre und Grundleitungen in der Kernstadt sowie in Eckersmühlen, Rothaurach, Wallesau, Pfaffenhofen und den kleineren Orten ringsum.',
      ),
      p(
        'Bei Gaststätten und Kantinen ist für uns wichtig, ob ein Fettabscheider eingebaut ist und wann er zuletzt gewartet wurde. In Privathaushalten genügt meist der Hinweis, welcher Abfluss langsam läuft und was Sie selbst schon versucht haben.',
      ),
    ),
    sections: [
      section(
        'Fett und Speisereste: was in Roth nicht in den Abfluss darf',
        p(
          'Bratfett, Soßenreste und Frittieröl wirken im heißen Spülwasser harmlos. In der kühleren Leitung werden sie jedoch fest, setzen sich an der Rohrwand ab und halten dort Speisereste, Kaffeesatz und Haare fest. Der freie Querschnitt wird so Schicht für Schicht enger, bis der Küchenabfluss irgendwann steht. Die Entwässerungssatzung der Stadt Roth zählt Küchenabfälle ausdrücklich zu den festen Stoffen, die nicht in die Kanalisation gelangen dürfen – auch nicht in zerkleinerter Form.',
        ),
        ul([
          'Pfannen und Töpfe vor dem Spülen mit Küchenpapier auswischen.',
          'Speisereste und Kaffeesatz über den Abfall entsorgen, nicht über Spüle oder Toilette.',
          'Ein Sieb im Ausguss fängt Reste ab, bevor sie in die Leitung gelangen.',
        ]),
        p(
          'Für Betriebe kommt eine weitere Pflicht hinzu: Können mit dem Abwasser Fette oder Öle abgeschwemmt werden, ist es nach § 16 der Satzung über einen Fett- beziehungsweise Leichtflüssigkeitsabscheider abzuleiten. Der Abscheider muss regelmäßig gewartet werden, und die Nachweise über die Entsorgung des Abscheideguts sind fünf Jahre lang aufzubewahren. Wer in Roth eine Gastronomieküche betreibt, plant Leerung und Wartung deshalb am besten fest ein und legt die Belege geordnet ab.',
        ),
      ),
      section(
        'Stadt, Stadtwerke, Eigentümer: wer in Roth wofür zuständig ist',
        p(
          'Die öffentliche Entwässerungseinrichtung betreibt die Stadt Roth selbst; maßgeblich ist ihre Entwässerungssatzung von 2019. Gelangen schädliche Stoffe in den Kanal, ist laut Satzung unverzüglich das Stadtbauamt zu verständigen. Die Stadtwerke Roth führen als ihre Versorgungsbereiche Strom, Erdgas, Trinkwasser und Fernwärme auf – Abwasser wird in dieser Aufzählung nicht genannt.',
        ),
        p(
          'Auf dem Grundstück reicht die Verantwortung des Eigentümers in Roth recht weit. Der Grundstücksanschluss führt vom Kanal bis zum Kontrollschacht; zur städtischen Einrichtung gehört davon nur der Teil im öffentlichen Straßengrund. Den Rest stellt nach § 8 der Eigentümer her und unterhält ihn. Fehlt ein Kontrollschacht, endet der Anschluss an der Grenze zum Straßengrund. Sind für ein Grundstück mehrere Anschlüsse vorhanden, verlangt die Satzung außerdem, sie auf dem eigenen Grundstück zusammenzuführen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer betreibt in Roth den öffentlichen Abwasserkanal?',
        'Die Stadt Roth selbst; Grundlage ist ihre Entwässerungssatzung. Bei Fragen zum Kanal in Ihrer Straße wenden Sie sich an die Stadtverwaltung. Die Stadtwerke Roth nennen Abwasser nicht unter ihren Versorgungsbereichen.',
      ),
      faq(
        'Darf ich in Roth Speisereste über die Spüle entsorgen?',
        'Nein. Die Entwässerungssatzung der Stadt Roth verbietet, feste Stoffe wie Küchenabfälle in die Kanalisation einzuleiten – ausdrücklich auch zerkleinert. Speisereste gehören deshalb in den Abfall, nicht in Spüle oder Toilette.',
      ),
      faq(
        'Was gilt in Roth für den Fettabscheider einer Gaststätte?',
        'Laut § 16 der Satzung ist fetthaltiges Abwasser über einen Fettabscheider abzuleiten, der nach den Regeln der Technik betrieben und regelmäßig gewartet wird. Die Entsorgungsnachweise sind fünf Jahre aufzubewahren und der Stadt auf Verlangen vorzulegen.',
      ),
    ],
    serviceSlugs: ['abflussreinigung', 'rohrreinigung', 'kanalreinigung'],
    postSlugs: ['wurzeln-im-abwasserrohr', 'wann-ist-eine-kanalinspektion-sinnvoll', 'was-kostet-eine-professionelle-rohrreinigung'],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Roth vom Betrieb bestätigt?',
      '- Kreisstadt, Zusammenfluss von Roth, Rednitz und Aurach, ca. 22 km südlich von Nürnberg: de.wikipedia.org/wiki/Roth (geprüft 01.12.2026) – redaktionell prüfen.',
      '- Kläranlage am Büchenbacher Weg (Grundstein in den 1960er-Jahren), Abwassergäste Zweckverband Rothsee mit Markt Allersberg, Gemeinde Büchenbach, Abwasserzweckverband Aurachtal: stadt-roth.de/stadtleben/projekte-entwicklung/klaeranlagenerweiterung (geprüft 01.12.2026; Seite ohne Datum, Projektstand der Erweiterung prüfen).',
      '- Stadt betreibt die Entwässerungseinrichtung; Grundstücksanschluss bis Kontrollschacht, ohne Schacht bis Grenze Straßengrund (§ 3 Nr. 7); nur Teil im Straßengrund öffentlich (§ 1 Abs. 3); übriger Anschluss durch Eigentümer (§ 8 Abs. 1); mehrere Anschlüsse auf eigenem Grundstück zusammenschließen (§ 8 Abs. 5); Küchenabfälle auch zerkleinert verboten (§ 15 Abs. 2 Nr. 7); Stadtbauamt bei schädlichen Stoffen verständigen (§ 15 Abs. 12); Abscheider, Entsorgungsnachweise 5 Jahre (§ 16): Entwässerungssatzung vom 29.01.2019, in Kraft 01.03.2019, stadt-roth.de/fileadmin/Dateien/Dateien/Ortsrecht/0280-21_Entw%C3%A4sserungsS_20190129.pdf (geprüft 01.12.2026). Laut Ortsrecht-Seite ist die Online-Fassung nicht amtlich – auf Änderungen prüfen.',
      '- Stadtwerke Roth: Strom, Erdgas, Trinkwasser, Fernwärme (Abwasser nicht genannt): stadt-roth.de/stadtleben/stadtwerke (geprüft 01.12.2026).',
      '- Tipps zu Fett, Sieb und Küchenpapier: allgemeine Hinweise, keine Quelle der Stadt.',
    ].join('\n'),
  },
  {
    citySlug: 'wendelstein',
    h1: 'Rohrreinigung Wendelstein',
    seoTitle: 'Rohrreinigung Wendelstein – Kanalprüfung & Notdienst',
    metaDescription:
      'Abfluss verstopft oder Kanalprüfung fällig in Wendelstein? 24 h erreichbar. Geprüft wird alle zehn Jahre: Das verlangt der Markt.',
    intro: pt(
      p(
        'Wendelstein grenzt unmittelbar an den Süden Nürnbergs und liegt im Tal der Schwarzach. Zum Markt gehören neben dem Hauptort unter anderem Großschwarzenlohe, Kleinschwarzenlohe, Röthenbach bei Sankt Wolfgang, Raubersried, Sorg, Neuses und Sperberslohe. Nördlich des Hauptortes verläuft der historische Ludwig-Donau-Main-Kanal, der auch Röthenbach durchzieht.',
      ),
      p(
        'Für Eigentümer in Wendelstein ist vor allem eine Pflicht wichtig: Die Abwasserleitungen auf dem eigenen Grundstück müssen in festen Abständen von einer Fachfirma untersucht werden. Diese Seite fasst zusammen, was der Markt dazu verlangt, welche Leitungen betroffen sind und wo die Verantwortung des Eigentümers endet.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Wir kommen nach Wendelstein und in die Ortsteile Großschwarzenlohe, Kleinschwarzenlohe, Röthenbach bei Sankt Wolfgang, Raubersried, Sorg, Neuses und Sperberslohe. Dort reinigen wir Rohre und Grundleitungen und zeigen Ihnen mit der Kamera, wie es darin aussieht.',
      ),
      p(
        'Möchten Sie Ihre Leitungen vor der vorgeschriebenen Untersuchung reinigen lassen, sagen Sie uns, bis wann der Markt die Unterlagen erwartet. So lassen sich Reinigung und Kamerabefahrung aufeinander abstimmen.',
      ),
    ),
    sections: [
      section(
        'Kanalprüfung in Wendelstein: Pflicht im Zehn-Jahres-Rhythmus',
        p(
          'Nach § 12 Abs. 2 der Entwässerungssatzung des Marktes Wendelstein müssen Eigentümer ihre Grundstücksentwässerungsanlage in Abständen von zehn Jahren durch einen fachlich geeigneten Unternehmer auf Bauzustand, Dichtheit und Funktion untersuchen lassen. Festgestellte Mängel sind zu beseitigen, und über Untersuchung und Reparatur ist dem Markt eine Bestätigung der beauftragten Firma vorzulegen. Die erste Untersuchung verlangt der Markt laut seinem Merkblatt im Zuge der gemeindlichen Kanaluntersuchungen im jeweiligen Ortsteil sowie nach Neu- und Umbauten.',
        ),
        p(
          'Zu prüfen sind alle Leitungen, die im Erdreich oder unter dem Gebäude liegen und an einen Misch- oder Schmutzwasserkanal angeschlossen sind, dazu der Kontrollschacht. Ausgenommen sind Fallrohre und Anschlussleitungen innerhalb des Hauses sowie Regenwasserleitungen, die im Trennsystem an einen Regenwasserkanal angeschlossen sind. Geprüft wird in der Regel per Kamerabefahrung vom Revisionsschacht oder von Reinigungsöffnungen im Gebäude aus.',
        ),
        p('Nach der Prüfung erwartet der Markt Wendelstein laut Merkblatt folgende Unterlagen:'),
        ul([
          'das von Eigentümer und Firma unterschriebene Prüfprotokoll,',
          'einen Lageplan, in dem alle geprüften Leitungen eingezeichnet sind,',
          'die Dokumentation der Prüfung, zum Beispiel die Aufzeichnung der Befahrung,',
          'einen Nachweis, dass die beauftragte Firma fachlich geeignet ist.',
        ]),
        p(
          'Bei Reihenhäusern mit gemeinsam genutzten Leitungen veranlassen die Eigentümer die Prüfung zusammen und regeln die Kostenaufteilung untereinander. Damit die Kamera brauchbare Bilder liefert, sollten die Rohre vorher frei von Ablagerungen sein.',
        ),
      ),
      section(
        'Wo die Verantwortung in Wendelstein endet – und was gegen Rückstau gilt',
        p(
          'Als Grundstücksanschluss definiert die Satzung die Leitung vom öffentlichen Kanal bis zum Kontrollschacht, der am Ende jeder Grundstücksentwässerungsanlage vorzusehen ist. Die Teile des Anschlusses im öffentlichen Straßengrund gehören zur Entwässerungsanlage des Marktes. Für die Einrichtungen auf dem Grundstück bis einschließlich Kontrollschacht ist der Eigentümer zuständig; er muss nach § 12 Abs. 6 auch Verstopfungen, insbesondere Verwurzelungen und Ablagerungen, unverzüglich beseitigen lassen.',
        ),
        p(
          'Gegen Rückstau aus dem Kanal muss sich jeder Anschlussnehmer selbst schützen. Als Rückstauebene gilt in Wendelstein mindestens die Straßenhöhe an der Stelle, an der der Anschlusskanal auf den öffentlichen Kanal trifft. Abläufe im Keller, die tiefer liegen, brauchen deshalb eine geeignete Sicherung. Wer unterhalb der Rückstauebene Entwässerungseinrichtungen neu herstellt oder ändert, braucht dafür nach § 10 der Satzung eine Genehmigung des Marktes.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wie oft muss ich meine Abwasserleitungen in Wendelstein prüfen lassen?',
        'Die auf der Website des Marktes veröffentlichte Entwässerungssatzung nennt Abstände von zehn Jahren. Die erste Prüfung fordert der Markt im Zuge der gemeindlichen Kanaluntersuchungen im Ortsteil oder nach einem Neu- oder Umbau an.',
      ),
      faq(
        'Welche Unterlagen erwartet der Markt Wendelstein nach der Kanalprüfung?',
        'Laut Merkblatt das unterschriebene Prüfprotokoll, einen Lageplan mit den geprüften Leitungen, die Dokumentation der Befahrung und einen Eignungsnachweis der Firma. Ansprechpartner ist das Bautechnische Referat des Marktes in der Schwabacher Straße 8.',
      ),
      faq(
        'Muss in Wendelstein auch die Regenwasserleitung geprüft werden?',
        'Nicht, wenn sie im Trennsystem an einen reinen Regenwasserkanal angeschlossen ist. Leitungen im Erdreich oder unter dem Gebäude, die in einen Misch- oder Schmutzwasserkanal münden, gehören dagegen zur Prüfung.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'kanalreinigung', 'rohrreinigung'],
    postSlugs: [
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'rohrverstopfung-haeufige-ursachen-und-vorbeugung',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Wendelstein vom Betrieb bestätigt?',
      '- Lage am Südrand Nürnbergs im Schwarzachtal, Ludwig-Donau-Main-Kanal nördlich des Hauptortes und durch Röthenbach b. St. Wolfgang: de.wikipedia.org/wiki/Wendelstein_(Mittelfranken) (geprüft 01.12.2026) – redaktionell prüfen.',
      '- Gemeindeteile laut § 1 EWS: Wendelstein, Raubersried, Röthenbach bei Sankt Wolfgang, Großschwarzenlohe, Sorg, Kleinschwarzenlohe, Neuses, Sperberslohe.',
      '- Satzungsinhalte (§ 1 Abs. 3 Straßengrund; § 3 Grundstücksanschluss bis Kontrollschacht; § 9 Abs. 3 Kontrollschacht; § 9 Abs. 5 Rückstauebene = Straßenhöhe am Kanalanstich; § 10 Abs. 1 Nr. 2 Genehmigung unterhalb Rückstauebene; § 12 Abs. 2 Prüfung alle 10 Jahre; § 12 Abs. 6 Verstopfungen beseitigen): Entwässerungssatzung vom 28.09.1993, zuletzt geändert 04.06.2009, wendelstein.de/fileadmin/Dateien/Cross7/Startseite/import/Burgerservice_%26_Politik/_Satzungen/2009-06-04-Entwaesserungssatzung-1700696643.pdf (geprüft 01.12.2026). ACHTUNG: als „NICHTAMTLICHE FASSUNG“ gekennzeichnet; andere Satzungen der Region (Roth, Hilpoltstein, Neumarkt, KZV Schwarzachgruppe) nennen 20 Jahre – Gültigkeit der 10-Jahres-Frist vor Freigabe beim Markt bestätigen lassen.',
      '- Merkblatt „Information zur erstmaligen und wiederkehrenden Überprüfung der Grundstücksentwässerungsanlagen“ (Prüfumfang, Ausnahmen Fallrohre/Regenwasser im Trennsystem, Kamerabefahrung, Unterlagenliste, Reihenhäuser, erstmalige Prüfung im Zuge gemeindlicher Kanaluntersuchungen, Kontakt Bautechnisches Referat, Schwabacher Str. 8): wendelstein.de/fileadmin/Dateien/Cross7/Startseite/import/Burgerservice_%26_Politik/_Formulare/Info-Warum-muessen-Kanaele-ueberprueft-werden-1700696634.pdf (geprüft 01.12.2026; Datei laut Metadaten von 2015/2020).',
      '- Widerspruch klären: Merkblatt zählt den „Grundstücksanschluss bis zur Grundstücksgrenze“ zur privaten Anlage, § 8 Abs. 1 EWS lässt den Markt die Grundstücksanschlüsse herstellen und unterhalten. Seite nennt deshalb nur die Teile im Straßengrund als öffentlich.',
      '- Hinweis „Rohre vor der Befahrung frei von Ablagerungen“: allgemeine fachliche Aussage, keine Quelle des Marktes.',
    ].join('\n'),
  },
  {
    citySlug: 'burgthann',
    h1: 'Rohrreinigung Burgthann',
    seoTitle: 'Rohrreinigung Burgthann – Abfluss, Kanal & Notdienst',
    metaDescription:
      'Abfluss oder Hausanschluss verstopft in Burgthann? 24 h erreichbar. Dazu: Notfallnummer des Zweckverbands, Hebeanlage und Kleinkläranlagen.',
    intro: pt(
      p(
        'Burgthann liegt im Landkreis Nürnberger Land und erstreckt sich mit seinen Ortsteilen vom Schwarzachtal bis an die Grenze zur Oberpfalz. Neben dem Hauptort rund um die Burg Thann gehören unter anderem Mimberg, Pattenhofen, Dörlbach, Schwarzenbach, Grub, Ezelsdorf sowie Ober- und Unterferrieden zur Gemeinde. Quer durch das Gemeindegebiet zieht sich der Ludwig-Donau-Main-Kanal.',
      ),
      p(
        'Beim Abwasser gibt es in Burgthann eine organisatorische Besonderheit: Die öffentliche Entwässerung betreibt nicht die Gemeinde, sondern ein Zweckverband, dem mehrere Kommunen angehören. Diese Seite erklärt, was das für Sie als Eigentümer bedeutet, wo Ihr Hausanschluss endet und was für Grundstücke mit Grube oder Kleinkläranlage gilt.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'In der Gemeinde Burgthann übernehmen wir Einsätze in allen Ortsteilen: Mimberg, Pattenhofen, Dörlbach, Schwarzenbach, Grub, Ezelsdorf, Ober- und Unterferrieden. Wir reinigen verstopfte Rohre und Grundleitungen und kontrollieren sie mit der Kamera.',
      ),
      p(
        'Hat Ihr Grundstück eine Grube oder Kleinkläranlage, erwähnen Sie das bitte bei der Anfrage, weil die Leitung dort anders endet als am Kanal. Ist für die Störung der Zweckverband zuständig, sagen wir Ihnen das.',
      ),
    ),
    sections: [
      section(
        'Zweckverband statt Rathaus: wer in Burgthann den Kanal betreibt',
        p(
          'Für die Abwasserbeseitigung in Burgthann ist der Kanalisations-Zweckverband „Schwarzachgruppe“ zuständig. Zu seinem Verbandsgebiet gehören Burgthann, Schwarzenbruck und Teile der Stadt Altdorf; seine Aufgabe ist es, eine gemeinsame Entwässerungseinrichtung zu errichten und zu betreiben. Der Verband hat seine Anschrift in Schwarzenbruck-Gsteinach. Auch die Entwässerungssatzung, die für angeschlossene Grundstücke gilt, hat der Zweckverband erlassen.',
        ),
        p(
          'Die Gemeinde Burgthann selbst führt in ihrem Ortsrecht die Satzungen zur Wasserversorgung; Bauhof und Wasserwerk sitzen in Ezelsdorf. Für Fragen zum Kanal, zu Anschlüssen, Abwassergebühren oder zur Dichtheitsprüfung ist dagegen der Zweckverband der richtige Ansprechpartner. Er erhebt seit 2014 eine gesplittete Abwassergebühr, die zwischen Schmutz- und Niederschlagswasser unterscheidet.',
        ),
      ),
      section(
        'Hausanschluss in Burgthann: der erste Meter hinter der Grundstücksgrenze',
        p(
          'Die Entwässerungssatzung des Zweckverbands enthält eine Regel, die man kennen sollte: Zur öffentlichen Einrichtung gehören nicht nur die Teile des Grundstücksanschlusses im Straßengrund, sondern auch die Teile auf dem Privatgrundstück bis höchstens einen Meter hinter der Grundstücksgrenze. Den Grundstücksanschluss stellt grundsätzlich der Zweckverband her und unterhält ihn. Für den Abschnitt zwischen diesem Meter und dem Kontrollschacht kann er den Eigentümer allerdings in die Pflicht nehmen – das klären Sie im Einzelfall mit dem Verband.',
        ),
        p(
          'Der Anschluss reicht vom Kanal bis zum Kontrollschacht, den die Satzung am Ende jeder Grundstücksentwässerungsanlage vorschreibt. Was auf der Hausseite liegt – Kellerabläufe, Fall- und Grundleitungen bis einschließlich Kontrollschacht –, liegt in der Verantwortung des Eigentümers. Fehlt ein Kontrollschacht, endet der Anschluss, soweit nichts anderes vereinbart ist, an der Grundstücksgrenze oder höchstens einen Meter dahinter. Bei einer Verstopfung hilft ein Blick in den Schacht: Steht dort Wasser, liegt die Ursache eher in Richtung Straße; ist er leer, eher im Haus.',
        ),
      ),
      section(
        'Grube oder Kleinkläranlage: Hinweise für Burgthanner Grundstücke',
        p(
          'Nicht jedes Haus leitet sein Abwasser direkt in den Kanal. Der Zweckverband weist darauf hin, dass viele häusliche Abwassergruben inzwischen zu Kleinkläranlagen umgerüstet wurden, und empfiehlt, bestehende Gruben möglichst bald umzubauen. Für den Fäkalschlamm gibt es eine öffentliche Annahme mit eigenen Gebühren.',
        ),
        p(
          'Auch der Zulauf zur Grube oder Kleinkläranlage ist eine Leitung, die sich durch Fett, Hygieneartikel oder eingewachsene Wurzeln zusetzen kann. Ob eine Spülung reicht oder ein Rohr beschädigt ist, zeigt häufig erst eine Kamera. Das Abfahren des Schlamms und die Wartung der Anlage gehören dagegen nicht zur Rohrreinigung, sondern sind eigene Aufgaben des Betreibers.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Burgthann für den Abwasserkanal zuständig?',
        'Der Kanalisations-Zweckverband „Schwarzachgruppe“ mit Anschrift in Schwarzenbruck-Gsteinach. Er betreibt die Entwässerungseinrichtung für Burgthann, Schwarzenbruck und Teile von Altdorf und hat die geltende Entwässerungssatzung erlassen.',
      ),
      faq(
        'Wo endet in Burgthann die öffentliche Leitung auf meinem Grundstück?',
        'Laut Satzung des Zweckverbands gehören die Teile des Grundstücksanschlusses bis höchstens einen Meter hinter der Grundstücksgrenze zur öffentlichen Einrichtung. Die Leitungen auf der Hausseite bis einschließlich Kontrollschacht liegen beim Eigentümer. Im Einzelfall gibt der Zweckverband Auskunft.',
      ),
      faq(
        'Muss ich meine Abwasserleitungen in Burgthann auf Dichtheit prüfen lassen?',
        'Ja, laut Zweckverband alle 20 Jahre, wenn häusliches oder gewerbliches Abwasser in die Kanalisation fließt; das gilt auch für gemeinsame Leitungen von Reihenhäusern oder Garagenhöfen. Bestehende Leitungen dürfen per Kamera oder mit Wasser beziehungsweise Luft geprüft werden.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalinspektion', 'kanalreinigung'],
    postSlugs: [
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Burgthann vom Betrieb bestätigt?',
      '- Landkreis Nürnberger Land, Schwarzachtal, Ludwig-Donau-Main-Kanal durch das Gemeindegebiet, Burg Thann: de.wikipedia.org/wiki/Burgthann (geprüft 01.12.2026) – redaktionell prüfen.',
      '- Ortsteile (Burgthann, Mimberg, Pattenhofen, Dörlbach, Schwarzenbach, Grub, Ezelsdorf, Ober- und Unterferrieden) und „Oberferrieden liegt an der Grenze zur Oberpfalz“: burgthann.de/gemeinde/geschichte/ortsteile/ (geprüft 01.12.2026).',
      '- Verbandsgebiet (Burgthann, Schwarzenbruck, Teile Altdorf) und Aufgabe des KZV „Schwarzachgruppe“: kzv-schwarzachgruppe.de (Startseite); Anschrift Gufidauner Str. 16 b, 90592 Schwarzenbruck-Gsteinach: kzv-schwarzachgruppe.de/kontakt.html (geprüft 01.12.2026).',
      '- Satzungsinhalte (§ 1 Abs. 3 öffentliche Einrichtung bis max. 1 m hinter Grundstücksgrenze; § 3 Nr. 7/8 Anschluss bis Kontrollschacht bzw. Grenze; § 8 Abs. 1 Anschluss durch Zweckverband, Eigentümer kann für Teile außerhalb § 1 Abs. 3 verpflichtet werden; § 9 Abs. 3 Kontrollschacht): Entwässerungssatzung des KZV vom 23.10.2017, in Kraft 01.01.2018, kzv-schwarzachgruppe.de/files/kzv/EWS_23-10-2017.pdf (geprüft 01.12.2026).',
      '- Dichtheitsprüfung alle 20 Jahre, auch gemeinsame Leitungen (Reihenhäuser, Garagenhöfe), Methoden Kamera bzw. Wasser/Luft: kzv-schwarzachgruppe.de/dichtheitspruefung.html (geprüft 01.12.2026).',
      '- Gesplittete Abwassergebühr seit 01.01.2014: kzv-schwarzachgruppe.de/gesplittete-abwassergebuehr.html (geprüft 01.12.2026).',
      '- Gruben zu Kleinkläranlagen umgerüstet, Empfehlung zum Umrüsten, öffentliche Fäkalschlammannahme: kzv-schwarzachgruppe.de/faekalschlammentsorgung-42.html (Hinweis bezieht sich auf Gebühren ab 2016 – Aktualität prüfen; Fäkalschlammsatzung 2026 des KZV nicht eingesehen).',
      '- Gemeinde-Ortsrecht enthält nur Satzungen zur Wasserversorgung: burgthann.de/rathaus/ortsrecht/ortsrecht-und-satzungen/; Bauhof und Wasserwerk Dianastraße 10, Burgthann-Ezelsdorf: burgthann.de/gemeinde/buergerservice/bauhof-und-wasserwerk/ (geprüft 01.12.2026).',
      '- Nicht geprüft: ob alle Burgthanner Ortsteile an die Entwässerungseinrichtung des KZV angeschlossen sind (eine ältere Landtagsdrucksache nennt eine Kläranlage für den Ortsteil Grub) – mit dem KZV klären.',
      '- Hinweis „Blick in den Kontrollschacht“: allgemeine fachliche Faustregel, keine Quelle des Verbands.',
    ].join('\n'),
  },
  {
    citySlug: 'neumarkt-in-der-oberpfalz',
    h1: 'Rohrreinigung Neumarkt in der Oberpfalz',
    seoTitle: 'Rohrreinigung Neumarkt i. d. OPf. – 24-h-Notdienst',
    metaDescription:
      'Abfluss oder Kanal verstopft in Neumarkt in der Oberpfalz? 24 h erreichbar. Dazu: Kalk, Wurzeln, Wolkenbruch und ob Stadt oder Fachfirma hilft.',
    intro: pt(
      p(
        'Neumarkt in der Oberpfalz ist Große Kreisstadt und liegt überwiegend in einer Tallage am Westrand des Oberpfälzer Jura, auf dessen Hochfläche im Osten noch ein kleiner Teil des Stadtgebiets liegt. Die Altstadt wurde im April 1945 größtenteils zerstört und wieder aufgebaut; um den Kern liegen Wohngebiete, die nach außen hin lockerer bebaut und stärker begrünt sind.',
      ),
      p(
        'Regenwasser ist für Hausbesitzer in Neumarkt ein wiederkehrendes Thema: Die Stadt beobachtet häufiger auftretende Starkregen und hat erfasst, wo sich Oberflächenwasser sammelt. Diese Seite verbindet das mit den Regeln der städtischen Entwässerungssatzung – zu Rückstau, Versickerung und der Frage, wer für den Hausanschluss aufkommt.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'In Neumarkt und seinen Gemeindeteilen sind wir für Sie da, zum Beispiel in Pölling, Holzheim, Labersricht oder Pelchenhofen. Zu unseren Aufgaben gehören das Lösen von Verstopfungen, die Reinigung von Grundleitungen und die Untersuchung mit der Kanalkamera.',
      ),
      p(
        'Ist nach einem Starkregen Wasser im Keller aufgestiegen, schildern Sie uns bitte, an welchem Ablauf es austrat und ob eine Rückstausicherung eingebaut ist. Das hilft zu unterscheiden, ob Ihre eigene Leitung verstopft ist oder Wasser aus dem Kanal zurückgedrückt wurde.',
      ),
    ),
    sections: [
      section(
        'Starkregen in der Neumarkter Tallage: BlueSpots und Rückstau',
        p(
          'Das Klimaanpassungskonzept der Stadt hält fest, dass Starkregenereignisse in Neumarkt zunehmend häufiger auftreten. Kann Regenwasser nicht abfließen oder versickern, sammelt es sich in Senken – solche Stellen bezeichnet die Stadt als BlueSpots und hat sie in einer Karte dargestellt. Als weitere Maßnahme nennt das Konzept ein Starkregenkonzept mit Fließwegeanalyse und Starkregengefahrenkarte.',
        ),
        p(
          'Läuft der Kanal bei einem Unwetter voll, kann Abwasser in tiefliegende Hausleitungen zurückdrücken. Die Entwässerungssatzung ist dazu eindeutig: Gegen Rückstau hat sich jeder Anschlussnehmer selbst zu schützen, und die Rückstauebene ist die Oberkante der Straße an der Einleitstelle. Für Rückstauschäden, die sich auch bei ordnungsgemäßem Betrieb nicht vermeiden lassen, haftet die Stadt nach der Satzung nicht. Kellerabläufe, Duschen oder Waschmaschinenanschlüsse unterhalb dieser Höhe sollten deshalb gesichert und die Sicherung regelmäßig gewartet sein.',
        ),
      ),
      section(
        'Regenwasser und Hausanschluss: was in Neumarkt beim Eigentümer liegt',
        p(
          'Neumarkt wird teils im Mischsystem, teils im Trennsystem entwässert; das Kanalnetz ist laut einer Ausschreibung der Stadt aus dem Jahr 2023 rund 329 Kilometer lang. Für Regenwasser, das auf dem Grundstück ordnungsgemäß versickern oder anderweitig beseitigt werden kann, besteht nach § 4 Abs. 5 der Satzung grundsätzlich kein Recht, es in den Kanal einzuleiten; die Stadt kann Ausnahmen zulassen. Auch das Klimaanpassungskonzept setzt auf mehr Versickerung und weniger versiegelte Flächen.',
        ),
        p(
          'Beim Hausanschluss zieht die Neumarkter Satzung eine klare Linie: Zur städtischen Einrichtung gehören nur die Teile im öffentlichen Straßengrund. Den übrigen Grundstücksanschluss – bei Freispiegelkanälen die Leitung bis zum Kontrollschacht – stellt der Eigentümer her und unterhält ihn. Wo Druck- oder Unterdruckentwässerung besteht, reicht der Anschluss bis zum Abwassersammelschacht beziehungsweise bis zum Hausanschlussschacht. Eigentümer müssen ihre Anlagen außerdem alle 20 Jahre durch einen fachlich geeigneten Unternehmer prüfen lassen und die Bestätigung binnen vier Wochen der Stadt vorlegen.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Neumarkt in der Oberpfalz für die Kanalisation zuständig?',
        'Die Stadt selbst. Ihr Fachbereich Tiefbau plant, baut und betreibt die Stadtentwässerung mit den Kanalisationsleitungen und dem Klärwerk. Die Anschrift der Verwaltung ist der Rathausplatz 1 in Neumarkt.',
      ),
      faq(
        'Wo liegt in Neumarkt die Rückstauebene?',
        'Nach der Entwässerungssatzung der Stadt an der Oberkante der Straße an der Einleitstelle. Abläufe, die tiefer liegen, sollten gegen Rückstau gesichert sein, denn diesen Schutz muss jeder Anschlussnehmer selbst übernehmen.',
      ),
      faq(
        'Muss ich in Neumarkt mein Regenwasser in den Kanal leiten?',
        'Nicht, wenn es auf dem Grundstück ordnungsgemäß versickern oder anderweitig beseitigt werden kann – dann besteht nach der Satzung grundsätzlich kein Recht zur Einleitung. Ausnahmen kann die Stadt zulassen. Klären Sie die Lösung für Ihr Grundstück am besten vor dem Bau.',
      ),
    ],
    serviceSlugs: ['kanalreinigung', 'kanalinspektion', 'rohrreinigung'],
    postSlugs: [
      'wurzeln-im-abwasserrohr',
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Neumarkt in der Oberpfalz vom Betrieb bestätigt?',
      '- Tallage am Oberpfälzer Jura (Hochfläche im Osten Teil des Stadtgebiets), Durchgrünung der Wohngebiete, zunehmend häufigere Starkregenereignisse, BlueSpot-Karte, Starkregenkonzept mit Fließwegeanalyse und Starkregengefahrenkarte als Maßnahme, Ziel mehr Versickerung/Entsiegelung: Broschüre „Klimaanpassung in der Stadt Neumarkt i.d.OPf.“ (Juli 2025), neumarkt.de/media/12415/spn-klak-broschuere-31072025.pdf (geprüft 01.12.2026) – Umsetzungsstand der Maßnahmen prüfen.',
      '- Große Kreisstadt, Altstadt am 11.04.1945 größtenteils zerstört und wieder aufgebaut: de.wikipedia.org/wiki/Neumarkt_in_der_Oberpfalz (geprüft 01.12.2026) – redaktionell prüfen.',
      '- Misch- und Trennsystem, Kanalnetz 329,42 km: EU-Bekanntmachung 268744-2023 der Stadtverwaltung Neumarkt (Generalentwässerungsplan, Verfahren eingestellt), ted.europa.eu/de/notice/268744-2023/pdf (geprüft 01.12.2026) – Zahl von 2023, ggf. veraltet.',
      '- Fachbereich Tiefbau plant, baut und betreibt die Stadtentwässerung mit Kanalisationsleitungen und Klärwerk; Rathausplatz 1: bayernportal.de/dokumente/behoerde/8086116152228 (geprüft 01.12.2026).',
      '- Satzungsinhalte (§ 1 Abs. 3 Straßengrund; § 3 Nr. 7/8 Anschluss bei Freispiegel-, Druck- und Unterdruckentwässerung; § 4 Abs. 5 kein Benutzungsrecht für versickerbares Niederschlagswasser, Ausnahmen; § 8 Abs. 1 Anschluss durch Eigentümer; § 9 Abs. 5 Rückstauebene = Oberkante Straße an der Einleitstelle; § 12 Abs. 1 Prüfung alle 20 Jahre, Vorlage binnen 4 Wochen; § 18 Abs. 1 keine Haftung für unvermeidbare Rückstauschäden): Entwässerungssatzung vom 01.10.2012 i. d. F. vom 23.03.2018, neumarkt.de/media/1596/621_entwaesserungssatzung_23032018__pdf_.pdf (geprüft 01.12.2026) – auf neuere Fassung prüfen.',
      '- Hinweis zu gesicherten Kellerabläufen und Wartung: allgemeine fachliche Empfehlung, keine Quelle der Stadt.',
    ].join('\n'),
  },
  {
    citySlug: 'hilpoltstein',
    h1: 'Rohrreinigung Hilpoltstein',
    seoTitle: 'Rohrreinigung Hilpoltstein – Abfluss, Kanal & Notdienst',
    metaDescription:
      'Abfluss verstopft in Hilpoltstein? 24 h erreichbar. Dazu: Wurzeln in der Hausleitung, alte Gruben, Starkregen und die Kamera vor dem Hauskauf.',
    intro: pt(
      p(
        'Hilpoltstein liegt im Landkreis Roth, rund 30 Kilometer südlich von Nürnberg an der Roth. Die Anfänge der Burg und der Stadt zu ihren Füßen reichen bis ins 10. Jahrhundert zurück. Zum Stadtgebiet gehören viele Dörfer und Weiler; die Entwässerungssatzung führt mehr als 30 Gemeindeteile auf, für die die Stadt ihre öffentliche Entwässerungseinrichtung betreibt – darunter auch die Bereiche Am Rothsee und Am Main-Donau-Kanal.',
      ),
      p(
        'Auf dieser Seite geht es um zwei Fragen, die bei Verstopfungen und Umbauten in Hilpoltstein wichtig werden: Welches Wasser darf überhaupt in den Kanal, und wer ist für den Anschluss zwischen Straße und Haus verantwortlich?',
      ),
    ),
    localServiceInfo: pt(
      p(
        'In Hilpoltstein sind wir für Hausbesitzer, Mieter und Betriebe im Einsatz, in der Stadt selbst und in Orten wie Meckenhausen, Jahrsdorf, Mindorf, Mörlach oder Heuberg. Wir lösen Verstopfungen, reinigen Grundleitungen und untersuchen sie mit der Kamera.',
      ),
      p(
        'Hilfreich ist für uns zu wissen, ob an Ihrer Leitung auch eine Drainage oder ein Hofablauf hängt. Eine Kamerauntersuchung kann solche Anschlüsse zeigen, bevor Sie mit der Stadt über eine Änderung sprechen.',
      ),
    ),
    sections: [
      section(
        'Drainage und Grundwasser: was in Hilpoltstein nicht in den Kanal gehört',
        p(
          'Die Entwässerungssatzung der Stadt Hilpoltstein verbietet in § 15, Grund- und Quellwasser in die öffentliche Entwässerungsanlage einzuleiten. Betroffen sein können zum Beispiel Häuser, bei denen eine Drainage rund um den Keller an die Abwasserleitung angeschlossen ist. Solches Fremdwasser ist zwar sauber, belegt aber Platz im Kanal und muss in der Kläranlage mitbehandelt werden. Bei anhaltend nassem Wetter kann es zudem die eigene Grundleitung stark füllen.',
        ),
        p(
          'Ob eine Drainage oder ein anderer unbekannter Zufluss an Ihre Grundleitung angeschlossen ist, zeigt eine Kamerainspektion: Im Bild sind seitliche Einmündungen ebenso zu erkennen wie undichte Muffen, durch die Wasser eindringt. Bevor eine Drainage umgeschlossen wird, klären Sie mit der Stadt, wohin das Wasser künftig abgeleitet werden darf. Für Niederschlagswasser gilt der Anschluss- und Benutzungszwang laut Satzung nicht, sofern es ordnungsgemäß versickert oder anderweitig beseitigt werden kann.',
        ),
      ),
      section(
        'Hausanschluss und Kläranlage: wie Hilpoltstein die Zuständigkeit regelt',
        p(
          'Bei der Zuständigkeit für den Hausanschluss lohnt ein genauer Blick in die Satzung. Der Grundstücksanschluss ist die Leitung vom Kanal bis zum Kontrollschacht; fehlt der Schacht, endet er an der Grenze zum öffentlichen Straßengrund. Nach § 8 stellt grundsätzlich die Stadt den Anschluss her und unterhält ihn. Für Abschnitte, die nicht im Straßengrund liegen, kann sie den Eigentümer allerdings verpflichten oder es ihm auf Antrag gestatten, selbst tätig zu werden.',
        ),
        p(
          'Alles ab dem Kontrollschacht in Richtung Haus – Grundleitungen, Kellerabläufe und gegebenenfalls eine Hebeanlage – gehört zur Grundstücksentwässerungsanlage und damit in die Verantwortung des Eigentümers. Gegen Rückstau muss er sich selbst schützen. Die Stadt betreibt außerdem eine eigene Kläranlage an der Paulusmühle, die Abwasser nach ihren Angaben mechanisch, biologisch und chemisch reinigt.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Darf in Hilpoltstein eine Kellerdrainage an den Kanal angeschlossen sein?',
        'Die Entwässerungssatzung der Stadt Hilpoltstein verbietet, Grund- und Quellwasser in die öffentliche Entwässerungsanlage einzuleiten. Ob und wie eine bestehende Drainage umgeschlossen werden muss, klären Sie am besten direkt mit der Stadtverwaltung.',
      ),
      faq(
        'Wer ist in Hilpoltstein für den Grundstücksanschluss zuständig?',
        'Nach § 8 der Satzung stellt grundsätzlich die Stadt den Anschluss vom Kanal bis zum Kontrollschacht her und unterhält ihn. Für Teile außerhalb des Straßengrunds kann sie den Eigentümer verpflichten; die Leitungen ab dem Kontrollschacht Richtung Haus sind ohnehin Sache des Eigentümers.',
      ),
      faq(
        'In welchen Abständen ist die Grundstücksentwässerung in Hilpoltstein zu prüfen?',
        'Leitungen, die an Misch- oder Schmutzwasserkanäle angeschlossen sind, sind laut Satzung alle 20 Jahre ab Inbetriebnahme von einem fachlich geeigneten Unternehmer zu prüfen. In Wasserschutzgebieten gelten kürzere Abstände, und die Stadt kann die Bestätigung anfordern.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'rohrreinigung', 'kanalreinigung'],
    postSlugs: [
      'wurzeln-im-abwasserrohr',
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Hilpoltstein vom Betrieb bestätigt?',
      '- Landkreis Roth, rund 30 km südlich von Nürnberg an der Roth, Anfänge von Burg und Stadt im 10. Jahrhundert: de.wikipedia.org/wiki/Hilpoltstein (geprüft 01.12.2026) – redaktionell prüfen.',
      '- Satzungsinhalte (§ 1 Abs. 1 Liste der Gemeindeteile – über 30, u. a. Am Main-Donau-Kanal, Am Rothsee, Meckenhausen, Jahrsdorf, Mörlach, Solar, Weinsfeld, Zell; § 1 Abs. 3 Straßengrund; § 3 Nr. 7/8 Anschluss bis Kontrollschacht, ohne Schacht bis Grenze Straßengrund, Hebeanlage Teil der privaten Anlage; § 5 Abs. 6 kein Anschlusszwang für versickerbares Niederschlagswasser; § 8 Abs. 1 Anschluss durch Stadt, Eigentümer kann für Teile außerhalb Straßengrund verpflichtet werden; § 9 Abs. 5 Rückstau; § 12 Abs. 1 Prüfung alle 20 Jahre, kürzer in Wasserschutzgebieten; § 15 Abs. 2 Nr. 6 Grund- und Quellwasser verboten): Entwässerungssatzung vom 06.04.2017, in Kraft 01.05.2017, hilpoltstein.de/fileadmin/Website/Dateien_Stadt/B%C3%BCrger_Online/Stadtrecht/entwaesserungssatzung-ews-stand-01052017.pdf (geprüft 01.12.2026).',
      '- Städtische Kläranlage, Paulusmühle 3, mechanische, biologische und chemische Reinigung: hilpoltstein.de/rathaus-service/ansprechpersonen/fachbereich-planen-und-bauen/aussenstellen/klaeranlage (geprüft 01.12.2026). Welche Gemeindeteile dort angeschlossen sind, nennt die Seite nicht.',
      '- Drainage als Beispiel für Grundwassereinleitung und Folgen von Fremdwasser: redaktionelle Einordnung, nicht wörtlich aus der Satzung. Das städtische Formular „Kanal- und Wasseranschluss“ (laut Suchergebnis mit Drainage-Hinweis) war nicht abrufbar (404) und wurde nicht verwendet.',
      '- Wikipedia nennt 49 Gemeindeteile, die EWS listet rund 32 – ob die übrigen anders entsorgt werden (z. B. Kleinkläranlagen), nicht geprüft.',
    ].join('\n'),
  },
]
