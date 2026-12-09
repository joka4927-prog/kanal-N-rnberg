# Build rules – Nürnberg Rohrreinigung platform

Rules I (Claude) follow on every change in this repo. They record decisions the owner made; change them only when the owner says so. Details live in `docs/` (architecture, data model, SEO, deployment).

## What we are building

One website on **one domain** for a drain-cleaning business in the Nürnberg region. The owner previously built one domain per town for another client; that pattern ("multiple domain names … targeted at specific regions or cities", Google doorway policy) is exactly what we avoid. Here every town is a page on the same domain.

| Page type | URL | Purpose |
|---|---|---|
| Homepage = **Rohrreinigung Nürnberg** | `/` | Main commercial page for Nürnberg. There is no `/rohrreinigung-nuernberg/` (it would compete with the homepage). |
| Town landing page | `/rohrreinigung-{town}/` (e.g. `/rohrreinigung-fuerth/`) | A complete landing page for that town: hero, services, availability, how a job runs, local information, Stadt-/Ortsteile, costs, local FAQ, nearby towns, contact form. Visitors never need another page to get help. |
| Area directory | `/einsatzgebiete/` | The full directory of all towns (Nürnberg first, then by population) with map and search. |
| Service in a town | `/{service}-{town}/` (e.g. `/kanalreinigung-fuerth/`, `/rohrsanierung-fuerth/`, `/notdienst-fuerth/`) | Owner, 2026-12-07: every service for every town, „not similar“. Own researched text per page (`cityServicePage`, text in `seed/cityServices/{town}.json`). Not for „Rohrreinigung“ (= the town page) and not for Nürnberg (= `/leistungen/`). |
| Services | `/leistungen/{service}/` | Shared technical explanations, linked from town pages, never copied into them. |
| Ratgeber | `/ratgeber/{post}/` | Articles. |

All URLs come from `paths` in `packages/domain/src/routing.ts` – never hard-code them. Old `/einsatzgebiete/{town}/` URLs redirect (301) to `/rohrreinigung-{town}/`.

Not planned (scaled-content / doorway risk): pages per district, pages for towns that are not served. Build them only if the owner asks **and** there is independent content and real search demand.

Service × town pages exist because the owner asked for all of them (2026-12-07) after being told that only „Kanalreinigung {Ort}“ (17 towns) and inspection (5 towns) showed search demand. Their condition: **not similar**. So every page has its own intro, local information, two sections built on sourced local facts (≥ 2 facts the town page does not use) and three local questions; the quality check compares each one with all other service pages and the town pages after hiding town **and** service names (`findCityServiceDuplicates`, < 0.45). A copy fails itself, never its town page. Never fill them from a template with swapped names.

## Content: what may be shared, what must be unique

- **May be shared on every town page:** layout, header/footer, phone and contact form, service descriptions, process steps, cost factors, trust points. Google: duplicate content is not a spam violation by itself.
- **Must be unique per town** (checked by `ContentQualityValidator`: 3-word-shingle similarity < 0.45 on intro + local info + local sections + FAQs, minimum word counts, ≥ 2 local FAQs):
  - service availability in that town;
  - who runs the public sewer, where the owner's responsibility ends, local rules (Entwässerungssatzung);
  - the town's Stadt-/Ortsteile;
  - questions people from that town actually ask.
- **Service information first.** Local history, architecture or rivers only when they help someone with a drain problem (e.g. flood risk → backflow protection). A town page must be useful even without its keyword.
- **Local research** (owner asked for it 2026-12-03): every town page carries two researched sections – typical local drain problems (first) and the local sewer network (last) – plus three local questions. For Nürnberg the two topics are articles of their own (`seed/blog-nuernberg.ts`), the homepage has the questions and links the articles. Data with one verbatim quote and URL per fact: `apps/studio/scripts/seed/townResearch.json`; visible sources below each section (text style „Quellenangabe“). Figures carry their date. Once a year re-check fault numbers, water hardness, inspection intervals and building dates. Keyword map, method and limits: `docs/seo/keyword-research.md`.
- **Never change only the town name.** Copied pages with a swapped town name are what Google calls doorway/scaled content; in practice they are filtered out of results and do not rank.
- Every local fact has a source in the page's `reviewNotes` (official sites first; Wikipedia marked „prüfen“). No source → leave it out.
- **Helpful and positive:** texts use the search phrase, name the problem, present our service as the solution with a link, and show what happens next. No page, article or question warns about dishonest companies or tells readers to test or compare providers (owner, 2026-12-03; all existing passages were rewritten the same day).
- **Ratgeber articles** („Tipps & Ratgeber rund um die Rohrreinigung“, owner's brief of 2026-12-04; models: `seed/ratgeber-1.ts` to `ratgeber-4.ts`):
  - everyday scene with an open question → short answer („Kurz gesagt“) → facts → mistakes the reader recognises → consequences → our service as the way out → how it feels afterwards → „Geben Sie es an unser Team ab“;
  - paragraphs of one to three sentences, bold words at the start of list items (people scan in an F shape), headings as real questions, one table, four spoken questions (`faqs`), links inside sentences (bold and underlined by CSS);
  - scenes are scenes („Samstagabend, kurz nach acht“), **never invented customer cases**, results or percentages. A case needs a real job and the customer's consent (`caseStudy`). One openly labelled example story exists (`seed/ratgeber-5.ts`, „Wie läuft eine Rohrreinigung ab?“, 2026-12-04): title, teaser and first box say that the person is invented, and it has no price, arrival time or praise. Example stories always carry this label;
  - every figure has a source and a date. **No prices, also no market ranges** (owner, 2026-12-04: „just say call us and we will let you know about the prices and the process“): name what the price depends on, then „Rufen Sie uns an oder fordern Sie einen Rückruf an. Wir informieren Sie über Preis und Ablauf.“;
  - **never name, quote or link a competitor**, also not as a source. The ADAC counts as one, it offers drain cleaning itself (owner, 2026-12-04; `pnpm check:output` fails on it). Sources are authorities, laws, municipalities, consumer advice centres, insurance information and the press;
  - one article per question, old URLs stay. „Rohrreinigung Notdienst: Ist das schon ein Notfall?“ only helps to decide; the service is `/notdienst/`. Toilet, shower and sink articles treat the one drain, „Rohr verstopft“ treats finding the spot, „Kanalreinigung“ the pipe under house and yard.
- **Titles and descriptions** (owner asked for optimised ones, 2026-12-04; made more sales-oriented after the owner's SEO audit of 2026-12-08): the search phrase comes first in both. Town titles are „Rohrreinigung {Ort} – …“, town descriptions are „Rohrreinigung in {Ort}: {problem}? 24-h-Notdienst. {what we do about a local problem only this page names}. Jetzt anrufen!“ – the local part says what we do (lösen Kalk, entfernen Wurzeln), not what the page explains; no rules, intervals or third-party phone numbers in descriptions. The audit's suggested descriptions („Professionelle Rohrreinigung in {Ort} …“ with only the name swapped) were not used: that is the template pattern the uniqueness rule forbids. The homepage title is „Rohrreinigung Nürnberg – Notdienst“, so that the brand fits behind it (`buildPageTitle`; Google's site name). Services under `/leistungen/` name Nürnberg in the description, except Rohrreinigung (that phrase belongs to the homepage). Every one is unique and fits into Google (title ≤ 580 px, description ≤ 920 px; `pnpm check:output` fails otherwise). The brand is added to the title only where it fits. The 192 service × town descriptions keep their 2026-12-07 form („… 24 h erreichbar. {local topic}“).
- German, Sie-form, plain. The place is named in H1, headings, cards and CTAs – no keyword stuffing (no repeated „Rohrreinigung {Ort}“ in body text, no lists of town names as text).

## Honesty (non-negotiable)

- Never invent business facts: company name, address, phone, prices, response times, years of experience, certifications, reviews, completed jobs. Placeholders stay visible (`[COMPANY_NAME]`) until the owner provides real data.
- Reviews only when verified + consented (§ 5b UWG). Example cards appear only where search engines do not index the site (never on an indexed build).
- Notes for editors („Redaktion: …“, „Platz für Referenzen …“, „Mustertext …“) follow the same rule: `showEditorNotes(site)`, never on an indexed build (the audit of 2026-12-08 found them in Google's copy).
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
- Town pages link only a small **geographic** selection (≤ 6 nearest, editorial first) plus the directory. They show a service card for every service that has its own page for the town.
- A service page of a town links its town page („Rohrreinigung {Ort}“), the other services of the town, the same service in ≤ 6 nearby places (Nürnberg → `/leistungen/{service}/`) and „{Leistung} im Detail“. Breadcrumb: Startseite › Einsatzgebiete › {Ort} › {Leistung}. No lists of these pages on service pages or elsewhere.
- Footer (owner decision 2026-12-02, replaces „no sitewide list“): all published towns as a compact block, Nürnberg first, then by population, link text „Rohrreinigung {Ort}“ = the H1 of the target page (owner wants the keyword there). Besides the footer, only the homepage photo cards and the area directory repeat the keyword; do not add further keyword lists.
- „Ihr Fall“ on every town page (`CaseFinder`, `lib/cases.ts`; owner, 2026-12-03): what people search for (cases and questions from the German autocomplete research), each with a short answer and a link. Each phrase appears **once and without the town name**; the town is named in the heading only. The owner's example listed „{Leistung} {Ort}“ eleven times: Google names such lists as keyword stuffing, so do not add them. Cases appear only when their service or article is published. Numbers of requests or searches only when measured.
- **One search phrase, one URL** (owner 2026-12-02: all links optimised for Google). „Rohrreinigung {Ort}“ links only to the homepage (Nürnberg) or that town page; other services are linked as „{Leistung} Nürnberg“; on town pages the card heading is the H1 of the service page of that town („Kanalreinigung Fürth“) and links there; without such a page it names the town as plain text and the link says „{Leistung} im Detail“. Use `cityLinkLabel`, `serviceKeywordLabel`, `serviceCardText`. Only the phrase is inside the `<a>` (no distances, numbers). `pnpm check:output` fails on empty, generic („Mehr erfahren“) and competing link texts.
- In production only confirmed, published towns are linked anywhere.

## Homepage order (owner, 2026-12-03)

The order follows the visitor's questions: can you help, what happens, were others happy, do you come to me, why you. Reading matter comes after that, the request closes the page. Tested in `e2e/interactions.spec.ts`; change it only when the owner says so.

1. Hero with phone number
2. Three short reasons (`homePage.highlights`, `Highlights.astro`): Modernes Equipment, Erfahrene Monteure, 24/7 persönlicher Service (owner, 2026-12-04, place left to us)
3. Leistungen
4. Ablauf in vier Schritten
5. Kundenstimmen (live only with real, verified reviews)
6. Einsatzgebiete (directly below the reviews, owner's wish)
7. Call band (`CtaBand`, jumps to the form on the same page; while the form cannot send it only offers the phone number)
8. Warum Eigentümer auf uns setzen, with the link to „Über uns“
9. Stadtteile im Detail
10. Blick ins Rohr
11. Nürnberg vor Ort
12. Ratgeber
13. Häufige Fragen
14. Kontakt and form

The owner's wording was „Modernstes Equipment“ and „ohne Schäden“. Both were softened: a superlative and a guarantee must be provable (§ 5 UWG).

„So arbeiten wir“ was removed because it repeated „Ablauf“ and „Warum …“. Its texts stay in the CMS (`trustHeading`, `trustIntro`, `trustPoints`); since 2026-12-08 the trust points appear on Über uns as „Werte“ (heading and intro are not shown).

## Districts (Stadt-/Ortsteile)

- Separate `district` documents (kind: stadtteil / ortsteil / gemeindeteil / statistischer_bezirk). Statistical lists are labelled as statistical (names ≠ everyday neighbourhood names).
- Shown as „Stadtteile im Detail“ (Nürnberg on the homepage, compact and searchable; each town on its page). Plain text, no district pages.

## Design (flat, modern, simple – owner decision 2026-12-03)

- The owner rejected the metal look („i want something modern and simple“): no metal pipes between sections, no flange ring around photos, no valve wheels, no gauge. Page layout = clean edges, rounded cards (`rounded-2xl/3xl`), one accent colour, thin lines. Photos are plain rounded images.
- Pipes appear only as flat explanatory drawings: house cross-section (a blockage backs the water up), „Blick ins Rohr“ (pull spiral / jet / cutter through the pipe), service drawings (play on hover, on touch screens when in view). Schematic and labelled as such; methods match the service texts. Fills: `components/pipes/PipeDefs.astro`, look: `styles/pipes.css`, rules: `lib/pipes.ts` (unit tested).
- Motion that starts by itself ends within five seconds (WCAG 2.2.2), so no pause button is needed; it goes on only while the visitor points at or uses the drawing. Everything must be complete without JavaScript and calm with `prefers-reduced-motion`.
- Reviews (`ReviewsSection`) stay simple: heading, rating in one line, plain white cards in one row with arrows. No pipes or gauge there (owner, 2026-12-03). All shown reviews are in the row (the average is calculated from them); example cards keep their „Beispiel“ label and stay preview-only.
- Local background on the homepage (`homePage.localPosts`, `LocalStories`) = two large cards with photo, title and short text; each leads to its own article (owner, 2026-12-03). Do not repeat the article text on the homepage and do not make it longer than necessary.
- No pipe or scroll indicator along the left edge (owner, 2026-12-02). Phones and tablets keep the thin line under the header.
- `ContactCard` (phone, request, address, e-mail on a schematic map) is the contact block for one place: town pages, homepage, Kontakt and Über uns (Nürnberg), and beside every Ratgeber article (Nürnberg; stays in view while reading, on phones below the text – owner, 2026-12-03). Look (owner, 2026-12-08): street-map header with the pin, orange call row, teal request button, address and e-mail in one list.
- **Über uns** (`AboutPage.astro`; owner 2026-12-08: structure of a reference page the owner pasted, adapted – never its claims; then „much more modern“): split hero (brand line, H1, phone, „Alle Leistungen“, four glass fact tiles) with a jump menu over its lower edge; numbered sections in an editorial layout (big outline number drawn by CSS + sticky label left, content right): 01 Unser Anspruch (CMS text, then „Unsere Technik“ as three linked cards), 02 Werte (the homepage trust points except technique, service area and phone, which have their own blocks here), 03 Team (team photo, role cards floating over its lower edge, no names), 04 Fakten (counted from the content – places, services; 24 h and own Monteure only while confirmed; count-up ≤ 1 s, skipped with reduced motion, HTML holds the final numbers), 05 Einsatzgebiet (link to `/einsatzgebiete/`, region map, no town list as text, contact card). Not adopted from the reference: branches/Standorte, fixed teams or contact persons, protective covers, documented results, binding appointments, „Fachbetrieb“.
- **Kontakt** (`ContactPage.astro`; owner 2026-12-09: like a reference contact page, in our style): dark hero with the H1 „Kontakt zur Rohr- und Kanalreinigung in Nürnberg und Umgebung“ (title tag and description unchanged), phone, „Alle Leistungen“ and a fact strip (Erreichbar, Einsatz, Region, Leistungen – only confirmed facts); „Direkter Kontakt“ (contact card with the brand as heading, „Akuter Notfall?“ box with phone and the Notdienst link) beside the form; while the form cannot send, its place is the card „Diese Angaben helfen bei der Einschätzung“ (CMS body) with the phone button and the id `rueckruf`; then „Wir kommen zu Ihnen“ with the region map. `ContactPage` JSON-LD (`contactPageJsonLd`). Not adopted from the reference: response times („werktags zeitnah“), „unverbindlich“, a second „Angebot“ form, a head office address, town names as chips.
- „Inhalt“ of an article stands in the side column (`TableOfContents`; owner, 2026-12-04): from 1280 px left of the text, in view while reading, with the current section marked; on small laptops above the contact card; on phones above the text.
- **Callback only when it works** (audit 2026-12-08): without a configured lead API (`callbackActive()`) no button, link or text invites a callback; the form's place shows the phone number (`ContactForm` call panel; on the homepage the contact card), the mobile call bar has one full-width call button. CMS rich text „Rufen Sie uns an oder [fordern Sie einen Rückruf an]“ is shown as „Rufen Sie uns an unter {phone}“ (`phoneInsteadOfCallback`, owner's review 2026-12-08); the stored text stays. With the API configured everything comes back by itself. `pnpm check:output` fails on any `#rueckruf` link whose target has no callback form. CMS texts (FAQs, Datenschutz, AGB) still describe the form.
- **Snippets:** header, menu, mobile call bar, footer, cookie dialog, source lines and photo credits carry `data-nosnippet` (Google showed the phone number twice and a municipal number in snippets). Never on main content – with one exception: phone numbers of others in the main text (town halls, sewer services, utilities) each get their own `<span data-nosnippet>` when the page is built (`src/middleware.ts`, `lib/snippets.ts`); the text around them stays in snippets. `pnpm check:output` fails on such a number without it (`exposedPhones`). Snippet changes count as confirmed only after Google has recrawled the page.
- **No run-together words:** text in two neighbouring elements needs a space between them (`{' '}`), also where CSS adds a gap – readers without CSS (AI crawlers, some snippet extraction) see one word. `pnpm check:output` fails on it (`gluedWords`).
- Favicons: `favicon.ico` (16/32/48 px), `favicon.svg`, `favicon-192.png`, `apple-touch-icon.png` (192 px, no transparency), all from the same drawing; every declared icon is a multiple of 48 px (Google).
- Do not use `content-visibility` on page sections: it saves layout time but the „Rückruf anfordern“ jump then misses the form (measured 2026-12-02).

## Images

- Own photos or freely licensed (Wikimedia Commons: CC0, PD, CC BY, CC BY-SA – never NC/ND). Credit line „Foto: … · Lizenz: … · Quelle: Wikimedia Commons“, German alt text describing what is visible, `rightsConfirmed` only when licensed.
- **AI images:** only as a symbol image („Symbolbild“ in the alt text). The team photo on Über uns (owner, 2026-12-08, `src/assets/about/kanalreinigung-zentrale-team-nuernberg*.webp`) is AI-generated. The owner removed the visible caption „KI-generiertes Symbolbild“ on 2026-12-08 after being told about § 5 UWG and EU AI Act Art. 50 (realistic AI images of people); do not add it back without the owner, and keep „Symbolbild“ in the alt text. Replace it with a real team photo when one exists. Original: `reports/originals/team.png` (not committed).
- Look at every image before publishing (no people in focus except the team symbol image on Über uns, no company names/ads, no competitors' vehicles). Article headers are cut to 7:3 and cards to 16:9: check that the subject is still visible, otherwise set `crop` (seed: `articlePhotos.json`). One photo per article.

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
- Git Bash: `MSYS_NO_PATHCONV=1` when an argument is `/`. `C:\Users\Administrator\node_modules` shadows packages (cookie is bundled via `noExternal`). Never link or junction this repo's `node_modules` into a copy: pnpm installs through the link and rewrites the originals (happened 2026-12-02; repaired with `pnpm install --offline --frozen-lockfile`). Large localhost cookies → dev scripts use `--max-http-header-size=65536`.
- Git: own repo, no commits or pushes unless asked. The home folder is also a git repo – never commit there.

## Open points (owner)

- Service area: the owner confirmed all 25 places on 2026-12-02 (`coverage = confirmed`, `indexingAllowed` on all 24 town pages). The service texts („Wir sind in … im Einsatz“) were rewritten the same day; they cover each municipality with all its Ortsteile and promise no prices, arrival times or branches.
- Notdienst: the owner confirmed a 24-hour emergency service on 2026-12-02 (`emergencyServiceConfirmed`). The site promises 24-hour phone availability only – no arrival times, no prices. Link it through `emergencyLink()`.
- New content of 2026-12-03 waits for the owner's approval (`in_review`): all 24 town pages (new sections, titles, questions), the self-help article (new section „Nichts hilft“) and the new Ratgeber posts (two of them the Nürnberg articles linked from the homepage). On 2026-12-04 six articles were rewritten and nine added (Abwasserrohr defekt, Toilette, Dusche, Spüle, Rohr verstopft, Kanalreinigung, Notfall, Altes Haus, example story), all `in_review`.
- The three reasons on the homepage are statements about the business: experienced own Monteure, and a specialist who answers the phone day and night without a waiting line. The owner confirmed both on 2026-12-04, and also that **own staff do all jobs** (`businessModel = direct`). Never write about partner companies or passing jobs on.
- Service page „Abwasserrohre erneuern und verlegen“ (`abwasserrohre-erneuern`, `in_review`): approve only after the owner confirms the entry in the Handwerksrolle. Laying and repairing pipes belongs to the licensed Installateur trade; a pure „Rohr- und Kanalreiniger“ may only clean and inspect. The owner confirmed the entry on 2026-12-07 („yes I am registered“); since then town pages show it like every other published service (all services on every town page, owner 2026-12-07). Chamber and trade for the Impressum are still missing.
- Services added on 2026-12-04 (owner: everything related to pipe cleaning), all `in_review`: „Hochdruckspülung“ (`hochdruckspuelung`), „Rohrwartung“ (`rohrwartung`, regular cleaning for Gastronomie, Gewerbe, Hausverwaltungen) and the article „Urinstein und Kalk im Abflussrohr entfernen“. „Kanal-TV-Untersuchung“ is the same service as Kanalinspektion and has no page of its own (one phrase, one URL). **Not confirmed**, so not offered: emptying Fettabscheider (disposal business), servicing Rückstauklappen, any work on drinking-water pipes.
- Official Dichtheitsprüfungen: Nürnberg and Wendelstein expect proof of qualification (Güteschutz Kanalbau group I, VDRK, DWA-KI-Pass). The owner must say whether the business has it. The service × town research (2026-12-07) found the same kind of rule in more towns: Erlangen (Wasserschutzgebiet West: Güteschutz Kanalbau D, ATV-DWA certificate or VDRK course), Schwabach (EWS § 9 Abs. 7), Stein (form stamped by a firm not involved in the building work), Forchheim (Stadtwerke must expressly approve firms that work on private drains) and every Satzung that asks for a „fachlich geeigneter Unternehmer“. The pages explain each rule and promise no certificate; Hebeanlage servicing is not mentioned either way (not confirmed).
- Service × town pages (2026-12-07): all 24 towns × 8 pages are in the CMS as `in_review`, each checked (every quote re-opened at its source, similarity, banned claims, SERP widths). Röthenbach an der Pegnitz's 2024 Entwässerungssatzung is a scanned PDF without text: its 15 quotes were checked by hand against the scan on 2026-12-07 (noted in the file's `openPoints`); an automatic quote check cannot read that source, so re-check by hand when the Satzung changes.
- Approvals: the owner approved the 6 service pages, 4 Ratgeber posts, „Über uns“ and „Kontakt“ on 2026-12-02. Five of them were reworded on 2026-12-03/04 and are `in_review` again: the services Rohrreinigung, Notdienst and Kanalinspektion, the cost article, „Über uns“. On 2026-12-09 the owner asked for „Über uns“ to introduce Kanalreinigung Zentrale instead of the website: new intro and body (who we are, how we work; the town list left the text, the page has its own service-area block), still `in_review`. Still open: homepage, Impressum, Datenschutz. Town pages need at least one approved service (`services_missing`), so judge „ready for live“ with production rules, never in preview.
- Legal pages (owner, 2026-12-04): Impressum, Datenschutz and AGB (`seed/legal.ts`) are written for Kanalreinigung Zentrale and stand in the footer column „Rechtliches“. The copyright line names MEDIA MARKETING LIMITED (`siteSettings.copyrightHolder`); that is **not** the operator in the Impressum („for this project not for media marketing“), so never fill the Impressum with its data. Bracket tokens wait for the owner: operator with legal form, address, representative, register, VAT number, Handwerkskammer, insurance, e-mail, means of payment. The AGB say that the operator is the customer's contract partner and that own Monteure do the work. A lawyer reviews all three before `legalReviewCompleted` is set.
- Contact form (owner, 2026-12-09: „for kontakt add the form section and i will give u the email soon“): the form is built (`ContactForm`) and appears by itself once the lead API runs and the repository variables `PUBLIC_LEAD_API_URL` / `PUBLIC_TURNSTILE_SITE_KEY` are set. Missing: the recipient address (`LEAD_NOTIFY_TO`, owner sends it), a Resend account with the domain verified, a Turnstile widget, the D1 database and the lead-api deploy (`docs/deployment/deployment-guide.md` § 2.3) – each with the owner's approval. Never show the form before it can send.
- Business details for production (see Publishing rules). Domain: the owner bought `kanalreinigung-zentrale.de` on 2026-12-04 (GoDaddy, DNS at Cloudflare, no mailbox yet). It shows the **preview** version since the same day (owner: „let it be live then we will see“), form inactive. The yellow line „Vorschau … nicht indexiert“ was removed at the owner's request; do not bring it back. This is not the production go-live; the production block stays. Google may **index** the preview (owner, 2026-12-06: „i want all of them can be index from google dont care for the final version“): `PREVIEW_INDEXING: 'true'` in `deploy.yml`, open `robots.txt`, the sitemap lists the indexable pages. Pages that fail their quality check stay `noindex` (now Impressum, Datenschutz, AGB: placeholders, no legal review). Indexed builds show no example reviews and leave out a missing e-mail address or legal company name instead of showing a placeholder. `'false'` closes the preview again. It changes no page or search phrase: the homepage stays „Rohrreinigung Nürnberg“. Brand name since 2026-12-04 (owner): **Kanalreinigung Zentrale** (`siteSettings.brandName`; the old „Noris Rohrservice“ was a stand-in and stays blocked for production). Legal company name: the owner named „Kanalreinigung Zentrale“ (2026-12-07; entered as `legalName`, the legal pages say „Kanalreinigung Zentrale [RECHTSFORM]“); the legal form (and for a sole trader the owner's full name) is still missing; have „Zentrale“ checked together with the Impressum (§ 5 UWG, § 18 HGB). Do not show an e-mail address on this domain before its mailbox works.
- Niederlassungen (branches): the owner sent 25 addresses on 2026-12-02; keep them exactly as sent. They are stored on `city` (`branchStreet`, `branchPostalCode`) with `branchConfirmed = false`. `ContactCard` shows them in preview without a note (owner decision); production shows „Im Einsatz in {Ort} …“ until the owner confirms, per town, that the address is the company's own office (`branchAddress()`). Never set `branchConfirmed` on their behalf. On 2026-12-07 the owner wrote that all offices are at these addresses, but the ones checked that day belong to town administrations (town halls, trade offices), so none is confirmed, and the address the owner gave for the Impressum is one of them. Builds that search engines index show only confirmed addresses (`branchAddress(city, indexed)`). The Impressum needs the company's own address.
- Content review: town pages should lead with service information; flagged facts in `reviewNotes` (e.g. Wendelstein 10 vs 20 years, Lauf 20 vs 30 years).
