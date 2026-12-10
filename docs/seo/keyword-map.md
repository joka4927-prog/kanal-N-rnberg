# Keyword-to-URL map (2026-12-09, Phase 3 update 2026-12-10)

One search phrase, one URL. The owner's 14 primary keywords (2026-12-09) are applied to all 25 places. Every target URL was fetched on the live site on 2026-12-09 (HTTP 200). „On page" = the keyword or its distinctive term appears in the main text of the target page.

Volumes are not known: Google autocomplete gives no numbers, Keyword Planner needs the owner's Google Ads account (see `keyword-research.md`). Priority therefore follows commercial value: emergency and service + place first, research and informational phrases after that.

## Pattern for the 24 towns ({Ort} = H1 name, {slug} = URL word)

| Prio | Keyword | Intent | Target URL | Role on the page | On page (of 24) |
|---|---|---|---|---|---|
| 1 | Rohrreinigung Notdienst {Ort} | Emergency | `/notdienst-{slug}/` | primary (H1, title) | 24 |
| 1 | 24h Rohrreinigung {Ort} | Emergency | `/notdienst-{slug}/` | secondary (same intent) | 24 |
| 1 | WC verstopft {Ort} | Emergency | `/wc-verstopfung-{slug}/` | primary | 24 |
| 1 | Abfluss verstopft {Ort} | Emergency | `/abflussreinigung-{slug}/` | secondary; the town page supports it | 24 |
| 1 | Rohrreinigung {Ort} | Commercial | `/rohrreinigung-{slug}/` | primary (H1, title) | 24 |
| 1 | Professionelle Rohrreinigung {Ort} | Commercial | `/rohrreinigung-{slug}/` | same intent as „Rohrreinigung {Ort}“; the adjective is not added (template pattern rejected 2026-12-04) | 0 |
| 2 | Kanalreinigung {Ort} | Commercial | `/kanalreinigung-{slug}/` | primary | 24 |
| 2 | Abflussreinigung {Ort} | Commercial | `/abflussreinigung-{slug}/` | primary | 24 |
| 2 | Kanalinspektion {Ort} | Commercial | `/kanalinspektion-{slug}/` | primary | 24 |
| 2 | Kanal-TV-Untersuchung {Ort} | Commercial | `/kanalinspektion-{slug}/` | secondary (same service, no own page) | 3 live; **24 in the seed** (2026-12-10, live after the migration) |
| 2 | Rohrsanierung {Ort} | Commercial | `/rohrsanierung-{slug}/` | primary | 24 |
| 2 | Kanalsanierung {Ort} | Commercial | `/rohrsanierung-{slug}/` | secondary | 3 in the main text (7 anywhere) – more only after the owner confirms the methods |
| 3 | Rohrreinigung Kosten {Ort} | Commercial research | `/rohrreinigung-{slug}/` (section „Kosten einer Rohrreinigung in {Ort}“) | secondary | 24 |
| – | Rohrreinigung in der Nähe | Local commercial | depends on the searcher's location: map pack (Business Profile), then town pages; informational: `/ratgeber/serioese-rohrreinigung-in-der-naehe-finden/` | – | – |

## Nürnberg (homepage = Rohrreinigung Nürnberg; services under `/leistungen/`)

| Prio | Keyword | Target URL | Title on 2026-12-09 | Note |
|---|---|---|---|---|
| 1 | Rohrreinigung Notdienst Nürnberg | `/notdienst/` | 24-h-Notdienst Rohrreinigung Nürnberg & Umgebung | |
| 1 | 24h Rohrreinigung Nürnberg | `/notdienst/` | (same) | same intent |
| 1 | WC verstopft Nürnberg | `/leistungen/wc-verstopfung/` | WC verstopft in Nürnberg? Hilfe bei verstopfter Toilette | |
| 1 | Abfluss verstopft Nürnberg | `/ratgeber/abfluss-kanal-verstopft-nuernberg/` | Kanal verstopft in Nürnberg? Drei typische Fälle | **proposal (not applied):** target `/leistungen/abflussreinigung/`, the article keeps „Kanal verstopft“ – see `cannibalization.md` |
| 1 | Rohrreinigung Nürnberg | `/` | Rohrreinigung Nürnberg – Notdienst \| Kanalreinigung Zentrale | |
| 1 | Professionelle Rohrreinigung Nürnberg | `/` | (same) | same intent; „professionell“ is in the hero text |
| 2 | Kanalreinigung Nürnberg | `/leistungen/kanalreinigung/` | Kanalreinigung Nürnberg – Grundleitung & Hausanschluss | |
| 2 | Abflussreinigung Nürnberg | `/leistungen/abflussreinigung/` | Abflussreinigung Nürnberg – Küche, Bad & Dusche | |
| 2 | Kanalinspektion Nürnberg | `/leistungen/kanalinspektion/` | Kanalinspektion Nürnberg – Kanal-TV-Untersuchung | |
| 2 | Kanal-TV-Untersuchung Nürnberg | `/leistungen/kanalinspektion/` | (same) | in the title |
| 2 | Rohrsanierung Nürnberg | `/leistungen/abwasserrohre-erneuern/` | live: Abwasserrohr erneuern Nürnberg – Verfahren & Ablauf; **seed 2026-12-10:** Rohrsanierung Nürnberg – Abwasserrohre fachgerecht sanieren (H1 „Rohrsanierung in Nürnberg und Umgebung“) | owner approved 2026-12-10; live after the migration (`phase3-content.md`); URL unchanged |
| 2 | Kanalsanierung Nürnberg | `/leistungen/abwasserrohre-erneuern/` | (same) | seed 2026-12-10: named once where the methods are explained (Grundleitungen, Hausanschlüsse); no own title |
| 3 | Rohrreinigung Kosten Nürnberg | `/ratgeber/was-kostet-eine-professionelle-rohrreinigung/` | Rohrreinigung Kosten Nürnberg: Das bestimmt den Preis | no amounts (owner's rule) |

## Gaps and proposals (status 2026-12-10)

1. **Rohrsanierung / Kanalsanierung:** the owner approved title and H1 of `/leistungen/abwasserrohre-erneuern/` (Phase 3). Done in the seed, live after the migration. „Kanalsanierung“ is named once on that page; the 24 town pages stay as they are until the owner confirms which methods the business carries out (32 first-person method sentences on 23 pages: `reports/phase3-2026-12-10/method-claims.md`).
2. **Kanal-TV-Untersuchung:** done in the seed on the 21 pages without it, each sentence worded for its page; live after the migration.
3. **„Professionelle Rohrreinigung {Ort}“:** left as it is (owner 2026-12-10: do not force „professionelle“). Google treats the adjective as filler, and adding it to every town page is the template pattern the rules forbid.
4. **„Abfluss verstopft Nürnberg“:** high cannibalisation risk (article, service page, homepage). Proposal: `/leistungen/abflussreinigung/` as the target, the Nürnberg article for „Kanal verstopft“. Not applied – no automatic target changes; decide with Search Console data (`cannibalization.md`).
5. **Watch for overlap:** „Abfluss verstopft {Ort}“ can be served by the town page and the Abflussreinigung page. Search Console will show which one Google picks; change only if both rank for it.

Re-check this map with real Search Console queries after three months (see `keyword-research.md`, procedure in `search-console.md`).
