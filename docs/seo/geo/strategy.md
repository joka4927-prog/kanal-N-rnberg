# Visibility in four channels: Search, Maps, AI Overviews, AI Mode (2026-12-10)

Owner's brief of 2026-12-10: the goal is no longer only position 1, but being seen and chosen in **Google's organic results, Google Maps, AI Overviews and AI Mode**. This file says what Google states about AI search, where the site stands, and what we do. It changes nothing on the site by itself.

Related:
- [weekly-geo-report.md](weekly-geo-report.md): measurement, every week.
- [ai-search-checks.md](ai-search-checks.md): manual checks of the 14 keywords and the conversational queries.
- [expert-content.md](expert-content.md): original content and documented work.
- [technical-plan.md](technical-plan.md): technical corrections, each with an approval gate.
- [uniqueness.md](uniqueness.md): how unique the 216 local pages are.
- [../search-console-api.md](../search-console-api.md): API access.

## 1. What Google says (read on 2026-12-10)

| Statement | Source |
|---|---|
| A page must be indexed and eligible to be shown with a snippet. Beyond that, the site must be included in Search generative AI features in Search Console. | https://developers.google.com/search/docs/appearance/ai-features |
| That inclusion is a site setting: Search Console › Settings › **Search generative AI**. „Include“ is the default for all properties, worldwide since 31 August 2026. „Exclude“ removes the site from AI Overviews, AI Mode and Discover AI features within 1–2 days. It is not a ranking signal for normal results. | https://support.google.com/webmasters/answer/16908024 |
| No new machine-readable files, „AI text files“, markup or Markdown are needed: „Google Search ignores them.“ There is no special schema.org markup for AI. | ai-features page |
| No need to write in a special way for AI, and no need to break content into small pieces („chunking“). | ai-features page |
| Content for every search variation, made mainly to manipulate rankings or AI answers, violates the scaled content abuse policy. Seeking inauthentic „mentions“ is „not as helpful as it might seem“. | ai-features page |
| What helps: content made from your own knowledge with a unique point of view, first-hand experience, good images and videos, and a Business Profile for local services. „Optimizing for generative AI search is … still SEO.“ | ai-features page |
| Measuring: the Search Console report for generative AI features covers AI Overviews and AI Mode **together**. The API gives clicks, impressions and CTR with `scope: "generativeAi"`, without position, from 18 May 2026. Impression share per query group exists only in the interface (Insights), in bands of 20 %. | https://developers.google.com/webmaster-tools/v1/searchanalytics/query, https://support.google.com/webmasters/answer/16984139, https://developers.google.com/search/blog/2026/12/search-generative-ai-insights |

**Consequence:** AI visibility rests on the same work as SEO: indexable, useful pages, our own facts and evidence, and a real Business Profile. A special „AI layer“ is not needed.

## 2. Where the site stands (2026-12-10)

| Requirement | State | Checked by |
|---|---|---|
| Crawling allowed | `robots.txt`: `Allow: /` for all, sitemap listed. No block for Googlebot or Google-Extended. | live request |
| Snippets allowed | robots meta `index, follow, max-image-preview:large`; no `nosnippet` or `max-snippet`. `data-nosnippet` only on header, menu, footer, call bar, source lines and third-party phone numbers (CLAUDE.md, „Snippets“). | live request, `check:output` |
| Indexable pages | 253 of 257 URLs (Impressum, Datenschutz, AGB stay `noindex` until the lawyer's review). | weekly crawl |
| AI inclusion setting | **Not checked:** only the owner can see Search Console › Settings › Search generative AI. Should read „Include“. | owner |
| llms.txt, special AI markup | none (404). Keep it that way. | live request |
| Structured data | Organization, WebSite, Service, City, BreadcrumbList. `HomeAndConstructionBusiness` with the address follows once the office is confirmed (`addressVerified`). | live HTML |
| www host | `www.` serves a full copy (200); the 301 rule is prepared, not active. | [technical-plan.md](technical-plan.md) |
| Uniqueness of local pages | editorial text: highest similarity 0.07 (limit 0.45); rendered pages: median 56 % of words unique. | [uniqueness.md](uniqueness.md) |
| Business Profile | not known to exist; name, office and phone are open owner decisions | `docs/seo/business-listings.md` |
| First-hand evidence | none published yet: no job reports, no own photos of jobs, no verified reviews | [expert-content.md](expert-content.md) |

## 3. The four channels

### Google organic results
- **What decides:** relevance, helpfulness and quality of the page; links; technical access.
- **We have:** one page per search phrase (`docs/seo/keyword-map.md`), unique local research with sources, titles and descriptions within Google's widths, and weekly reports since 2026-12-08.
- **Next:**
  - Phase 3 migration and code push, after approval: Rohrsanierung title, Kanal-TV sentences, sources, the new article.
  - www → apex rule.
  - Watch the indexing of the 192 service × town pages: „Gecrawlt – zurzeit nicht indexiert“ in large numbers is the first sign that Google treats them as variations.
- **Measure:** weekly SEO report (`reports/seo-weekly/`), overall numbers in the GEO report.

### Google Maps (local pack)
- **What decides:** Google ranks local results by relevance, distance and prominence (https://support.google.com/business/answer/7091).
  - Distance is measured from the searcher to the business location and cannot be changed by the website.
  - Prominence includes reviews and how well known the business is.
- **We have:** nothing in Maps yet as far as we know.
- **Next (owner):**
  1. Decide the exact name, the office (staffed or not) and the phone number (`business-listings.md` § 4).
  2. Create a Business Profile. Without a staffed office it is a service-area profile with the address hidden and up to 20 service areas.
  3. Pick categories that match the trade (not „Klempner“, which suggests the Installateur trade).
  4. Add real photos, and ask for reviews only from real customers (§ 5b UWG).
  5. Set the website link to the homepage.
  6. NAP exactly as on the site and in the Impressum.
- **Measure:** Business Profile performance (calls, website clicks, route requests) in the weekly GEO report, plus manual local-pack checks from phones in the towns.

### AI Overviews
- **What decides:** the same index and snippet rules. Google picks pages that answer the question and adds links.
- **We have:** answer-first Ratgeber articles („Kurz gesagt“), local facts with sources that nobody else has collected, and FAQs from real autocomplete questions.
- **Next:**
  - Original evidence: job reports, camera findings, own photos ([expert-content.md](expert-content.md)).
  - Keep answers short and correct where they are.
  - No content written for AI only.
- **Measure:** Search Console `generativeAi`, combined with AI Mode; manual checks of the 14 keywords.

### AI Mode
- **What decides:** the same index. Longer questions and follow-ups, so pages that answer the whole situation (problem, rules in the town, what happens next) have more to offer.
- **We have:** town and service pages built on local rules and problems, and the two Nürnberg articles.
- **Next:**
  - Test the conversational Nürnberg queries monthly.
  - Where AI Mode answers with sources other than ours, check whether our page actually answers that question. Add content only where it helps visitors, and only with the owner's approval.
- **Measure:** manual checks (Search Console does not separate AI Mode).

## 4. What we do not do

| Tactic | Google | Our state |
|---|---|---|
| `llms.txt` and other „AI files“ | ignored | none; do not add |
| Special schema or „Gemini markup“ | does not exist | normal structured data only |
| Texts written only for AI | not needed | texts are for readers (CLAUDE.md content rules) |
| Chopping texts into small „AI blocks“ | not needed | „Kurz gesagt“ and short paragraphs follow the owner's Ratgeber brief for readers, not for AI |
| Thousands of keyword variations | scaled content abuse | no new variation pages. The 192 service × town pages exist on the owner's request (2026-12-07) and pass the uniqueness gate; watch their indexing. |
| Inauthentic mentions, bought reviews or links | not helpful; reviews: § 5b UWG | none |

## 5. Who does what

| Task | Who | Rhythm |
|---|---|---|
| Search Console: check the „Search generative AI“ setting reads „Include“ | owner | once |
| API access for the reports (service account, restricted) | owner, with our steps | once |
| Manual AI and Maps checks (phone, in the place) | owner or staff | weekly, about 20 minutes |
| Business Profile: decisions and setup | owner | once, then weekly figures |
| Photos, camera stills and consent on real jobs | Monteure | on each suitable job |
| GEO report, analysis, proposals | Claude | weekly; changes only with the owner's approval |
