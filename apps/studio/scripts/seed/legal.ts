import type { PageSeed } from './pages'
import { h2, h3, p, pt, ul } from './pt'

/**
 * Legal pages of Kanalreinigung Zentrale (owner, 2026-12-04: written for this business, not for
 * the agency named in the copyright line). Tokens in brackets are data only the owner has; they
 * keep the production build blocked. Laws read on gesetze-im-internet.de on 2026-12-04: § 5 DDG,
 * § 2 DL-InfoV, §§ 36, 37 VSBG, §§ 312g, 356, 357a, 640, 648, 649 BGB, § 147 AO. The withdrawal
 * instruction and form follow the official wording (Anlage 1 and 2 zu Art. 246a EGBGB).
 * A lawyer has to review all three before `legalReviewCompleted` is set.
 */
const COMPANY = '[FIRMENNAME MIT RECHTSFORM]'
const ADDRESS = '[STRASSE UND HAUSNUMMER, PLZ ORT]'
const EMAIL = '[E-MAIL-ADRESSE]'
const PHONE = '[0151 112 68299](tel:+4915111268299)'
const NO_ARBITRATION =
  'Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'

export const legalPages: PageSeed[] = [
  {
    slug: 'impressum',
    title: 'Impressum',
    kind: 'legal',
    intro: 'Wer hinter Kanalreinigung Zentrale steht und wie Sie uns erreichen. Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG).',
    seoTitle: 'Impressum',
    metaDescription: 'Impressum von Kanalreinigung Zentrale: Anbieter, Kontakt, Registereintrag und weitere Pflichtangaben gemäß § 5 DDG.',
    body: pt(
      h2('Anbieter'),
      p('Kanalreinigung Zentrale ist ein Angebot von:'),
      p(`**${COMPANY}**`),
      p(ADDRESS),
      h2('Vertretungsberechtigt'),
      p('[VOR- UND NACHNAME DER VERTRETUNGSBERECHTIGTEN PERSON]'),
      h2('Kontakt'),
      p(`Telefon: ${PHONE}`),
      p(`E-Mail: ${EMAIL}`),
      h2('Registereintrag'),
      p('Eingetragen im [REGISTER UND REGISTERGERICHT] unter der Nummer [REGISTERNUMMER].'),
      h2('Umsatzsteuer-Identifikationsnummer'),
      p('Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: [UST-IDNR]'),
      h2('Handwerkskammer'),
      p(
        'Die Rohr- und Kanalreinigung gehört nach Anlage B der Handwerksordnung zu den handwerksähnlichen Gewerben. Zuständig ist die [HANDWERKSKAMMER, BEI DER DER BETRIEB EINGETRAGEN IST].',
      ),
      h2('Berufshaftpflichtversicherung'),
      p('[NAME UND ANSCHRIFT DES VERSICHERERS, RÄUMLICHER GELTUNGSBEREICH, FALLS EINE VERSICHERUNG BESTEHT]'),
      h2('Redaktionell verantwortlich'),
      p('Verantwortlich für die Inhalte des Ratgebers gemäß § 18 Abs. 2 Medienstaatsvertrag: [VOR- UND NACHNAME, ANSCHRIFT]'),
      h2('Verbraucherstreitbeilegung'),
      p(NO_ARBITRATION),
      h2('Fotos'),
      p('Urheber, Lizenz und Quelle stehen direkt beim jeweiligen Foto.'),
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
      'So verarbeitet diese Website personenbezogene Daten: Hosting, Kontaktformular, Schutz vor Missbrauch, Karte und Ihre Rechte.',
    body: pt(
      h2('Das Wichtigste in Kürze'),
      ul([
        '**Kein Tracking:** Wir setzen keine Analyse- oder Werbedienste und keine Tracking-Cookies ein.',
        '**Ihre Anfrage:** Was Sie uns am Telefon, per E-Mail oder im Formular mitteilen, nutzen wir nur für Ihr Anliegen.',
        '**Karte:** Die interaktive Karte lädt erst, wenn Sie zustimmen.',
        '**Ihre Rechte:** Sie können jederzeit erfahren, was wir gespeichert haben, und die Löschung verlangen.',
      ]),
      h2('1. Verantwortlicher'),
      p('Verantwortlich für die Datenverarbeitung auf dieser Website und bei Ihren Anfragen an Kanalreinigung Zentrale ist:'),
      p(`${COMPANY}, ${ADDRESS}`),
      p(`Telefon: ${PHONE}, E-Mail: ${EMAIL}`),
      h2('2. Aufruf der Website'),
      p(
        'Diese Website wird über die Server der Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA) ausgeliefert. Wenn Sie eine Seite öffnen, verarbeitet Cloudflare technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser und Betriebssystem.',
      ),
      p(
        'Ohne diese Daten kann die Seite nicht angezeigt und nicht vor Angriffen geschützt werden. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren und stabilen Website (Art. 6 Abs. 1 lit. f DSGVO). Die Verbindung ist mit TLS verschlüsselt.',
      ),
      p('Die Schriftarten liegen auf unserer eigenen Website. Es besteht keine Verbindung zu Google Fonts oder anderen Schriftanbietern.'),
      h2('3. Anruf, E-Mail und Auftrag'),
      p(
        'Wenn Sie uns anrufen oder schreiben, verarbeiten wir Ihre Kontaktdaten, den Einsatzort und Ihre Schilderung des Problems. So können wir Ihre Frage beantworten, einen Einsatz planen und den Auftrag abrechnen.',
      ),
      p(
        'Rechtsgrundlage ist die Anbahnung und Erfüllung eines Vertrags (Art. 6 Abs. 1 lit. b DSGVO). Rechnungen und Geschäftsbriefe bewahren wir auf, weil das Gesetz es verlangt (Art. 6 Abs. 1 lit. c DSGVO).',
      ),
      p(
        '[FALLS ZUTREFFEND: Führt ein Partnerbetrieb die Arbeiten aus, geben wir ihm die Angaben weiter, die er für den Einsatz braucht. Partnerbetrieb oder Art der Betriebe nennen.]',
      ),
      h2('4. Rückrufformular'),
      p('Im Rückrufformular fragen wir nur ab, was wir für den Rückruf brauchen:'),
      ul([
        'Name und Telefonnummer',
        'Ort oder Postleitzahl des Einsatzes und die Art des Problems',
        'freiwillig: E-Mail-Adresse und eine kurze Beschreibung',
      ]),
      p(
        'Mit der Anfrage speichern wir, wann und auf welcher Seite Sie das Formular abgeschickt haben. Ihre IP-Adresse speichern wir nicht im Klartext, sondern nur als Prüfwert (Hash), um Missbrauch zu erkennen.',
      ),
      p(
        'Die Anfrage liegt in einer Datenbank bei Cloudflare. Über neue Anfragen werden wir per E-Mail benachrichtigt; den Versand übernimmt der Dienst Resend (Resend, Inc., USA). Rechtsgrundlage ist die Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b DSGVO), für den Schutz vor Missbrauch unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO).',
      ),
      h2('5. Schutz des Formulars (Cloudflare Turnstile)'),
      p(
        'Damit keine Programme das Formular mit Anfragen überhäufen, nutzen wir Cloudflare Turnstile. Der Dienst prüft technische Merkmale Ihres Browsers und Ihre IP-Adresse. Er lädt erst, wenn Sie in das Formular klicken.',
      ),
      p('Rechtsgrundlage ist unser berechtigtes Interesse an einem funktionierenden Formular (Art. 6 Abs. 1 lit. f DSGVO).'),
      h2('6. Interaktive Karte (OpenStreetMap)'),
      p(
        'Auf einigen Seiten können Sie eine interaktive Karte laden. Erst nach Ihrem Klick entsteht eine Verbindung zu den Servern der OpenStreetMap Foundation (St John’s Innovation Centre, Cowley Road, Cambridge, CB4 0WS, Vereinigtes Königreich), und Ihre IP-Adresse wird dorthin übertragen.',
      ),
      p(
        'Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können sie jederzeit über „Datenschutz-Einstellungen“ am Ende jeder Seite widerrufen. Für das Vereinigte Königreich besteht ein Angemessenheitsbeschluss der EU-Kommission.',
      ),
      h2('7. Links zu anderen Websites'),
      p(
        'Wir verlinken auf Quellen, etwa Städte und Behörden, und auf Google Maps. Diese Anbieter erhalten Daten erst, wenn Sie den Link anklicken. Dann gelten deren Datenschutzhinweise.',
      ),
      h2('8. Cookies und lokaler Speicher'),
      p(
        'Wir setzen keine Cookies für Analyse oder Werbung. Ihre Auswahl zur Karte merkt sich Ihr Browser im lokalen Speicher, damit wir Sie nicht jedes Mal fragen. Diese Information bleibt auf Ihrem Gerät (§ 25 Abs. 2 Nr. 2 TDDDG).',
      ),
      h2('9. Empfänger und Übermittlung in die USA'),
      p(
        'Cloudflare und Resend verarbeiten Daten in unserem Auftrag und nach unseren Weisungen (Art. 28 DSGVO). Dabei können Daten in die USA gelangen. Grundlage dafür ist der Angemessenheitsbeschluss zum EU-US Data Privacy Framework, soweit der Anbieter zertifiziert ist, sonst die Standardvertragsklauseln der EU-Kommission. Wir verkaufen keine Daten.',
      ),
      h2('10. Wie lange wir Daten speichern'),
      ul([
        '**Rückrufanfragen:** Sie werden nach 180 Tagen automatisch gelöscht, wenn kein Auftrag daraus entsteht.',
        '**Geschäftsbriefe:** sechs Jahre (§ 147 Abgabenordnung, § 257 Handelsgesetzbuch)',
        '**Rechnungen und andere Buchungsbelege:** acht Jahre',
      ]),
      h2('11. Ihre Rechte'),
      p('Sie haben das Recht auf:'),
      ul([
        'Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)',
        'Berichtigung falscher Daten (Art. 16 DSGVO)',
        'Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO)',
        'Übertragung Ihrer Daten (Art. 20 DSGVO)',
        'Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)',
      ]),
      p(`Eine kurze Nachricht an ${EMAIL} oder ein Anruf genügt.`),
      h3('Widerspruchsrecht'),
      p(
        '**Verarbeiten wir Daten auf Grundlage unseres berechtigten Interesses, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit Widerspruch einlegen (Art. 21 DSGVO).** Wir verarbeiten die Daten dann nicht mehr, außer wir haben zwingende schutzwürdige Gründe oder brauchen sie für Rechtsansprüche.',
      ),
      h3('Beschwerde'),
      p(
        'Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel dort, wo Sie wohnen oder arbeiten. In Bayern ist das für Unternehmen das Bayerische Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach.',
      ),
      h2('12. Müssen Sie Daten angeben?'),
      p(
        'Nein. Ohne Telefonnummer und Einsatzort können wir Sie aber nicht zurückrufen und keinen Einsatz planen. Entscheidungen, die allein ein Computer trifft, gibt es bei uns nicht (Art. 22 DSGVO).',
      ),
    ),
  },
  {
    slug: 'agb',
    title: 'Allgemeine Geschäftsbedingungen',
    kind: 'legal',
    intro:
      'Diese Bedingungen gelten, wenn Sie Kanalreinigung Zentrale mit der Reinigung, Untersuchung oder Wartung Ihrer Rohre beauftragen.',
    seoTitle: 'Allgemeine Geschäftsbedingungen (AGB)',
    metaDescription:
      'AGB von Kanalreinigung Zentrale: Auftrag, Kosten, Abnahme, Haftung und Ihr Widerrufsrecht bei Rohr- und Kanalreinigung.',
    body: pt(
      h2('1. Geltungsbereich und Vertragspartner'),
      p(
        `Diese Bedingungen gelten für Verträge über die Reinigung, Untersuchung und Wartung von Rohren, Abflüssen und Kanälen. Ihr Vertragspartner ist ${COMPANY}, ${ADDRESS}, Betreiber von Kanalreinigung Zentrale (im Folgenden „wir“).`,
      ),
      p(
        'Verbraucher ist, wer den Auftrag überwiegend für private Zwecke erteilt (§ 13 BGB). Unternehmer ist, wer in Ausübung seiner gewerblichen oder selbstständigen beruflichen Tätigkeit handelt (§ 14 BGB). Gilt ein Absatz nur für eine der beiden Gruppen, steht das dabei.',
      ),
      h2('2. Anfrage und Vertragsschluss'),
      p(
        'Die Angaben auf unserer Website sind noch kein verbindliches Angebot. Mit dem Rückrufformular bitten Sie nur um einen Rückruf. Einen Auftrag erteilen Sie damit nicht.',
      ),
      p(
        'Der Vertrag kommt zustande, wenn wir uns mit Ihnen am Telefon, in Textform oder vor Ort über die Leistung und die Kosten geeinigt haben. Wir beginnen erst, wenn Sie zugestimmt haben.',
      ),
      h2('3. Unsere Leistung'),
      p(
        'Was wir für Sie tun, ergibt sich aus der Vereinbarung mit Ihnen. Ob Spirale, Hochdruck, Fräse oder Kamera passt, entscheiden wir nach der Lage vor Ort und besprechen es mit Ihnen.',
      ),
      p(
        'Zeigt sich, dass eine Leitung beschädigt ist und sich durch Reinigen nicht freimachen lässt, unterbrechen wir die Arbeit, erklären Ihnen den Befund und besprechen das weitere Vorgehen. Zusätzliche Arbeiten führen wir nur aus, wenn Sie sie beauftragen.',
      ),
      p(
        'Wir dürfen geeignete Fachbetriebe einsetzen. Ihr Vertragspartner bleiben wir, und wir stehen für deren Arbeit ein wie für unsere eigene. [VOR FREIGABE ENTSCHEIDEN: Dieser Absatz passt nur, wenn der Betreiber selbst Vertragspartner ist. Bei reiner Vermittlung sind andere Bedingungen nötig.]',
      ),
      h2('4. Termine'),
      p(
        'Können wir einen vereinbarten Termin nicht einhalten, sagen wir Ihnen so früh wie möglich Bescheid. Ihre gesetzlichen Rechte bei Verzögerungen bleiben bestehen.',
      ),
      h2('5. Was wir von Ihnen brauchen'),
      ul([
        '**Zugang:** Abflüsse, Reinigungsöffnungen und Schächte sind erreichbar.',
        '**Wasser und Strom:** Beides steht am Einsatzort zur Verfügung, soweit wir es für die Arbeit brauchen.',
        '**Hinweise:** Sie sagen uns, was Sie über Schäden, frühere Reparaturen und bereits verwendete Rohrreiniger wissen. Chemische Mittel im Rohr können unsere Monteure verletzen.',
        '**Berechtigung:** Sie dürfen den Auftrag erteilen. Wer zur Miete wohnt, klärt Arbeiten an gemeinsamen Leitungen vorher mit dem Vermieter oder der Hausverwaltung.',
      ]),
      p('Fehlt die nötige Mitwirkung, gelten die gesetzlichen Regeln (§§ 642, 643 BGB).'),
      h2('6. Kosten und Zahlung'),
      p(
        'Es gilt die Vergütung, die wir vor Beginn der Arbeiten mit Ihnen vereinbart haben. Preise gegenüber Verbrauchern enthalten die gesetzliche Umsatzsteuer.',
      ),
      p(
        'Haben wir einen Kostenanschlag gemacht und zeichnet sich ab, dass er wesentlich überschritten wird, informieren wir Sie sofort. Sie können den Vertrag dann kündigen. In diesem Fall zahlen Sie nur die bis dahin geleistete Arbeit und die Auslagen, die darin nicht enthalten sind (§§ 645, 649 BGB).',
      ),
      p('Die Vergütung wird mit der Abnahme fällig. Sie erhalten eine Rechnung. [ZAHLUNGSARTEN UND ZAHLUNGSFRIST]'),
      h2('7. Abnahme'),
      p(
        'Nach der Reinigung machen wir mit Ihnen einen Probelauf. Ist die Leistung vertragsgemäß erbracht, nehmen Sie sie ab. Wegen unwesentlicher Mängel dürfen Sie die Abnahme nicht verweigern (§ 640 BGB).',
      ),
      h2('8. Kündigung'),
      p(
        'Sie können den Vertrag jederzeit kündigen, solange die Arbeit nicht abgeschlossen ist. Was Sie dann zahlen, richtet sich nach § 648 BGB: Von der vereinbarten Vergütung ziehen wir ab, was wir durch die Kündigung sparen oder anderweitig verdienen. Das Recht beider Seiten, aus wichtigem Grund zu kündigen, bleibt bestehen (§ 648a BGB).',
      ),
      p('Für eine regelmäßige Wartung gelten die Laufzeit und die Kündigungsfrist aus Ihrem Wartungsvertrag.'),
      h2('9. Mängel'),
      p(
        'Bei Mängeln haben Sie die gesetzlichen Rechte (§§ 633 ff. BGB). Läuft das Wasser nach unserer Arbeit nicht richtig ab, melden Sie sich bitte möglichst bald, damit wir nachsehen und nachbessern können.',
      ),
      p(
        'Kein Mangel unserer Arbeit ist eine neue Verstopfung, die nach der Abnahme durch die Nutzung entsteht oder durch einen Rohrschaden, auf den wir Sie hingewiesen haben.',
      ),
      h2('10. Haftung'),
      p('Wir haften unbeschränkt:'),
      ul([
        'bei Vorsatz und grober Fahrlässigkeit,',
        'bei Verletzung von Leben, Körper oder Gesundheit,',
        'nach dem Produkthaftungsgesetz und soweit wir eine Garantie übernommen oder einen Mangel arglistig verschwiegen haben.',
      ]),
      p(
        'Bei einfacher Fahrlässigkeit haften wir sonst nur, wenn wir eine wesentliche Vertragspflicht verletzen. Das ist eine Pflicht, ohne deren Erfüllung der Auftrag seinen Zweck verfehlt und auf deren Einhaltung Sie sich verlassen dürfen. Unsere Haftung ist dann auf den Schaden begrenzt, der bei einem solchen Auftrag typisch und vorhersehbar ist.',
      ),
      p('Diese Regeln gelten auch für unsere Mitarbeiter und für Betriebe, die wir einsetzen.'),
      h2('11. Widerrufsrecht für Verbraucher'),
      p(
        'Haben Sie den Vertrag am Telefon, per E-Mail oder bei sich zu Hause geschlossen, können Sie ihn als Verbraucher grundsätzlich widerrufen. Für dringende Reparaturen gilt eine Ausnahme, die unten erklärt ist.',
      ),
      h3('Widerrufsbelehrung'),
      p('**Widerrufsrecht**'),
      p('Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.'),
      p('Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.'),
      p(
        `Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${COMPANY}, ${ADDRESS}, Telefon: ${PHONE}, E-Mail: ${EMAIL}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.`,
      ),
      p(
        'Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.',
      ),
      p('**Folgen des Widerrufs**'),
      p(
        'Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.',
      ),
      p(
        'Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen sollen, so haben Sie uns einen angemessenen Betrag zu zahlen, der dem Anteil der bis zu dem Zeitpunkt, zu dem Sie uns von der Ausübung des Widerrufsrechts hinsichtlich dieses Vertrags unterrichten, bereits erbrachten Dienstleistungen im Vergleich zum Gesamtumfang der im Vertrag vorgesehenen Dienstleistungen entspricht.',
      ),
      h3('Wann es kein Widerrufsrecht gibt'),
      p(
        'Haben Sie uns ausdrücklich gebeten, zu Ihnen zu kommen, um dringende Reparatur- oder Instandhaltungsarbeiten auszuführen, besteht für diese Arbeiten kein Widerrufsrecht (§ 312g Abs. 2 Nr. 11 BGB). Für weitere Leistungen, die Sie nicht ausdrücklich verlangt haben, gilt es trotzdem.',
      ),
      p(
        'Außerdem erlischt das Widerrufsrecht, wenn wir die Leistung vollständig erbracht haben, nachdem Sie dem vorzeitigen Beginn ausdrücklich zugestimmt und bestätigt haben, dass Sie diese Folge kennen (§ 356 Abs. 5 BGB).',
      ),
      h3('Muster-Widerrufsformular'),
      p('(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)'),
      ul([
        `An ${COMPANY}, ${ADDRESS}, ${EMAIL}:`,
        'Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*)',
        'Bestellt am (*)/erhalten am (*)',
        'Name des/der Verbraucher(s)',
        'Anschrift des/der Verbraucher(s)',
        'Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)',
        'Datum',
      ]),
      p('(*) Unzutreffendes streichen.'),
      h2('12. Verbraucherstreitbeilegung'),
      p(NO_ARBITRATION),
      h2('13. Recht und Gerichtsstand'),
      p(
        'Es gilt deutsches Recht. Sind Sie Verbraucher und wohnen in einem anderen Staat, bleibt Ihnen der Schutz der dort zwingenden Vorschriften erhalten.',
      ),
      p('Sind Sie Kaufmann, ist [ORT DES FIRMENSITZES] Gerichtsstand für alle Streitigkeiten aus dem Vertrag.'),
      p('Sollte eine dieser Bestimmungen unwirksam sein, gilt an ihrer Stelle das Gesetz. Die übrigen Bestimmungen bleiben wirksam.'),
    ),
  },
]
