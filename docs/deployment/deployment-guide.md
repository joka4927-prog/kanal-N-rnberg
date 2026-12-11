# Deployment Guide

> **State (2026-12-03):** only the preview exists: Worker `nsp-web-preview` on the workers.dev address of the owner's Cloudflare account (address not listed here because this repository is public; `noindex`, contact form inactive), uploaded by GitHub after every push to `main` once all checks pass (`DEPLOY_ENABLED = true`, first run 2026-12-03). Changes in the CMS alone do not start an upload yet. Since 2026-12-04 the preview is also reachable at `kanalreinigung-zentrale.de` (owner: „let it be live then we will see“), see 2.6. **Not set up yet:** production Worker, lead API (D1, Turnstile, Resend), publish hook (KV) and Sanity webhook. Do not consider those parts functional until their steps have been carried out and tested. A new `workers.dev` address answers with a TLS error for the first minutes until its certificate exists.

All commands are Windows PowerShell, run from the repository root.

## 1. Environments

| Environment | `SITE_ENV` | Content | Indexing | Hosting | Lead API mode |
|---|---|---|---|---|---|
| Development | `development` | Sanity (published perspective) or fixtures | never (`noindex`, `Disallow: /`) | `pnpm dev` (localhost:4321) | `development` (local D1, log notifier) |
| CI fixtures | `production` + `CONTENT_SOURCE=fixtures` | `apps/web/fixtures` | production rules, **never deployed** (`dist-fixtures`, local Wrangler only) | `wrangler dev -c wrangler.fixtures.jsonc` on :8790 | — |
| Staging / preview | `preview` | Sanity, including unapproved content | since 2026-12-06 yes (owner): `PREVIEW_INDEXING: 'true'` in `deploy.yml`; pages failing their quality check stay `noindex`. With `'false'`: `noindex`, only Googlebot may crawl | Worker `nsp-web-preview` (`wrangler deploy --env preview`) | separate dev-mode Worker or none |
| Production | `production` | Sanity, approved and quality-checked only | per page | Worker `nsp-web` + custom domain | `production` |

## 2. One-time setup

### 2.1 Accounts and CLIs

```powershell
pnpm install
pnpm --filter @nsp/web exec wrangler login           # Cloudflare
pnpm --filter @nsp/studio exec sanity login          # Sanity (project ooyooxhm)
```

### 2.2 GitHub repository

1. Create a private repository and push `main`. The workflows only react to `repository_dispatch` once `deploy.yml` exists on the default branch.
2. **Settings → Secrets and variables → Actions**:

| Name | Kind | Value |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | secret | API token with *Workers Scripts: Edit* for this one account, nothing else |
| `CLOUDFLARE_ACCOUNT_ID` | secret | Cloudflare account id |
| `PUBLIC_SITE_URL` | variable | `https://www.<domain>` (production canonical origin) |
| `PREVIEW_SITE_URL` | in `deploy.yml` | `https://kanalreinigung-zentrale.de` since 2026-12-04, used for canonicals and the sitemap. The old secret of this name is no longer read and can be deleted |
| `PUBLIC_LEAD_API_URL` | variable | e.g. `https://leads.<domain>` |
| `PUBLIC_TURNSTILE_SITE_KEY` | variable | Turnstile site key (public) |
| `DEPLOY_TARGET` | variable | `preview` until go-live, then `production` |
| `DEPLOY_ENABLED` | variable | `true` switches on the upload after every push to `main` (preview, as long as `DEPLOY_TARGET` is not `production`) |

3. Optional: create GitHub **Environments** `production` and `preview` with required reviewers. `deploy.yml` references them.

### 2.3 Lead API (`apps/lead-api`)

> **Done 2026-12-11** (owner): `wrangler d1 create nsp-leads --jurisdiction eu` (data stays in the EU; id in `wrangler.jsonc`), `pnpm db:migrate:remote` (0001, 0002), `ALLOWED_ORIGINS` = apex + www, `pnpm run deploy` → `https://nsp-lead-api.kanal-nuernberg.workers.dev`, all five secrets set (`/health` → `configured: true`). The website gets the URL and the Turnstile site key from `deploy.yml`. Secrets were passed on stdin (`printf … | wrangler secret put NAME`), never written to a file.

```powershell
cd apps\lead-api
pnpm exec wrangler d1 create nsp-leads                # copy the database_id into wrangler.jsonc
pnpm db:migrate:remote                               # applies migrations/0001_create_leads.sql
```

1. **Turnstile:** Cloudflare dashboard → Turnstile → add a widget for your hostname(s) → note the site key (public, `PUBLIC_TURNSTILE_SITE_KEY`) and the secret key.
2. **Resend:** add and verify the sending domain (DNS records), then create an API key.
3. **Production configuration.** The top level of `wrangler.jsonc` already is the production configuration (`LEAD_API_MODE: "production"`) and fails closed. Replace the placeholder `"ALLOWED_ORIGINS": "https://www.example.invalid"` with the live origins, e.g. `"https://www.<domain>,https://<domain>"`. A plain `pnpm run deploy` deploys this configuration.

   > The development configuration lives in `env.development` and is only used by `pnpm dev` (`wrangler dev --env development`). Never deploy it (`--env development`): it accepts inquiries without Turnstile and notifies nobody.

4. **Secrets:**

```powershell
pnpm exec wrangler secret put TURNSTILE_SECRET_KEY
pnpm exec wrangler secret put RESEND_API_KEY
pnpm exec wrangler secret put LEAD_NOTIFY_TO          # e.g. anfragen@<domain>
pnpm exec wrangler secret put LEAD_MAIL_FROM          # e.g. "Website <noreply@<domain>>" (verified in Resend)
pnpm exec wrangler secret put IP_HASH_SALT            # 32+ random characters
pnpm run deploy
cd ..\..
```

5. Optional: add a custom domain such as `leads.<domain>` in the Worker's settings, or a `routes` entry with `"custom_domain": true`.
6. Smoke test: `curl.exe https://leads.<domain>/health` should return `{"ok":true,"mode":"production","configured":true}`.
7. Check that the **Rate Limiting** binding (`ratelimits`, namespace `1001`) is accepted on your plan. In production, the API answers 503 without it.

### 2.4 Publish hook (`apps/publish-hook`)

```powershell
cd apps\publish-hook
pnpm exec wrangler kv namespace create HOOK_DEDUPE    # copy the id into wrangler.jsonc
# set vars GITHUB_OWNER, GITHUB_REPO (and SANITY_DATASET=production) in wrangler.jsonc
pnpm exec wrangler secret put SANITY_WEBHOOK_SECRET  # long random string, also used in Sanity
pnpm exec wrangler secret put GITHUB_TOKEN           # fine-grained PAT: this repo only, "Contents: write"
pnpm run deploy
cd ..\..
```

### 2.5 Sanity webhook

sanity.io/manage → project `ooyooxhm` → **API → Webhooks → Create webhook**:

| Setting | Value |
|---|---|
| URL | `https://nsp-publish-hook.<subdomain>.workers.dev/sanity` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `_type in ["siteSettings","homePage","service","region","city","cityLandingPage","blogPost","blogCategory","author","caseStudy","page","redirect"]` |
| Projection | `{_id, _type}` |
| HTTP method | POST |
| API version | `v2025-02-19` |
| Include drafts | off |
| Secret | the same value as `SANITY_WEBHOOK_SECRET` |

Test by publishing a small change. In the publish-hook logs, a dispatch appears and GitHub starts **Deploy**. A second delivery with the same `idempotency-key` is logged as duplicate.

### 2.6 Website (`apps/web`) and domain

Production domain: **kanalreinigung-zentrale.de** (bought by the owner on 2026-12-04, registrar GoDaddy). It is `<domain>` in this guide. On 2026-12-04 the owner asked to put it online. The production build is not released yet, so the apex and `www` are custom domains of the **preview** Worker `nsp-web-preview` (`noindex`, form inactive). They were attached once with `wrangler triggers deploy` from the owner's PC, not through `wrangler.jsonc`: the GitHub token may only edit Workers scripts, and a deploy without `routes` leaves custom domains alone. To undo it: Cloudflare → Workers → `nsp-web-preview` → Settings → Domains & Routes → remove both. At go-live remove them there first, then attach them to `nsp-web`. There are no mail records yet.

Preparation that publishes nothing: add the domain to the Cloudflare account (Full setup), delete the imported parking records, switch off DNSSEC at GoDaddy and enter the two Cloudflare nameservers there. A custom domain for a Worker needs this zone to be active. Set up the mailbox and the Resend records after the switch, in Cloudflare.

1. The first deploy can run locally (see section 3) or via `workflow_dispatch`.
2. Custom domain: Worker `nsp-web` → Settings → Domains & Routes → add `www.<domain>` and the apex. Alternatively, add `"routes": [{ "pattern": "www.<domain>", "custom_domain": true }]` to `apps/web/wrangler.jsonc`. Add a `_redirects` rule or Cloudflare redirect rule so the apex goes to `www`, or the other way round. Pick one canonical host and use it as `PUBLIC_SITE_URL`.
3. SSL/TLS: "Always Use HTTPS" on (still off on 2026-12-04). Switch off the automatic Web Analytics script of the zone: the CSP blocks it, it writes a console error, and the privacy policy does not cover it. HSTS is already sent via `_headers`.

### 2.7 Sanity Studio hosting (optional)

1. In `apps/studio/sanity.cli.ts`, uncomment `studioHost: 'rohrreinigung-nuernberg'` or choose another free hostname.
2. Run `pnpm --filter @nsp/studio run deploy`.
3. Check that the Studio URL is listed under API → CORS origins, with credentials.

## 3. Manual deployment (without GitHub)

```powershell
# Preview / staging (works today with the demo content, noindex)
$env:SITE_ENV = 'preview'; $env:PUBLIC_SITE_URL = 'https://nsp-web-preview.<subdomain>.workers.dev'; $env:DEPLOY = 'true'
pnpm build
pnpm --filter @nsp/web check:output dist
pnpm --filter @nsp/web exec wrangler deploy --env preview

# Production (fails until business data, homepage and legal pages are approved)
$env:SITE_ENV = 'production'; $env:PUBLIC_SITE_URL = 'https://www.<domain>'
pnpm build
pnpm --filter @nsp/web check:output dist
pnpm --filter @nsp/web run deploy
Remove-Item Env:SITE_ENV, Env:PUBLIC_SITE_URL, Env:DEPLOY
```

> Expose the preview Worker only to reviewers if possible, e.g. with Cloudflare Access. Since 2026-12-06 the owner lets Google index it (`PREVIEW_INDEXING: 'true'`); with `'false'` it is `noindex` and `robots.txt` lets in only Googlebot, but it stays publicly reachable.

## 4. CI/CD pipeline

| Workflow | Triggers | What it does |
|---|---|---|
| `.github/workflows/ci.yml` | pull request, push to `main`, `workflow_call` | Frozen install → typecheck → lint → format check → Vitest → fixture build → output checks → Playwright (Chromium) → uploads the Playwright report and `apps/web/.reports` |
| `.github/workflows/deploy.yml` | push to `main`, `repository_dispatch` (`sanity-publish`), `workflow_dispatch` (input `target`) | Calls `ci.yml`; then builds from Sanity for the target, runs output checks, deploys with Wrangler. Concurrency group `production-deploy`, cancel-in-progress. Target = dispatch input, else `vars.DEPLOY_TARGET`, else `preview`. |

Deploy only happens when every check passes. A failed production build (`ProductionReadinessError`, Zod validation, output check) leaves the last deployed version live.

**After the upload (read-only, since 2026-12-10):** `verify:live` loads every sitemap URL of the deployed site (status, canonical, robots, tel:/mailto: links, mobile view) and `perf:check --target live-ci --assert-regressions` measures seven page types in the lab. Both change nothing; a failure marks the run red (GitHub e-mails the owner), but the new version stays live – roll back as in § 7 if needed. Reports: job summary and the `build-report-deploy` artifact (`.reports/`).

**CI performance baseline (one-time step):** `perf/baseline.json` holds only the local baseline (`live-local`). Until a `live-ci` baseline exists, the CI step checks the budgets only and cannot detect regressions. After the first deploy with this step, take `results` from `perf-live-ci.json` in the artifact and store it as `targets["live-ci"]` (same shape as `live-local`, with `capturedAt`, `base`, `runs`), review the numbers, and commit. Measurements from a local machine are not a substitute: the CI runner is slower.

## 5. Configuration reference

### 5.1 Website (`apps/web`) — build-time

| Variable | Kind | Required | Notes |
|---|---|---|---|
| `SITE_ENV` | env | yes (default development) | `development` \| `preview` \| `production` |
| `CONTENT_SOURCE` | env | no (default sanity) | `fixtures` only for CI/E2E |
| `PUBLIC_SITE_URL` | env | yes for preview/production | Canonical origin |
| `PUBLIC_SANITY_PROJECT_ID` / `PUBLIC_SANITY_DATASET` | env | no (defaults `ooyooxhm` / `production`) | Public |
| `PUBLIC_LEAD_API_URL` | env | for an active form | Empty → form shown as inactive |
| `PUBLIC_TURNSTILE_SITE_KEY` | env | when the lead API runs in production | Public |
| `DEPLOY` | env | set by deploy pipeline | Refuses fixture content |
| `ASTRO_OUT_DIR` | env | internal | Used by `build:fixtures` |
| `PUBLIC_CALL_TRACKING_URL` | env | no (empty = off) | Lead API origin for the consent-based phone-click counter (`docs/privacy/phone-click-tracking.md`); set only with the owner's approval |
| `PUBLIC_CF_BEACON_TOKEN` | env | no (empty = off) | Cloudflare Web Analytics token for the JS snippet after consent; the dashboard's automatic injection must be off |

### 5.2 Lead API (`apps/lead-api`)

| Name | Kind | Purpose |
|---|---|---|
| `LEAD_API_MODE` | var | `development` or `production`; any other value is treated as production (fail closed) |
| `ALLOWED_ORIGINS` | var | Comma-separated CORS allow-list; required in every mode |
| `LEAD_RETENTION_DAYS` | var | Default 180 |
| `TURNSTILE_SECRET_KEY` | secret | Required in production |
| `RESEND_API_KEY` | secret | Required in production |
| `LEAD_NOTIFY_TO` | secret | Required in production; comma-separated recipients |
| `LEAD_MAIL_FROM` | secret | Required in production; sender verified in Resend |
| `IP_HASH_SALT` | secret | Required in production |
| `LEADS_DB` | D1 binding | Database `nsp-leads`; `database_id` placeholder must be replaced |
| `LEAD_RATE_LIMITER` | rate-limit binding | namespace `1001`, 5 requests / 60 s; required in production |
| cron `0 3 * * *` | trigger | Daily (UTC): retry notifications (max 5 attempts; also leads still pending after 10 min) and delete leads older than the retention period |

Endpoints: `GET /health`, `OPTIONS /v1/leads` (CORS preflight), `POST /v1/leads`. The response contract is `leadResponseSchema` in `packages/contracts`:
- `201` accepted, `200` duplicate;
- `400` malformed JSON, `403` forbidden origin, `413` too large, `415` wrong content type, `422` validation (German `fieldErrors`);
- `429` rate limited, `503` not configured, `500` internal.

### 5.3 Publish hook (`apps/publish-hook`)

| Name | Kind | Purpose |
|---|---|---|
| `GITHUB_OWNER`, `GITHUB_REPO` | var | Repository that hosts `deploy.yml` (placeholders now) |
| `SANITY_DATASET` | var | Only deliveries for this dataset are dispatched; others get 200 and are ignored |
| `SANITY_WEBHOOK_SECRET` | secret | Same secret as on the Sanity webhook |
| `GITHUB_TOKEN` | secret | Fine-grained token, this repository only, "Contents: write" |
| `HOOK_DEDUPE` | KV binding | Idempotency keys (TTL 24 h); placeholder id must be replaced |

Status codes:
- `202` dispatched, `200` duplicate or ignored dataset;
- `401` bad signature, `413` too large, `404`/`405` wrong path or method;
- `502` GitHub failure (Sanity retries), `503` not configured.

### 5.4 Studio (`apps/studio`)

`SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`, `SANITY_STUDIO_PREVIEW_URL`. All are public and compiled into the bundle.

## 6. Go-live checklist

- [ ] **Firmendaten:** brand, legal name, phone (E.164), e-mail, business model (and the intermediary disclosure if applicable), opening hours verified, address verified if shown.
- [ ] **Impressum, Datenschutz and AGB:** placeholders replaced, legal review done (`Rechtlich geprüft`), approved. Data-processing agreements with Cloudflare, Sanity (image server) and Resend concluded; the provider of the kontakt@ mailbox named in the Datenschutz once it exists. Turnstile consent question (§ 25 TDDDG) decided. Resend's certification under the EU-US Data Privacy Framework checked. The contract partner in the AGB matches `businessModel`.
- [ ] **Withdrawal instruction:** the text on the website is not enough. Customers get it in text form before the contract (e-mail or paper form on site).
- [ ] **Startseite** reviewed: the „Warum …“ and process texts match what the business really does. Status approved.
- [ ] **Coverage:** confirmed per city; city pages reviewed against [publishing-quality](../seo/publishing-quality.md); `reviewNotes` resolved; `indexingAllowed` set.
- [ ] **Emergency service:** confirmed or left unpublished.
- [ ] **Services and posts:** reviewed and approved.
- [ ] **Lead API:** in production mode, with secrets and bindings set. `/health` reports `configured: true`. A test inquiry arrives by e-mail and is stored in D1. The test row is then deleted.
- [ ] **Publish hook and webhook:** tested, including a duplicate delivery.
- [ ] **CI:** green on `main`. `DEPLOY_TARGET=production` set.
- [ ] **Domain:** HTTPS working, one canonical host, `PUBLIC_SITE_URL` matches it.
- [ ] **Post-deploy checks:** `/robots.txt` allows crawling and names the sitemap; `/sitemap.xml` lists only intended pages; `curl.exe -I https://www.<domain>/gibt-es-nicht/` returns 404; security headers present.
- [ ] **Measurement:** Lighthouse mobile on the homepage, one city page and one article (targets ≥ 90 performance; LCP ≤ 2.5 s, CLS ≤ 0.1).
- [ ] **Search Console:** domain property verified; sitemap submitted.

## 7. Rollback and operations

- Website and Workers: `pnpm --filter @nsp/web exec wrangler deployments list`, then `wrangler rollback [<version-id>]`, or re-run **Deploy** for an earlier commit with `workflow_dispatch`.
- Content mistakes: fix them in the Studio and publish (this triggers a rebuild), or set the status back to „In Prüfung“.
- Inquiries: `pnpm --filter @nsp/lead-api exec wrangler d1 execute nsp-leads --remote --command "SELECT id, created_at, notification_status FROM leads ORDER BY created_at DESC LIMIT 20"`.
- Data-subject deletion: `... --command "DELETE FROM leads WHERE id = '<id>'"`.
