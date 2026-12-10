# Publishing Quality Governance

A technically generated page is not automatically a good page. This document defines:
- the **machine-checkable** publication requirements, enforced by the `ContentQualityValidator` in `packages/domain/src/quality.ts`;
- the **editorial** requirements that no validator can judge.

> The validator cannot determine whether Google considers content helpful. It blocks objective failure modes. Editorial judgment is still required for every page.

## 1. ContentQualityValidator

Each validator returns a report with `error` and `warning` issues (messages in German, because editors read them). An item **passes** when it has no error. In production, a failing item is **excluded** from routing, sitemap and links, and listed in `apps/web/.reports/build-report.json`. Warnings never block.

### Limits (`QUALITY_LIMITS`)

| Limit | Value |
|---|---|
| SEO title length | 25–65 characters (warning outside) |
| Meta description length | 70–160 characters (warning outside) |
| City page intro | ≥ 40 words (error) |
| Local sections | ≥ 1 (error); each < 50 words → warning |
| Location FAQs | ≥ 2 (error); each answer ≥ 12 words (error) |
| Service technical sections | ≥ 1 |
| Blog post body | ≥ 300 words |
| Near-duplicate threshold | Jaccard similarity of 3-word shingles ≥ **0.45** after replacing all city names with a neutral token |

### City landing page (`validateCityLandingPage`)

| Code | Severity | Rule |
|---|---|---|
| `city_missing` | error | Page references no existing city |
| `primary_city` | error | Page for the primary city (Nürnberg is the homepage) |
| `coverage_unconfirmed` | error | City coverage not „bestätigt“ (**verified service coverage**) |
| `seo_title_missing` / `meta_description_missing` | error | |
| `seo_title_length` / `meta_description_length` | warning | |
| `h1_missing` / `h1_without_city` | error | H1 must name the place |
| `intro_too_short` | error | **Clear user purpose**: real introduction |
| `local_service_info_missing` | error | Availability for this place must be stated |
| `local_context_missing` / `local_section_short` | error / warning | **Original local context** |
| `faq_too_few` / `faq_duplicate` / `faq_answer_too_short` | error | **Useful FAQs** |
| `services_missing` | error | At least one *published* service linked |
| `near_duplicate` | error | **Not a name-swapped copy** of another city page |
| `placeholder_text` | error | `[TOKENS]`, TODO, TBD, Lorem ipsum, „Platzhalter“, „wird ergänzt“, „Musterstraße“, XXX |
| `image_alt_missing` / `image_rights_unconfirmed` | error | **Approved imagery** |

### Other validators

- **Service:** SEO fields, summary, intro, ≥ 1 section, placeholders, image rights.
- **Blog post:** SEO (falls back to title/excerpt), excerpt, `publishedAt`, author, category (warning), ≥ 300 words, placeholders, image rights.
- **Static page:** title; legal pages need `legalReviewCompleted` and ≥ 50 words; placeholders.
- **Business identity** (`validateBusinessIdentity`): brand, legal name, E.164 phone, e-mail, confirmed business model, intermediary disclosure if intermediary. Unverified opening hours produce a warning and are not shown. In production any error **aborts the build** (**correct business identity**).

### Near-duplicate detection (why it exists)

The most common scaled-content pattern is one text with the city name swapped. `findNearDuplicates` handles it like this:
1. Take each city page's editorial text: intro, availability, local sections, FAQs.
2. Replace every known city name with the same token, longest first.
3. Build sets of 3-word shingles and compare all pairs with Jaccard similarity.

A name-swapped copy scores close to 1.0 and is rejected. The seeded pages for Fürth, Erlangen, Schwabach and Zirndorf score between 0.001 and 0.014 against each other.

## 2. Studio-side guidance (same rules, earlier)

The Studio shows most rules while editing:
- required fields;
- the slug format;
- „H1 sollte den Ort nennen“;
- one page per city;
- no page for the primary city;
- „Indexierung erst nach Freigabe“;
- coverage must be confirmed before indexing;
- the SEO length warnings;
- case studies need customer authorisation;
- legal review flag on legal pages.

The build remains authoritative.

### Output checks on the generated HTML (`pnpm check:output`)

Run on every build in CI (`apps/web/scripts/output-checks.ts`). Besides one H1, title, description, robots, canonical, sitemap, broken links, placeholders, SERP widths, duplicates, competitors and link texts, they fail on **words that run together between two elements** (`gluedWords`, added after the SEO audit of 2026-12-08). Example: `<span>E-Mail</span><a>…</a>` reads „E-Mailkontakt@…“ for every reader that takes the text without the CSS layout, e.g. AI crawlers and some snippet extraction. Fix: a space between the elements (`{' '}` in Astro). Inline elements (a, span, strong, time …) join text; block elements, `sup`/`sub`/`wbr`, scripts, SVG and comments do not count. The check runs on every generated page, indexed or not.

Two more checks came with the owner's review of 2026-12-08:

- **Callback links need a form:** a link to `#rueckruf` fails when its target page has no `<form id="rueckruf">` (while the lead API is missing, the phone panel takes the form's place).
- **Phone numbers of others:** a phone number in the page text that is not our own (the number of the page's `tel:` links) fails unless it sits inside a `data-nosnippet` element (`exposedPhones`).

### Search snippets

Header, menu, mobile call bar, footer, cookie dialog, source lines and photo credits carry `data-nosnippet`, so that Google builds snippets from the page's own content (before, it showed the phone number twice and a municipal phone number). Never put it on main content, with one exception: each phone number of others in the main text (town halls, sewer services, utilities) is wrapped in its own `<span data-nosnippet>` while the page is built (`src/middleware.ts` → `hideOtherPhones` in `lib/snippets.ts`). Readers still see the number; Google can quote the sentence but not the number. Editor notes appear only in builds that search engines do not index (`showEditorNotes`). Snippet changes are confirmed only after Google has recrawled the page (URL inspection in Search Console).

### External sources (monthly, since 2026-12-10)

Every cited source is checked once a month and after larger content changes: `pnpm --filter @nsp/web check:sources` (live site from its sitemap; `--dist dist` for a local build). It requests each external URL once with a generic user agent, one request at a time per host, and writes `sources-<date>.md/.json` with the difference to the previous run. Handling:

- **404/410 or unreachable after a retry:** find the document again at its publisher (or an archived copy) and correct the source; if the fact can no longer be sourced, take it out.
- **Permanent redirect (301/308):** replace the URL with the verified target (as done on 2026-12-10, `reports/phase3-2026-12-10/source-redirects.json`).
- **Temporary redirect (302/307):** keep the URL and watch it.
- **403/429 or a bot filter:** check in a browser. Never remove a source for this status alone, and never try to get around the block.

The yearly re-check of figures (fault numbers, water hardness, inspection intervals, building dates) stays as in CLAUDE.md.

## 3. Editorial requirements (human review)

Before setting **Freigabestatus → Freigegeben**, the reviewer confirms:

1. **Verified service coverage:** the business actually serves this place. Set „Einsatzgebiet bestätigt?“ only after confirmation.
2. **Clear user purpose:** the page answers what a resident of this place needs: availability, what happens next, local responsibilities.
3. **Original local context:** facts about the place that are true and sourced, e.g. who operates the public sewer and what the local Entwässerungssatzung says. Do not invent local facts to make pages look different. If nothing useful is known, do not publish the page.
4. **Correct business identity:** no invented technicians, branches, years of experience, certificates, ratings, testimonials, arrival times or prices.
5. **Accurate service descriptions:** methods described correctly; no guarantees.
6. **Location-specific information:** FAQs and sections are about this place, not generic copies.
7. **Approved imagery:** own photos or licensed images with confirmed rights and descriptive alt text. No fabricated before/after images.
8. **Correct internal links:** related services, posts and nearby cities make sense for this place.
9. **Prüfhinweise:** every open claim listed in „Prüfhinweise (intern)“ is resolved.

## 4. Current state of the seeded content

All seeded documents are `in_review` or `draft`, and coverage is unverified for every city. In the four sample city pages, the only failing rule is `coverage_unconfirmed`. Lauf an der Pegnitz is a deliberately incomplete draft that fails several rules, to show the template's incomplete state. Each sample page's `reviewNotes` lists its sources and the claims that still need confirmation.
