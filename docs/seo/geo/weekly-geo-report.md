# Weekly GEO report (from 2026-12-10)

One report a week on visibility in four channels:
- Google's organic results;
- Google Maps;
- AI Overviews;
- AI Mode.

It complements the weekly SEO report (`reports/seo-weekly/README.md`) and uses the same weeks: Wednesday to Tuesday, report on Thursday or later. It only measures; nothing on the site changes because of it without the owner's approval and a push request.

## Sources

| Channel | Source | Who |
|---|---|---|
| Organic results | Search Console, `overall` | API (`gsc:fetch`) or the owner's export |
| AI Overviews + AI Mode, combined | Search Console, `generativeAi` (clicks, impressions, CTR; no position) | API or the owner's export of the report for generative AI features |
| AI Overviews and AI Mode separately, competitors, cited sources | manual check log `reports/geo/ai-checks.csv` | owner or staff, [ai-search-checks.md](ai-search-checks.md) |
| Impression share per query group | Search Console › Insights, bands of 20 %: `reports/geo/impression-share.csv` | owner, copied by hand |
| Google Maps | Business Profile › performance (calls, website clicks, route requests) plus Maps lines of the check log | owner |

## Routine (Thursday after the week)

1. **Search Console data.**
   - With API access ([../search-console-api.md](../search-console-api.md)): `pnpm --filter @nsp/web gsc:fetch --week`.
   - Without API access, the owner exports two reports as CSV into two folders: Performance › Search results, and the performance report for generative AI features, each for the week, search type Web, country Germany.
2. **Indexing numbers:** Search Console › Indexing › Pages: „Indexiert“ and „Nicht indexiert“. The API does not offer them.
3. **Manual checks:** Set A and two towns of Set B every week, Set C monthly. Lines are added to `reports/geo/ai-checks.csv`.
4. **Business Profile figures**, once the profile exists.
5. **Claude runs both reports:**

```bash
# weekly SEO report (unchanged; with the API folder instead of the zip)
node reports/seo-weekly/weekly-report.mts --gsc reports/seo-weekly/inbox/api-<start>_<end>/overall --indexed N --not-indexed N

# GEO report (paths relative to apps/web, where pnpm runs the script)
pnpm --filter @nsp/web report:geo --in ../../reports/seo-weekly/inbox/api-<start>_<end> \
  --compare ../../reports/seo-weekly/inbox/api-<previous week> \
  --checks ../../reports/geo/ai-checks.csv --share ../../reports/geo/impression-share.csv \
  --gbp-calls N --gbp-website N --gbp-directions N \
  --out ../../reports/geo/geo-<end>.md
```

With manual exports: `--overall <folder> --ai <folder>` instead of `--in`.

## What the report contains

1. **Basis:** files, period, country filter, files Google refused, and the known limits.
2. **Four channels** in one table, this week and last week:
   - organic clicks, impressions, CTR and position;
   - AI clicks, impressions and CTR, and the AI share of all impressions;
   - Business Profile figures and local-pack hits;
   - AI Overviews and AI Mode from the manual checks.
3. **AI share by page type, by town, and per page:** which of our pages AI answers link.
4. **Seen in search, not yet in AI answers:** pages with ≥ 20 overall impressions and no AI impression.
5. **Devices and countries.**
6. **AI queries**, if Google returns them.
7. **Manual checks:**
   - the newest result per search and surface;
   - changes since the check before (now linked, no longer linked, answer appeared or gone);
   - businesses the answers named, and sources they cited (internal: the site never names competitors).
8. **Impression share bands** with the band before.

## How to read it

- **One week is noise.** The same rule as the SEO report applies: a finding becomes a change candidate after three weeks in a row.
  - The same page has many impressions and no AI impression.
  - The same question is answered without us while a page of ours covers it.
  - The same source is cited where we have the better local fact.
- **A candidate is a reason to look, not an order to change.** A proposal names the page, the figures and the weeks, and waits for the owner.
- **Look at causes in this order:**
  1. Does our page answer the question better than the cited source? If not, consider content with our own facts or evidence ([expert-content.md](expert-content.md)).
  2. Is the page indexed?
  3. Is the Search Console setting „Include“?
- **Never react with AI-only text, keyword variations, special markup or bought mentions** ([strategy.md](strategy.md) § 4).
- **Manual checks depend on place, device and account.** Compare only checks made the same way.

## Limits

- AI Overviews and AI Mode are one number in Search Console; no position for AI features.
- Page rows count every page of ours that one answer links. Page sums can exceed the total (the total comes from the date rows).
- Rare queries are anonymised and missing from query tables.
- Impression share exists only in the interface and only for query groups with more than 100 impressions. Google is rolling it out gradually.
- Map-pack positions depend on the searcher's location; only the manual checks show them.
- No call tracking is active (`docs/privacy/phone-click-tracking.md`): calls are known only from the Business Profile and the owner's count.

## Files

| Path | Content | In git |
|---|---|---|
| `apps/web/scripts/geo-report.ts`, `scripts/gsc/geo-lib.ts` | report and its logic | yes (tests: `tests/geo.test.ts`) |
| `docs/seo/geo/ai-checks-template.csv`, `impression-share-template.csv` | empty templates | yes |
| `reports/geo/ai-checks.csv`, `impression-share.csv`, `geo-<date>.md` | logs and reports | no (`reports/` is not committed; the log names other businesses) |
