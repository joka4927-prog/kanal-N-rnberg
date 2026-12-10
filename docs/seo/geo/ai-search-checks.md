# Manual checks: AI Overviews, AI Mode, Maps and organic results (from 2026-12-10)

Search Console counts our impressions and clicks in AI features. It does not show:
- whether an answer appeared for a given search;
- which businesses Google's AI recommends;
- which sources it cites;
- AI Overviews and AI Mode separately.

These checks fill that gap. Results go into a CSV log that the weekly GEO report reads ([weekly-geo-report.md](weekly-geo-report.md)).

## Why by hand, on a phone, in the place

- AI answers and the local pack change with location, device, account and time. A check made from this computer or a data centre says nothing about a searcher in Nürnberg.
- Google's `robots.txt` disallows `/search` for automated clients, and its terms forbid automated access against those instructions. Neither we nor a tool should query Google automatically.
- The owner decided (CLAUDE.md, weekly reports) that site changes need measured evidence. A check log made the same way every week is that evidence.

## How

| Setting | Rule |
|---|---|
| Device | the same smartphone each time; once a month also a desktop browser |
| Account | private/incognito window, signed out (no personal history). Note `signed_in = yes` if you check signed in. |
| Place | Set A from Nürnberg (note the district, e.g. „Nürnberg-Gostenhof“); Set B in or near the town checked. Location services on. |
| Time | same weekday, similar hour (e.g. Thursday morning) |
| Duration | about 20 minutes per week |
| Language | German interface (google.de) |

For each search, look at four surfaces and write **one line per surface** into the log:

1. **AI Overview:** the box at the top of the results page. Did it appear? Is our site among its links? Which businesses does it name? Which sites does it link as sources?
2. **AI Mode:** the „KI-Modus“ tab with the same search. Same questions.
3. **Maps (local pack):** the map with three businesses. Did it appear? Are we in it, and at which position?
4. **Organic results:** our first result on page 1, its position, and the URL.

Write business names as they appear. The list is internal: the site never names, quotes or links a competitor (CLAUDE.md). Screenshots are optional; keep them outside the repository (`reports/geo/screens/`) and make sure no personal data is visible.

If an answer says something wrong about us (phone, services, area), note it under `notes` and use the feedback button. The fix is correct facts on our site and in the Business Profile, not special AI text.

## Set A – the owner's 14 primary keywords, from Nürnberg (weekly)

Target URLs: `docs/seo/keyword-map.md`.

1. Rohrreinigung Notdienst Nürnberg
2. 24h Rohrreinigung Nürnberg
3. WC verstopft Nürnberg
4. Abfluss verstopft Nürnberg
5. Rohrreinigung Nürnberg
6. Professionelle Rohrreinigung Nürnberg
7. Kanalreinigung Nürnberg
8. Abflussreinigung Nürnberg
9. Kanalinspektion Nürnberg
10. Kanal-TV-Untersuchung Nürnberg
11. Rohrsanierung Nürnberg
12. Kanalsanierung Nürnberg
13. Rohrreinigung Kosten Nürnberg
14. Rohrreinigung in der Nähe (searched in Nürnberg)

## Set B – the towns (two towns per week, all 24 in 12 weeks)

Four phrases per town, searched in or near the town:
- Rohrreinigung {Ort}
- Rohrreinigung Notdienst {Ort}
- Kanalreinigung {Ort}
- WC verstopft {Ort}

Order by population, as on `/einsatzgebiete/` (figures on `city`, Bayerisches Landesamt für Statistik), then start again:

| Week | Towns | Week | Towns |
|---|---|---|---|
| 1 | Fürth, Erlangen | 7 | Oberasbach, Wendelstein |
| 2 | Bamberg, Amberg | 8 | Altdorf bei Nürnberg, Stein |
| 3 | Neumarkt in der Oberpfalz, Schwabach | 9 | Eckental, Höchstadt an der Aisch |
| 4 | Ansbach, Forchheim | 10 | Hilpoltstein, Feucht |
| 5 | Zirndorf, Lauf an der Pegnitz | 11 | Neustadt an der Aisch, Röthenbach an der Pegnitz |
| 6 | Roth, Herzogenaurach | 12 | Hersbruck, Burgthann |

## Set C – longer conversational questions about Nürnberg (AI Mode, monthly)

Type them as written. They mirror real situations, the topics of our pages and the questions people ask (`docs/seo/keyword-research.md`). Some are about things we do not offer or promise (prices, Rückstauklappen): we test what the AI says, and we do not add claims because of it.

1. Meine Toilette ist verstopft und läuft fast über – wer kann heute Abend in Nürnberg noch kommen?
2. Im Keller drückt Wasser aus dem Bodenablauf, ich wohne in Nürnberg. Was soll ich jetzt tun?
3. Was kostet eine Rohrreinigung in Nürnberg am Wochenende?
4. Wer ist in Nürnberg zuständig, wenn der Kanal vor meinem Haus verstopft ist – die Stadt oder ich?
5. Muss ich in Nürnberg eine Dichtheitsprüfung für meine Abwasserleitung machen lassen?
6. Wir kaufen ein altes Haus in Nürnberg. Lohnt sich vorher eine Kamerauntersuchung der Abwasserleitung?
7. Im Garten wachsen Wurzeln ins Abwasserrohr. Wer kann das in Nürnberg entfernen?
8. Die Küchenspüle läuft nur noch langsam ab und Hausmittel helfen nicht. Soll ich in Nürnberg eine Rohrreinigung rufen?
9. Nach Starkregen steht in Nürnberg Wasser im Keller. Wie verhindere ich das beim nächsten Mal?
10. Wie hart ist das Wasser in Nürnberg und setzen sich deshalb die Abflussrohre mit Kalk zu?
11. Wie oft sollte man die Abwasserleitungen eines Mehrfamilienhauses in Nürnberg reinigen lassen?
12. Welche Rohrreinigung in Nürnberg hat einen 24-Stunden-Notdienst?
13. Rohrreinigung mit Spirale oder Hochdruck – was ist besser für ein altes Haus in Nürnberg?
14. Das Abwasserrohr in unserem Nürnberger Altbau ist kaputt. Muss man aufgraben oder geht eine Sanierung ohne Aufgraben?
15. Rohrreinigung in Nürnberg-Gostenhof, die auch am Sonntag kommt

## The log

Template: [ai-checks-template.csv](ai-checks-template.csv). Keep the filled log outside the repository, at `reports/geo/ai-checks.csv` (`reports/` is not committed, and the log names other businesses). Add lines and never overwrite old ones: the report compares each check with the one before.

| Column | Content |
|---|---|
| `date` | YYYY-MM-DD |
| `place` | where you searched, e.g. „Nürnberg-Gostenhof“, „Fürth-Mitte“ |
| `device` | phone / desktop |
| `signed_in` | yes / no |
| `surface` | AI Overview / AI Mode / Maps / Organic (German „KI-Übersicht“, „KI-Modus“ also work) |
| `query` | the search as typed |
| `answer_shown` | yes / no: the AI answer, the local pack, the result page appeared |
| `our_site_linked` | yes / no: our site is linked (AI), our listing is in the pack (Maps), our site is on page 1 (organic) |
| `our_position` | position in the pack or on page 1 (1 = first), else empty |
| `our_url` | the URL of ours that was shown |
| `businesses_named` | names, separated by `;` |
| `sources_cited` | linked sites or URLs, separated by `;` |
| `notes` | anything else (wrong facts about us, prices quoted, „answer said …“) |
| `checked_by` | initials |

Example lines (invented, to show the format):

```csv
date,place,device,signed_in,surface,query,answer_shown,our_site_linked,our_position,our_url,businesses_named,sources_cited,notes,checked_by
2026-12-17,Nürnberg-Gostenhof,phone,no,AI Overview,rohrreinigung nürnberg,yes,no,,,Beispielbetrieb A;Beispielbetrieb B,nuernberg.de;beispiel-ratgeber.de,,JN
2026-12-17,Nürnberg-Gostenhof,phone,no,Maps,rohrreinigung nürnberg,yes,no,,,Beispielbetrieb A;Beispielbetrieb C;Beispielbetrieb D,,,JN
```

Excel: save as **„CSV UTF-8 (durch Trennzeichen getrennt)“**, otherwise umlauts break. Semicolons as separators (German Excel) work too.

## Impression share (when Google shows it)

Search Console › **Insights** has a card for generative AI features with the impression share per query group, in bands (0–20 %, 20–40 %, … 80–100 %). Google shows it for groups with more than 100 impressions and is rolling it out gradually. Copy what it shows into `reports/geo/impression-share.csv` (template [impression-share-template.csv](impression-share-template.csv)): date, query group, band.
