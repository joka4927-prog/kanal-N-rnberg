# Nürnberg Regional Rohrreinigung SEO Platform

A static-first, multi-location website platform for a drain-cleaning business in the Nürnberg metropolitan region.

- **Website:** Astro 7 (static generation), TypeScript (strict), Tailwind CSS 4.
- **CMS:** standalone Sanity Studio with relationship-driven schemas for regions, cities, city landing pages, services, blog posts, case studies, legal pages and redirects.
- **Domain logic:** a pure TypeScript package that decides what gets published, indexed and linked.
- **Lead API:** a separate Cloudflare Worker for callback requests.
- **Publish webhook:** a second Worker that turns a Sanity publish into a verified, deduplicated deploy.

> **Status (honest):** the platform runs locally against the real Sanity project `ooyooxhm`, which holds demo content. None of that content is approved and no service area is confirmed. A **production build deliberately fails** until real business data, approved legal pages and an approved homepage exist. Nothing is deployed yet: no Cloudflare resources, GitHub repository, webhook, D1 database, KV namespace or Turnstile keys exist. See [docs/requirements.md](docs/requirements.md#9-implemented-vs-pending) for the full implemented/pending matrix.

## Contents

1. [Repository layout](#repository-layout)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Environment configuration](#environment-configuration)
5. [Starting the website (Astro)](#starting-the-website-astro)
6. [Starting Sanity Studio](#starting-sanity-studio)
7. [Starting the lead API locally](#starting-the-lead-api-locally)
8. [Creating a new city page](#creating-a-new-city-page)
9. [Publishing a blog post](#publishing-a-blog-post)
10. [Running tests and checks](#running-tests-and-checks)
11. [Building for production](#building-for-production)
12. [Deploying](#deploying)
13. [Troubleshooting](#troubleshooting)
14. [Documentation index](#documentation-index)

## Repository layout

```text
apps/
  web/            Astro website (static). Content-access layer, templates, SEO, lead form UI
  studio/         Sanity Studio (schemas, structure, seed script)
  lead-api/       Cloudflare Worker: POST /v1/leads (validation, bot checks, D1, e-mail)
  publish-hook/   Cloudflare Worker: verified Sanity webhook → GitHub repository_dispatch
packages/
  domain/         Pure domain logic: publication policy, quality validator, geography,
                  routing, internal linking, SEO helpers (no framework imports)
  contracts/      Zod contract of the lead API, shared by website and Worker
docs/             Architecture (C4, data model, workflow), ADRs, SEO, security, deployment
.github/workflows CI (checks) and deploy pipeline
```

Bounded contexts and why the structure looks like this: [docs/adr/003-modular-architecture.md](docs/adr/003-modular-architecture.md).

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | **≥ 22.23.4** (Astro 7 requirement; developed on 24.x) | `node -v` |
| pnpm | **12.23.0** (pinned in `package.json` → `packageManager`) | `npm install -g pnpm@12.23.0` |
| Git | any recent | |
| Microsoft Edge or Chrome | optional | Playwright can use the installed Edge locally (`PW_CHANNEL=msedge`) |
| Sanity account | access to project `ooyooxhm` | `pnpm --filter @nsp/studio exec sanity login` |
| Cloudflare account | only for deployment | `pnpm --filter @nsp/web exec wrangler login` |

All commands below are for **Windows PowerShell** and run from the repository root unless stated otherwise.

## Installation

```powershell
git clone <repository-url> nuernberg-seo-platform
cd nuernberg-seo-platform
npm install -g pnpm@12.23.0      # once per machine
pnpm install
```

pnpm 12 blocks dependency install scripts by default. The two packages that need them (`esbuild`, `workerd`, both used by Wrangler) are already approved in `pnpm-workspace.yaml` under `allowBuilds`. If pnpm reports `ERR_PNPM_IGNORED_BUILDS` for another package, see [Troubleshooting](#troubleshooting).

## Environment configuration

Every app has its own example file. Copy them and adjust as needed:

```powershell
Copy-Item apps\web\.env.example apps\web\.env
Copy-Item apps\studio\.env.example apps\studio\.env
Copy-Item apps\lead-api\.dev.vars.example apps\lead-api\.dev.vars
Copy-Item apps\publish-hook\.dev.vars.example apps\publish-hook\.dev.vars
```

`.env`, `.env.*` and `.dev.vars` are git-ignored. Never commit secrets.

### Website (`apps/web/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `SITE_ENV` | `development` | `development` \| `preview` \| `production`. Only `production` can produce indexable pages. Unknown values fall back to `development`. |
| `CONTENT_SOURCE` | `sanity` | `sanity` (live Content Lake, published perspective) or `fixtures` (deterministic test data, never deployable). |
| `PUBLIC_SITE_URL` | `http://localhost:4321` | Absolute origin for canonical URLs, sitemap and Open Graph. |
| `PUBLIC_SANITY_PROJECT_ID` | `ooyooxhm` | Public value. |
| `PUBLIC_SANITY_DATASET` | `production` | Public dataset, containing published website content only. |
| `PUBLIC_LEAD_API_URL` | empty | Base URL of the lead API (e.g. `http://localhost:8788`). If empty, the form is shown as "noch nicht freigeschaltet" and cannot be submitted. |
| `PUBLIC_TURNSTILE_SITE_KEY` | empty | Cloudflare Turnstile site key. Test key that always passes: `1x00000000000000000000AA`. |

Internal variables used by scripts: `ASTRO_OUT_DIR` (output directory, used by `build:fixtures`) and `DEPLOY=true` (set by the deploy pipeline; a fixture build refuses to run with it).

### Studio (`apps/studio/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `SANITY_STUDIO_PROJECT_ID` | `ooyooxhm` | Compiled into the Studio bundle (public). |
| `SANITY_STUDIO_DATASET` | `production` | |
| `SANITY_STUDIO_PREVIEW_URL` | `http://localhost:4321` | Reserved for "view on website" links. |

### Lead API and publish hook

The full variable, secret and binding tables are in [docs/deployment/deployment-guide.md](docs/deployment/deployment-guide.md#5-configuration-reference). For local development, `pnpm --filter @nsp/lead-api dev` runs `wrangler dev --env development` (`LEAD_API_MODE=development`) and needs no secrets. The top-level configuration is production and fails closed until secrets and origins are set.

> The Sanity dataset `production` is **public**. Drafts are never publicly readable, but every *published* document is. Never store form submissions, customer data or internal notes that must stay private in it. Inquiries go to the lead API (Cloudflare D1), not to Sanity.

## Starting the website (Astro)

```powershell
pnpm dev                       # http://localhost:4321, live content from Sanity (development mode)
```

Development and preview builds mark placeholders such as `[COMPANY_NAME]` and `[TELEFONNUMMER]`. Their pages are `noindex` and `robots.txt` disallows crawling, unless a preview is built with `PREVIEW_INDEXING=true` (the domain's preview since 2026-12-06): then every page that passes its quality check is indexable.

Useful variants:

```powershell
# Static preview build from Sanity (what editors see on staging)
$env:SITE_ENV = 'preview'; pnpm build; Remove-Item Env:SITE_ENV
pnpm --filter @nsp/web exec astro preview          # serves apps\web\dist on :4321

# Serve the build with Cloudflare's own static-asset rules (404 page, trailing slashes, _redirects, _headers)
pnpm --filter @nsp/web preview                     # wrangler dev on :8787
```

## Starting Sanity Studio

```powershell
pnpm --filter @nsp/studio exec sanity login        # once
pnpm dev:studio                                    # http://localhost:3333
```

If the Studio shows a CORS error, allow the local origin once:

```powershell
pnpm --filter @nsp/studio exec sanity cors add http://localhost:3333 --credentials
```

Navigation (German labels): **Firmendaten**, **Startseite**, **Leistungen**, **Einsatzgebiete** (Regionen, Orte, Ortsseiten), **Ratgeber** (Beiträge, Kategorien, Autoren), **Referenzen**, **Seiten**, **Weiterleitungen**, **Wartet auf Freigabe**.

Seeding the demo content is idempotent and safe to re-run; it never overwrites existing documents unless you set `SEED_UPDATE=1`:

```powershell
pnpm --filter @nsp/studio seed
```

## Starting the lead API locally

```powershell
pnpm --filter @nsp/lead-api db:migrate:local       # creates the local D1 database (.wrangler/)
pnpm dev:lead-api                                  # http://localhost:8788  (GET /health, POST /v1/leads)
```

Then set `PUBLIC_LEAD_API_URL=http://localhost:8788` in `apps\web\.env` and restart `pnpm dev`. In development mode, inquiries are stored only in the local D1 database and logged, and nobody is notified. The form tells the user so ("Testmodus").

The API only accepts browser requests whose `Origin` header is in `ALLOWED_ORIGINS` (default `http://localhost:4321,http://localhost:8787`). Requests without an Origin, such as plain `curl`, get `403`. For manual tests, add the header:

```powershell
curl.exe -s -X POST http://localhost:8788/v1/leads -H "origin: http://localhost:4321" -H "content-type: application/json" `
  -d '{\"name\":\"Test\",\"phone\":\"0911 123456\",\"location\":\"Fürth\",\"service\":\"rohrreinigung\",\"privacyAccepted\":true}'
```

## Creating a new city page

A city page is published entirely through the Studio. No code changes are needed, and nothing is generated automatically from a city name. The production build only routes a page when **all** of the following are true:

- the business has confirmed it serves the place;
- the page is approved;
- the page passes the quality checks.

1. **Einsatzgebiete → Orte**: open the city, or create it: *Ortsname*, *URL-Teil* (generated, e.g. `lauf-an-der-pegnitz`), *Bundesland*, *Region*, *Ortsmitte (Koordinaten)*, *Postleitzahlen*.
2. Set **„Einsatzgebiet bestätigt?“** to **„Bestätigt – wird bedient“**, but **only** after the business has confirmed it actually serves this place. Tick **„Postleitzahlen geprüft“** only after checking them against an official source.
3. Under **Beziehungen**, choose **Verfügbare Leistungen** and **Benachbarte Orte** (geographic neighbours, max. 6).
4. **Einsatzgebiete → Ortsseiten → „+“ (new)**: select the **Ort**. There is one page per city; the primary city Nürnberg is excluded because the homepage covers it.
5. Fill in the content:
   - **H1**, which must contain the place name (e.g. „Rohrreinigung Lauf an der Pegnitz“).
   - **Einleitung**: at least 40 words of original text.
   - **Verfügbarkeit vor Ort**.
   - At least one **Örtlicher Abschnitt** with real local context.
   - At least two location-specific **Häufige Fragen**.
   - **Leistungen**.
   - Optionally **Ratgeber-Beiträge**.
   - The **SEO** group: **SEO-Titel** and **Meta-Beschreibung**.
6. Use **Prüfhinweise (intern)** to note what still needs confirming. It is never rendered.
7. In the **Freigabe** group, set **Freigabestatus → „Freigegeben“** and **„Indexierung erlaubt“**. The Studio refuses indexing while the status is not approved or the area is unconfirmed.
8. Click **„Veröffentlichen“** (Publish). The Sanity webhook calls the publish hook, which triggers the GitHub deploy workflow. The workflow runs checks, builds, runs the SEO output checks and deploys. See [docs/architecture/publishing-workflow.md](docs/architecture/publishing-workflow.md).
9. After the deploy, check `apps/web/.reports/build-report.json` (a CI artifact). If the page is missing, the report says why, e.g. „Qualitätsprüfung nicht bestanden“ with the failing rule.

Nearby-city links, the region directory, breadcrumbs, the sitemap and the footer links update automatically from the relationships. A city is only linked once its own page is published, and in production only if its coverage is confirmed.

**Changing a URL or removing a page:** the old URL disappears at the next build, and every internal link to it drops automatically. Add a **Weiterleitung** (old path → new path, 301) so external links and search results keep working. The build rejects redirects that would hide an existing page, form chains, or point to a page that does not exist.

## Publishing a blog post

1. **Ratgeber → Beiträge → „+“**: *Titel*, *URL-Teil*, *Kurzfassung*, *Kategorie*, *Autor* (use „Redaktion“ unless a real, consenting person writes it), *Text* (use H2/H3 headings; they become the table of contents; at least 300 words), optional *Titelbild* (alt text + **Nutzungsrechte bestätigt**).
2. **Verknüpfungen**: *Passende Leistungen*, *Passende Orte* (drive related-content links).
3. **SEO**: *SEO-Titel*, *Meta-Beschreibung*.
4. **Freigabe**: *Freigabestatus → Freigegeben*, *Veröffentlichungsdatum* (a future date is published by the first build after that time).
5. **Veröffentlichen**.

## Adding a customer review

Only real reviews, with the customer's consent:

1. **Kundenbewertungen → „+“**: *Name* (in the consented form, e.g. „Kerstin W.“), *Kundengruppe*, *Ort des Auftrags*, optional *Ortsteil*, *Bewertung (Sterne)*, *Text*, *Datum*, *Herkunft* (for Google: the link).
2. Tick **„Einem tatsächlichen Auftrag zugeordnet“** only after matching it to a job/invoice, and **„Einwilligung zur Veröffentlichung liegt vor“** only with consent. The Studio refuses approval without both.
3. *Freigabestatus → Freigegeben*, **Veröffentlichen**. The homepage section appears with the next build; the average and count are calculated automatically.

## Running tests and checks

```powershell
pnpm typecheck        # tsc for packages/workers/studio, astro check for the website
pnpm lint             # ESLint (TypeScript + Astro)
pnpm format:check     # Prettier
pnpm test             # Vitest: domain, contracts, web (mapping/fixtures), lead-api, publish-hook
pnpm build:fixtures   # deterministic production-mode build from fixtures → apps\web\dist-fixtures
pnpm check:output     # SEO/output checks on the last build (defaults to dist-fixtures if present)
pnpm test:e2e         # Playwright against dist-fixtures (served by wrangler dev on :8790)
pnpm verify           # typecheck + lint + test + build:fixtures + check:output
```

Playwright locally with the installed Edge (no browser download):

```powershell
$env:PW_CHANNEL = 'msedge'; pnpm test:e2e; Remove-Item Env:PW_CHANNEL
```

Or install the bundled Chromium once: `pnpm --filter @nsp/web exec playwright install chromium`.

**Fixtures:** `apps/web/fixtures/content.snapshot.json` is a recorded result of the real site query, and `fixtures/scenario.ts` turns it into a deterministic production scenario:
- an obviously fictitious identity;
- Fürth, Erlangen and Zirndorf approved;
- Schwabach in review and Lauf as a draft (both must not be routed);
- one post in review;
- the emergency service unconfirmed.

Re-record the snapshot after schema or content-model changes:

```powershell
pnpm --filter @nsp/web fixtures:snapshot
```

## Building for production

```powershell
$env:SITE_ENV = 'production'; $env:PUBLIC_SITE_URL = 'https://www.example.de'
pnpm build
pnpm --filter @nsp/web check:output dist
Remove-Item Env:SITE_ENV, Env:PUBLIC_SITE_URL
```

The production build **aborts with `ProductionReadinessError`** while any of these is true:
- **Firmendaten:** brand, legal name, phone (E.164), e-mail or business model is missing or a placeholder.
- **Startseite:** the homepage is not approved.
- **Legal pages:** *Impressum* or *Datenschutz* is missing, not approved, not legally reviewed, or contains placeholders.

That is intentional: demo claims can never go live by accident. With today's demo content this build fails, which is the expected result.

## Deploying

The full step-by-step guide (Cloudflare resources, secrets, Sanity webhook, GitHub variables, go-live checklist, rollback) is in [docs/deployment/deployment-guide.md](docs/deployment/deployment-guide.md). Short version:

```powershell
pnpm --filter @nsp/web exec wrangler login
# Website (static assets only)
$env:SITE_ENV = 'production'; $env:PUBLIC_SITE_URL = 'https://www.example.de'; $env:DEPLOY = 'true'
pnpm build; pnpm --filter @nsp/web check:output dist; pnpm --filter @nsp/web run deploy
# Workers
pnpm --filter @nsp/lead-api run deploy
pnpm --filter @nsp/publish-hook run deploy
```

In normal operation, deployments run from GitHub Actions (`.github/workflows/deploy.yml`). **The workflows have not been executed on GitHub yet.**

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Build fails with `Named export 'parseCookie' not found … 'cookie' is a CommonJS module` | A `node_modules` folder in a **parent directory outside the repo** (e.g. `C:\Users\<you>\node_modules`) contains an old `cookie` package, and Node's resolution climbed up to it. `apps/web/astro.config.mjs` therefore bundles `cookie` (`vite.resolve.noExternal` / `environments.*.resolve.noExternal`). If a similar error appears for another package, add it there, or remove the stray parent `node_modules`. |
| Dev server logs `[vite] Server responded with status code 431` and the page does not load | The browser sends too many cookies for `localhost` (cookies are shared across ports, e.g. auth cookies of other local apps), exceeding Node's 16 KB header limit. The `dev` scripts of `apps/web` and `apps/studio` (and `preview:static`) therefore start Node with `--max-http-header-size=65536`. If it still happens, delete the `localhost` cookies in the browser. Starting `astro dev`/`sanity dev` directly (without the script) does not include the fix. |
| `ERR_PNPM_IGNORED_BUILDS` | pnpm 12 blocks install scripts. Review the package, then `pnpm approve <package>` (adds it to `allowBuilds` in `pnpm-workspace.yaml`) and run `pnpm install` again. |
| Build fails with `ProductionReadinessError` | Expected while business data or legal pages are incomplete. The message lists every missing item. Use `SITE_ENV=preview` for staging. |
| Build fails with `CMS-Inhalte entsprechen nicht dem erwarteten Format` | A Sanity document does not match the Zod schema in `apps/web/src/infrastructure/content/schema.ts`. The message names the field path. |
| A city page does not appear | Check `apps/web/.reports/build-report.json`, section `excluded`. Common reasons: status not „Freigegeben“, area not confirmed, quality rule failed. |
| Playwright cannot launch a browser | Use `PW_CHANNEL=msedge` or run `pnpm --filter @nsp/web exec playwright install chromium`. |
| In **Git Bash**, URLs like `/` or `/einsatzgebiete/` passed as arguments arrive as `C:/Program Files/Git/...` | MSYS path conversion. Prefix the command with `MSYS_NO_PATHCONV=1`, or use PowerShell. |
| `rm`/`Remove-Item` on `node_modules` fails with "resource busy" | A shell or editor has its working directory inside `node_modules`, or a dev server is running. `cd` out and stop the servers first. |
| Lead form shows „noch nicht freigeschaltet“ | `PUBLIC_LEAD_API_URL` is empty. Start the lead API and set it. |
| Lead API answers `403` | The request `Origin` is not listed in `ALLOWED_ORIGINS`, or it is missing (curl). |
| Lead API answers `503 not_configured` | `LEAD_API_MODE=production` without all secrets and bindings. It fails closed by design. |
| Studio CORS error | `sanity cors add http://localhost:3333 --credentials` (see above). |

## Documentation index

| Topic | Document |
|---|---|
| Requirements (ISO/IEC 25010:2023), stakeholders, costs, implemented vs pending | [docs/requirements.md](docs/requirements.md) |
| C4 system context / containers / components | [docs/architecture/](docs/architecture/) |
| Content data model | [docs/architecture/data-model.md](docs/architecture/data-model.md) |
| Publishing workflow (Studio → webhook → build → deploy) | [docs/architecture/publishing-workflow.md](docs/architecture/publishing-workflow.md) |
| Architecture decisions | [docs/adr/](docs/adr/) |
| Information architecture, internal linking, publishing quality | [docs/seo/](docs/seo/) |
| Threat model (STRIDE, OWASP ASVS 5.0) | [docs/security/threat-model.md](docs/security/threat-model.md) |
| Deployment guide | [docs/deployment/deployment-guide.md](docs/deployment/deployment-guide.md) |
