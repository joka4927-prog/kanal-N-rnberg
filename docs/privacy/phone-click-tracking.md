# First-party phone-click counter (prepared 2026-12-10, off)

Phase 3 brief §14. Counts clicks on `tel:` links per day, page and place on the page, so that the owner can see which landing pages, towns and services lead people to the phone. **Not active**: production tracking needs the owner's explicit approval, the Datenschutz text (variant B, `docs/legal/datenschutz-statistik.md`) and a legal review.

## What is measured – and what is not

| Measured | Not measured |
|---|---|
| a click on a phone link, after the visitor agreed to „Statistik“ | whether a call followed |
| the page path (`/kanalreinigung-fuerth/`) | who clicked, from where, with which device |
| the place of the link: `header`, `call-bar`, `contact-card`, `main`, `footer` | time of day, referrer, query strings, campaign parameters |
| the day (Europe/Berlin) | enquiries and orders |

**A click is not a call.** Reports say „Klicks auf die Telefonnummer“, never „Anrufe“. Calls, enquiries and orders come from the phone log, the lead database and invoices; the click report puts them side by side only when the owner adds those numbers by hand.

## Data flow

1. Browser (`apps/web/src/components/layout/Statistics.astro`): a capture-phase listener on `a[href^="tel:"]`. It sends only if `localStorage` consent says `statistics: true` and the path is countable (`countablePath`, `lib/statisticsRules.ts`). Request: `POST {PUBLIC_CALL_TRACKING_URL}/v1/events/call-click`, `mode: no-cors`, `credentials: omit`, `keepalive: true`, body `{"path":"/…/","placement":"header"}`. The call itself is never delayed or blocked.
2. Worker (`apps/lead-api`, `src/http/callClicks.ts` → `application/recordCallClick.ts`):
   - origin must be one of the allowed site origins (else 403); method POST/OPTIONS (else 405); `content-type` JSON or text (else 415); body ≤ 512 bytes (else 413); strict schema (`packages/contracts/src/call-click.ts`, else 422/400);
   - user agents that look like bots, crawlers, previews or Lighthouse are ignored (answer 204, not counted);
   - rate limit: 20 clicks per 60 s per salted SHA-256 hash of the IP (Cloudflare Rate Limiting binding `CALL_RATE_LIMITER`; else 429 with `retry-after: 60`). The hash is used only for this check and never stored;
   - not configured or switched off → 503, nothing stored.
3. Storage (D1, migration `0002`): table `call_clicks_daily(day, path, placement, clicks)`, one row per combination, `clicks + 1` per accepted click. No IP, no user agent, no timestamp finer than the day, no identifier.
4. Retention: the daily cron deletes rows older than `CALL_CLICK_RETENTION_DAYS` (400 days by default, so a full year can be compared with the previous one). Failures are logged as `call_click.maintenance_failed`.

## Reporting (aggregated only)

- API: `GET /v1/events/call-click/report?from=YYYY-MM-DD&to=YYYY-MM-DD` with `Authorization: Bearer <CALL_REPORT_TOKEN>` (secret; 401 without it; at most 400 days; no CORS, not callable from a browser page).
- CLI (apps/web): `pnpm report:calls --api --from 2027-01-01 --to 2027-01-31` (token from the environment variable `CALL_REPORT_TOKEN`, never as an argument) or `--in export.json`. Writes Markdown to `.reports/`: totals by week, day, landing page, page type (homepage, town page, service × town, service, Ratgeber), town, service and placement. Town and service come from the URL pattern (`scripts/gsc/gsc-lib.ts`), not from the visitor.

## Configuration

| Where | Variable | Value to activate | Default |
|---|---|---|---|
| lead-api (`wrangler.jsonc` vars) | `CALL_TRACKING_ENABLED` | `"true"` | `"false"` |
| lead-api | `CALL_CLICK_RETENTION_DAYS` | days | `"400"` |
| lead-api (secret) | `CALL_REPORT_TOKEN` | long random string | – |
| lead-api (secret, shared with the form) | `IP_HASH_SALT` | long random string | – |
| lead-api (binding) | `CALL_RATE_LIMITER` | namespace 1003, 20/60 s | configured |
| web (GitHub repository variable → build) | `PUBLIC_CALL_TRACKING_URL` | URL of the lead API | empty = off |
| web | `PUBLIC_CF_BEACON_TOKEN` | Web Analytics site token (only with variant B) | empty = off |

With both web variables empty, the site has no „Statistik“ switch, no listener and no beacon (`BaseLayout` renders `Statistics.astro` only when configured), and the CSP stays unchanged.

## Activation checklist (owner approval needed for each step)

1. Lead API deployed with D1 migrations applied (`docs/deployment/deployment-guide.md` § 2.3).
2. Secrets `CALL_REPORT_TOKEN`, `IP_HASH_SALT` set; `CALL_TRACKING_ENABLED = "true"`.
3. Datenschutz variant B reviewed by the lawyer and published (`PHASE3_LEGAL=1`, `docs/seo/phase3-content.md`).
4. Repository variable `PUBLIC_CALL_TRACKING_URL` set; redeploy; check with `pnpm --filter @nsp/web verify:live` and one test click per placement after consenting.
5. Switch off: set `CALL_TRACKING_ENABLED = "false"` (immediate, 503) and clear the repository variable (switch disappears with the next build). Delete data: `DELETE FROM call_clicks_daily;` in D1.

## Tests

- Unit (`apps/lead-api/test/callClicks.test.ts`): validation, bots, rate limit, hashing, Berlin day boundary, report range, D1 store, pruning, configuration, every HTTP status (204/400/401/403/405/413/415/422/429/500/503), worker wiring and the scheduled job. Mutation score of lead-api: see the final report.
- Unit (`apps/web/tests/statistics.test.ts`): configuration parsing, countable paths, placement detection, CSP helper, report library.
- E2E (`apps/web/e2e/statistics.spec.ts`): nothing is sent and no beacon loads without consent; after consent the header and contact-card clicks send the right placement; the choice persists and can be withdrawn; the mobile call bar sends `call-bar`.
