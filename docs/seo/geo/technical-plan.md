# Technical corrections for search and AI visibility: plan without automatic deployment (2026-12-10)

Every push to `main` deploys the site (`.github/workflows/deploy.yml`). So nothing in this plan goes live by itself. Each item has a gate: the owner's approval, and for code or content an explicit push request.

## Baseline (live, checked 2026-12-10)

| Check | Result |
|---|---|
| `robots.txt` | `Allow: /` for all, sitemap listed |
| Robots meta | `index, follow, max-image-preview:large`; no snippet limits. Legal pages `noindex` until the lawyer's review. |
| `data-nosnippet` | header, menu, footer, call bar, sources, third-party numbers only |
| Sitemap | 253 indexable URLs, `lastmod` on content pages |
| Structured data | Organization + WebSite (homepage), Service + City (services, town and service pages), BlogPosting (Ratgeber), ContactPage, BreadcrumbList |
| `llms.txt` | none (correct: Google ignores such files) |
| Hosts | `www.` serves a full copy (200); `/index.html` and URLs without a slash answer 307 |

## Procedure for every change

1. Implement locally. Run test gate B (`pnpm verify`, E2E smoke, coverage and mutation of changed logic).
2. The owner sees the change (diff, screenshots, or a dry run for Sanity) and approves it.
3. Push only on an explicit request. Before it: full E2E and a Sanity build with `check:output` (owner's rule).
4. After the deploy: `pnpm --filter @nsp/web verify:live` (all sitemap URLs) and `perf:check`.
5. Note the change with its date in the next weekly report, so effects can be told apart.

Sanity content: backup, dry run, migration with `ifRevisionId`, then delete the one-off script (CLAUDE.md).

## Items

| # | Item | Channel | State | Gate | Verify / roll back |
|---|---|---|---|---|---|
| 1 | Search Console › Settings › **Search generative AI** reads „Include“ | AI Overviews, AI Mode | not checked (owner's account) | owner looks; change only if it says „Exclude“ | the GEO report shows AI impressions after some days |
| 2 | Search Console API access (service account, restricted) | measurement | code ready, inactive | owner sets it up ([../search-console-api.md](../search-console-api.md)) | `gsc:fetch --week`; revoke by deleting the key |
| 3 | **www → apex 301** and `index.html` 301 (Cloudflare redirect rules) | organic (one host), all | prepared, `docs/deployment/www-and-redirects.md` | owner activates in Cloudflare at the deployment approval | `verify:live --expect-www-redirect`; roll back: switch the rules off |
| 4 | **Phase 3 content migration + code push**: Rohrsanierung title/H1, Kanal-TV sentences, sources of 8 articles, new article, footer link texts, redirected sources | organic, AI | done 2026-12-10 (owner: „push all“): migrated (48 changed, 1 new, 0 conflicts) and pushed | owner approves the migration and asks for the push | `verify:live`; backup JSON for each document |
| 5 | **Office address confirmed** → address in contact card, footer, Kontakt line, and `HomeAndConstructionBusiness` JSON-LD with the address | Maps, AI (entity) | done 2026-12-10 on the owner's instruction (`addressVerified = true`) | only the owner sets „Anschrift bestätigt“ (right to use the office) | Rich Results Test on the homepage; the address must match the Business Profile |
| 6 | **Google Business Profile** (service-area profile unless the office is staffed) | Maps, AI (local) | not known to exist | owner: name, office, phone (`docs/seo/business-listings.md` § 4) | profile verified; NAP identical to the site |
| 7 | **Legal pages indexable** after the lawyer's review (`legalReviewCompleted`) | trust, entity | `noindex` | lawyer | robots meta `index` on Impressum, Datenschutz, AGB |
| 8 | **E-mail DNS**: SPF, DKIM, DMARC `rua` | trust (mail from kontakt@ reaches people) | records prepared, `docs/deployment/email-dns.md` | owner in Cloudflare DNS and the Google Admin console | mail-tester; DMARC reports |
| 9 | **Cloudflare Web Analytics:** make sure the dashboard's automatic injection is off; statistics only with consent | privacy (no effect on ranking) | prepared and off; Datenschutz section 7 held back for the lawyer | owner checks the dashboard; lawyer | no beacon script in the live HTML without consent |
| 10 | **Indexing of the 192 service × town pages** | organic, AI | indexable since 2026-12-06 | none (watching only) | weekly: Search Console › Pages. Many „Gecrawlt – zurzeit nicht indexiert“ → decision rules in `docs/seo/search-console.md`; never merge automatically |
| 11 | **„Abfluss verstopft Nürnberg“ target** (`/leistungen/abflussreinigung/` proposed) | organic, AI | proposal, not applied | Search Console data over ≥ 28 days, then the owner | `docs/seo/cannibalization.md` |
| 12 | **Job reports also on the service pages of their town** | AI (evidence) | proposal; useful only once real job reports exist | owner, after the first `caseStudy` | E2E: the report shows on both pages |
| 13 | **AI symbol images** of the services uploaded (one-off, applied and deleted), labelled | none for ranking; visitors | done 2026-12-10 (owner: „push all“): 11 places in Sanity, pushed | owner's approval of the images and alt texts | `check:output` (label present) |

**Order:** 1 and 2 (minutes, no risk) → 4 (content waits for it) → 3 together with the next deploy → 6 and 5 (owner decisions) → 8 and 9 → 7 after the lawyer → 10 and 11 watched weekly → 12 when job reports exist.

## Not planned, and why

| Idea | Why not |
|---|---|
| `llms.txt`, AI text files, special AI markup | Google ignores them ([strategy.md](strategy.md) § 1) |
| Separate rules for AI crawlers in `robots.txt` | nothing to block or allow for Google: AI features use Googlebot's index. Google-Extended affects Gemini training and grounding, not Search. |
| Chopping pages into „AI blocks“, FAQ blocks on every page | not needed; text stays written for readers |
| More pages per keyword variation or district | scaled content risk; CLAUDE.md „Not planned“ |
| IndexNow | Google does not use it |
