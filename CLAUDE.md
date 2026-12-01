# Build rules – Nürnberg Rohrreinigung platform

Rules I (Claude) follow on every change in this repo. They record decisions the owner made; change them only when the owner says so. Details live in `docs/` (architecture, data model, SEO, deployment).

## What we are building

One website on **one domain** for a drain-cleaning business in the Nürnberg region. The owner previously built one domain per town for another client; that pattern ("multiple domain names … targeted at specific regions or cities", Google doorway policy) is exactly what we avoid. Here every town is a page on the same domain.

| Page type | URL | Purpose |
|---|---|---|
| Homepage = **Rohrreinigung Nürnberg** | `/` | Main commercial page for Nürnberg. There is no `/rohrreinigung-nuernberg/` (it would compete with the homepage). |
| Town landing page | `/rohrreinigung-{town}/` (e.g. `/rohrreinigung-fuerth/`) | A complete landing page for that town: hero, services, availability, how a job runs, local information, Stadt-/Ortsteile, costs, local FAQ, nearby towns, contact form. Visitors never need another page to get help. |
| Area directory | `/einsatzgebiete/` | The only page listing **all** towns (Nürnberg first, then by population) with map and search. |
| Services | `/leistungen/{service}/` | Shared technical explanations, linked from town pages, never copied into them. |
| Ratgeber | `/ratgeber/{post}/` | Articles. |

All URLs come from `paths` in `packages/domain/src/routing.ts` – never hard-code them. Old `/einsatzgebiete/{town}/` URLs redirect (301) to `/rohrreinigung-{town}/`.

Not planned (scaled-content / doorway risk): pages per district, pages per service × town (`/kanalreinigung-fuerth/`), pages for towns that are not served. Build them only if the owner asks **and** there is independent content and real search demand.

## Content: what may be shared, what must be unique

- **May be shared on every town page:** layout, header/footer, phone and contact form, service descriptions, process steps, cost factors, trust points. Google: duplicate content is not a spam violation by itself.
- **Must be unique per town** (checked by `ContentQualityValidator`: 3-word-shingle similarity < 0.45 on intro + local info + local sections + FAQs, minimum word counts, ≥ 2 local FAQs):
  - service availability in that town;
  - who runs the public sewer, where the owner's responsibility ends, local rules (Entwässerungssatzung);
  - the town's Stadt-/Ortsteile;
  - questions people from that town actually ask.
- **Service information first.** Local history, architecture or rivers only when they help someone with a drain problem (e.g. flood risk → backflow protection). A town page must be useful even without its keyword.
- **Never change only the town name.** Copied pages with a swapped town name are what Google calls doorway/scaled content; in practice they are filtered out of results and do not rank.
- Every local fact has a source in the page's `reviewNotes` (official sites first; Wikipedia marked „prüfen“). No source → leave it out.
- German, Sie-form, plain. The place is named in H1, headings, cards and CTAs – no keyword stuffing (no repeated „Rohrreinigung {Ort}“ in body text, no lists of town names as text).

## Honesty (non-negotiable)

- Never invent business facts: company name, address, phone, prices, response times, years of experience, certifications, reviews, completed jobs. Placeholders stay visible (`[COMPANY_NAME]`) until the owner provides real data.
- Reviews only when verified + consented (§ 5b UWG). Preview-only example cards stay preview-only.
- No customer data in the public Sanity dataset.

## Publishing rules

- **Editorial approval ≠ service coverage.** `cityLandingPage.status = approved` approves the text; `city.coverage = confirmed` states that the business really serves the town. Only the owner confirms coverage – never set it on their behalf, even when pages get approved.
- A town page is an indexable production page only with: approved + coverage confirmed + quality checks passed (incl. SEO title ≤ 580 px, description ≤ 920 px) + `indexingAllowed`. Drafts may exist in the CMS without generating public pages.
- Production build stays blocked (`ProductionReadinessError`) until brand, legal name, phone, email, business model, Impressum, Datenschutz and homepage approval are real.

## Linking and ordering

- No compass categories (Westlich/Nördlich/…) – the owner dislikes them.
- Order towns **by population** (official figure + reference date on `city`, Bayerisches Landesamt für Statistik):
  - homepage „Nürnberg und Umgebung“: photo cards for the editorial selection (`homePage.featuredCities`, the largest nearby towns) with #rank, plus a compact list of the remaining towns, plus a link to `/einsatzgebiete/`;
  - `/einsatzgebiete/`: Nürnberg first, then by population.
- Town pages link only a small **geographic** selection (≤ 6 nearest, editorial first) plus the directory. No sitewide list of all towns.
- In production only confirmed, published towns are linked anywhere.

## Districts (Stadt-/Ortsteile)

- Separate `district` documents (kind: stadtteil / ortsteil / gemeindeteil / statistischer_bezirk). Statistical lists are labelled as statistical (names ≠ everyday neighbourhood names).
- Shown as „Stadtteile im Detail“ (Nürnberg on the homepage, compact and searchable; each town on its page). Plain text, no district pages.

## Images

- Own photos or freely licensed (Wikimedia Commons: CC0, PD, CC BY, CC BY-SA – never NC/ND). Credit line „Foto: … · Lizenz: … · Quelle: Wikimedia Commons“, German alt text describing what is visible, `rightsConfirmed` only when licensed.
- Look at every image before publishing (no people in focus, no company names/ads, no competitors' vehicles).

## Sanity

- Project `ooyooxhm`, dataset `production` (public). Seed is idempotent (`pnpm --filter @nsp/studio seed`) and only creates missing content; `SEED_UPDATE=1` overwrites editor changes – ask first.
- Let Sanity generate document IDs (singletons excepted). One-off migrations: a temporary script under `apps/studio/scripts/`, run with `sanity exec … --with-user-token`, then delete it.

## Test gates (testing part of the owner's CRM rules, adapted to this stack)

Only the **testing** rules of the owner's CRM workflow apply here – not its architecture, Supabase/RLS or Git branching. Always say which gate ran and why.

| Gate | When | Run |
|---|---|---|
| **A – task** | after each task | lint + typecheck of the affected package; the unit tests covering the change (`pnpm exec vitest run --project domain\|contracts\|web\|lead-api\|publish-hook`) |
| **B – done** | before calling a change done | `pnpm verify` (lint, typecheck, Prettier, all Vitest tests, fixture production build, output checks) + `PW_CHANNEL=msedge pnpm test:e2e:smoke` + coverage of changed logic ≥ 80 % lines **and** branches (`pnpm test:coverage`, judge the changed functions) + mutation score ≥ 70 % on changed risky logic (`pnpm --filter <pkg> test:mutation`, reports in `reports/mutation/`, max. 30 min) |
| **C – release** | before deploy, after big changes | full `PW_CHANNEL=msedge pnpm test:e2e`, `pnpm test:coverage`, `pnpm test:mutation` (all packages), production build from Sanity |

- Launch target (owner): Lighthouse **100** in Performance, Accessibility, Best Practices and SEO, plus full marks in Agentic Browsing, on the deployed site (mobile and desktop; homepage, a town page, `/einsatzgebiete/`). Measure as part of gate C before go-live.
- Tests come with the change and cover behaviour: success, every new branch, boundaries, failure states, rejected requests (403/401/413/415/429/503 for the Workers). No tests written to hit a number; trivial code (types, constants, presentation) needs none.
- Mutation applies to risky logic: publication rules, quality checks, routing/redirects, reviews, lead validation and processing, webhook signature. Text-only survivors (error messages) are killed by asserting messages exist, not by copying texts into tests. Equivalent mutants: remove the redundant code or document why.
- Never weaken, skip or delete a failing assertion. A failing old test: first check whether a later intended change made it obsolete, then fix code or test and say which.
- Report every N/A with its reason. N/A here: Gherkin/pytest-bdd feature files (no BDD runner; Playwright specs describe user journeys – ask before adding playwright-bdd), Supabase/RLS/tenant isolation (no tenant database), Python typing.
- No new packages without the owner's approval. Stryker cleans `.stryker-tmp/`; `coverage/` and `reports/` are generated and not committed.
- E2E smoke = tests tagged `@smoke` (homepage SEO, navigation, town pages, callback form incl. error states, drafts excluded, redirects, robots/sitemap, mobile call bar).

## Definition of done (every change)

1. Gate B passes (see above).
2. Re-record the snapshot with `pnpm --filter @nsp/web fixtures:snapshot` after CMS model changes; the fixture scenario (`apps/web/fixtures/scenario.ts`) sets publication states itself.
3. Look at the result on the dev server (desktop + mobile screenshots) before calling UI work done.
4. Update `docs/` (requirements, data model) and these rules if a decision changes.
5. Report what is done and tested vs. what is still open – plainly, without overstating.

## Machine notes

- The owner's `pnpm dev` runs on :4321 – never start a second dev/preview server for this project; it re-reads Sanity every 5 s.
- Git Bash: `MSYS_NO_PATHCONV=1` when an argument is `/`. `C:\Users\Administrator\node_modules` shadows packages (cookie is bundled via `noExternal`). Large localhost cookies → dev scripts use `--max-http-header-size=65536`.
- Git: own repo, no commits or pushes unless asked. The home folder is also a git repo – never commit there.

## Open points (owner)

- Confirm the real service area town by town in Studio.
- Business details for production (see Publishing rules).
- Niederlassungen (branches): the owner will provide the real list with addresses. Until then the site claims no branches; afterwards only listed branches get an address, towns without one stay „Einsatzgebiet“.
- Content review: town pages should lead with service information; flagged facts in `reviewNotes` (e.g. Wendelstein 10 vs 20 years, Lauf 20 vs 30 years).
