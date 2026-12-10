# Search Console API: overall and generative AI data (prepared 2026-12-10, inactive)

`pnpm --filter @nsp/web gsc:fetch` reads Search Console through the API:
- overall performance;
- since Google's December 2026 extension, performance in generative AI features alone (`"scope": "generativeAi"`: AI Overviews and AI Mode together).

It replaces the manual CSV export of the weekly routine. The data feeds the weekly SEO report and the GEO report ([geo/weekly-geo-report.md](geo/weekly-geo-report.md)).

**What it is not:** the API only measures. It does not change rankings, and it does not show:
- a position for AI features;
- AI Overviews and AI Mode separately;
- every single AI query;
- the impression share (Insights interface only).

**Status:** the code is ready and tested (`apps/web/tests/gscApi.test.ts`). Access is not set up: that needs the owner's Google account and the owner's decision.

## What the API offers (reference read on 2026-12-10)

| | |
|---|---|
| Endpoint | `POST https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query` |
| `scope` | `"overall"` (default, AI features included) or `"generativeAi"` (AI features only). `generativeAi` works for `type` `web`, `webMultimodal` and `discover`. |
| Data | AI data from 18 May 2026. Dates in Pacific time; the last two or three days are preliminary. |
| Metrics | clicks, impressions, CTR. Position is not returned for `generativeAi`. |
| Dimensions | query, page, country, device, date, searchAppearance. Google documents no restrictions for `generativeAi`. If it refuses a combination (HTTP 400), the tool first retries without the Germany filter, then records „unsupported“ and continues. |
| Rows | up to 25,000 per request; the tool pages through. |
| Access | OAuth scope `webmasters.readonly`. A service account with **restricted** (read-only) permission on the property is enough. |

Source: https://developers.google.com/webmaster-tools/v1/searchanalytics/query

## Setup (owner, about 15 minutes, once)

1. **Google Cloud project:** https://console.cloud.google.com/ › create a project, e.g. „kanalreinigung-reports“. No billing is needed for this API.
2. **Enable the API:** APIs & Services › Library › „Google Search Console API“ › Enable.
3. **Service account:** IAM & Admin › Service Accounts › Create, e.g. „search-console-reports“. It needs no project roles.
4. **Key:**
   - The service account › Keys › Add key › JSON. Save the file **outside the repository**, e.g. `C:\Users\Administrator\.secrets\gsc-reports.json`.
   - The repository is public. Never commit the key, never paste it into a chat, never send it by e-mail.
   - If Google says that key creation is disabled, an organisation policy blocks it. Tell us; do not weaken the policy without thinking it through.
5. **Search Console permission:**
   - Open https://search.google.com/search-console › property `kanalreinigung-zentrale.de` › Settings › Users and permissions › Add user.
   - Enter the service account's e-mail (`…@….iam.gserviceaccount.com`) with permission **Restricted**.
6. **AI inclusion:** Settings › **Search generative AI** should read „Include“ (the default). With „Exclude“ the site does not appear in AI Overviews or AI Mode at all.
7. **Tell us the path of the key file**, not its content.

To revoke: delete the key in Google Cloud and remove the user in Search Console. Both take effect at once.

## Use

```bash
# the last complete report week (Wednesday to Tuesday), both scopes, Germany
GSC_KEY_FILE=C:/Users/Administrator/.secrets/gsc-reports.json pnpm --filter @nsp/web gsc:fetch --week

# other periods
pnpm --filter @nsp/web gsc:fetch --days 28 --key <file>
pnpm --filter @nsp/web gsc:fetch --start 2026-12-09 --end 2026-12-15 --key <file>

# show the requests without a key and without network
pnpm --filter @nsp/web gsc:fetch --week --dry-run
```

Options:
- `--site`: default `sc-domain:kanalreinigung-zentrale.de`. For a URL-prefix property use `https://kanalreinigung-zentrale.de/`.
- `--scopes overall,generativeAi`.
- `--country deu|all`.
- `--out <folder>`.

For `generativeAi` the start date is moved to 2026-05-18 if it lies before; the manifest says so.

Output, by default `reports/seo-weekly/inbox/api-<start>_<end>/` (not committed):

| Path | Content |
|---|---|
| `overall/` | `Dates.csv`, `Pages.csv`, `Queries.csv`, `Devices.csv`, `Countries.csv`, `Filters.csv`: the files of a manual export, so `weekly-report.mts --gsc <folder>/overall` and `report:gsc --in <folder>/overall` read them unchanged |
| `generativeAi/` | the same for AI features (no position column) |
| `overall-detail/`, `generativeAi-detail/` | `QueryPage.csv` (query × page). Kept apart because rows with a query leave out anonymised queries and would lower page totals. |
| `manifest.json` | period, filters, rows per file, files Google refused |

`Countries.csv` covers all countries, so the report can show the share of Germany. Every other file is filtered to Germany (`deu`).

## Errors

| Message | Cause | Fix |
|---|---|---|
| 403 „User does not have sufficient permission“ | service account not added, or a different property | step 5; check `--site` |
| 403 „… API has not been used in project …“ | API not enabled | step 2 |
| 400 `invalid_grant` at sign-in | key deleted, or the computer's clock is wrong | new key; check the clock |
| 400 on one file | Google does not offer this combination | nothing; the manifest lists it |
| 429 | quota | the tool waits and retries three times; otherwise run again later |

## Code

| File | Role | Tests |
|---|---|---|
| `apps/web/scripts/gsc/gsc-api.ts` | sign-in (JWT signed with `node:crypto`, no extra package), request checks, paging, retries, CSV | `tests/gscApi.test.ts` |
| `apps/web/scripts/gsc/gsc-fetch-plan.ts` | which files, fallbacks for 400, filter line, report week | `tests/gscApi.test.ts` |
| `apps/web/scripts/gsc-fetch.ts` | command line | dry run |
