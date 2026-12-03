# Keyword Research (German market, 2026-12-03)

## Method and limits

- **Source:** Google autocomplete for Germany (`hl=de`, `gl=de`): 433 seed queries (services × 25 places, problems, questions, letter expansion) returned 2,561 distinct search phrases. Raw list: `reports/seo/google-vorschlaege-2026-12-03.csv` (not committed).
- **What the numbers mean:** autocomplete gives a *relevance* value, not a search volume. It proves that a phrase is typed often enough for Google to suggest it, nothing more.
- **Not available:** exact monthly volumes need a Google Ads account (Keyword Planner) or a paid tool. Real rankings need the live site and Search Console. Never print invented volumes.
- **Competitors:** 18 websites and 91 town pages of firms in the region were read. The detailed notes stay out of this public repository (`reports/seo/`).
- **Repeat:** after three months online, compare with the Search Console queries and adjust titles and headings to what people really use.

## What people search for

| Cluster | Typical phrases | Answered by |
|---|---|---|
| Service + place | rohrreinigung {ort}, kanalreinigung {ort}, abflussreinigung {ort}, rohrreinigung notdienst {ort}, kanalinspektion {ort} | `/` (Nürnberg), `/rohrreinigung-{ort}/` |
| Near me | rohrreinigung in der nähe, rohrreinigung in meiner nähe, kanalreinigung in der nähe, … notdienst in der nähe jetzt geöffnet, wer hilft bei rohrverstopfung | `/ratgeber/serioese-rohrreinigung-in-der-naehe-finden/` (our services, places and process); then `/` and the town pages |
| Sewer blocked in Nürnberg, history | kanalisation nürnberg (suggested by Google), kanal verstopft + city (assumed) | `/ratgeber/abfluss-kanal-verstopft-nuernberg/`, `/ratgeber/nuernberger-kanalisation-geschichte/` (linked from the homepage, which keeps „Rohrreinigung Nürnberg“) |
| Cost | rohrreinigung kosten (pro stunde, pro meter, notdienst), was kostet eine kanalreinigung | `/ratgeber/was-kostet-eine-professionelle-rohrreinigung/`, cost block on every page (no prices until the business confirms them) |
| Who pays | rohrverstopfung wer zahlt, mieter oder vermieter, eigentümergemeinschaft, versicherung, steuerlich absetzbar, umlegbar | `/ratgeber/rohrreinigung-wer-zahlt-mieter-oder-vermieter/` |
| Drain blocked | abfluss verstopft was tun, hausmittel, nichts hilft, spirale kommt nicht durch, rohrreiniger hilft nicht | `/ratgeber/abfluss-verstopft-was-koennen-sie-selbst-tun/` |
| Gurgling, smell | abfluss gluckert, abfluss stinkt aber nicht verstopft, … wenn es regnet | `/ratgeber/abfluss-gluckert-oder-stinkt/` |
| Water comes up | wasser kommt aus abfluss hoch, rückstau kanalisation, rückstauklappe (pflicht, wartung, nachrüsten) | `/ratgeber/wasser-kommt-aus-dem-abfluss-hoch-rueckstau/` |
| Recurring blockage | wurzeln im abwasserrohr (entfernen, kosten, versicherung), toilette immer wieder verstopft | `/ratgeber/wurzeln-im-abwasserrohr/` |
| Inspection duty | dichtheitsprüfung abwasser bayern pflicht, kanalprüfung nürnberg, kanaldichtheitsprüfung lauf an der pegnitz | `/ratgeber/dichtheitspruefung-abwasserleitung-fristen-nuernberg/`, town pages |
| Renew or lay pipes | abwasserrohr erneuern (kosten, firma), abwasserrohr verlegen (im erdreich, gefälle), abflussrohr erneuern, rohrsanierung inliner | `/leistungen/abwasserrohre-erneuern/` (draft, see below) |
| Street sewer | kanal verstopft wer ist zuständig, gully verstopft, {stadt} kanalreinigung | town pages: operator, fault number, limit of responsibility |

Findings that changed the plan:

- **„Rohrinstallation“ is hardly searched.** Google completes it to „Rohinstallation“ (wall installation, electrics). Demand sits on „Abwasserrohr erneuern“ and „Abwasserrohr verlegen“, so the service page uses these words and mentions Rohrinstallation once.
- **Ambiguous place names** need the addition people type: „Altdorf bei Nürnberg“, „Neumarkt i. d. OPf.“, „Neustadt an der Aisch“. For Stein, Roth and Feucht, autocomplete shows other places and brands; headings and texts name the county.
- **Lauf, Schwabach, Nürnberg, Erlangen:** several phrases about inspection („Kanalprüfung“, „Kanalinspektion“, „Dichtheitsprüfung“).
- **Emergency:** Nürnberg, Erlangen and Bamberg have their own „… notdienst“ phrases.

## Gaps compared with competitors

No competitor page that was read explains who pays, names the public sewer operator or its fault number, quotes the local bylaw, or lists the inspection intervals of the region. That is what our town pages and articles do.

What content cannot replace: real reviews, a named owner, certificates, own photos of jobs and a complete Google Business Profile. Competitors have them.

## Town content (2026-12-03)

Every town page has two researched sections: the local sewer network (history, age, renewal) and typical local drain problems, plus three local questions. For Nürnberg these two topics are articles (`/ratgeber/nuernberger-kanalisation-geschichte/`, `/ratgeber/abfluss-kanal-verstopft-nuernberg/`), linked from the homepage. Data: `apps/studio/scripts/seed/townResearch.json`.

- Each fact is stored with a verbatim quote and URL. A script re-opened every source and checked that the quote is there.
- Figures carry their date. Fault numbers, water hardness and construction dates should be checked once a year.
- The sources are linked below each section; the full list is in `reviewNotes` of the page.

## Not built, on purpose

- Pages per town × service or per district (doorway risk; competitors with 75–111 such pages mostly repeat the same text).
- Prices, arrival times, review stars: only with real, confirmed data.
