# Requirements Specification

This document records the quality requirements (ISO/IEC 25010:2023 product quality model), the architecture-description elements (ISO/IEC/IEEE 42010: stakeholders, concerns, viewpoints), the bounded contexts, a cost assessment, and the current implementation status.

Every acceptance criterion states how it is verified. The **status** column distinguishes *verified* (executed in this repository), *designed* (implemented but not yet measured or executed), and *pending*.

## 1. Purpose and scope

The system is a geographically organised service website for a drain-cleaning business. **Nürnberg** is the primary city, served by the homepage; surrounding municipalities get individually managed landing pages. Editors can add cities, regions, services and blog articles **without code changes**.

Scalability means that hundreds of legitimate, editorially approved pages are possible. It is *not* permission to mass-generate near-identical pages; see [seo/publishing-quality.md](seo/publishing-quality.md).

Out of scope for the initial release: online booking, payment, customer accounts, analytics, multilingual content.

## 2. Stakeholders and concerns (ISO/IEC/IEEE 42010)

| Stakeholder | Concerns |
|---|---|
| Business owner / operator | Qualified inquiries, correct business identity, legal compliance (Impressum, GDPR), low running costs, no reputational risk from false claims |
| Editors (client staff) | Create and publish city pages and articles without developers; clear validation messages; safe workflow (draft → review → approved) |
| Website visitors (homeowners, landlords, property managers) | Fast mobile pages, clear contact options, honest information, privacy, accessibility |
| Developers / maintainers | Understandable architecture, reproducible setup, tests, low coupling to vendors |
| Search engines | Crawlable static HTML, correct canonicals, no doorway or scaled-content patterns, valid structured data |
| Hosting / infrastructure providers (Cloudflare, Sanity, Resend, GitHub) | Usage within plan limits; correct use of APIs and secrets |
| Data-protection supervisory authority (BayLDA) | Lawful processing, data minimisation, retention, transparency |

### Architecture viewpoints used

| Viewpoint | Document | Addresses |
|---|---|---|
| Context (C4 level 1) | [architecture/system-context.md](architecture/system-context.md) | External actors and systems, trust boundaries |
| Container (C4 level 2) | [architecture/container-diagram.md](architecture/container-diagram.md) | Deployable units, technologies, protocols |
| Component (C4 level 3) and code level | [architecture/component-diagram.md](architecture/component-diagram.md) | Modules of the website and Workers, ports and adapters |
| Information | [architecture/data-model.md](architecture/data-model.md) | Content types, relationships, validation |
| Process | [architecture/publishing-workflow.md](architecture/publishing-workflow.md) | Editorial and deployment flow, failure behaviour |
| Security | [security/threat-model.md](security/threat-model.md) | STRIDE threats, controls, ASVS mapping |
| Decisions | [adr/](adr/) | Rationale, alternatives, trade-offs |

## 3. Bounded contexts (Domain-Driven Design)

| Context | Responsibility | Code |
|---|---|---|
| **Geography** | Regions, cities, coverage status, distances, nearby-city selection, region directory | `packages/domain/src/geography.ts`, `linking.ts`; schemas `region`, `city` |
| **Service Catalog** | Services, emergency gating, related services | `packages/domain` (`Service`, `serviceLinks`); schema `service` |
| **Content Publishing** | Editorial status, quality validation, routing, redirects, SEO metadata, sitemap | `packages/domain/src/publication.ts`, `quality.ts`, `routing.ts`, `seo.ts`, `site.ts`; `apps/publish-hook` |
| **Lead Management** | Inquiry intake, validation, bot protection, storage, notification, retention | `packages/contracts`, `apps/lead-api` |
| **Site Configuration** | Verified business identity, business model, opening hours, emergency confirmation | `SiteSettings` in domain; schema `siteSettings` |

The contexts share one deployment for the website (static build) and are separated at module level. Only Lead Management and the publish webhook are separate runtime units, because they handle untrusted input and secrets. See [adr/003-modular-architecture.md](adr/003-modular-architecture.md).

## 4. Functional requirements (summary)

| ID | Requirement | Verification | Status |
|---|---|---|---|
| F-01 | Homepage targets "Rohrreinigung Nürnberg"; no separate Nürnberg landing page | Domain test "serves the primary city through the homepage"; Studio filter excludes primary city | verified (unit) |
| F-02 | City landing pages generated from CMS documents via one template | `apps/web/src/pages/rohrreinigung-[slug].astro` (URL `/rohrreinigung-{city}/`); E2E Fürth/Erlangen | verified (preview build); E2E: see test run |
| F-03 | Only approved content in production; drafts excluded from routing | Domain tests; E2E "draft pages are excluded" | verified (unit) |
| F-04 | City page routable in production only with confirmed coverage and passing quality checks | Domain tests | verified (unit) |
| F-05 | Nearby-city links from relationships, limited and geographically relevant | Domain tests (`nearbyCityLinks`, `selectNearbyCities`) | verified (unit) |
| F-05a | Geographic hierarchy, ordered by population (official figures with reference date on `city`): the full directory on `/einsatzgebiete/` (Nürnberg first, then by population); homepage shows photo cards for an editorial selection (`homePage.featuredCities`, sorted by population, no rank badges since 2026-12-09, heading „Unsere Einsatzgebiete rund um Nürnberg“) plus a compact list of the remaining places; place pages link up to 6 nearby places plus the directory; the footer lists all published places by population (owner decision 2026-12-02) | Domain tests (`featuredCityLinks`, `populationDirectory`, `nearbyCityLinks`); E2E interactions | verified (unit + E2E) |
| F-05b | „Stadtteile im Detail“ from `district` documents: Nürnberg (10 statistical Stadtteile, 87 statistical Bezirke, searchable) on the homepage, each place's Stadt-/Ortsteile on its page; statistical lists labelled as such; no district pages | Content test (district mapping); E2E interactions | verified (integration + E2E) |
| F-06 | Blog with categories, TOC, author, dates, related posts | Templates + E2E | designed / E2E |
| F-07 | Redirect management from the CMS, validated | Domain tests (`validateRedirects`), `_redirects` artifact | verified (unit) |
| F-08 | Lead form with server-side validation, honest success/error states; without a configured lead API the form is replaced by the phone number (no disabled form) | lead-api tests, contracts tests, E2E validation | verified (unit/integration) |
| F-09 | Emergency page only when confirmed | Domain test | verified (unit) |
| F-10 | Production build refuses incomplete identity / legal pages / unapproved homepage | Domain tests; real Sanity production build fails as expected | verified |

## 5. Quality requirements (ISO/IEC 25010:2023)

The 2023 revision has nine product-quality characteristics. Each row gives a measurable criterion, the architectural means, and the verification.

### 5.1 Functional suitability

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QF-1 | 100 % of internal links in a production build resolve to generated pages | Route registry; links built only from registry entries; output check | `pnpm check:output` (fails on any broken internal link) | verified on fixture build when CI runs |
| QF-2 | Every generated HTML page has exactly one `<h1>`, a unique `<title>` and unique meta description | Templates; output check | `check:output` | designed / CI |
| QF-3 | Sitemap contains exactly the indexable pages; no `noindex` page in sitemap | `sitemapXml(registry.indexable())`; output check | `check:output`, domain tests | verified (unit) |
| QF-4 | No two words run together where elements meet (text without CSS reads correctly) | `{' '}` between neighbouring elements; output check `gluedWords` | `check:output`, web unit tests | verified on the Sanity preview build 2026-12-08 (257 pages, 0 issues) |
| QF-5 | No button, link or text invites a callback while the form cannot send; no editor note on an indexed build | `callbackActive()`, `showEditorNotes()`, `phoneInsteadOfCallback()` for CMS rich text; output check: `#rueckruf` links need a callback form | web unit tests; preview build checked 2026-12-08; E2E covers the active form | verified on build |
| QF-6 | Phone numbers of others in the main text never appear in Google snippets; the text around them may | `src/middleware.ts` → `hideOtherPhones()` (`data-nosnippet` per number); output check `exposedPhones` | web unit tests, `check:output` | verified on build; confirmed in Google only after recrawl |

### 5.2 Performance efficiency

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QP-1 | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (75th percentile field data, mobile) | Static HTML, self-hosted variable font (one preloaded WOFF2), no client framework, SVG illustrations instead of large images, explicit image dimensions | Lighthouse lab runs now; CrUX field data after launch | **Lab: met** on 2026-11-30 (Lighthouse 13.6.0, mobile emulation, local wrangler, fixture build): LCP 0.8–0.9 s, CLS 0–0.005, TBT 0–110 ms. **Field data (INP, CrUX) pending** until launch. Targets, not guarantees. |
| QP-2 | Lighthouse mobile Performance ≥ 90 on homepage, one city page and one article | Same as above | Lighthouse CLI against a local/staging build | **Met in lab** on 2026-11-30: homepage 99, Fürth 99, article "Wann ist eine Kanalinspektion sinnvoll?" 100 (local, not the production CDN) |
| QP-3 | Client JavaScript per page ≤ 30 KB (gzip) excluding Turnstile | Vanilla `<script>` islands only (menu, filters, form, consent map) | Inspect `dist/_astro/*.js` sizes | designed |
| QP-4 | Build time for ≤ 500 pages < 2 minutes | One GROQ request per build, in-memory model, static rendering | Timed builds | designed (23 pages build in ~2 s locally) |

### 5.3 Compatibility

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QC-1 | Works in the last two versions of Chrome, Edge, Firefox, Safari (desktop + mobile) | Standard HTML/CSS, no experimental APIs required; `<details>`/`<dialog>` native elements | Playwright (Chromium/Edge); manual cross-browser before launch | partially (Chromium only) |
| QC-2 | No hard dependency on proprietary site builders; CMS data portable | Sanity content via GROQ + Zod mapping into domain types; hosting = static files | Architecture review (ADR 002/004) | verified (design) |

### 5.4 Interaction capability (formerly usability; includes accessibility)

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QI-1 | WCAG 2.2 AA for templates | Semantic landmarks, skip link, labelled form fields with `aria-describedby` errors, visible focus (3 px orange outline), contrast-checked tokens, 44 px touch targets, no motion dependence | Manual audit + automated checks (axe or Lighthouse accessibility) | Automated: Lighthouse accessibility 100 on the three pages above (after fixing card-number contrast and logo label-in-name). **Formal manual WCAG audit pending.** |
| QI-2 | Phone call reachable in one tap on mobile from every page | Sticky mobile call bar, header CTA | E2E mobile test | designed / E2E |
| QI-3 | No horizontal overflow at 320–1440 px | Responsive layouts | Screenshot checks (`scrollWidth`), E2E | verified at 390 px and 1440 px (screenshots) |

### 5.5 Reliability

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QR-1 | A failing content validation never takes the live site down | Static deploy is atomic; a failed build simply does not deploy; last good version stays live | CI design | designed |
| QR-2 | A stored inquiry is never lost because the e-mail provider fails | Store before notify; status `notification_failed`; cron retry (max 5 attempts) | lead-api tests | verified (unit/integration) |
| QR-3 | Repeated webhook deliveries do not cause duplicate deploys beyond one coalesced run | KV idempotency key + GitHub concurrency group | publish-hook tests | verified (unit); concurrency untested on GitHub |

### 5.6 Security

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QS-1 | No secrets in the repository or in browser bundles | Secrets only in Wrangler secrets / GitHub secrets; public values prefixed `PUBLIC_` | Code review; `.gitignore` | verified (review) |
| QS-2 | Lead API rejects invalid, oversized, cross-origin and automated submissions | Zod schema, 16 KB limit, origin allow-list, honeypot, fill-time check, Turnstile, rate limit | lead-api tests | verified (unit/integration) |
| QS-3 | Webhook accepts only correctly signed, fresh requests | HMAC-SHA256 verification, constant-time compare, 5-minute window | publish-hook tests | verified (unit) |
| QS-4 | Security headers (CSP, HSTS, nosniff, frame-ancestors) on all static responses | `apps/web/public/_headers` | `wrangler dev` inspection; post-deploy check | designed |

Details: [security/threat-model.md](security/threat-model.md).

### 5.7 Maintainability

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QM-1 | Business rules are testable without Astro, Sanity or HTTP | `packages/domain` has zero framework imports; ports in Workers | Vitest suites | verified |
| QM-2 | GROQ lives in exactly one module | `apps/web/src/infrastructure/sanity/queries.ts` | Review / grep | verified |
| QM-3 | Strict TypeScript, lint and format pass in CI | `tsconfig.base.json` strict + `noUncheckedIndexedAccess`; ESLint; Prettier | CI | Passes locally (typecheck 0 errors, ESLint 0 problems, Prettier clean); CI not yet run on GitHub |

### 5.8 Flexibility (formerly portability)

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QX-1 | Hosting can move to any static host within one day | Output is plain static files; Cloudflare specifics limited to `_redirects`/`_headers` and `wrangler.jsonc` | ADR 004 | designed |
| QX-2 | Adding a city, region, service or article needs no code change | CMS-driven routes and relationships | README "Creating a new city page" | verified (preview build with seeded content) |

### 5.9 Safety

The system has no physical actuators. In this domain, safety concerns users acting on its advice. One example is a reader using chemical drain cleaners or entering a sewer shaft because of an article.

| ID | Criterion | Means | Verification | Status |
|---|---|---|---|---|
| QSa-1 | Articles advising self-help include safety warnings where relevant (chemical cleaners, sewer gases, electrical appliances near water) | `callout` block type; editorial checklist | Editorial review | content seeded with warnings; review pending |
| QSa-2 | No guaranteed arrival times or emergency promises unless confirmed | Emergency gating; quality rules; editorial guidance | Domain tests; review | verified (gating) |

## 6. Technical SEO requirements (summary)

Unique titles and descriptions, one H1, self-referencing canonicals, robots meta matching registry, XML sitemap of indexable pages only (a closed preview lists its `noindex` pages for Search Console), `robots.txt` disallowing everything outside production except Googlebot on a closed preview; a preview opened with `PREVIEW_INDEXING` (owner, 2026-12-06) is indexable like production except for pages failing their quality check, BreadcrumbList on every non-home page, Organization only for verified identity, no LocalBusiness without a verified address, no ratings or reviews markup. Details: [seo/information-architecture.md](seo/information-architecture.md).

**No ranking, indexing or traffic outcome is guaranteed by any of these measures.**

## 7. Constraints

- German public content; English code and developer documentation.
- No fabricated business information: no ratings, reviews, certificates, years in business, arrival times, prices, addresses or case studies.
- Service coverage is unverified until the business confirms it per city.
- Low initial budget: free tools and free tiers where technically feasible.

## 8. Cost assessment

Figures for third-party plans change. Check the providers' pricing pages before deciding; values marked "verify" were not checked against official pages for this document.

### 8.1 Free software (no licence cost)

Astro, TypeScript, Tailwind CSS, Sanity Studio (open source, MIT), `@sanity/client`, Zod, Vitest, Playwright, ESLint, Prettier, Wrangler, pnpm, IBM Plex Sans (SIL Open Font License, self-hosted).

### 8.2 Free usage tiers relied on

| Service | Used for | Free-tier notes |
|---|---|---|
| Cloudflare Workers static assets | Hosting the website | Static asset requests are free and unlimited; 20,000 files and 25 MiB per file per version (Cloudflare docs, verified Nov 2026) |
| Cloudflare Workers (scripts) | lead-api, publish-hook | Daily request quota on the Free plan (verify current number) |
| Cloudflare D1 | Lead storage | 5 M rows read and 100 k rows written per day, 5 GB per account (verified Nov 2026) |
| Cloudflare KV | Webhook deduplication | Free daily read/write quota (verify) |
| Cloudflare Rate Limiting binding | Lead API | GA since 2025-09; free-plan availability **not confirmed** in the docs |
| Cloudflare Turnstile | Bot protection | Free |
| Cloudflare cron triggers | Retry/retention job | 5 cron triggers per account on Free (verified Nov 2026) |
| Sanity Free plan | CMS, Content Lake, hosted Studio | Limits on seats, documents, API requests and bandwidth (verify at sanity.io/pricing). **No custom roles:** all editors have the same permissions, so content-type-specific access restrictions are not promised. |
| Resend | Notification e-mail | Free tier with monthly/daily caps (verify); requires a verified sending domain |
| GitHub Actions | CI/CD | Free for public repositories; included minutes for private repositories on the Free plan (verify) |

### 8.3 Possible production costs

| Item | When it becomes necessary |
|---|---|
| Domain name (~10–20 € per year, verify) | Always |
| Cloudflare Workers Paid plan (monthly fee, verify) | If Worker request quotas or cron limits are exceeded, or if the Rate Limiting binding is unavailable on Free |
| Sanity paid plan (per seat, verify) | If more editors, roles/permissions, or higher API usage are needed |
| Resend paid plan | If inquiry volume exceeds free caps |
| Legal review of Impressum, Datenschutz and processing agreements | Required before launch |
| Professional photography (own team, vehicles, equipment) | Recommended; stock images only with a proper licence |
| Optional: error monitoring / uptime monitoring | Recommended after launch |

PostgreSQL is **not** used. D1 covers the lead store at this scale, as recorded in [ADR 004](adr/004-hosting-strategy.md).

## 9. Implemented vs pending

| Area | Implemented | Pending / not yet done |
|---|---|---|
| Domain logic | Publication policy, ContentQualityValidator (incl. near-duplicate detection), geography, route registry, redirect validation, internal linking, SEO helpers, production readiness guard; unit tests | — |
| Website | All templates (home, services, emergency, directory, city, blog list/article, static/legal pages, 404), sitemap, robots, `_redirects`, `_headers`, consent-aware map, privacy settings dialog, lead form UI | CrUX field measurement after launch; formal WCAG audit; real photographs |
| CMS | Sanity project `ooyooxhm`; schemas, validations, Studio structure; seed script with demo content (55 docs, none approved) | Real business data; approval of content; Studio deployment (`studioHost` not set); CORS origin for a hosted Studio |
| Lead API | Worker with validation, honeypot, timing check, Turnstile, rate limiting, D1 store, dedupe, Resend notifier, cron retry/retention, dev mode; tests | D1 database, Turnstile widget, Resend domain, secrets, deployment |
| Publish hook | Worker with signature verification, replay window, KV dedupe, GitHub dispatch; tests | KV namespace, GitHub token, Sanity webhook, deployment |
| CI/CD | `ci.yml`, `deploy.yml` | GitHub repository, secrets and variables; **workflows never executed on GitHub** |
| Legal | Impressum and Datenschutz templates with `[PLACEHOLDER]` tokens | Real company data; legal review; data-processing agreements (Cloudflare, Resend); decision on Turnstile consent under § 25 TDDDG |
| Business facts | — | Confirmation of coverage per city, business model, opening hours, emergency service, homepage commitments |
