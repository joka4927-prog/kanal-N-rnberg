# Release-readiness report

**Date:** 2026-12-01 · **Scope:** Nürnberg Rohrreinigung platform (`kanal2`) · **Prepared for:** the owner, before the first commit to GitHub

## Verdict

| Question | Answer |
|---|---|
| Ready to commit and push to GitHub (`main`)? | **Yes** – all quality gates pass, no secrets or build artifacts are included, deployment is disabled. Waiting for the owner's approval. |
| Ready for production? | **No – blocked on purpose.** The production build refuses to run until the business data and legal pages are final (see "Production blockers"). |
| Deployed anywhere? | **No.** Nothing has been deployed or configured. Deployment is a separate, later task. |

## Quality gates (all run on 2026-12-01)

| Gate | Check | Result |
|---|---|---|
| A/B | Type check (all packages, `astro check`) | ✓ 0 errors |
| A/B | Lint (ESLint, `no-explicit-any` = error) | ✓ clean, 0 `any` types |
| A/B | Formatting (Prettier) | ✓ clean |
| A/B | Unit + integration tests (Vitest) | ✓ **547 passed** – domain 204, lead-api 170, web 65, publish-hook 60, contracts 48 |
| B/C | Fixture build in production mode + output checks (H1, titles, canonicals, sitemap, robots, internal links, JSON-LD) | ✓ 20 pages, 19 indexable, 4 redirect rules, 0 issues |
| B | Browser tests – smoke (`@smoke`, 10 critical journeys) | ✓ 10 passed |
| C | Browser tests – full | ✓ 25 passed |
| B/C | Coverage (all logic modules) | ✓ 82.2 % lines, 81.7 % branches overall; logic packages see below |
| B/C | Mutation testing (Stryker, break below 70 %) | ✓ **every file ≥ 70 %** (lowest 76.9 %), 4.5 min for all packages |
| C | Production build from Sanity | ✗ **blocked as intended** (`ProductionReadinessError`) |

### Coverage of the logic packages

| Package | Lines | Branches |
|---|---|---|
| `packages/contracts` (lead form contract) | 100 % | 100 % |
| `apps/lead-api` (lead processing) | 98.7 % | 96.0 % |
| `packages/domain` (publish rules, quality checks, linking, routing) | 97.0 % | 90.7 % |
| `apps/publish-hook` (Sanity webhook) | 92.0 % | 83.3 % |
| `apps/web/src/infrastructure/content` (CMS → website mapping) | 80.8 % | 91.6 % |

Not measured by Vitest (by design): Astro templates and browser scripts – they are covered by the 25 browser tests.

### Mutation scores (score = killed ÷ (killed + survived + no coverage))

| Area | File | Before | After |
|---|---|---|---|
| Lead API | notifiers (notification e-mail) | 45.9 % | **100 %** |
| | runtime (Turnstile, rate limit, logging) | 46.2 % | **100 %** |
| | processLead | 63.3 % | **98.8 %** |
| | config | 61.3 % | **98.8 %** |
| | maintenance (retries, retention) | 61.5 % | **100 %** |
| | scheduled job (index) | 50.0 % | **100 %** |
| | HTTP handler | 73.1 % | **97.6 %** |
| | D1 store | 92.9 % | **100 %** |
| Webhook | handler | 58.3 % | **98.3 %** |
| | adapters (KV, GitHub) | 65.1 % | **100 %** |
| | signature | 86.6 % | **93.9 %** |
| Publish rules | site (build, routing, readiness) | 49.6 % | **99.0 %** |
| | publication (visibility per environment) | 60.0 % | **97.8 %** |
| Content checks | quality | 46.5 % | **97.6 %** |
| Contract | lead-fields / lead | 65.5 % / 80.0 % | **93.1 % / 100 %** |
| Website mapping | schema / cache | 56.4 % / 93.8 % | **98.3 % / 93.8 %** |
| Unchanged, already ≥ 70 % | linking / routing / reviews / slug | 76.9 / 78.6 / 80.6 / 91.7 % | 76.9 / 79.7 / 80.6 / 92.8 % |

Package totals: lead-api 98.8 %, contracts 97.5 %, publish-hook 97.1 %, web 98.0 %, domain 90.6 %.

## What was fixed in this round

- **Tests only – no production code changed.** 365 new unit/integration tests (182 → 547) verify behaviour and failure scenarios, e.g.:
  - Lead API: the notification e-mail the business receives (every field, labels, fallbacks, single-line subject, reply-to only with a customer e-mail), no personal data in logs, Turnstile fails closed on HTTP/network errors, fill-time and rate-limit boundaries, dedupe at the exact day boundary, race duplicates, a failed notification recorded even when saving the status fails, 413 before reading oversized bodies, CORS and security headers.
  - Webhook: 401 for missing/malformed/expired/tampered signatures without touching storage, timestamp tolerance at the exact boundary, 1 MiB limit counted in UTF-8 bytes, dedupe key stored only after a successful dispatch, exact GitHub `repository_dispatch` request, 502 on GitHub failure.
  - Publish rules: every production blocker on its own, visibility of each status per environment, which pages are routed/indexable, near-duplicate threshold at exactly 0.45, all SEO and word-count limits at their boundaries.
- Earlier in this session (already reported): redirect targets with a leading space were wrongly rejected – fixed with a regression test.

## Remaining weaknesses (honest list)

1. **Surviving mutants (all documented as equivalent or deliberately open):** 7 in lead-api, 7 in publish-hook, 2 in contracts, 6 in web, 110 in domain (mostly in `linking.ts`/`routing.ts`, which were already ≥ 70 % and not part of this round). Each lead-api/webhook/contract/web survivor has a written reason (e.g. `?? '0'` vs `?? ''` both give `Number() === 0`; base64 padding only ever at the end).
2. **Decisions for the owner (small):**
   - FAQ duplicate check: should „große“ and „grosse“ count as the same question? Currently not decided, therefore not tested.
   - Lead API: if an API client omits a required field entirely, Zod returns an English default message. The website form always sends all fields, so visitors never see it.
   - Lead API: one `trim()` on the content type is provably redundant (headers are already trimmed by the platform); left in place to avoid touching production code.
3. **Not re-measured this round:** Lighthouse (performance/accessibility) was last measured on 2026-11-30, before the town cards, photos and new logo. Re-measure before launch.
4. `apps/web/e2e/site.spec.ts` has one guarded `test.skip` (category filter, only if the fixtures have fewer than two categories). It does not skip with the current data.

## Production blockers (kept blocked on purpose)

| Item | Status |
|---|---|
| Legal company name | missing |
| Company/brand name | **done 2026-12-04** – „Kanalreinigung Zentrale“, named by the owner (the stand-in „Noris Rohrservice“ stays blocked) |
| Domain | `kanalreinigung-zentrale.de` bought 2026-12-04; shows the **preview** build since then, open to Google since 2026-12-06. Not the production go-live |
| E-mail | placeholder `kontakt@example.com` (unreachable), no mailbox on the domain yet – blocks production. Indexed builds show no address at all |
| Phone | owner's number 0151 112 68299 (accepted) |
| Business model (own work vs. intermediary) | **done 2026-12-04** – own staff do all jobs (`businessModel = direct`) |
| Callback form | inactive (no lead API configured); every callback button is hidden and the phone number takes its place (`callbackActive()`, 2026-12-08) |
| Impressum, Datenschutz, AGB | rewritten 2026-12-04 for Kanalreinigung Zentrale; company data missing, not legally reviewed. The AGB do not block the build, they are left out until approved |
| Homepage approval | in review |
| Service areas | **done 2026-12-02** – the owner confirmed all 25 places. All 24 town pages pass the live rules. The older „nicht bestätigt“ / „geplant“ texts were rewritten the same day |
| Service pages (6), Ratgeber posts (4), „Über uns“, „Kontakt“ | **done 2026-12-02** – approved by the owner. (The first version of this report did not list them; without approved services all 24 town pages would have been excluded.) |
| Notdienst | **done 2026-12-02** – 24-hour service confirmed and page approved by the owner |

## Company and Impressum details still missing (as of 2026-12-08)

Only the owner can provide these. Nothing here may be filled in from guesses, from the 25 branch addresses (the ones checked are town halls and trade offices, not company offices) or from MEDIA MARKETING LIMITED (named in the copyright line, but not the operator). Each bracket token stays visible on the noindexed legal pages until the real value arrives.

| Detail | Bracket token (`seed/legal.ts`, Sanity page) | Where it is needed | Status |
|---|---|---|---|
| Legal form (and for a sole trader the owner's full name) | `[RECHTSFORM]` | Impressum, Datenschutz (controller), AGB (contract partner), `siteSettings.legalName` | missing; the name „Kanalreinigung Zentrale“ is given (2026-12-07). Have „Zentrale“ checked with the Impressum (§ 5 UWG, § 18 HGB) |
| Company address (street, house number, postcode, town) | `[STRASSE UND HAUSNUMMER, PLZ ORT]` | Impressum, Datenschutz | missing; the address the owner gave on 2026-12-07 belongs to a town administration and was not used |
| Representative | `[VOR- UND NACHNAME DER VERTRETUNGSBERECHTIGTEN PERSON]` | Impressum | missing |
| Commercial register and court, register number | `[REGISTER UND REGISTERGERICHT]`, `[REGISTERNUMMER]` | Impressum | missing (leave the section out if the business is not registered) |
| VAT identification number | `[UST-IDNR]` | Impressum | missing (leave out if there is none) |
| Handwerkskammer and trade | `[HANDWERKSKAMMER, BEI DER DER BETRIEB EINGETRAGEN IST]` | Impressum | missing. The owner confirmed an entry in the Handwerksrolle (2026-12-07); chamber and trade are not known, so the text about Anlage B (handwerksähnliches Gewerbe) may need to change |
| Professional liability insurance | `[NAME UND ANSCHRIFT DES VERSICHERERS, …]` | Impressum | missing (only if one exists) |
| Person responsible for the Ratgeber (§ 18 Abs. 2 MStV) | `[VOR- UND NACHNAME, ANSCHRIFT]` | Impressum | missing |
| E-mail address with a working mailbox | `[E-MAIL-ADRESSE]` | Impressum, Datenschutz, `siteSettings.email` | missing; no mailbox on the domain yet |
| Means and terms of payment | `[ZAHLUNGSARTEN UND ZAHLUNGSFRIST]` | AGB | missing |
| Place of jurisdiction (company seat) | `[ORT DES FIRMENSITZES]` | AGB | missing |
| Lawyer's review of Impressum, Datenschutz, AGB | – (`legalReviewCompleted`) | all three pages | not done |
| Branch addresses | – (`city.branchConfirmed`) | contact card per town | none confirmed; the owner must confirm per town that the address is the company's own office |
| Qualification for official Dichtheitsprüfungen | – | pages that explain the local rules | unknown; the pages promise no certificate |

## GitHub preparation

- **Excluded (verified with `git check-ignore`):** `.env`, `.env.*` (except `.env.example`), `.dev.vars`, `node_modules/`, `dist/`, `dist-fixtures/`, `.astro/`, `.wrangler/`, `.sanity/`, `apps/web/.reports/`, `apps/studio/dist/`, `coverage/`, `reports/`, `.stryker-tmp/`, `test-results/`, `playwright-report/`.
- **Example env files** contain only empty values or public settings (Sanity project id and dataset are public).
- **Secret scan:** no API keys, tokens or private keys in the 236 files to commit; no personal e-mail address.
- **Workflows:** `ci.yml` (checks on pull requests and pushes, with coverage), `mutation.yml` (weekly + manual, never deploys), `deploy.yml` (**opt-in**: runs only on a manual start or when the repository variable `DEPLOY_ENABLED=true`; a production build is additionally blocked by the readiness check). No secrets or variables are configured.
- **Not done:** no commit, no push – waiting for the owner's approval.

## Not part of this release (separate task)

Cloudflare account/token, production domain, preview URL, D1 database, Turnstile keys, Resend sender, Sanity webhook secret, GitHub token for the publish hook, Studio hosting.
