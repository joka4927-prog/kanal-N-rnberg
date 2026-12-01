import { callout, h2, h3, p, pt, ul, type Block } from './pt'

export interface PageSeed {
  slug: string
  title: string
  kind: 'company' | 'contact' | 'legal'
  intro?: string
  body: Block[]
  seoTitle: string
  metaDescription: string
}

export const pages: PageSeed[] = [
  {
    slug: 'ueber-uns',
    title: 'Über uns',
    kind: 'company',
    intro:
      'Diese Website soll Menschen im Großraum Nürnberg helfen, bei Problemen mit Rohren, Abflüssen und Kanälen schnell die richtige Unterstützung zu finden – mit verständlichen Informationen und ehrlichen Angaben.',
    seoTitle: 'Über uns – Rohrreinigung im Großraum Nürnberg',
    metaDescription:
      'Wer hinter dieser Website steht, wie Anfragen bearbeitet werden und warum wir nur bestätigte Angaben zu Einsatzgebieten und Leistungen veröffentlichen.',
    body: pt(
      h2('Worum es uns geht'),
      p(
        'Eine verstopfte Leitung ist ärgerlich genug. Noch ärgerlicher ist es, wenn man in der Not an einen Anbieter gerät, der mit unklaren Preisen oder falschen Versprechen arbeitet. Diese Website verfolgt deshalb einen einfachen Grundsatz: Wir veröffentlichen nur Angaben, die stimmen – zu Leistungen, Einsatzgebieten, Erreichbarkeit und Kosten.',
      ),
      p(
        'Im Ratgeber erklären wir, was Sie bei einer Verstopfung selbst tun können und wann eine Fachfirma nötig ist. Auf den Leistungsseiten beschreiben wir, welche Verfahren es gibt und wofür sie geeignet sind.',
      ),
      h2('Wie Ihre Anfrage bearbeitet wird'),
      p(
        'Wenn Sie anrufen oder das Rückrufformular nutzen, wird zuerst geklärt, worum es geht und ob Ihr Einsatzort im Einsatzgebiet liegt. Danach besprechen wir das voraussichtliche Vorgehen und wie die Kosten berechnet werden. Erst wenn Sie einverstanden sind, wird ein Termin vereinbart.',
      ),
      h2('Angaben zum Unternehmen'),
      p(
        'Die Angaben zum Unternehmen hinter dieser Website – Firmenname, Anschrift, Ansprechpartner und ob die Arbeiten selbst ausgeführt oder an Fachbetriebe vermittelt werden – werden derzeit abschließend festgelegt. Sie erscheinen hier und im Impressum, sobald sie feststehen.',
      ),
      callout(
        'tip',
        'Hinweis zum Stand dieser Seite',
        'Diese Seite ist eine Vorschau. Sie enthält bewusst keine Angaben zu Firmengeschichte, Mitarbeiterzahl oder Auszeichnungen, solange diese nicht bestätigt sind.',
      ),
      h2('Einsatzgebiet'),
      p(
        'Geplant ist ein Einsatzgebiet rund um Nürnberg, unter anderem mit Fürth, Erlangen, Schwabach und Zirndorf. Für jeden Ort geben wir auf der Seite „Einsatzgebiete“ an, ob er bereits bestätigt ist. Orte, die noch nicht bestätigt sind, bewerben wir nicht als bedient.',
      ),
    ),
  },
  {
    slug: 'kontakt',
    title: 'Kontakt',
    kind: 'contact',
    intro:
      'Rufen Sie an oder fordern Sie einen Rückruf an. Je genauer Sie Ihr Anliegen beschreiben, desto besser kann die Situation eingeschätzt werden.',
    seoTitle: 'Kontakt – Rückruf anfordern',
    metaDescription:
      'Kontakt für Rohrreinigung, Abflussreinigung und Kanalinspektion im Großraum Nürnberg: Rückruf anfordern und erfahren, welche Angaben hilfreich sind.',
    body: pt(
      h2('Diese Angaben helfen bei der Einschätzung'),
      ul([
        'Ort oder Postleitzahl des Einsatzortes',
        'Welche Abläufe betroffen sind – einer oder mehrere?',
        'Seit wann das Problem besteht und ob Wasser ausgetreten ist',
        'Ob bereits chemische Reiniger verwendet wurden',
        'Ob es eine Revisionsöffnung oder einen Kontrollschacht gibt',
      ]),
      h2('Bei akutem Rückstau'),
      p(
        'Wenn Abwasser im Keller austritt, nutzen Sie bis zur Klärung möglichst kein Wasser mehr im Haus. Hinweise zu Sofortmaßnahmen finden Sie im Ratgeber.',
      ),
    ),
  },
  {
    slug: 'impressum',
    title: 'Impressum',
    kind: 'legal',
    intro:
      'Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG). Vorlage – vor Veröffentlichung vollständig ausfüllen und rechtlich prüfen lassen.',
    seoTitle: 'Impressum',
    metaDescription: 'Impressum mit den gesetzlich vorgeschriebenen Angaben zum Anbieter dieser Website gemäß § 5 DDG.',
    body: pt(
      h2('Diensteanbieter'),
      p('[FIRMENNAME]'),
      p('[RECHTSFORM]'),
      p('[ANSCHRIFT: STRASSE UND HAUSNUMMER, PLZ ORT]'),
      h2('Vertreten durch'),
      p('[VERTRETUNGSBERECHTIGTE PERSON]'),
      h2('Kontakt'),
      p('Telefon: [TELEFONNUMMER]'),
      p('E-Mail: [E-MAIL-ADRESSE]'),
      h2('Registereintrag'),
      p('Registergericht und Registernummer: [REGISTERGERICHT/NUMMER]'),
      h2('Umsatzsteuer-Identifikationsnummer'),
      p('Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: [UST-IDNR]'),
      h2('Berufsrechtliche Angaben'),
      p(
        '[ANGABEN ZUR HANDWERKSKAMMER UND BERUFSBEZEICHNUNG, FALLS ZUTREFFEND] – Nur ausfüllen, wenn der Betreiber selbst als Handwerksbetrieb tätig ist. Bei einer Vermittlung an Fachbetriebe ist hier zusätzlich klarzustellen, wer die Arbeiten ausführt.',
      ),
      h2('Verantwortlich für den Inhalt'),
      p('[NAME UND ANSCHRIFT DER FÜR DEN INHALT VERANTWORTLICHEN PERSON, § 18 ABS. 2 MSTV, FALLS ERFORDERLICH]'),
      h2('Verbraucherstreitbeilegung'),
      p(
        'Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. [VOR FREIGABE PRÜFEN: Diese Aussage muss der tatsächlichen Haltung des Unternehmens entsprechen.]',
      ),
    ),
  },
  {
    slug: 'datenschutz',
    title: 'Datenschutzerklärung',
    kind: 'legal',
    intro:
      'Vorlage – diese Datenschutzerklärung beschreibt den technisch geplanten Aufbau der Website. Sie muss vor der Veröffentlichung vervollständigt und rechtlich geprüft werden.',
    seoTitle: 'Datenschutzerklärung',
    metaDescription:
      'Informationen zur Verarbeitung personenbezogener Daten auf dieser Website: Hosting, Kontaktformular, Schutz vor Missbrauch, Karte und Ihre Rechte.',
    body: pt(
      h2('1. Verantwortlicher'),
      p(
        'Verantwortlich für die Datenverarbeitung auf dieser Website ist: [FIRMENNAME], [ANSCHRIFT], E-Mail: [E-MAIL-ADRESSE], Telefon: [TELEFONNUMMER].',
      ),
      p('[FALLS BESTELLT: KONTAKTDATEN DES DATENSCHUTZBEAUFTRAGTEN]'),
      h2('2. Hosting und Server-Protokolle'),
      p(
        'Diese Website wird als statische Website über die Infrastruktur der Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA) ausgeliefert. Beim Aufruf der Website verarbeitet Cloudflare technisch notwendige Daten wie IP-Adresse, Datum und Uhrzeit des Abrufs, aufgerufene Seite, Browser und Betriebssystem, um die Website auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren und stabilen Bereitstellung (Art. 6 Abs. 1 lit. f DSGVO).',
      ),
      p(
        'Cloudflare ist unter dem EU-US Data Privacy Framework zertifiziert; ergänzend bestehen Standardvertragsklauseln. Mit Cloudflare besteht ein Vertrag zur Auftragsverarbeitung. [VOR FREIGABE PRÜFEN: Vertrag, Zertifizierungsstatus und Speicherdauer der Protokolle.]',
      ),
      h2('3. Kontaktformular und Rückrufanfragen'),
      p(
        'Wenn Sie das Rückrufformular nutzen, verarbeiten wir die von Ihnen eingegebenen Daten: Name, Telefonnummer, optional E-Mail-Adresse, Ort oder Postleitzahl, Art des Problems und Ihre Nachricht. Wir nutzen diese Daten ausschließlich, um Ihre Anfrage zu bearbeiten und Sie zurückzurufen. Rechtsgrundlage ist die Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage (Art. 6 Abs. 1 lit. b DSGVO).',
      ),
      p(
        'Die Anfrage wird an eine Schnittstelle übermittelt, die ebenfalls auf der Infrastruktur von Cloudflare betrieben wird, und dort in einer Datenbank (Cloudflare D1) gespeichert. Ihre IP-Adresse wird nicht im Klartext, sondern nur als verschlüsselter Prüfwert (Hash) gespeichert, um Missbrauch zu erkennen.',
      ),
      p(
        'Über eingegangene Anfragen werden wir per E-Mail benachrichtigt. Für den Versand nutzen wir den Dienst Resend (Resend, Inc., USA). Dabei werden die Inhalte Ihrer Anfrage an Resend übermittelt. Die Übermittlung in die USA erfolgt auf Grundlage des EU-US Data Privacy Framework beziehungsweise von Standardvertragsklauseln. [VOR FREIGABE PRÜFEN: Auftragsverarbeitungsvertrag und Zertifizierung von Resend.]',
      ),
      p(
        '[FALLS ZUTREFFEND: Werden die Arbeiten von einem Partnerbetrieb ausgeführt, geben wir die für den Einsatz nötigen Angaben an diesen Betrieb weiter. Name des Partnerbetriebs bzw. Kategorien von Empfängern hier angeben.]',
      ),
      h3('Speicherdauer'),
      p(
        'Anfragen werden nach 180 Tagen automatisch gelöscht, sofern sie nicht für einen erteilten Auftrag oder aufgrund gesetzlicher Aufbewahrungspflichten länger benötigt werden.',
      ),
      h2('4. Schutz vor Missbrauch (Cloudflare Turnstile)'),
      p(
        'Um das Formular vor automatisierten Anfragen zu schützen, setzen wir Cloudflare Turnstile ein. Dabei werden technische Merkmale Ihres Browsers und Ihre IP-Adresse an Cloudflare übermittelt und ausgewertet. Der Dienst wird erst geladen, wenn Sie das Formular verwenden. Rechtsgrundlage ist unser berechtigtes Interesse an der Abwehr von Missbrauch (Art. 6 Abs. 1 lit. f DSGVO). [VOR FREIGABE PRÜFEN: Einwilligungserfordernis nach § 25 TDDDG bewerten.]',
      ),
      h2('5. Karte (OpenStreetMap)'),
      p(
        'Auf einzelnen Seiten können Sie eine Karte einblenden. Die Karte wird erst geladen, nachdem Sie auf „Karte laden“ geklickt haben. Erst dann wird eine Verbindung zu den Servern der OpenStreetMap Foundation (St John’s Innovation Centre, Cowley Road, Cambridge, CB4 0WS, Vereinigtes Königreich) hergestellt und Ihre IP-Adresse übermittelt. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Ihre Auswahl können Sie jederzeit über „Cookie- und Inhaltseinstellungen“ im Fußbereich der Website widerrufen.',
      ),
      h2('6. Schriftarten'),
      p(
        'Die auf dieser Website verwendeten Schriftarten werden von unserem eigenen Server geladen. Es findet keine Verbindung zu Google Fonts oder anderen Schriftanbietern statt.',
      ),
      h2('7. Cookies, Analyse und Tracking'),
      p(
        'Wir setzen keine Analyse- oder Marketing-Dienste und keine Tracking-Cookies ein. Ihre Auswahl zu externen Inhalten (etwa der Karte) speichern wir im lokalen Speicher Ihres Browsers; diese Information verlässt Ihr Gerät nicht.',
      ),
      h2('8. Ihre Rechte'),
      p('Sie haben im Rahmen der gesetzlichen Vorgaben das Recht auf:'),
      ul([
        'Auskunft über die zu Ihrer Person gespeicherten Daten (Art. 15 DSGVO)',
        'Berichtigung unrichtiger Daten (Art. 16 DSGVO)',
        'Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO)',
        'Datenübertragbarkeit (Art. 20 DSGVO)',
        'Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO)',
        'Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)',
      ]),
      p(
        'Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren. Für nicht-öffentliche Stellen in Bayern ist das Bayerische Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach, zuständig.',
      ),
      h2('9. Stand'),
      p('Stand: [DATUM]. Diese Erklärung wird angepasst, wenn sich die Website oder die eingesetzten Dienste ändern.'),
    ),
  },
]
