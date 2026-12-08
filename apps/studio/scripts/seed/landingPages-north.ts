import type { LandingPageSeed } from './landingPages'
import { faq, p, pt, section, ul } from './pt'

/**
 * City pages north of Nürnberg (Herzogenaurach, Eckental, Forchheim,
 * Höchstadt an der Aisch, Bamberg). Each page has its own editorial angle,
 * based on sources checked on 01.12.2026 and listed in reviewNotes.
 */
export const landingPagesNorth: LandingPageSeed[] = [
  {
    citySlug: 'herzogenaurach',
    h1: 'Rohrreinigung Herzogenaurach',
    seoTitle: 'Rohrreinigung Herzogenaurach – Abfluss & Notdienst',
    metaDescription:
      'Rohrreinigung in Herzogenaurach: Abfluss verstopft? 24-h-Notdienst. Wir lösen Kalk und helfen bei Rückstau nach Starkregen. Jetzt anrufen!',
    intro: pt(
      p(
        'Herzogenaurach liegt westlich von Erlangen an der Mittleren Aurach und ist die größte Stadt im Landkreis Erlangen-Höchstadt. Bekannt ist sie als Sitz von adidas, Puma und Schaeffler; im Alltag prägen aber eher die Altstadt mit ihren zwei mittelalterlichen Tortürmen und die Wohngebiete in Ortsteilen wie Niederndorf, Hauptendorf oder Haundorf das Bild.',
      ),
      p(
        'Wer in Herzogenaurach ein Haus besitzt, hat beim Abwasser zwei Pflichten im Blick zu behalten: die wiederkehrende Prüfung der eigenen Leitungen, die die städtische Satzung vorschreibt, und den Schutz des Gebäudes vor Rückstau bei Starkregen. Beides erklären wir hier, zusammen mit der Frage, wo die Zuständigkeit der Stadt endet.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'In Herzogenaurach übernehmen wir die Reinigung verstopfter Leitungen und die Kamerainspektion, wenn Sie den Zustand Ihrer Rohre kennen müssen. Das gilt für die Altstadt und für alle Ortsteile, darunter Niederndorf, Hauptendorf, Haundorf, Burgstall und Hammerbach.',
      ),
      p(
        'Steht die wiederkehrende Prüfung nach der städtischen Satzung an, geben Sie uns am besten das Baujahr des Hauses und das Jahr der letzten Untersuchung durch. Verschmutzte Leitungen werden vor der Kamerabefahrung gereinigt, damit die Bilder aussagekräftig sind.',
      ),
    ),
    sections: [
      section(
        'Prüfpflicht alle 20 Jahre: die Herzogenauracher Entwässerungssatzung',
        p(
          'Die Entwässerungssatzung der Stadt Herzogenaurach verpflichtet Eigentümer, ihre Grundstücksentwässerungsanlage in Abständen von jeweils 20 Jahren ab Inbetriebnahme auf Mängelfreiheit prüfen zu lassen, sofern sie an einen Misch- oder Schmutzwasserkanal angeschlossen ist. Die Prüfung übernimmt ein fachlich geeigneter Unternehmer, der das Ergebnis bestätigt. Diese Bestätigung reichen Sie laut Satzung innerhalb von vier Wochen unaufgefordert bei der Stadt ein.',
        ),
        p(
          'Nach den Hinweisen der Stadt gilt eine optische Untersuchung ohne Befund als Dichtheitsnachweis, in der Praxis also typischerweise eine Kamerainspektion der Leitungen. Zeigt sie Schäden, sind diese unverzüglich zu beheben; bei erheblichen Mängeln sieht die Satzung eine Nachprüfung vor. Für Grundstücke in Wasserschutzgebieten verweist die Satzung auf die jeweilige Schutzgebietsverordnung.',
        ),
        p(
          'Zur Abgrenzung: Die Leitung vom Straßenkanal bis zum Kontrollschacht, der sogenannte Grundstücksanschluss, wird nach der Satzung grundsätzlich von der Stadt hergestellt und unterhalten. In Ihren Bereich fallen der Kontrollschacht selbst und alle Leitungen, die von dort zum und durch das Haus führen.',
        ),
      ),
      section(
        'Starkregen und Rückstau in Herzogenaurach',
        p(
          'Um Regenwasser bei Unwettern zurückzuhalten, betreibt die Stadt nach eigenen Angaben unter anderem neun Regenüberlaufbecken, acht Stauraumkanäle, elf Pumpwerke und 21 Regenrückhaltebecken; das rund 200 Kilometer lange Kanalnetz wird regelmäßig inspiziert. Bei heftigem oder lang anhaltendem Regen kann sich der Kanal trotzdem aufstauen. Gefährdet sind dann alle Räume, die unter der Rückstauebene liegen.',
        ),
        p(
          'Gegen diesen Rückstau muss sich nach der Satzung jeder Anschlussnehmer selbst schützen. Die Stadt nennt dafür Rückstauklappen und Rückstauhebeanlagen und empfiehlt, für die konkrete Lösung Fachplaner oder Fachfirmen hinzuzuziehen.',
        ),
        ul([
          'Drainagen dürfen laut Stadt grundsätzlich nicht an die Grundstücksentwässerungsanlage angeschlossen werden.',
          'Ob ein Grundstück bei Hochwasser überflutet werden kann, zeigt der UmweltAtlas Bayern.',
          'Für Fragen zur Hochwasservorsorge verweist die Stadt auf das Wasserwirtschaftsamt Nürnberg.',
        ]),
      ),
    ],
    faqs: [
      faq(
        'Wie oft muss ich in Herzogenaurach meine Abwasserleitungen prüfen lassen?',
        'Nach der Entwässerungssatzung der Stadt Herzogenaurach alle 20 Jahre ab Inbetriebnahme, durch einen fachlich geeigneten Unternehmer. Die Bestätigung über das Ergebnis geht innerhalb von vier Wochen an die Stadt. In Wasserschutzgebieten können abweichende Vorgaben gelten.',
      ),
      faq(
        'Wer ist in Herzogenaurach für die Leitung zwischen Straßenkanal und Kontrollschacht zuständig?',
        'Diesen Grundstücksanschluss stellt nach der Entwässerungssatzung grundsätzlich die Stadt her und unterhält ihn. Ab dem Kontrollschacht in Richtung Haus sind Sie als Eigentümer verantwortlich. Im Einzelfall gibt die Stadtentwässerung Herzogenaurach Auskunft.',
      ),
      faq(
        'Darf ich in Herzogenaurach eine Drainage an den Abwasserkanal anschließen?',
        'Nach den Hinweisen der Stadt ist der Anschluss von Drainagen an die Grundstücksentwässerungsanlage grundsätzlich nicht zulässig. Ein solcher Anschluss kann außerdem dazu führen, dass bei Rückstau Wasser über die Drainage ins Gebäude gelangt.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'rohrreinigung', 'kanalreinigung'],
    postSlugs: [
      'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
      'abfluss-gluckert-oder-stinkt',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Herzogenaurach vom Betrieb bestätigt?',
      '- Lage an der Mittleren Aurach, größte Stadt im Landkreis ERH, Sitz von adidas/Puma/Schaeffler, zwei Tortürme aus dem 13. Jh., Ortsteile Niederndorf/Hauptendorf/Haundorf: de.wikipedia.org/wiki/Herzogenaurach – prüfen.',
      '- Prüfung alle 20 Jahre ab Inbetriebnahme (Misch-/Schmutzwasserkanal), Bestätigung binnen vier Wochen, Wasserschutzgebiete → Schutzgebietsverordnung, Nachprüfung bei erheblichen Mängeln: § 12 Abs. 1 EWS, herzogenaurach.de/fileadmin/user_upload/Content/Satzungen/e-h/ENTWAESSERUNGSSATZ.pdf (Neufassung vom 24.10.2014; auf spätere Änderungen prüfen; geprüft 01.12.2026).',
      '- Grundstücksanschluss = Kanal bis Kontrollschacht (§ 3 Nr. 7), Grundstücksentwässerungsanlage bis einschließlich Kontrollschacht (§ 3 Nr. 8), Stadt stellt Grundstücksanschluss her und unterhält ihn (§ 8 Abs. 1): EWS wie oben.',
      '- Optische Untersuchung ohne Mängel gilt als Dichtheitsnachweis: herzogenaurach.de/stadtraum/natur-umwelt/buerger (geprüft 01.12.2026). ACHTUNG: Diese Seite nennt für Wasserschutzgebiete „alle 5 Jahre“, die EWS verweist nur auf die Schutzgebietsverordnung – Widerspruch mit der Stadt klären; auf der Seite deshalb nur „abweichende Vorgaben“.',
      '- Rückstau-Eigenschutz: § 9 Abs. 5 EWS; Rückstauklappen/Rückstauhebeanlagen, Fachplaner/Fachfirmen, Drainagen grundsätzlich unzulässig: herzogenaurach.de/stadtraum/natur-umwelt/rueckstau.',
      '- 9 Regenüberlaufbecken, 8 Stauraumkanäle, 11 Pumpwerke, 21 Regenrückhaltebecken, ca. 200 km Kanalnetz regelmäßig inspiziert: herzogenaurach.de/stadtraum/natur-umwelt/starkregen.',
      '- UmweltAtlas Bayern und Wasserwirtschaftsamt Nürnberg für Hochwasserfragen: herzogenaurach.de/stadtraum/natur-umwelt/hochwasser.',
      '- Stadtentwässerung als zuständige Stelle: herzogenaurach.de/rathaus/aemter/stadtentwaesserung.',
    ].join('\n'),
  },
  {
    citySlug: 'eckental',
    h1: 'Rohrreinigung Eckental',
    seoTitle: 'Rohrreinigung Eckental – Abfluss, Kanal & Notdienst',
    metaDescription:
      'Rohrreinigung in Eckental: Abfluss oder Kanal verstopft? 24-h-Notdienst in allen Ortsteilen, auch nach Starkregen. Jetzt anrufen!',
    intro: pt(
      p(
        'Eckental ist kein gewachsener Einzelort, sondern ein Markt aus vielen Gemeindeteilen. Er entstand bei der bayerischen Gebietsreform in den 1970er-Jahren, unter anderem aus Eschenau, Eckenhaid, Forth und Brand, und liegt rund 20 Kilometer nordöstlich von Nürnberg im Tal der Schwabach. Seinen Namen hat er vom Eckenbach, der zwischen Forth und Brand in die Schwabach mündet.',
      ),
      p(
        'Weil sich Eckental über so viele Ortsteile verteilt, lohnt bei Abwasserfragen ein genauer Blick darauf, wer wofür zuständig ist. Diese Seite erklärt außerdem, wie der Markt das Regenwasser vom Grundstück berücksichtigt und wo Sie Hochwasserinformationen zur Schwabach finden.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Eckental besteht aus vielen Orten, und wir sind in allen für Sie unterwegs: in Eschenau, Eckenhaid, Forth und Brand ebenso wie in Herpersdorf, Benzendorf oder Oberschöllenbach. Wir machen verstopfte Abflüsse und Rohre wieder frei und spülen Grundleitungen.',
      ),
      p(
        'Geben Sie bei der Anfrage den Gemeindeteil mit an und beschreiben Sie, wo das Wasser steht: im Waschbecken, im Bodenablauf oder im Hof. Tritt das Problem vor allem bei Regen auf, ist auch das ein nützlicher Hinweis.',
      ),
    ),
    sections: [
      section(
        'Markt Eckental und zwei Abwasserverbände: wer wofür zuständig ist',
        p(
          'Der Markt Eckental betreibt eine öffentliche Entwässerungseinrichtung und erhebt dafür Beiträge und Gebühren nach einer eigenen Beitrags- und Gebührensatzung. Ansprechpartner ist die Gemeindeverwaltung im Rathaus in Eschenau. Zugleich ist der Markt laut BayernPortal Mitglied im Zweckverband zur Abwasserbeseitigung Obere Schwabach mit Sitz in Igensdorf, zu dem auch Gräfenberg, Igensdorf, Neunkirchen am Brand und Weißenohe gehören.',
        ),
        p(
          'Dieser Verband ist in Eckental für Forth, Frohnhof und den Raum Herpersdorf da. Nach einem Projektsteckbrief des Bayerischen Umweltministeriums von 2016 betreibt er eine Kläranlage und 21 Mischwasserbehandlungsanlagen. Eckenhaid, Eschenau, Brand und Unterschöllenbach liegen dagegen an den Kanälen des Abwasserverbands Schwabachtal. Wohnen Sie in einem kleineren Ort oder möchten Sie wissen, welche Vorgaben für Ihr Grundstück gelten, fragen Sie am besten direkt beim Markt nach.',
        ),
        p(
          'Für die Leitungen auf dem eigenen Grundstück sind in Bayern in der Regel die Eigentümer verantwortlich, gleich wer den Kanal in der Straße betreibt. Dort setzen Abflussreinigung und Rohrreinigung an.',
        ),
      ),
      section(
        'Regenwasser in Eckental: Gebühr, Hofabläufe und Schwabach',
        p(
          'Für das Niederschlagswasser, das von einem Grundstück in die Entwässerungseinrichtung gelangt, erhebt der Markt Eckental eine eigene Gebühr. Maßgeblich ist laut Satzung eine reduzierte Grundstücksfläche: die Fläche des Grundstücks, multipliziert mit einem Gebietsabflussbeiwert zwischen 0,2 und 0,9, der je nach Zone in einer Karte festgelegt ist. Weicht die tatsächlich angeschlossene befestigte Fläche um mindestens 20 Prozent oder 200 Quadratmeter ab, sieht die Satzung einen Nachweis mit Planskizze vor. Einzelheiten und Fristen klären Sie mit dem Markt.',
        ),
        p(
          'Ganz praktisch sammeln Regenfallrohre, Dachrinnen und Hofeinläufe mit der Zeit Laub, Sand und Moos. Ist ein solcher Ablauf zugesetzt, steht das Wasser bei kräftigem Regen auf Terrasse oder Einfahrt oder läuft an der Hauswand entlang. Eine Reinigung der Regenwasserleitungen bis zum Anschluss beugt Feuchteschäden vor.',
        ),
        p(
          'Für die Schwabach hat das Bayerische Landesamt für Umwelt Hochwassergefahrenkarten veröffentlicht; zwei Kartenblätter nennen ausdrücklich Eckental. Ob Ihr Grundstück in einer Gefahrenfläche liegt, sehen Sie im UmweltAtlas Bayern.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Eckental für Abwasser und Kanal zuständig?',
        'Der Markt Eckental betreibt die öffentliche Entwässerungseinrichtung; Ansprechpartner ist die Gemeindeverwaltung im Rathaus Eschenau. Das Abwasser übernehmen zwei Verbände: der Abwasserverband Schwabachtal, zum Beispiel für Eschenau und Eckenhaid, und der Zweckverband Obere Schwabach, zum Beispiel für Forth.',
      ),
      faq(
        'Wie berücksichtigt der Markt Eckental das Regenwasser bei der Abwassergebühr?',
        'Nach der Gebührensatzung zählt eine reduzierte Grundstücksfläche, also die Grundstücksfläche mal Gebietsabflussbeiwert der jeweiligen Zone. Wer eine deutlich abweichende angeschlossene Fläche nachweisen will, klärt das Verfahren mit dem Markt Eckental.',
      ),
      faq(
        'Wo sehe ich, ob mein Grundstück in Eckental bei Hochwasser der Schwabach betroffen sein kann?',
        'Das Bayerische Landesamt für Umwelt stellt Hochwassergefahrenkarten für die Schwabach bereit, die auch Eckental abdecken. Aktuelle Flächen und Angaben zu einzelnen Grundstücken zeigt der Online-Kartendienst UmweltAtlas Bayern.',
      ),
    ],
    serviceSlugs: ['abflussreinigung', 'rohrreinigung', 'kanalreinigung'],
    postSlugs: [
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'rohrverstopfung-haeufige-ursachen-und-vorbeugung',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Eckental vom Betrieb bestätigt?',
      '- Entstehung 1972 (Brand 1978) aus Eschenau, Eckenhaid, Forth, Brand u. a.; ca. 20 km nordöstlich von Nürnberg; Name vom Eckenbach, der zwischen Forth und Brand in die Schwabach mündet: de.wikipedia.org/wiki/Eckental – prüfen.',
      '- Markt erhebt Beiträge/Gebühren für seine Entwässerungseinrichtung (BGS-EWS vom 27.07.2011, 3. Änderung vom 27.09.2023), Gemeindeverwaltung im Rathaus Eschenau, Rathausplatz 1: eckental.de/wp-content/uploads/2026/05/Beitrags-und-Gebuehrensatzungzur-Entwaesserungssatzung-BGS-EWS-des-Marktes-Eckental.pdf (geprüft 01.12.2026).',
      '- Niederschlagswassergebühr nach reduzierter Grundstücksfläche, Gebietsabflussbeiwert 0,2–0,9 (Zonen I–VI) laut Karte, Nachweis bei Abweichung ≥ 20 % oder ≥ 200 m² per Planskizze, Antragsfristen: § 10a BGS-EWS (s. o.). Gebührensätze bewusst nicht genannt.',
      '- Die Entwässerungssatzung (EWS) des Marktes selbst war auf eckental.de nicht verlinkt; eckental.de/abwasser-kanal/ war „im Aufbau“ (01.12.2026). Grenze Grundstücksanschluss/Kontrollschacht daher NICHT genannt.',
      '- Mitglied im Zweckverband zur Abwasserbeseitigung Obere Schwabach (Sitz Igensdorf; Mitglieder Eckental, Gräfenberg, Igensdorf, Neunkirchen a.Brand, Weißenohe): bayernportal.de/dokumente/behoerde/3407727090109.',
      '- Kläranlage und 21 Mischwasserbehandlungsanlagen des Verbands: stmuv.bayern.de/themen/wasserwirtschaft/abwasser/innovationspreis/2016/doc/steckbrief_schwabach.pdf (Stand 2016 – kann veraltet sein).',
      '- NICHT verifiziert: welche Gemeindeteile an welche Kläranlage angeschlossen sind (Wasserrechtsunterlagen des Landratsamts ERH zu Eschenau und Forth waren nicht mehr abrufbar, HTTP 404) – beim Markt erfragen.',
      '- HWGK Schwabach, Blätter K02 und K03 mit „Kommune: … Eckental …“, Datenstand 16.05.2025: lfu.bayern.de/gdi/download/karte/HWGK_ETW_242382_SWABA1_K02.pdf und …_K03.pdf.',
      '- Hinweise zu Regenfallrohren und Hofeinläufen: allgemeine Fachaussage ohne Ortsbezug.',
    ].join('\n'),
  },
  {
    citySlug: 'forchheim',
    h1: 'Rohrreinigung Forchheim',
    seoTitle: 'Rohrreinigung Forchheim – 24-h-Notdienst, WC & Kanal',
    metaDescription:
      'Rohrreinigung in Forchheim: WC oder Abfluss verstopft? 24-h-Notdienst. Wir entfernen Urinstein und Kalk aus hartem Wasser. Jetzt anrufen!',
    intro: pt(
      p(
        'Forchheim ist Große Kreisstadt und Sitz des gleichnamigen Landkreises in Oberfranken. Regnitz, Wiesent und Main-Donau-Kanal prägen die Lage der Stadt, die als Eingangstor zur Fränkischen Schweiz gilt. Zur Altstadt mit Kaiserpfalz und Fachwerkhäusern am Rathausplatz kommen Stadtteile wie Buckenhofen, Burk, Kersbach, Reuth, Serlbach und Sigritzau.',
      ),
      p(
        'Beim Abwasser hat Forchheim eine Besonderheit: Zuständig ist nicht die Stadtverwaltung selbst, sondern ein eigenes Kommunalunternehmen der Stadtwerke. Hier lesen Sie, was dessen Satzung für Hauseigentümer regelt, wie Sie das Haus gegen Rückstau sichern und warum die Stadtwerke vor Ratten in der Kanalisation warnen.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'In Forchheim helfen wir bei verstopften Rohren, reinigen Grundleitungen und führen Kamerauntersuchungen durch. Wir kommen in die Altstadt und in alle Stadtteile, ob Buckenhofen, Burk, Kersbach, Reuth, Serlbach oder Sigritzau.',
      ),
      p(
        'Nennen Sie uns kurz den Stadtteil, die betroffenen Abläufe und ob es auf dem Grundstück einen Kontrollschacht gibt. Haben Sie Ratten in der Nähe eines Schachts oder Ablaufs bemerkt, sagen Sie das bitte ebenfalls: Es kann auf eine beschädigte Leitung hinweisen.',
      ),
    ),
    sections: [
      section(
        'Hausanschluss und Kontrollschacht nach der Forchheimer Entwässerungssatzung',
        p(
          'Das Abwasser im Stadtgebiet beseitigt das Stadtwerke Forchheim Kommunalunternehmen, eine 2006 errichtete Anstalt des öffentlichen Rechts der Stadt, die einen früheren städtischen Eigenbetrieb abgelöst hat. Nach eigenen Angaben betreibt es ein Kanalnetz von rund 180 Kilometern und die Kläranlage auf der Schleuseninsel. Für Eigentümer maßgeblich ist seine Entwässerungssatzung, die seit dem 1. Januar 2024 gilt.',
        ),
        p(
          'Danach reicht der Grundstücksanschluss vom Kanal bis zum Kontrollschacht. Nur der Teil im öffentlichen Straßengrund gehört zur öffentlichen Einrichtung; den übrigen Teil stellt der Grundstückseigentümer her und unterhält ihn. Der Kontrollschacht ist unmittelbar, höchstens jedoch 2,0 Meter hinter der Grundstücksgrenze zu errichten. Wer Leitungen außerhalb des Gebäudes oder unterhalb der Rückstauebene neu baut oder ändert, braucht eine Genehmigung des Kommunalunternehmens.',
        ),
        p(
          'Private Anschlüsse und Leitungen, die an Misch- oder Schmutzwasserkanäle angeschlossen sind, müssen laut Satzung alle 20 Jahre ab Inbetriebnahme auf Mängelfreiheit geprüft werden. Wo die Abwasserleitungen verlaufen, können Sie über die Planauskunft der Stadtwerke erfragen, die ausdrücklich auch Abwasserleitungen umfasst.',
        ),
      ),
      section(
        'Rückstau und Ratten: Hinweise der Stadtwerke Forchheim',
        p(
          'In einem Flyer zum Rückstau erklären die Stadtwerke, dass ein Kanal bei Starkregen nicht unbegrenzt Wasser aufnehmen kann. Nach der Satzung muss sich jeder Anschlussnehmer selbst gegen Rückstau schützen; für Schäden im Grundstücksbereich übernimmt das Kommunalunternehmen keine Haftung. Als sicherste Lösung nennen die Stadtwerke eine Abwasserhebeanlage mit Rückstauschleife, unter bestimmten Voraussetzungen genügt ein Rückstauverschluss.',
        ),
        p(
          'Ein zweiter Flyer betrifft Ratten: Kanalinspektionen und Meldungen aus der Bevölkerung zeigen demnach, dass die Rattenpopulation in der Region deutlich zugenommen hat. Die Stadtwerke legen jährlich rund 2.500 Giftköder in der Kanalisation aus und bitten, keine Abfälle über Toilette oder Straßenablauf zu entsorgen. Laut Flyer können Nest- und Wühlarbeiten der Tiere auch Kanalschäden verursachen; zum Schutz des Hauses werden unter anderem Manschetten und Rückstauklappen für Rohrleitungen genannt.',
        ),
        p(
          'Für Eigentümer heißt das: Undichte Muffen, offene Reinigungsöffnungen oder beschädigte Grundleitungen sollten nicht lange unbemerkt bleiben. Eine Kamerainspektion zeigt, wo eine Leitung defekt ist.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer betreibt in Forchheim Kanalnetz und Kläranlage?',
        'Das Stadtwerke Forchheim Kommunalunternehmen, eine Anstalt des öffentlichen Rechts der Stadt Forchheim. Es beseitigt neben dem Abwasser aus dem Stadtgebiet auch das Abwasser der Zweckverbände Kirchehrenbach-Weilersbach und Pinzberg.',
      ),
      faq(
        'Wo muss in Forchheim der Kontrollschacht auf dem Grundstück liegen?',
        'Laut Entwässerungssatzung der Stadtwerke Forchheim unmittelbar, höchstens jedoch 2,0 Meter hinter der Grundstücksgrenze. Bei Druck- oder Unterdruckentwässerung gilt das nicht, wenn Kontrolle und Wartung über den Sammel- oder Hausanschlussschacht möglich sind.',
      ),
      faq(
        'Was kann ich in Forchheim gegen Ratten aus dem Kanal tun?',
        'Die Stadtwerke Forchheim empfehlen vor allem, keine Abfälle über Toilette oder Straßenablauf zu entsorgen und Tonnen geschlossen zu halten. Rohrleitungen lassen sich mit Manschetten und Rückstauklappen abschotten; bei Befall auf dem Grundstück raten die Stadtwerke zu einer Fachfirma.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalinspektion', 'kanalreinigung'],
    postSlugs: [
      'abfluss-verstopft-was-koennen-sie-selbst-tun',
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Forchheim vom Betrieb bestätigt?',
      '- Große Kreisstadt, Kreissitz, Regnitz/Wiesent/Main-Donau-Kanal, „Eingangstor zur Fränkischen Schweiz“, Kaiserpfalz, Fachwerk am Rathausplatz, Stadtteile Buckenhofen/Burk/Kersbach/Reuth/Serlbach/Sigritzau: de.wikipedia.org/wiki/Forchheim – prüfen.',
      '- Kommunalunternehmen als AöR, errichtet 30.11.2006, umgewandelter Eigenbetrieb, Abwasser Stadtgebiet + Zweckverbände Kirchehrenbach-Weilersbach und Pinzberg: Beteiligungsbericht 2026 der Stadt, forchheim.de/fileadmin/user_upload/Rathaus_und_Service/Stadtverwaltung/Städtische_Beteiligungen/Beteiligungsberichte/Beteiligungsbericht_2026.pdf (geprüft 01.12.2026). Name des früheren Eigenbetriebs nicht selbst belegt, daher nicht genannt.',
      '- Kanalnetz ca. 180 km, Kläranlage auf der Schleuseninsel: stadtwerke-forchheim.de/fuer-forchheim/abwasser/.',
      '- EWS vom 30.11.2023, in Kraft 01.01.2024: Grundstücksanschluss Kanal bis Kontrollschacht (§ 3 Nr. 7), nur Teil im Straßengrund öffentlich (§ 1 Abs. 3), übriger Teil durch Eigentümer (§ 8 Abs. 1), Kontrollschacht höchstens 2,0 m hinter der Grenze, Ausnahme Druck-/Unterdruckentwässerung (§ 9 Abs. 3), Rückstau-Eigenschutz (§ 9 Abs. 5), Genehmigungspflicht außerhalb von Gebäuden und unterhalb der Rückstauebene (§ 10 Abs. 1), Prüfung alle 20 Jahre (§ 12 Abs. 1): stadtwerke-forchheim.de/fileadmin/Downloads/Downloads/Abwasser/Entwaesserungssatzung_ab_01.01.2024.pdf.',
      '- Planauskunft umfasst Abwasserleitungen: stadtwerke-forchheim.de/service-kontakt/planauskunft/.',
      '- Rückstau-Flyer 2025 (Hebeanlage mit Rückstauschleife als sicherste Lösung, Rückstauverschluss unter Voraussetzungen nach DIN EN 12056-4, keine Haftung im Grundstücksbereich): stadtwerke-forchheim.de/fileadmin/Downloads/Downloads/Abwasser/Flyer_Rueckstau_2025.pdf.',
      '- Ratten-Flyer (Zunahme der Population, ca. 2.500 Giftköder pro Jahr, Kanalschäden durch Nest-/Wühlarbeiten, Manschetten/Rückstauklappen, Fachfirma empfohlen): stadtwerke-forchheim.de/fileadmin/Downloads/Informationsflyer_Ratten.pdf – Flyer undatiert, Aktualität prüfen.',
    ].join('\n'),
  },
  {
    citySlug: 'hoechstadt-an-der-aisch',
    h1: 'Rohrreinigung Höchstadt an der Aisch',
    seoTitle: 'Rohrreinigung Höchstadt an der Aisch – 24-h-Notdienst',
    metaDescription:
      'Rohrreinigung in Höchstadt an der Aisch: Abfluss oder Kanal verstopft? 24-h-Notdienst, bei Kalk ebenso wie nach Starkregen. Jetzt anrufen!',
    intro: pt(
      p(
        'Höchstadt an der Aisch liegt am Rand des Steigerwalds zwischen Erlangen und Bamberg und war bis zur Gebietsreform 1972 Kreisstadt. Über die Aisch führt eine Steinbrücke, die bereits 1391 erwähnt wird, und das Barockschloss ließen die Bamberger Fürstbischöfe errichten. Südlich der Kernstadt bestimmen Weiher die Landschaft, bekannt für den Aischgründer Spiegelkarpfen.',
      ),
      p(
        'Neben der Kernstadt gehören nach Angaben der Stadt 23 weitere Ortsteile zu Höchstadt, darunter Etzelskirchen, Medbach und Zentbechhofen. Diese Seite zeigt, wie die städtische Entwässerungssatzung die Verantwortung zwischen Stadt und Eigentümern aufteilt und welche Rolle die Aisch für Keller und Grundstücke spielt.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Auch Höchstadt an der Aisch fahren wir an, mitsamt Etzelskirchen, Medbach, Zentbechhofen, Sterpersdorf und den übrigen Ortsteilen. Unsere Arbeit umfasst verstopfte Abflüsse, die Reinigung von Rohren und Kamerabilder aus dem Inneren der Leitung.',
      ),
      p(
        'Liegt Ihr Grundstück nahe an der Aisch, erwähnen Sie bitte, ob der Keller bei Hochwasser schon einmal betroffen war. Eingeschwemmter Schlamm kann eine Leitung verengen, auch wenn das Wasser längst abgelaufen ist.',
      ),
    ),
    sections: [
      section(
        'Bis zur Grundstücksgrenze: die Höchstadter Entwässerungssatzung',
        p(
          'In Höchstadt betreibt die Stadt die öffentliche Entwässerungseinrichtung selbst; maßgeblich ist die Entwässerungssatzung vom 1. Juli 2022. Sie zieht die Grenze klar: Der Grundstücksanschluss, also die Leitung vom öffentlichen Kanal bis zur Grenze zwischen privatem Grundstück und öffentlichem Grund, gehört zur städtischen Einrichtung und wird von der Stadt hergestellt und unterhalten.',
        ),
        p(
          'Alles auf dem Grundstück ist Sache der Eigentümer, einschließlich des Kontrollschachts, der am Ende der privaten Anlage zu errichten ist. Diese Anlage muss nach der Satzung alle 20 Jahre ab Inbetriebnahme von einem fachlich geeigneten Unternehmer auf Mängelfreiheit geprüft werden. Bei erheblichen Mängeln ist innerhalb von sechs Monaten eine Nachprüfung vorgesehen, und die Bestätigungen gehen an die Stadt.',
        ),
        p(
          'Sitzt eine Verstopfung zwischen Haus und Kontrollschacht, liegt sie deshalb in der Regel in Ihrem Verantwortungsbereich. Ist der Kontrollschacht frei und staut sich das Wasser erst dahinter, sollten Sie die Stadt informieren.',
        ),
      ),
      section(
        'Aisch, Rückstau und Ortsteile in Höchstadt',
        p(
          'Die Aisch fließt mitten durch das Stadtgebiet. Das Bayerische Landesamt für Umwelt hat für sie Hochwassergefahrenkarten veröffentlicht, und mehrere Kartenblätter nennen ausdrücklich Höchstadt an der Aisch. Dort und im UmweltAtlas Bayern sehen Sie, welche Flächen bei häufigen, hundertjährlichen und extremen Hochwassern überflutet werden können.',
        ),
        p(
          'Hochwasser des Flusses und Rückstau aus dem Kanal sind verschiedene Gefahren. Gegen Rückstau muss sich nach der Höchstadter Satzung jeder Anschlussnehmer selbst schützen. Wer im Keller Bodenablauf, Dusche oder Waschmaschinenanschluss nutzt, sollte prüfen lassen, ob eine funktionierende Rückstausicherung vorhanden ist.',
        ),
        p(
          'In den Ortsteilen lohnt ein Blick auf die Art der Entwässerung: Wird Schmutzwasser nicht zu einer Sammelkläranlage geführt, verlangt die Satzung eine eigene Abwasserbehandlungsanlage, etwa eine Kleinkläranlage. Ob das für Ihr Anwesen zutrifft, kann Ihnen die Stadtverwaltung sagen. Die städtische Kläranlage liegt am Medbacher Weg.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Bis wohin ist in Höchstadt an der Aisch die Stadt für den Kanalanschluss zuständig?',
        'Bis zur Grenze Ihres Grundstücks zum öffentlichen Grund. Den Grundstücksanschluss vom Kanal bis dorthin stellt die Stadt nach ihrer Entwässerungssatzung her und unterhält ihn; ab der Grenze, einschließlich Kontrollschacht, sind Sie verantwortlich.',
      ),
      faq(
        'Wie oft müssen private Abwasserleitungen in Höchstadt geprüft werden?',
        'Die Entwässerungssatzung der Stadt Höchstadt sieht eine Prüfung alle 20 Jahre ab Inbetriebnahme vor, durchgeführt von einem fachlich geeigneten Unternehmer. Festgestellte Mängel sind unverzüglich zu beseitigen, die Bestätigungen erhält die Stadt.',
      ),
      faq(
        'Wo finde ich Hochwasserkarten für die Aisch in Höchstadt?',
        'Beim Bayerischen Landesamt für Umwelt, das Hochwassergefahrenkarten für die Aisch veröffentlicht hat, und im Kartendienst UmweltAtlas Bayern. Dort lassen sich auch einzelne Grundstücke in Höchstadt nachsehen.',
      ),
    ],
    serviceSlugs: ['rohrreinigung', 'kanalinspektion', 'abflussreinigung'],
    postSlugs: ['wasser-kommt-aus-dem-abfluss-hoch-rueckstau', 'wurzeln-im-abwasserrohr', 'was-kostet-eine-professionelle-rohrreinigung'],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Höchstadt an der Aisch vom Betrieb bestätigt?',
      '- Rand des Steigerwalds zwischen Erlangen und Bamberg, Kreisstadt bis 1972, Steinbrücke über die Aisch 1391 erwähnt, Barockschloss der Bamberger Fürstbischöfe, Weiher/Aischgründer Spiegelkarpfen: de.wikipedia.org/wiki/Höchstadt_an_der_Aisch – prüfen.',
      '- 23 weitere Ortsteile neben der Kernstadt (u. a. Etzelskirchen, Medbach, Zentbechhofen): hoechstadt.de/willkommen/lernen-sie-uns-kennen/gemeindeteile (geprüft 01.12.2026; Wikipedia nennt 25 Gemeindeteile inkl. Kernstadt).',
      '- EWS vom 01.07.2022: Stadt betreibt Einrichtung (§ 1 Abs. 1), Grundstücksanschlüsse gehören dazu (§ 1 Abs. 3), Grundstücksanschluss = öffentlicher Kanal bis Grundstücksgrenze (§ 3 Nr. 7), Grundstücksentwässerungsanlage einschließlich Kontrollschacht (§ 3 Nr. 8), Stadt stellt her/unterhält (§ 8 Abs. 1), Abwasserbehandlungsanlage ohne Sammelkläranlage (§ 9 Abs. 1), Kontrollschacht am Ende der Anlage (§ 9 Abs. 3), Rückstau-Eigenschutz (§ 9 Abs. 5), Prüfung alle 20 Jahre, Nachprüfung binnen sechs Monaten, Vorlage bei der Stadt (§ 12 Abs. 1): hoechstadt.de/fileadmin/Dateien_Website_Hoechstadt/Buergerservice_Politik/Buergerservice/Satzungen_Verordungen/3_Entwaesserungssatzung_EWS-Hoechstadt-2022.pdf.',
      '- Kläranlage Höchstadt, Medbacher Weg 12: hoechstadt.de/buergerservice-politik/ver-und-entsorgung/wasser-und-abwasser.',
      '- HWGK Aisch, Blätter K02, K03 und K04 mit „Kommune: … Höchstadt a.d.Aisch …“, Szenarien HQhäufig/HQ100/HQextrem, Datenstand 13.05.2025: lfu.bayern.de/gdi/download/karte/HWGK_ETW_2428_AISCH1_K02.pdf (…_K03, …_K04).',
      '- NICHT verifiziert: ob und welche Ortsteile Kleinkläranlagen haben – auf der Seite nur als Satzungsregel formuliert.',
    ].join('\n'),
  },
  {
    citySlug: 'bamberg',
    h1: 'Rohrreinigung Bamberg',
    seoTitle: 'Rohrreinigung Bamberg – Notdienst & Kanalinspektion',
    metaDescription:
      'Rohrreinigung in Bamberg: Abfluss oder Kanal verstopft? 24-h-Notdienst. Reinigung und Kamera auch für alte Leitungen im Altbau. Jetzt anrufen!',
    intro: pt(
      p(
        'Bamberg ist kreisfreie Stadt in Oberfranken und seit 1993 UNESCO-Welterbe. Dazu gehören die drei historischen Stadtbezirke Berg-, Insel- und Gärtnerstadt, deren Straßenverlauf bis heute mittelalterliche Merkmale zeigt; nach Angaben der Deutschen UNESCO-Kommission stehen über 1.000 Häuser unter Denkmalschutz. Die Regnitz teilt sich in der Stadt in zwei Arme, der rechte ist zum Main-Donau-Kanal ausgebaut.',
      ),
      p(
        'Für Abwasserleitungen in alten Häusern heißt das: Arbeiten müssen oft Rücksicht auf historische Bausubstanz nehmen. Außerdem gilt in Bamberg eine Regel, die viele Eigentümer überrascht – der Hausanschluss unter der Straße gehört nicht zur städtischen Einrichtung. Beides erklären wir auf dieser Seite.',
      ),
    ),
    localServiceInfo: pt(
      p(
        'Auch in Bamberg übernehmen wir Rohrreinigung, Kanalreinigung und Kamerainspektion. Das gilt für Häuser auf der Insel und im Berggebiet genauso wie für Gaustadt, die Gartenstadt oder Wildensorg.',
      ),
      p(
        'Steht Ihr Haus unter Denkmalschutz, erwähnen Sie das bitte gleich. Dann lässt sich vorab klären, über welche vorhandenen Öffnungen die Leitung erreichbar ist. Gut zu wissen ist außerdem, ob zwischen Haus und Straßenkanal ein Kontrollschacht liegt.',
      ),
    ),
    sections: [
      section(
        'Leitungen in der Bamberger Welterbe-Altstadt',
        p(
          'In historischen Gebäuden liegen Grundleitungen häufig unter alten Kellerböden oder führen durch Mauerwerk, das selbst Teil des Denkmals ist. Spülen und Befahren mit der Kamera lassen diese Substanz unberührt. Anders bei Reparaturen: Maßnahmen, die ein Baudenkmal verändern, benötigen nach dem Bayerischen Denkmalschutzgesetz in der Regel eine Erlaubnis der Unteren Denkmalschutzbehörde, und das ist in einer kreisfreien Stadt wie Bamberg die Stadt selbst. Stimmen Sie geplante Eingriffe deshalb frühzeitig dort ab.',
        ),
        p(
          'Eine Regel der Bamberger Entwässerungssatzung passt gut zur dichten Altstadtbebauung: Grundsätzlich ist am Ende der privaten Anlage auf Privatgrund je Grundstücksanschluss ein Kontrollschacht mit mindestens 1,0 Meter Innendurchmesser vorgeschrieben. Steht ein Haus direkt an der Grundstücksgrenze, sind stattdessen Kontrollöffnungen im Gebäude vorzusehen. Über diese Öffnungen werden die Leitungen später gereinigt und geprüft; es lohnt sich zu wissen, wo sie liegen, und sie frei zu halten.',
        ),
      ),
      section(
        'In Bamberg reicht die Verantwortung bis zum Straßenkanal',
        p(
          'Nach der Entwässerungssatzung der Stadt Bamberg gehören die Grundstücksanschlüsse ausdrücklich nicht zur öffentlichen Entwässerungseinrichtung. Der Anschluss reicht vom Kanal bis zum Kontrollschacht und endet erst mit der Einführung in den öffentlichen Kanal. Hergestellt, erneuert und unterhalten wird er vom Grundstückseigentümer; die Stadt kann sich die Ausführung im Einzelfall auf Kosten des Eigentümers vorbehalten.',
        ),
        p(
          'Praktisch bedeutet das: Auch ein Schaden oder eine Verstopfung in der Leitung unter Gehweg und Fahrbahn kann in Ihren Verantwortungsbereich fallen. Die Satzung verlangt zudem, Anschlüsse und private Leitungen alle 20 Jahre ab Inbetriebnahme prüfen zu lassen und die Bestätigung innerhalb eines Monats bei der Stadt vorzulegen. Gegen Rückstau müssen Sie sich selbst schützen; als Rückstauebene gilt die Straßenoberkante an der Anschlussstelle, sofern nicht im Einzelfall eine andere Ebene festgesetzt ist.',
        ),
        p(
          'Ansprechpartner ist die Abteilung Entwässerung bei Bamberg Service, einem Eigenbetrieb der Stadt Bamberg. Sie kümmert sich um Reinigung und Wartung der öffentlichen Kanäle, prüft Entwässerungsanträge vor neuen Anschlüssen und stellt Unterlagen zur Dichtheitsprüfung bereit.',
        ),
      ),
    ],
    faqs: [
      faq(
        'Wer ist in Bamberg für die Abwasserleitung unter der Straße zuständig?',
        'Nach der Bamberger Entwässerungssatzung der Grundstückseigentümer: Der Grundstücksanschluss gehört nicht zur öffentlichen Einrichtung und endet erst an der Einmündung in den öffentlichen Kanal. Im Zweifel hilft die Abteilung Entwässerung bei Bamberg Service weiter.',
      ),
      faq(
        'Brauche ich für eine Leitungssanierung in einem Bamberger Baudenkmal eine Erlaubnis?',
        'Maßnahmen, die ein Baudenkmal verändern, sind nach dem Bayerischen Denkmalschutzgesetz in der Regel erlaubnispflichtig. Sprechen Sie eine Sanierung vorab mit der Unteren Denkmalschutzbehörde der Stadt Bamberg ab; eine reine Reinigung greift nicht in die Substanz ein.',
      ),
      faq(
        'Was gilt in Bamberg, wenn das Haus direkt an der Grundstücksgrenze steht?',
        'Dann verlangt die Entwässerungssatzung statt eines Kontrollschachts auf Privatgrund Kontrollöffnungen im Gebäude. Über sie werden die Leitungen später gereinigt und geprüft, deshalb sollten sie dauerhaft zugänglich bleiben.',
      ),
    ],
    serviceSlugs: ['kanalinspektion', 'rohrreinigung', 'kanalreinigung'],
    postSlugs: [
      'wasser-kommt-aus-dem-abfluss-hoch-rueckstau',
      'wann-ist-eine-kanalinspektion-sinnvoll',
      'was-kostet-eine-professionelle-rohrreinigung',
    ],
    nearbySlugs: [],
    status: 'in_review',
    reviewNotes: [
      'Vor Freigabe bestätigen:',
      '- Einsatzgebiet Bamberg vom Betrieb bestätigt?',
      '- Welterbe seit 1993, Berg-/Insel-/Gärtnerstadt, mittelalterliche Merkmale im Straßenverlauf, „über 1000 Häuser stehen unter Denkmalschutz“: unesco.de/kultur-und-natur/welterbe/welterbe-deutschland/altstadt-von-bamberg (geprüft 01.12.2026).',
      '- Kreisfreie Stadt in Oberfranken, Regnitz in zwei Armen, rechter Arm zum Main-Donau-Kanal ausgebaut: de.wikipedia.org/wiki/Bamberg – prüfen.',
      '- EWS vom 16.05.2014, zuletzt geändert durch Satzung vom 28.01.2022: Grundstücksanschlüsse nicht Teil der Einrichtung (§ 1 Abs. 4), Grundstücksanschluss Kanal bis Kontrollschacht, „enden mit der Einführung in den öffentlichen Kanal“ (§ 3 Nr. 9), Eigentümer stellt her/unterhält, Vorbehalt der Stadt auf Kosten des Eigentümers (§ 9 Abs. 1), Kontrollschacht auf Privatgrund mind. 1,0 m Innendurchmesser bzw. Kontrollöffnungen bei Grenzbebauung (§ 10 Abs. 3), Rückstau/Rückstauebene (§ 10 Abs. 5), Prüfung alle 20 Jahre, Bestätigung binnen einem Monat (§ 14 Abs. 1): stadt.bamberg.de/media/custom/332_52_1.PDF.',
      '- Bamberg Service als Eigenbetrieb, Abteilung Entwässerung (Margaretendamm 40), Reinigung/Wartung der Kanäle, Prüfung von Entwässerungsanträgen, Unterlagen zur Dichtheitsprüfung: stadt.bamberg.de/Entwässerung und Unterseite Grundstücksentwässerung (Formular „Dichtheitsprüfung mit Wasser“, Merkblatt zur Prüfungs- und Nachweispflicht).',
      '- Untere Denkmalschutzbehörde bei Landkreisen, kreisfreien Städten und Großen Kreisstädten; Erlaubnispflicht für Veränderungen an Baudenkmälern (Art. 6 BayDSchG): bayernportal.de/dokumente/leistung/82442934325 – allgemeine Aussage, keine Rechtsberatung.',
      '- Aussage zu Grundleitungen unter alten Kellerböden/durch Mauerwerk: allgemeine Aussage ohne Bamberg-spezifischen Beleg.',
    ].join('\n'),
  },
]
