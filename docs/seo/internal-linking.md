# Internal Linking

Internal links are generated from **structured relationships** and resolved against the **route registry** of the current build (`packages/domain/src/linking.ts`). A link is rendered only if its target page is generated in that build. In production, that means the target is approved, has passed quality checks, and (for cities) has confirmed coverage. There are no hard-coded keyword link blocks and no external links are generated automatically.

## Components

| Component | Domain function | Rules |
|---|---|---|
| `NearbyCities` | `nearbyCityLinks(site, page, city)` | See algorithm below. Anchor text: „Rohrreinigung {Ort}“; shows distance as „ca. N km Luftlinie“. |
| `RegionDirectory` | `regionDirectory(site)` | Groups cities by region. Generated pages become links; places without a page are plain text („Seite folgt“ / „in Planung“). Production lists only confirmed places (plus Nürnberg) in approved regions. |
| `ServicesGrid` | `serviceCardText(service, place)` | Card headings name the place („Kanalinspektion in Fürth“). On town pages the heading is plain text and the link says „Kanalinspektion im Detail“, because the target is not about the town. On the homepage the heading is the link, except for „Rohrreinigung in Nürnberg“ (the homepage itself is the page for that phrase). |
| Footer, related services, articles | `serviceLinks(site, ids, { fallbackToAll, excludeId, withPlace: true })` | Published services only, de-duplicated. Anchor text: „Kanalreinigung Nürnberg“; the general Rohrreinigung page is „Rohrreinigung im Detail“. |
| `RelatedArticles` | `relatedPosts(site, { postIds, serviceIds, cityIds, excludeId, limit })` | Editorial picks first, then posts sharing a service or city, then newest. Never the current post. Default 3. |
| `RelatedArticles titles` (town pages) | `townArticles(site, page, cityId)` (`apps/web/src/lib/townArticles.ts`) | Four titles without teasers (2026-12-09). Editorial picks first, then articles whose topic words the town's own research uses more often than the average town page, then `relatedPosts`. Articles about Nürnberg alone are left out. Link text = article title. |
| `Breadcrumbs` | `breadcrumbs(site, path)` | Built from URL ancestors that exist in the registry. The last crumb is the current page without a link. Also emitted as `BreadcrumbList`. |
| Header navigation | `primaryNavigation(site)` | Shows Leistungen, Einsatzgebiete, Ratgeber, Über uns and Kontakt only if the section exists in the build |
| Rich-text links | `InternalLink.astro` | An `internalLink` annotation stores a document reference. The link renders only if `registry.byDocumentId()` finds a generated route; otherwise the text renders without a link, so there is no broken link. |
| Footer | `linkableSurroundingCities(site)`, registry lookups | Nürnberg plus all published places by population (link text „Rohrreinigung {Ort}“), published services, company and legal pages |
| Header, town pages (emergency) | `emergencyLink(site)` | Link to `/notdienst/`, only when `emergencyServiceConfirmed` is set and the page exists |

## Nearby-city algorithm (`selectNearbyCities`)

Inputs:
- the city;
- the editorial list (`page.nearbyCities` if set, else `city.nearbyCities`);
- all cities;
- an eligibility predicate: the city has a generated page (or is the primary city → `/`), and in production its coverage is confirmed.

1. Walk the editorial list in the editor's order. Drop the city itself, unknown ids, duplicates and ineligible cities.
2. Stop at `maxResults` (default **4**).
3. **Only if** fewer than `minEditorial` (default **2**) eligible editorial entries remain, fill up with the closest eligible cities within `maxDistanceKm` (default **20 km**, haversine on the city centre coordinates), nearest first.
4. Never exceed `maxResults`. With no coordinates, no automatic fill-up happens.

**Effect:** pages link to a few geographic neighbours, not to every city. A city 47 km away (e.g. Bamberg from Fürth) is never suggested automatically. When a neighbour's page is unpublished or its coverage revoked, the link disappears at the next build.

Example clusters used for editorial relations (organisational, not administrative):

| Cluster | Places |
|---|---|
| West | Fürth, Zirndorf, Oberasbach, Stein (+ Ansbach, Neustadt a. d. Aisch) |
| North | Erlangen, Herzogenaurach, Eckental, Forchheim (+ Höchstadt a. d. Aisch, Bamberg) |
| East | Lauf a. d. Pegnitz, Röthenbach a. d. Pegnitz, Altdorf b. Nürnberg, Feucht (+ Hersbruck, Amberg) |
| South | Schwabach, Wendelstein, Roth, Burgthann (+ Neumarkt i. d. OPf., Hilpoltstein) |

City pages also link to up to six further published places **in the same region** that are not already nearby links, plus the directory (`/einsatzgebiete/`).

## One search phrase, one URL

Checked against Google autocomplete (2026-12-02): people search „{Leistung} {Ort}“.

| Search phrase | URL | Links that use it |
|---|---|---|
| Rohrreinigung Nürnberg | `/` | footer, directory, nearby towns |
| Rohrreinigung {Ort} | `/rohrreinigung-{ort}/` | footer, homepage cards, directory, nearby towns, map |
| Abflussreinigung / Kanalreinigung / Kanalinspektion / WC-Verstopfung Nürnberg | `/leistungen/{service}/` | footer, homepage cards, related services, articles |
| Rohrreinigung Nürnberg Notdienst | `/notdienst/` | header, footer, town pages |
| Rohrreinigung Kosten / Preise, Abfluss verstopft was tun | `/ratgeber/…/` | homepage, service, town and article pages |

The full phrase map, including the articles from the keyword research of 2026-12-03, is in [keyword-research.md](keyword-research.md). „Dichtheitsprüfung“ is answered by an article with the deadlines per town; a service page follows only if the owner offers certified inspections.

## Validation

| Check | Where |
|---|---|
| Every generated link points to a registry route | By construction (all helpers read the registry) and unit tests in `packages/domain/test/domain.test.ts` ("internal linking" suite) |
| No link to unconfirmed, unpublished or own page | Unit tests ("does not link to unconfirmed or unpublished cities", "never links a page to itself") |
| No broken internal `href` in built HTML (including rich text, footer, breadcrumbs) | `pnpm check:output`. It parses every page, resolves every internal `href` against the generated files, and fails the CI job on any miss. |
| No empty or generic link text; one phrase never points to two URLs („Rohrreinigung in Fürth“ = „Rohrreinigung Fürth“) | `pnpm check:output` (`linkPhrase` in `apps/web/scripts/output-checks.ts`) |
| Nearby-city links work end to end | Playwright E2E ("nearby-city links work") |

## Anchor-text guidelines for editors

- Name what the visitor gets and where: „Rohrreinigung in Zirndorf“, „Ratgeber: Wann ist eine Kanalinspektion sinnvoll?“.
- Avoid „hier klicken“ and avoid repeating the same exact-match anchor many times on one page.
- Only link to pages that help the reader with the current topic.
