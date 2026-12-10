# Google Search Console: access, export, report

Phase 3 brief §13. The tool is read-only and changes nothing on the site.

## Access (owner)

The domain carries two `google-site-verification` TXT records (DNS, checked 2026-12-10), so a property exists. To let someone else read the data without sharing the Google account:

1. https://search.google.com/search-console › property `kanalreinigung-zentrale.de` (Domain property; if only a URL-prefix property exists, use `https://kanalreinigung-zentrale.de/`).
2. Settings › **Users and permissions** › Add user › e-mail address › permission **Restricted** (read-only) is enough for exports.
3. Remove the user again when the work is done.

Do not post exports in public places: they contain search queries of real people.

## Export (every week, Wednesday to Tuesday – same rhythm as `reports/seo-weekly`)

1. **Performance › Search results.** Date: last 28 days (for comparisons: „Compare“ › previous period, export each period separately). Filter **Country = Germany** (the report notes whether the filter was set). Search type: Web.
2. Top right **Export › Download CSV**. Unzip into a folder, e.g. `gsc/2027-01-12/`. Files: `Queries.csv`, `Pages.csv`, `Countries.csv`, `Devices.csv`, `Dates.csv`, `Filters.csv` (German names such as `Suchanfragen.csv` work too).
3. Optional: **Indexing › Pages** › Export (chart and reasons) into the same folder.
4. Optional, for query × page data (needed to see two URLs on one query): the Search Console API or Looker Studio export with the dimensions query + page; any CSV with these columns is recognised.

**API instead of steps 1–2 (prepared 2026-12-10, inactive):**
- `pnpm --filter @nsp/web gsc:fetch --week` writes the same files, overall and for generative AI features (`scope: "generativeAi"`), plus query × page rows in `overall-detail/`.
- Setup (owner, once): [search-console-api.md](search-console-api.md).
- The AI data feeds the weekly GEO report: [geo/weekly-geo-report.md](geo/weekly-geo-report.md).

## Report

```bash
pnpm --filter @nsp/web report:gsc --in gsc/2027-01-12 --compare gsc/2027-01-05 --out .reports/gsc-2027-01-12.md
```

Sections: totals, devices, page type (homepage, town page, service × town, service, Ratgeber), town, service, queries by town and service, many impressions with few clicks (≥ 100 impressions, CTR < 2 %), positions 4–10 and 11–30, possible cannibalization (two URLs of this site on one query, needs query × page data), indexing, comparison with the previous export, decision rules. Unit tests: `apps/web/tests/gsc.test.ts`.

## Decision rules

- Decide content changes only with enough data: at least 28 days, Germany, several hundred impressions on the affected page.
- **Pages without impressions after six months are not merged or deleted automatically.** First check: is the page indexed (URL inspection)? Is it linked internally? Does the query have demand at all (Keyword Planner, autocomplete)? Does the page help visitors who arrive from the town or service pages? Only then decide, and record the decision in `keyword-map.md`.
- Cannibalization: see `cannibalization.md` (alternating URLs over time, not one-off overlaps).
- The phone-click counter (`docs/privacy/phone-click-tracking.md`) adds which pages lead to the phone; a click is not a call.
