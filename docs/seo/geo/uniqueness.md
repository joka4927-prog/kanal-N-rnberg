# Uniqueness of the local pages (analysis of 2026-12-10)

Owner's brief of 2026-12-10: „Analyze the uniqueness of the content across all local subpages.“

What was analysed: the 24 town pages and the 192 service pages of towns. The homepage and the 8 service pages under `/leistungen/` count as reference pages, so that text copied from them would also show up. Read-only: nothing was changed.

Full report and per-page table, not committed: `reports/geo/uniqueness-2026-12-10/report.md` and `pages.csv`. Run again:

```bash
pnpm --filter @nsp/web report:uniqueness            # Sanity (published) + live site
pnpm --filter @nsp/web report:uniqueness --offline  # again from the cached HTML
```

## Method

**1. Editorial text: the build's measure, with distances.**
- Text compared: intro, local information, local sections and questions, after hiding town and service names. Measure: 3-word sequences (shingles), Jaccard similarity.
- This is exactly what `findNearDuplicates` and `findCityServiceDuplicates` check at every build. The build fails at 0.45.
- Here every page gets its nearest neighbour, so we see how far each page is from the limit.
- `tests/uniqueness.test.ts` proves that the script and the build check give the same numbers.

**2. Rendered page: what Google receives.**
- Text compared: the visible text of `<main>` on the live site, without scripts, drawings and `data-nosnippet` parts, split into blocks (headings, paragraphs, list items, cards), with names hidden.
- Each word of a page falls into one of these groups:

| Group | Meaning |
|---|---|
| Unique | in a block no other page has, not even nearly |
| Pattern | in a block that exists on another page in nearly the same form (≥ 50 % equal 3-word sequences), e.g. a sentence with other district names |
| Shared layout | in a block that at least half of the pages of the same type carry: process steps, cost factors, contact, „Ihr Fall“ |

The rest is text that a few pages share: links to nearby places, service cards.

## Results

| | Pages | Editorial text: nearest neighbour (median / 90 % / highest) | Pages ≥ 0.30 / ≥ 0.45 | Words on the page (median) | Unique words: median / lowest | Pattern words: median / highest | Shared layout: median / highest |
|---|---|---|---|---|---|---|---|
| Town pages | 24 | 0.02 / 0.02 / 0.02 | 0 / 0 | 2,457 | 56 % / 53 % | 5 % / 9 % | 34 % / 36 % |
| Service pages of towns | 192 | 0.04 / 0.05 / 0.07 | 0 / 0 | 988 | 56 % / 50 % | 3 % / 8 % | 26 % / 32 % |

- **The editorial texts are far apart.** The most similar pair (Rohrwartung Hersbruck ↔ Rohrwartung Herzogenaurach) reaches 0.07, against a build limit of 0.45. No page is even at 0.30.
- **More than half of every rendered page is its own.**
  - Every one of the 216 pages has at least 50 % unique words.
  - The page with the least is /rohrwartung-hersbruck/: 50 % of 919 words.
  - A service page carries about 550 unique words, a town page about 1,370.
  - Shared layout stays at or below 36 %.

  For comparison, a common rule of thumb for location pages allows up to about 50 % shared text. Google publishes no threshold.
- **Towns:** the lowest median is Fürth (53 %), the highest Neumarkt in der Oberpfalz, Höchstadt, Hilpoltstein and Röthenbach (58 %). There are no outliers.

### Where the near copies come from

5,016 paragraphs of at least 8 words exist on one page only. 285 of them have a near copy elsewhere:
- **222 within the same town:** a local fact told again in nearly the same words, on the town page and on one of its service pages, or on two service pages. Example: the heavy rain of 11 August 2020 in Herzogenaurach.
- **61 across towns:** sentence patterns, mostly openings of local questions („Wer in {Ort} ein Haus besitzt …“, „Wir kaufen ein Haus in {Ortsteil} – lohnt sich vorher eine Kamerafahrt …“). Their answers differ.
- 2 both.

The report lists the 20 most frequent patterns.

## What it means

- **No page needs a rewrite for uniqueness.** The service × town pages meet the owner's condition „not similar“ by the build's measure, and by a stricter block measure on the live HTML.
- **Optional editorial improvement, at the next yearly research update:**
  - Where a service page tells the same local fact as its town page, give it its own words and its own angle: what that fact means for this service.
  - Vary the question openings that repeat across towns.

  This is wording work, not new pages, and it needs the owner's approval like any content change.
- **Text measures cannot judge usefulness.** Once a quarter, read five random service pages of different towns and ask: does page 3 teach something that page 7 does not? Note the answer in the weekly report.
- **Uniqueness is necessary, not sufficient**, for search and AI answers. The next gain is first-hand evidence ([expert-content.md](expert-content.md)): job reports and own photos make pages unique in a way that no other site can copy.

## Limits

- Blocks are compared as wholes. Two pages that share single sentences inside otherwise different paragraphs count as unique for those paragraphs. The editorial measure (shingles over the whole text) covers that case.
- Names are hidden by exact match. Adjectives such as „Fürther“ or district names stay visible, which makes pages look slightly more different than they are. Their share is small: district lists are unique per town anyway.
- The live HTML of 2026-12-10 does not yet contain the Phase 3 changes (Kanal-TV sentences, sources). Run the report again after the migration.

## Code

| File | Role | Tests |
|---|---|---|
| `apps/web/scripts/content/uniqueness.ts` | measure, HTML extraction, blocks, patterns, near-copy origin | `tests/uniqueness.test.ts` (incl. equality with `quality.ts`) |
| `apps/web/scripts/uniqueness-report.ts` | reads Sanity (public, read-only) and the live site (4 requests at a time, cached), writes the report | run on 2026-12-10 |
