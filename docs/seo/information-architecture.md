# Information Architecture and Technical SEO

No measure described here guarantees indexing, rankings or traffic. These measures make the site technically sound and honest. Whether content is useful remains an editorial question.

## 1. URL structure

All URLs are lowercase, use German transliteration (ä→ae, ö→oe, ü→ue, ß→ss) and end with a slash. They are built only by `paths` in `packages/domain/src/routing.ts`.

```text
/                                   Homepage – targets "Rohrreinigung Nürnberg"
/leistungen/                        Services overview
/leistungen/{service}/              rohrreinigung, abflussreinigung, kanalreinigung, kanalinspektion, wc-verstopfung
/notdienst/                         Emergency service (only if published and, in production, confirmed)
/einsatzgebiete/                    Location directory (Nürnberg first, then by population; filter, consent-aware map)
/rohrreinigung-{city}/              City landing pages (rohrreinigung-fuerth, rohrreinigung-erlangen, …)
/{service}-{city}/                  One service in one town (owner, 2026-12-07): kanalreinigung-fuerth, abflussreinigung-fuerth,
                                    hochdruckspuelung-fuerth, kanalinspektion-fuerth, rohrsanierung-fuerth, wc-verstopfung-fuerth,
                                    rohrwartung-fuerth, notdienst-fuerth (H1 „Rohrreinigung Notdienst Fürth“)
/ratgeber/                          Blog listing (only generated when at least one post is published)
/ratgeber/{slug}/                   Articles
/{page}/                            ueber-uns, kontakt, impressum, datenschutz (CMS "Seite" documents)
/404.html                           Not-found page (served with status 404 by Cloudflare)
/sitemap.xml  /robots.txt           Generated per build
```

- **Nürnberg has no separate landing page.** The homepage is the Nürnberg page. The Studio hides the primary city from the city-page picker, the build excludes such a page, and city links to Nürnberg point to `/` with the anchor "Rohrreinigung Nürnberg". This avoids two pages competing for the same intent.
- **One domain, one page per town.** Town pages live at the root as `/rohrreinigung-{city}/` (search phrase + place in the URL). Separate domains per town – the pattern Google names first in its doorway policy – are deliberately not used. Breadcrumbs still show „Startseite › Einsatzgebiete › {Ort}“.
- **Services in towns** (owner, 2026-12-07, „make sure the content is different“): one page per service and town with its own researched text (`cityServicePage`). Not for „Rohrreinigung“ (that is the town page) and not for Nürnberg (its services are `/leistungen/{service}/`). The URL word is the service slug, except `abwasserrohre-erneuern` → `rohrsanierung` (the searched word; `cityServicePathWord`). Breadcrumb „Startseite › Einsatzgebiete › {Ort} › {Leistung}“ (the town page is the parent). Indexable only when the quality check passes, including the similarity check against all other service pages and the town pages (`findCityServiceDuplicates`).
- **Old URLs:** `/einsatzgebiete/{city}/` redirects permanently (301) to `/rohrreinigung-{city}/` (`LEGACY_REDIRECTS`, written to `_redirects`).
- **Reserved root segments:** static pages cannot use `leistungen`, `einsatzgebiete`, `ratgeber`, `notdienst`, `api`, `admin`, `studio`, `sitemap*`, `robots*`, `404`, `_astro` or any slug starting with `rohrreinigung-`.
- **Region pages do not exist.** Regions group places in the CMS; the directory is ordered by population. Thin region pages would add no user value.

## 2. Page-level metadata

| Element | Rule | Source |
|---|---|---|
| `<title>` | `"{SEO title} \| {brand}"` if ≤ 65 characters, otherwise the SEO title alone; the brand is never repeated | `buildPageTitle` |
| Meta description | Editor value, else a fallback (excerpt/intro), truncated at a word boundary to ≤ 160 characters | `buildMetaDescription` |
| H1 | Exactly one per page (checked in the output check). City H1s must contain the city name. | Templates; quality rule `h1_without_city` |
| Canonical | Absolute, self-referencing, normalised path with trailing slash, from `PUBLIC_SITE_URL` | `canonicalUrl` |
| Robots meta | `index, follow, max-image-preview:large` only when the route registry marks the page indexable; otherwise `noindex, nofollow`. 404 has no canonical and is `noindex`. | `robotsDirective`, `SeoHead` |
| Open Graph / Twitter | type, locale `de_DE`, title, description, URL, site name. Image only if usage rights are confirmed. | `SeoHead` |
| Language | `<html lang="de-DE">` | `BaseLayout` |

## 3. Indexing policy (fail-safe)

A page is indexable only if **all** of these hold:
- `SITE_ENV=production`;
- the page was generated, which in production means `status = approved` and every quality and coverage rule passed;
- for city pages, the editor also set `indexingAllowed`.

Every other combination yields `noindex` and keeps the page out of the sitemap:
- unknown environment values;
- preview builds;
- approved city pages without indexing permission.

| Environment | robots.txt | Sitemap | Page robots |
|---|---|---|---|
| development | `Disallow: /` | empty `<urlset>` | `noindex, nofollow` everywhere |
| preview (closed, `PREVIEW_INDEXING` false) | only `Googlebot` allowed, everyone else `Disallow: /`; names the sitemap (owner, 2026-12-04) | all pages of the build, so that Search Console can read it | `noindex, nofollow` everywhere (`check:output` fails on an indexable page) |
| preview (opened, `PREVIEW_INDEXING` true; on the domain since 2026-12-06, owner) | `Allow: /` for everyone, names the sitemap | the indexable pages | `index` on every page that passes its quality check, also in review; failing pages (e.g. legal pages with placeholders) stay `noindex`. `check:output` checks it like production |
| production | `Allow: /` + `Sitemap:` line | indexable routes only, with `lastmod` | per registry |

Production cannot even be built while the business identity, homepage approval or legal pages are incomplete (`ProductionReadinessError`). Demo claims therefore cannot become indexable by accident.

## 4. Structured data (JSON-LD)

| Type | Where | Condition |
|---|---|---|
| `WebSite` | Homepage | always |
| `Organization` | Homepage (and referenced as `provider`/`publisher` by `@id`) | Only if the business identity passes validation. Includes `address` only if `addressVerified`. |
| `BreadcrumbList` | Every non-home page | ≥ 2 crumbs |
| `Service` | Service pages, city pages and services in towns (`name` = H1, `areaServed` = the town) | `provider` only with verified identity; `areaServed` lists only cities with confirmed coverage |
| `BlogPosting` | Articles | Author as Organization ("Redaktion") unless a real person is set; image only with confirmed rights |

Deliberately **not** used:
- `LocalBusiness`: no verified office address exists. Fabricated local signals are excluded.
- `AggregateRating`/`Review`: there are no real reviews.
- `FAQPage`: Google limits FAQ rich results to authoritative government and health sites. FAQs are still rendered as HTML.

JSON-LD is serialised with `<`, `>` and `&` escaped (`serializeJsonLd`).

## 5. Status codes and redirects

- Unknown URLs: Cloudflare serves `404.html` with status **404** (`not_found_handling: "404-page"`).
- Missing trailing slash: Cloudflare redirects `/x` to `/x/` (`auto-trailing-slash`).
- CMS redirects: `_redirects` with 301/302/307/308, each emitted with and without the trailing slash. They are validated against the build (see [publishing-workflow](../architecture/publishing-workflow.md#4-url-changes-and-deletions)).

## 6. Content and keyword principles

- Location pages name the place in the H1, the H2s (e.g. „Häufige Fragen zur Rohrreinigung in Fürth“), service-card titles, CTA headings and link texts. Body text stays natural; there is no keyword-density target and no repeated keyword blocks.
- Keyword targets ("Rohrreinigung Nürnberg", "Abflussreinigung Nürnberg", "Kanalinspektion Nürnberg", "WC verstopft Nürnberg", "Rohrreinigung Kosten" …) are proposals, not verified search-volume data.
- Shared technical explanations live on the service pages. City pages link to them instead of repeating them.
- No doorway pages: a city page exists only when the business serves the place and an editor has written place-specific content (see [publishing-quality](publishing-quality.md)).

## 7. Performance and accessibility foundations

- Static HTML; one self-hosted variable font (IBM Plex Sans, latin subset, preloaded); no client framework. Illustrations are inline SVG, and images carry explicit dimensions plus `loading="lazy"` below the fold.
- Landmarks, skip link, a visible focus style, labelled form controls with linked error messages, native `<details>` for FAQs, `<dialog>` for privacy settings, and touch targets of at least 44 px.
- Third-party content (OpenStreetMap) loads only after consent. Turnstile loads only when the visitor starts filling in the form.

Core Web Vitals targets (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1) and Lighthouse ≥ 90 are **targets**. Lab measurements on 2026-11-30 (Lighthouse mobile, local fixture build) met them on the homepage, the Fürth page and one article; field data (CrUX, INP) can only be collected after launch (see [requirements](../requirements.md#52-performance-efficiency)).
