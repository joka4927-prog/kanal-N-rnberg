import type { PageSeed } from './pages'
import { h2, h3, p, pt, ul } from './pt'

/**
 * Legal pages of Kanalreinigung Zentrale. Since 2026-12-09 all three follow the owner's other site
 * (Impressum cards, Datenschutz and AGB in its order), adapted to this site's facts; the owner asked
 * to leave out everything else. Laws read on gesetze-im-internet.de on 2026-12-04: § 5 DDG,
 * §§ 312g, 356 BGB, § 147 AO. The withdrawal instruction and form follow the official wording
 * (Anlage 1 and 2 zu Art. 246a EGBGB). A lawyer has to review all three before
 * `legalReviewCompleted` is set.
 */
// Operator (owner, 2026-12-10): Zentral Rohr & Kanalreinigung, Katzwanger Straße 150, 90461 Nürnberg –
// the data of the new Impressum, also for Datenschutz and AGB („update them too“). Replaces MEDIA MARKETING
// LIMITED, London (2026-12-09). The address first given (Innerer Laufer Platz 3) is the city's
// Ordnungsamt/Gewerbeamt and is never used.
const COMPANY = 'Zentral Rohr & Kanalreinigung'
const ADDRESS = 'Katzwanger Straße 150, 90461 Nürnberg, Deutschland'
const EMAIL = 'kontakt@kanalreinigung-zentrale.de'
// Written exactly as the owner gave it (2026-12-10: „start with 49 exactly how i wrote“; number since
// 2026-12-17: „+49 911 9289694“, everywhere – before +49203 7090 7342).
const PHONE = '[+49 911 9289694](tel:+499119289694)'
const PROVIDER = COMPANY
const PROVIDER_ADDRESS = 'Katzwanger Straße 150\n90461 Nürnberg\nDeutschland'
const MANAGER = 'Johan Nowak'

export const legalPages: PageSeed[] = [
  {
    slug: 'impressum',
    title: 'Impressum',
    kind: 'legal',
    seoTitle: 'Impressum',
    metaDescription: 'Impressum von Kanalreinigung Zentrale: Anbieter, Registereintrag und Kontakt gemäß § 5 DDG.',
    // Plain text in one column with the data the owner sent on 2026-12-10 („make it simple … this right
    // data“; replaces the cards and the MEDIA MARKETING LIMITED entries of 2026-12-09). Not taken over from
    // that paste: the website www.professionelle-kanalreinigung.de (the owner's Frankfurt site, its own
    // Impressum names another company) → this site's domain.
    // „Zertifizierungen und behördliche Genehmigungen“: left out at first (no certificate of this business
    // was known, a Berlin authority does not fit a Nürnberg business, the numbers are not found online);
    // added on the owner's renewed instruction the same day. Typo fixed: „Senatsentwicklung“ → „Senatsverwaltung“.
    // The owner has to check name, authority and numbers against the certificate (the authority has had a
    // different name since 2016).
    // „Anschrift wie oben“ under „Verantwortlich für den Inhalt“ was removed at the owner's request
    // (2026-12-10); § 18 Abs. 2 MStV asks for name and address – the lawyer checks it. Lawyer review pending.
    body: pt(
      p(`**${PROVIDER}**\n${PROVIDER_ADDRESS}`),
      h2('Kontakt'),
      p(`Telefon: ${PHONE} (24-Stunden-Notdienst)\nE-Mail: [${EMAIL}](mailto:${EMAIL})\nWeb: www.kanalreinigung-zentrale.de`),
      h2('Geschäftsführer'),
      p(MANAGER),
      h2('Handelsregister'),
      p('Registergericht: Amtsgericht Nürnberg'),
      h2('Verantwortlich für den Inhalt'),
      p(MANAGER),
      h2('Verbraucherstreitbeilegung'),
      p(`Die ${PROVIDER} nimmt nicht an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teil (§§ 36, 37 VSBG).`),
      h2('Zertifizierungen und behördliche Genehmigungen'),
      p('Zertifizierter Entsorgungsfachbetrieb'),
      p('Mitglied der Entsorgergemeinschaft Abfall Berlin-Brandenburg e.V.'),
      p('Zuständige Aufsichtsbehörde:\nSenatsverwaltung für Stadtentwicklung und Umwelt\nBrückenstraße 6\n10179 Berlin'),
      p('Zertifikat-Nr.: 0220473 EB\nBeförderer-Nr.: PT2000069'),
      h2('Datenschutz'),
      p('Weitere Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer [Datenschutzerklärung](/datenschutz/).'),
      h2('Haftungsausschluss'),
      h3('Haftung für Inhalte'),
      p(
        'Für eigene Inhalte dieser Website gelten die allgemeinen gesetzlichen Vorschriften. Eine allgemeine Verpflichtung zur Überwachung fremder Informationen besteht nicht. Gesetzliche Verpflichtungen zur Entfernung oder Sperrung rechtswidriger Inhalte bleiben bestehen. Werden konkrete Rechtsverletzungen bekannt, werden die betroffenen Inhalte entfernt.',
      ),
      h3('Haftung für Links'),
      p(
        'Diese Website enthält Verweise auf externe Internetseiten. Für deren Inhalte sind die jeweiligen Betreiber verantwortlich. Eine fortlaufende Überprüfung externer Inhalte ohne konkrete Hinweise auf Rechtsverletzungen erfolgt nicht. Bei Bekanntwerden rechtswidriger Inhalte werden entsprechende Verlinkungen entfernt.',
      ),
      h3('Urheberrecht'),
      p(
        'Die auf dieser Website veröffentlichten Inhalte und Werke unterliegen dem deutschen Urheberrecht. Eine Nutzung außerhalb der gesetzlich zulässigen Grenzen bedarf der Zustimmung des jeweiligen Rechteinhabers. Rechte Dritter werden berücksichtigt. Bei Bekanntwerden von Urheberrechtsverletzungen werden die entsprechenden Inhalte entfernt.',
      ),
      h2('Copyrights'),
      p(`Quellverweis: e-recht24.de\n© 2026 ${PROVIDER} – All Rights Reserved`),
    ),
  },
  {
    slug: 'datenschutz',
    title: 'Datenschutzerklärung',
    kind: 'legal',
    intro:
      'Welche Daten wir verarbeiten, wenn Sie diese Website besuchen, uns anrufen oder einen Rückruf anfordern, und welche Rechte Sie haben.',
    seoTitle: 'Datenschutzerklärung',
    metaDescription:
      'Datenschutzerklärung von Kanalreinigung Zentrale: Hosting, Bilder, Anrufe und Rückrufformular, Karte, Statistik und Ihre Rechte.',
    // Order and wording follow the owner's other privacy policy (2026-12-09), adapted to this site
    // (checked in the code that day): images from cdn.sanity.io, OpenStreetMap after consent (choice in
    // localStorage), callback form stored in Cloudflare D1 with an IP hash, deleted after 180 days,
    // honeypot + fill time + Turnstile, Resend for notifications. Not taken over: the Frankfurt office,
    // the mailbox provider (not known yet), partner companies (own staff do all jobs), Google Maps.
    // 2026-12-10 (Phase 3 §2/§14): section 7 „Statistik“ replaces the claim that the site uses no
    // analytics. Variant B of docs/legal/datenschutz-statistik.md: phone-click counter and Cloudflare Web
    // Analytics load only after consent (components/layout/Statistics.astro). Publish it only together
    // with the statistics go-live; until then the Cloudflare dashboard must not inject the beacon.
    // Facts: Cloudflare docs of 2026-12-10 (reports/phase3-2026-12-10/research/cf-web-analytics.md),
    // lead-api migration 0002 (day, path, placement, count; 400 days). Lawyer review pending.
    body: pt(
      h2('1. Verantwortlicher'),
      p('Verantwortlich für die Datenverarbeitung auf dieser Website (Kanalreinigung Zentrale) ist:'),
      p(`**${COMPANY}**`),
      ul([`**Anschrift:** ${ADDRESS}`, `**Telefon:** ${PHONE}`, `**E-Mail:** [${EMAIL}](mailto:${EMAIL})`]),
      h2('2. Das Wichtigste in Kürze'),
      ul([
        'Werbedienste und Cookies für Analyse oder Werbung setzen wir nicht ein. Statistiken erheben wir nur, wenn Sie zustimmen (Abschnitt 7).',
        'Schriftarten werden von unserem eigenen Server geladen, nicht von Google.',
        'Eine Karte von OpenStreetMap wird erst geladen, wenn Sie zustimmen.',
        'Personenbezogene Daten verarbeiten wir nur, um die Website bereitzustellen und Ihre Anfragen zu beantworten.',
      ]),
      h2('3. Hosting und Server-Protokolle'),
      p(
        'Unsere Website läuft bei Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA. Cloudflare betreibt ein weltweites Netz von Rechenzentren; die Seiten werden in der Regel aus einem Rechenzentrum in Ihrer Nähe ausgeliefert. Wenn Sie eine Seite aufrufen, verarbeitet Cloudflare technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, übertragene Datenmenge, Browser und Betriebssystem sowie gegebenenfalls die zuvor besuchte Seite.',
      ),
      p(
        'Das ist nötig, um die Website sicher und stabil auszuliefern. Rechtsgrundlage ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO). Cloudflare verarbeitet diese Daten in unserem Auftrag (Art. 28 DSGVO). Weil Cloudflare ein US-Unternehmen ist, können Daten in die USA übermittelt werden. Grundlage dafür ist das EU-US Data Privacy Framework, soweit der Anbieter zertifiziert ist, sonst die Standardvertragsklauseln der EU-Kommission (Art. 46 DSGVO).',
      ),
      h2('4. Bilder'),
      p(
        'Die meisten Bilder auf dieser Website werden vom Bilder-Server unseres Redaktionssystems Sanity geladen (Sanity AS, Norwegen, und Sanity Inc., USA). Dabei erhält Sanity Ihre IP-Adresse. Sanity protokolliert sie zum Schutz vor Missbrauch und bewahrt diese Protokolle nur begrenzte Zeit auf.',
      ),
      p(
        'Rechtsgrundlage ist unser berechtigtes Interesse an einer schnellen und sicheren Auslieferung der Bilder (Art. 6 Abs. 1 lit. f DSGVO). Sanity verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO). Für Übermittlungen in die USA gilt das EU-US Data Privacy Framework, soweit der Anbieter zertifiziert ist, sonst die Standardvertragsklauseln der EU-Kommission.',
      ),
      h2('5. Rückrufformular, E-Mail und Telefon'),
      p(
        'Wenn Sie uns anrufen oder eine E-Mail schreiben, verarbeiten wir die Angaben aus diesem Kontakt: Ihre Kontaktdaten, den Einsatzort und Ihre Schilderung des Problems. Im Rückrufformular fragen wir nur ab, was wir für den Rückruf brauchen: Name und Telefonnummer, Ort oder Postleitzahl des Einsatzes und die Art des Problems, freiwillig Ihre E-Mail-Adresse und eine kurze Beschreibung.',
      ),
      p(
        'Wir nutzen diese Daten nur, um Ihre Anfrage zu bearbeiten, einen Einsatz zu planen und den Auftrag abzurechnen. Rechtsgrundlage ist die Anbahnung oder Durchführung eines Vertrags (Art. 6 Abs. 1 lit. b DSGVO), bei allgemeinen Fragen unser berechtigtes Interesse, Anfragen zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Rechnungen und Geschäftsbriefe bewahren wir auf, weil das Gesetz es verlangt (Art. 6 Abs. 1 lit. c DSGVO).',
      ),
      p('So wird eine Anfrage über das Formular verarbeitet:'),
      ul([
        'Unser Server bei Cloudflare (siehe Abschnitt 3) prüft sie und speichert sie in einer Datenbank bei Cloudflare, zusammen mit Zeitpunkt und Seite des Absendens. Ihre IP-Adresse speichern wir nicht im Klartext, sondern nur als Prüfwert (Hash), um Missbrauch zu erkennen.',
        'Über neue Anfragen werden wir per E-Mail benachrichtigt. Den Versand übernimmt in unserem Auftrag Resend (Plus Five Five, Inc., San Francisco, USA); für die Übermittlung in die USA gilt dasselbe wie in Abschnitt 3.',
        'Zum Schutz vor Spam nutzen wir ein unsichtbares Feld, eine Zeitprüfung und Cloudflare Turnstile. Turnstile prüft technische Merkmale Ihres Browsers und Ihre IP-Adresse und lädt erst, wenn Sie in das Formular klicken. Rechtsgrundlage ist unser berechtigtes Interesse an einem funktionierenden Formular (Art. 6 Abs. 1 lit. f DSGVO).',
      ]),
      p(
        'Anfragen aus dem Formular werden nach 180 Tagen automatisch gelöscht, wenn kein Auftrag daraus entsteht. Geschäftsbriefe bewahren wir sechs Jahre auf, Rechnungen und andere Buchungsbelege acht Jahre (§ 147 Abgabenordnung, § 257 Handelsgesetzbuch).',
      ),
      p(
        'Sie müssen uns keine Daten angeben. Ohne Telefonnummer und Einsatzort können wir Sie aber nicht zurückrufen und keinen Einsatz planen. Entscheidungen, die allein ein Computer trifft, gibt es bei uns nicht (Art. 22 DSGVO).',
      ),
      h2('6. Karte (OpenStreetMap)'),
      p(
        'Auf einigen Seiten können Sie eine Karte von OpenStreetMap anzeigen lassen (OpenStreetMap Foundation, St John’s Innovation Centre, Cowley Road, Cambridge, CB4 0WS, Vereinigtes Königreich). Die Karte wird erst geladen, wenn Sie zustimmen. Dann überträgt Ihr Browser Daten an die OpenStreetMap Foundation, unter anderem Ihre IP-Adresse. Für das Vereinigte Königreich besteht ein Angemessenheitsbeschluss der EU-Kommission.',
      ),
      p(
        'Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Ihre Auswahl merkt sich Ihr Browser im lokalen Speicher, damit wir Sie nicht jedes Mal fragen; diese Information bleibt auf Ihrem Gerät (§ 25 Abs. 2 Nr. 2 TDDDG). Sie können die Einwilligung jederzeit über „Datenschutz-Einstellungen“ am Ende jeder Seite widerrufen.',
      ),
      h2('7. Statistik (nur mit Ihrer Einwilligung)'),
      p(
        'Wenn Sie unter „Datenschutz-Einstellungen“ der Statistik zustimmen, messen wir, wie unsere Website genutzt wird. Ohne Ihre Zustimmung wird dafür nichts geladen und nichts gesendet. Wir nutzen zwei Verfahren.',
      ),
      h3('Zähler für Klicks auf unsere Telefonnummer'),
      p(
        'Klicken Sie auf eine unserer Telefonnummern, sendet Ihr Browser an unseren Server bei Cloudflare (siehe Abschnitt 3), auf welcher Seite und an welcher Stelle der Seite Sie geklickt haben, zum Beispiel in der Kopfzeile oder in der Kontaktkarte. Gespeichert werden nur der Tag, die Seite, die Stelle und die Zahl der Klicks, ohne Cookie und ohne Kennung. Ob danach ein Anruf zustande kam, erfahren wir daraus nicht.',
      ),
      p(
        'Um Missbrauch zu begrenzen, prüft unser Server anhand eines Prüfwerts (Hash) Ihrer IP-Adresse, ob von derselben Verbindung auffällig oft geklickt wird. Weder die IP-Adresse noch der Prüfwert werden in unserer Datenbank gespeichert. Die Tageszahlen löschen wir nach 400 Tagen.',
      ),
      h3('Cloudflare Web Analytics'),
      p(
        'Außerdem lädt Ihr Browser nach Ihrer Zustimmung ein kleines Programm (Skript) von Cloudflare, Inc. (Anschrift siehe Abschnitt 3) von static.cloudflareinsights.com. Es zeigt uns in zusammengefasster Form, wie oft unsere Seiten aufgerufen werden, von welchen Websites Besucher kommen und wie schnell die Seiten laden. Angaben zu einzelnen Besuchern sehen wir nicht. Wenn eine Seite geladen ist und wenn Sie sie verlassen, sendet das Skript diese Angaben an Cloudflare:',
      ),
      ul([
        'die Adresse der aufgerufenen und der vorher besuchten Seite, jeweils ohne Zusätze nach „?“ oder „#“',
        'Ladezeiten und Messwerte zur Darstellung der Seite, dabei auch, welches Seitenelement langsam geladen oder verschoben wurde',
        'die Art des Aufrufs (zum Beispiel Link oder Neuladen) und bei einer langsamen Bedienung, ob sie mit Maus, Finger oder Tastatur erfolgte',
        'Browser und Betriebssystem mit Versionsnummer',
        'die Speichernutzung des Browsers, falls der Browser sie mitteilt',
        'eine Zufallskennung, die nur für diesen einen Seitenaufruf gilt',
      ]),
      p(
        'Dabei erhält Cloudflare Ihre IP-Adresse. Nach Angaben von Cloudflare wird sie im nächstgelegenen Rechenzentrum verworfen und nicht gespeichert; gespeichert wird das Land, aus dem der Aufruf kommt. Nach Angaben von Cloudflare setzt das Skript keine Cookies und speichert nichts in Ihrem Browser. Cloudflare bewahrt die einzelnen Messwerte 7 Tage auf, danach nur eine zusammengefasste Stichprobe von etwa 10 Prozent. Wir können die Auswertungen der letzten sechs Monate abrufen.',
      ),
      p(
        'Cloudflare verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO). Die Messwerte können in Rechenzentren außerhalb der EU verarbeitet werden, auch in den USA. Cloudflare ist nach dem EU-US Data Privacy Framework zertifiziert; für die USA besteht damit ein Angemessenheitsbeschluss der EU-Kommission vom 10. Juli 2023. Ergänzend gelten die Standardvertragsklauseln der EU-Kommission (Art. 46 DSGVO).',
      ),
      h3('Rechtsgrundlage und Widerruf'),
      p(
        'Rechtsgrundlage für beide Verfahren ist Ihre Einwilligung (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Sie können sie jederzeit über „Datenschutz-Einstellungen“ am Ende jeder Seite widerrufen. Danach zählen wir keine Klicks mehr, und ab dem nächsten Seitenaufruf wird das Skript von Cloudflare nicht mehr geladen. Der Widerruf ändert nichts daran, dass die Verarbeitung bis dahin rechtmäßig war (Art. 7 Abs. 3 DSGVO). Ihre Auswahl merkt sich Ihr Browser im lokalen Speicher (siehe Abschnitt 6).',
      ),
      h2('8. Verschlüsselung'),
      p('Diese Website wird nur verschlüsselt über HTTPS ausgeliefert. So können Dritte die Daten, die Sie an uns senden, nicht mitlesen.'),
      h2('9. Ihre Rechte'),
      p('Sie haben das Recht auf:'),
      ul([
        'Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)',
        'Berichtigung unrichtiger Daten (Art. 16 DSGVO)',
        'Löschung (Art. 17 DSGVO)',
        'Einschränkung der Verarbeitung (Art. 18 DSGVO)',
        'Datenübertragbarkeit (Art. 20 DSGVO)',
        'Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)',
      ]),
      p(
        '**Widerspruchsrecht: Verarbeiten wir Daten auf Grundlage unseres berechtigten Interesses (Art. 6 Abs. 1 lit. f DSGVO), können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit Widerspruch einlegen (Art. 21 DSGVO).** Wir verarbeiten die Daten dann nicht mehr, außer wir haben zwingende schutzwürdige Gründe oder brauchen sie für Rechtsansprüche.',
      ),
      p(`Schreiben Sie uns dazu einfach an ${EMAIL}.`),
      p(
        'Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO), zum Beispiel bei der Behörde Ihres Bundeslandes. In Bayern ist das für Unternehmen das Bayerische Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach.',
      ),
      h2('10. Stand'),
      p('Stand: Dezember 2026. Wir passen diese Erklärung an, wenn sich die Website oder die Rechtslage ändert.'),
    ),
  },
  {
    slug: 'agb',
    title: 'Allgemeine Geschäftsbedingungen',
    kind: 'legal',
    intro: 'Diese Bedingungen gelten, wenn Sie Kanalreinigung Zentrale mit Arbeiten an Ihren Rohren, Abflüssen oder Kanälen beauftragen.',
    seoTitle: 'Allgemeine Geschäftsbedingungen (AGB)',
    metaDescription:
      'AGB von Kanalreinigung Zentrale: Vertragsschluss, Kosten, Zahlung, Haftung und Ihr Widerrufsrecht bei Rohr- und Kanalreinigung.',
    // Structure of the owner's other AGB (2026-12-09), adapted: own Monteure instead of partner
    // companies, this site's services, the registered office as address (no German office given).
    // Withdrawal instruction and form: official wording (Anlage 1 and 2 zu Art. 246a EGBGB).
    body: pt(
      h2('§ 1 Geltungsbereich'),
      p(
        `Diese Allgemeinen Geschäftsbedingungen gelten für alle Verträge über Leistungen von Kanalreinigung Zentrale, einem Angebot der ${COMPANY} (${ADDRESS}), im Folgenden „wir“, insbesondere Rohrreinigung, Abflussreinigung, Kanalreinigung, Kanalinspektion, Hochdruckspülung, Rohrwartung sowie die Erneuerung von Abwasserrohren.`,
      ),
      p(
        'Sie gelten für Verbraucher (§ 13 BGB) und Unternehmer (§ 14 BGB). Abweichende Bedingungen des Kunden gelten nur, wenn wir ihnen ausdrücklich zustimmen.',
      ),
      h2('§ 2 Anfrage und Vertragsschluss'),
      p(
        'Anfragen über unsere Website, per Telefon oder per E-Mail sind unverbindlich. Ein Vertrag kommt erst zustande, wenn Sie unser Angebot annehmen oder uns mit der Ausführung beauftragen.',
      ),
      p('Die Arbeiten führen unsere eigenen Monteure aus. Ihr Vertragspartner sind in jedem Fall wir.'),
      h2('§ 3 Preise und Kosten'),
      p(
        'Bevor wir mit der Arbeit beginnen, nennen wir Ihnen die Kostenbasis oder erstellen ein Angebot. Stellt sich vor Ort heraus, dass mehr Aufwand nötig ist, informieren wir Sie vorher. Zusätzliche Arbeiten führen wir nur mit Ihrer Zustimmung aus.',
      ),
      p('Preise gegenüber Verbrauchern sind Gesamtpreise einschließlich einer etwaigen Umsatzsteuer.'),
      p(
        'Fallen Kosten für die Anfahrt oder Zuschläge an, zum Beispiel für Einsätze nachts, am Wochenende oder an Feiertagen, nennen wir sie Ihnen vor Beginn der Arbeiten als Teil der Kostenbasis oder des Angebots.',
      ),
      h2('§ 4 Zahlung'),
      p('Die Vergütung ist nach Abschluss der Arbeiten mit der Abnahme fällig (§ 641 BGB). Sie erhalten von uns eine Rechnung.'),
      h2('§ 5 Mitwirkung des Kunden'),
      p(
        'Damit wir die Arbeiten ausführen können, sorgen Sie bitte dafür, dass wir die betroffenen Räume, Abflüsse, Revisionsöffnungen und Schächte erreichen können. Bekannte Besonderheiten der Leitungen, zum Beispiel Lage, Alter, Material, frühere Schäden oder bereits verwendete chemische Rohrreiniger, teilen Sie uns bitte vorher mit.',
      ),
      h2('§ 6 Mängelrechte'),
      p('Es gelten die gesetzlichen Mängelrechte (§§ 633 ff. BGB).'),
      h2('§ 7 Haftung'),
      p(
        'Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei der Verletzung von Leben, Körper oder Gesundheit, nach dem Produkthaftungsgesetz sowie im Umfang einer von uns übernommenen Garantie.',
      ),
      p(
        'Bei leichter Fahrlässigkeit haften wir nur, wenn wir eine wesentliche Vertragspflicht verletzen, also eine Pflicht, deren Erfüllung die ordnungsgemäße Durchführung des Vertrags erst ermöglicht und auf deren Einhaltung Sie regelmäßig vertrauen dürfen. In diesem Fall ist die Haftung auf den vorhersehbaren, vertragstypischen Schaden begrenzt.',
      ),
      p('Diese Regeln gelten auch für unsere Mitarbeiter.'),
      h2('§ 8 Widerrufsrecht für Verbraucher'),
      p(
        'Wenn Sie Verbraucher sind und den Vertrag außerhalb unserer Geschäftsräume (zum Beispiel bei Ihnen vor Ort) oder ausschließlich über Fernkommunikationsmittel (zum Beispiel Telefon oder E-Mail) schließen, steht Ihnen ein Widerrufsrecht nach der folgenden Belehrung zu.',
      ),
      h3('Widerrufsbelehrung'),
      p('**Widerrufsrecht**'),
      p('Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.'),
      p('Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.'),
      p(
        `Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${COMPANY}, Kanalreinigung Zentrale, ${ADDRESS}, Telefon: ${PHONE}, E-Mail: ${EMAIL}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.`,
      ),
      p(
        'Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.',
      ),
      p('**Folgen des Widerrufs**'),
      p(
        'Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.',
      ),
      p(
        'Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen soll, so haben Sie uns einen angemessenen Betrag zu zahlen, der dem Anteil der bis zu dem Zeitpunkt, zu dem Sie uns von der Ausübung des Widerrufsrechts hinsichtlich dieses Vertrags unterrichten, bereits erbrachten Dienstleistungen im Vergleich zum Gesamtumfang der im Vertrag vorgesehenen Dienstleistungen entspricht.',
      ),
      p('**Ende der Widerrufsbelehrung**'),
      h3('Kein Widerrufsrecht bei dringenden Reparaturen, vorzeitiges Erlöschen'),
      p(
        'Ein Widerrufsrecht besteht nicht bei Verträgen, bei denen Sie uns ausdrücklich aufgefordert haben, Sie aufzusuchen, um dringende Reparatur- oder Instandhaltungsarbeiten vorzunehmen (§ 312g Abs. 2 Nr. 11 BGB). Das gilt nicht für weitere Leistungen, die Sie bei diesem Besuch nicht ausdrücklich verlangt haben.',
      ),
      p(
        'Bei Verträgen über Dienstleistungen erlischt das Widerrufsrecht außerdem vorzeitig, wenn die Voraussetzungen des § 356 Abs. 5 BGB erfüllt sind, insbesondere wenn wir die Dienstleistung vollständig erbracht haben und Sie vorher ausdrücklich zugestimmt haben, dass wir vor Ablauf der Widerrufsfrist mit der Ausführung beginnen.',
      ),
      h3('Muster-Widerrufsformular'),
      p('(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)'),
      ul([
        `An ${COMPANY}, Kanalreinigung Zentrale, ${ADDRESS}, E-Mail: ${EMAIL}:`,
        'Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*)',
        'Bestellt am (*)/erhalten am (*)',
        'Name des/der Verbraucher(s)',
        'Anschrift des/der Verbraucher(s)',
        'Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)',
        'Datum',
      ]),
      p('(*) Unzutreffendes streichen.'),
      h2('§ 9 Schlussbestimmungen'),
      p(
        'Es gilt das Recht der Bundesrepublik Deutschland. Gegenüber Verbrauchern gilt diese Rechtswahl nur, soweit ihnen dadurch nicht der Schutz zwingender Vorschriften des Staates entzogen wird, in dem sie ihren gewöhnlichen Aufenthalt haben.',
      ),
      p(
        'Sind Sie Kaufmann, juristische Person des öffentlichen Rechts oder öffentlich-rechtliches Sondervermögen, ist Gerichtsstand unser Geschäftssitz.',
      ),
      p('Stand: Dezember 2026'),
    ),
  },
]
