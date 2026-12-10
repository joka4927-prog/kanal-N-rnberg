# Datenschutz: Statistik (Cloudflare Web Analytics, Telefon-Klickzähler) – Vorlage für die Rechtsprüfung

Stand 2026-12-10. Für die Anwältin oder den Anwalt, die die Datenschutzerklärung prüfen (`legalReviewCompleted` setzt erst diese Prüfung). Nichts davon ist veröffentlicht. Quellenliste und Zitate: `reports/phase3-2026-12-10/research/cf-web-analytics.md` (nicht im Repository, liegt beim Betreiber).

## 1. Ausgangslage

- **Live heute:** Cloudflare fügt in jede Seite automatisch das Skript `static.cloudflareinsights.com/beacon.min.js` ein (Web Analytics ist im Cloudflare-Konto eingeschaltet). Die veröffentlichte Datenschutzerklärung sagt in Abschnitt 2: „Diese Website setzt keine Analyse-, Tracking- oder Werbedienste ein …“. **Das ist derzeit unzutreffend.**
- **Im Code vorbereitet (nicht aktiv):** ein Schalter „Statistik“ im vorhandenen Dialog „Datenschutz-Einstellungen“. Erst nach Zustimmung (a) zählt die Website Klicks auf die Telefonnummer und (b) lädt sie das Cloudflare-Skript. Ohne Konfiguration (`PUBLIC_CALL_TRACKING_URL`, `PUBLIC_CF_BEACON_TOKEN`) gibt es weder Schalter noch Skript.
- **Sofortmaßnahme ohne Textänderung:** In Cloudflare › Web Analytics › Manage site den Modus auf „Enable with JS Snippet installation“ stellen. Dann fügt Cloudflare nichts mehr ein, und die heutige Aussage „keine Analyse“ stimmt wieder. Erst mit dem Statistik-Start wird Variante B veröffentlicht.

## 2. Was das Cloudflare-Skript überträgt (Prüfung des Skripts Version 2026.10.1 und der Cloudflare-Dokumentation vom 10.12.2026)

- Adresse der Seite und der vorherigen Seite, ohne `?…` und `#…`
- Lade- und Darstellungszeiten, Core Web Vitals mit dem betroffenen Seitenelement (CSS-Selektor, bei Bildern deren Adresse)
- Art der Navigation; bei langsamer Interaktion, ob Maus, Touch oder Tastatur
- Browser, Engine und Betriebssystem mit Version; dazu fragt das Skript aktiv den Client-Hint `platformVersion` ab (hohe Entropie)
- JS-Speicherbelegung, falls der Browser sie meldet
- eine zufällige Kennung pro Seitenaufruf, nur im Arbeitsspeicher
- **Nicht gefunden:** Cookies, localStorage, sessionStorage, IndexedDB, Bildschirm-, Sprach- oder Hardware-Merkmale
- IP-Adresse: laut Cloudflare im nächsten Rechenzentrum verworfen; gespeichert wird das Land
- Aufbewahrung: 7 Tage einzeln, danach Stichprobe von etwa 10 %; Dashboard zeigt 6 Monate; endgültige Löschung der zusammengefassten Daten nicht dokumentiert
- Rolle: Cloudflare als Auftragsverarbeiter über das DPA, das Teil der Self-Serve-Bedingungen ist; Web Analytics wird im DPA nicht eigens genannt
- Drittland: USA; Cloudflare nach EU-US DPF zertifiziert (vor Veröffentlichung auf dataprivacyframework.gov prüfen), SCC als Rückfall; Rechtsmittel C-703/25 P anhängig

## 3. Was der eigene Telefon-Klickzähler verarbeitet (Code, Stand 10.12.2026)

- Der Browser sendet nach Zustimmung beim Klick auf einen `tel:`-Link: Pfad der Seite und Stelle (Kopfzeile, Kontaktkarte, Anrufleiste, Fußzeile, Inhalt). `credentials: omit`, keine Cookies, keine Kennung.
- Der Server (Cloudflare Worker `lead-api`) verwirft Bots per User-Agent, begrenzt die Rate über einen gesalzenen Hash der IP-Adresse (Cloudflare Rate Limiting, Fenster 60 s; der Hash wird nicht in der Datenbank gespeichert) und erhöht in Cloudflare D1 einen Zähler pro Tag (Europe/Berlin), Pfad und Stelle.
- Gespeichert: `day, path, placement, clicks`. Keine IP, kein User-Agent, keine Uhrzeit, keine Kennung. Löschung nach 400 Tagen (täglicher Cron).
- Auswertung: nur zusammengefasst (Bericht per Token-geschütztem Abruf). Ein Klick ist kein Anruf; Anrufe, Anfragen und Aufträge kennt der Zähler nicht.

## 4. Variante B – Einwilligung (empfohlen; so im Seed `apps/studio/scripts/seed/legal.ts`, Abschnitt 7)

Begründung: EDSA-Leitlinien 2/2023 Rn. 33, 50–53, DSK-OH Digitale Dienste Rn. 24, 26, 88–90, BfDI-Rundschreiben 01/2023 und LfDI BW werten Skripte, die Geräteeigenschaften auslesen und senden, als „Zugriff“ im Sinne von § 25 Abs. 1 TDDDG; die DSK hält Reichweitenmessung nicht per se für unbedingt erforderlich. Mit Einwilligung entfällt diese Streitfrage.

Text: siehe Seed, Abschnitt „7. Statistik (nur mit Ihrer Einwilligung)“, außerdem Abschnitt 2, Spiegelstrich 1: „Werbedienste und Cookies für Analyse oder Werbung setzen wir nicht ein. Statistiken erheben wir nur, wenn Sie zustimmen (Abschnitt 7).“ Die Nummern der folgenden Abschnitte verschieben sich um eins (8 Verschlüsselung, 9 Ihre Rechte, 10 Stand).

Erste Ebene im Dialog (bereits im Code, `PrivacySettings.astro`): „Statistik“ mit je einer Zeile für den Zähler („gesendet werden nur die Seite und die Stelle des Links, ohne Cookie und ohne Kennung. Gespeichert wird nur die Anzahl pro Tag.“) und für Cloudflare („Cloudflare Web Analytics (Cloudflare, Inc., USA) misst Seitenaufrufe und Ladezeiten ohne Cookies. Dabei erhält Cloudflare Ihre IP-Adresse; die Messwerte können auch in den USA verarbeitet werden.“). [Prüfung Rechtsberatung: genügt die erste Ebene DSK-OH Rn. 37, 119, 120?]

Voraussetzungen vor Veröffentlichung:
1. Cloudflare-Modus „Enable with JS Snippet installation“ (sonst lädt Cloudflare das Skript ohne Einwilligung).
2. `PUBLIC_CF_BEACON_TOKEN` und `PUBLIC_CALL_TRACKING_URL` gesetzt, Lead-API mit `CALL_TRACKING_ENABLED=true` deployt (Freigabe des Betreibers).
3. Text von der Rechtsberatung geprüft; Seite mit `PHASE3_LEGAL=1` übernommen (siehe `docs/seo/phase3-content.md`).

## 5. Variante A – automatische Einbindung ohne Einwilligung (nicht empfohlen)

Nur falls der Betreiber Cloudflare automatisch einbinden lassen will. Der Telefon-Klickzähler bleibt auch dann einwilligungsbasiert (so ist der Code gebaut).

> **Statistik und Ladezeiten (Cloudflare Web Analytics)**
>
> Wir nutzen Cloudflare Web Analytics der Cloudflare, Inc. (Anschrift siehe Abschnitt 3). Der Dienst zeigt uns in zusammengefasster Form, wie oft unsere Seiten aufgerufen werden, von welchen Websites Besucher kommen und wie schnell die Seiten laden. Angaben zu einzelnen Besuchern sehen wir nicht.
>
> Beim Ausliefern jeder Seite fügt Cloudflare ein kleines Programm (Skript) von static.cloudflareinsights.com ein. Ihr Browser lädt und startet es. Wenn die Seite geladen ist und wenn Sie sie verlassen, sendet das Skript Messwerte an unsere eigene Adresse (/cdn-cgi/rum). Dort wertet Cloudflare sie für uns aus. Übertragen werden: [Liste wie in Abschnitt 7 des Seeds].
>
> Wie bei jedem Abruf erhält Cloudflare dabei Ihre IP-Adresse. Nach Angaben von Cloudflare wird sie im nächstgelegenen Rechenzentrum verworfen und nicht gespeichert. Gespeichert wird das Land, aus dem der Aufruf kommt. Nach Angaben von Cloudflare setzt das Skript keine Cookies und speichert nichts in Ihrem Browser.
>
> Wir möchten erkennen, ob unsere Seiten fehlerfrei und schnell laden, und wissen, wie viele Menschen unser Angebot nutzen. Darin liegt unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO). Für das Ausführen des Skripts in Ihrem Browser stützen wir uns auf § 25 Abs. 2 Nr. 2 TDDDG.
>
> [Auftragsverarbeitung, USA/DPF, Aufbewahrung wie in Variante B.]
>
> Sie können dieser Verarbeitung aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO, siehe Abschnitt 9).

[Prüfung Rechtsberatung, Variante A: (1) Zugriff nach § 25 Abs. 1 – nach den genannten Behördentexten eher ja; (2) trägt § 25 Abs. 2 Nr. 2 – umstritten, DSK Rn. 90: Reichweitenmessung „nicht per se“; (3) Art. 6 Abs. 1 lit. f, wenn Cloudflare sich eigene Statistiken vorbehält (DSK Rn. 111); (4) wie ein Widerspruch umgesetzt wird, wenn Cloudflare das Skript für alle einfügt – technisch derzeit nicht möglich.]

## 6. Offene Fragen an Cloudflare (schriftlich)

1. Löschfrist der zusammengefassten RUM-Daten.
2. Wird das Land vor dem Verwerfen aus der IP-Adresse abgeleitet?
3. Werden Abrufe von `static.cloudflareinsights.com` mit IP protokolliert?
4. Gelten Web-Analytics-Daten als „Customer Logs“ im Sinne des DPA?

## 7. Weitere Punkte für dieselbe Prüfung

- Postfach: MX zeigt auf Google Workspace (`docs/deployment/email-dns.md`); Abschnitt 5 nennt noch keinen Postfach-Anbieter.
- Turnstile: Einwilligungsfrage nach § 25 TDDDG (`docs/deployment/deployment-guide.md`).
