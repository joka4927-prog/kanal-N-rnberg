# Component Diagram (C4 level 3) and Code-Level Description

## 1. Website (`apps/web`)

The website follows a static-first, ports-and-adapters layout. All content decisions are made **once per build** in the domain package; templates only render what the resulting `SiteModel` allows.

```mermaid
flowchart TB
  subgraph build["Astro build (Node)"]
    pages["<b>Pages</b><br/>src/pages/**<br/>index, leistungen/[slug], einsatzgebiete/index, rohrreinigung-[slug],<br/>ratgeber/[...index], ratgeber/[slug], [slug], 404,<br/>sitemap.xml.ts, robots.txt.ts, cf-redirects.txt.ts, build-report.json.ts"]
    features["<b>Feature components</b><br/>src/features/{geography,services,blog,leads,seo}<br/>CityHero, NearbyCities, AreaPreview, DistrictDetails, RegionDirectory, RegionMap, MapConsent,<br/>ServiceCard, ServicesGrid, BlogCard, RelatedArticles, TableOfContents,<br/>ContactForm, SeoHead, Breadcrumbs"]
    ui["<b>Layout + UI</b><br/>src/layouts, src/components/{layout,ui,sections,content}<br/>BaseLayout, SiteHeader, SiteFooter, MobileCallBar,<br/>PrivacySettings, FAQAccordion, RichText …"]
    access["<b>Content-access layer</b><br/>src/infrastructure/content/index.ts<br/>getSite() – memoized per build"]
    port["<b>ContentSource port</b><br/>src/infrastructure/content/source.ts"]
    sanityAd["<b>Sanity adapter</b><br/>infrastructure/sanity/sanitySource.ts + queries.ts<br/>sanity:client, one GROQ query"]
    fixtureAd["<b>Fixture adapter</b><br/>infrastructure/content/fixtureSource.ts<br/>fixtures/content.snapshot.json + scenario.ts"]
    mapping["<b>Boundary validation + mapping</b><br/>infrastructure/content/schema.ts (Zod)"]
    domain["<b>packages/domain</b><br/>buildSite → SiteModel"]
    integ["<b>Build integration</b><br/>integrations/cloudflare-artifacts.mjs<br/>cf-redirects.txt → _redirects; report → .reports/"]
  end
  scripts["<b>Browser scripts</b> (bundled, vanilla TS)<br/>mobile menu, directory filter, category filter,<br/>lead-form.ts + validate.ts, consent map, privacy dialog"]

  pages --> features & ui
  pages --> access
  features --> access
  access --> port
  port --> sanityAd & fixtureAd
  access --> mapping --> domain
  pages -. "client <script>" .-> scripts
  integ -. "after build" .-> pages
```

### Code-level notes

| Module | Key elements | Notes |
|---|---|---|
| `infrastructure/sanity/queries.ts` | `SITE_CONTENT_QUERY` (`defineQuery`) | The **only** place with GROQ. Projects every type into a raw snapshot with ids, references (`…Ids`), rich text with resolved `internalLink` targets, and image asset metadata. |
| `infrastructure/content/schema.ts` | `rawContentSchema`, `mapContent()`, `ContentValidationError` | Zod validation at the boundary. GROQ `null`s become safe defaults; malformed required data fails the build with field paths. Image URLs are built with `@sanity/image-url` (respecting crop/hotspot). |
| `infrastructure/content/index.ts` | `getSite()`, `buildReport()` | Selects the adapter from `CONTENT_SOURCE`, maps, removes offers of the callback form while it cannot send (`withoutCallbackOffers`), calls `buildSite()` with `SITE_ENV` and `import.meta.env.SITE`. Refuses fixture content when `DEPLOY=true`. |
| `fixtures/scenario.ts` | `applyScenario()`, `SCENARIO` | Deterministic test data on top of a recorded snapshot. |
| `features/seo/SeoHead.astro` | title, description, robots, canonical, OG, JSON-LD | Robots and canonical come from the route registry (`site.isIndexable(path)`). |
| `features/leads/lead-form.ts` | `initLeadForms()` | Progressive enhancement; shows success only after a 2xx `ok: true` response; loads Turnstile on first interaction; idempotency key per form instance. |
| `lib/callback.ts` | `withoutCallbackOffers()`, `phoneInsteadOfCallback()`, `dropCallbackOffers()` | While no lead API is configured: „… oder Rückrufformular“ clauses leave the built text, a „… oder [Rückruf-Link]“ becomes the phone number. Stored CMS texts stay; legal pages are left alone. |
| `lib/snippets.ts`, `middleware.ts` | `hideOtherPhones()` | Runs on every built page: phone numbers of others in the text get their own `<span data-nosnippet>`. |
| `lib/mapLayout.ts` | `layoutMap()` | Projects city coordinates into an SVG, de-overlaps labels, draws 10/20/40 km rings. No third-party tiles. |
| `integrations/cloudflare-artifacts.mjs` | `astro:build:done` hook | Renames the redirects endpoint output to `_redirects`, moves the build report out of the public output. |

## 2. Domain package (`packages/domain`)

```mermaid
flowchart LR
  model["model.ts<br/>types only"]
  text["text.ts<br/>plain text, placeholders,<br/>dates, reading time"]
  slug["slug.ts<br/>normalizeSlug, reserved segments"]
  geo["geography.ts<br/>distanceKm, selectNearbyCities,<br/>groupCitiesByRegion, projectToViewBox"]
  pub["publication.ts<br/>isStatusVisible, parseEnvironment,<br/>ProductionReadinessError"]
  quality["quality.ts<br/>ContentQualityValidator:<br/>validateCityLandingPage, validateService,<br/>validateBlogPost, validateStaticPage,<br/>validateBusinessIdentity, findNearDuplicates"]
  routing["routing.ts<br/>paths, RouteRegistry,<br/>validateRedirects, toCloudflareRedirects"]
  site["site.ts<br/>buildSite → SiteModel"]
  linking["linking.ts<br/>nearbyCityLinks, featuredCityLinks, serviceLinks,<br/>relatedPosts, regionDirectory,<br/>breadcrumbs, primaryNavigation"]
  seo["seo.ts<br/>titles, canonical, robots,<br/>JSON-LD builders, sitemap, robots.txt"]

  site --> pub & quality & routing
  linking --> geo & routing
  quality --> text
  routing --> slug
  seo --> routing
```

`buildSite(content, { env, siteUrl, now })` is the central function. In one pass it:

1. validates the business identity (production: errors abort);
2. filters and validates services (emergency only if confirmed in production);
3. computes near-duplicates across visible city pages, validates each page, and drops pages without a city, for the primary city, for `not_served` cities, duplicate pages per city, and (production) pages failing quality;
4. filters and validates posts (production: past `publishedAt` only) and static pages (reserved slugs rejected);
5. checks production readiness (Impressum, Datenschutz, approved homepage) and throws `ProductionReadinessError` with every problem;
6. registers all routes in a `RouteRegistry` (throws `RouteConflictError` on duplicates);
7. validates redirects against the registry;
8. returns lookup helpers (`cityHref`, `serviceHref`, `postHref`, `pageHref`, `isIndexable`).

The package has **no runtime dependencies**. The Studio imports it for slug generation, slug validation and quality limits, so editors get the same rules the build enforces.

## 3. Lead API (`apps/lead-api`)

```mermaid
flowchart LR
  http["http/handler.ts<br/>routing, CORS allow-list, body limit,<br/>JSON parse, status mapping"]
  app["application/processLead.ts<br/>honeypot → schema → fill time →<br/>rate limit → Turnstile → dedupe →<br/>store → notify"]
  maint["application/maintenance.ts<br/>retry notifications (max 5),<br/>stuck pending > 10 min,<br/>retention delete"]
  ports["application/ports.ts<br/>LeadStore, Notifier, RateLimiter,<br/>BotVerifier, Clock, IdGenerator,<br/>Hasher, Logger"]
  d1["adapters/d1LeadStore.ts"]
  notif["adapters/notifiers.ts<br/>ResendNotifier, LogNotifier"]
  rt["adapters/runtime.ts<br/>Turnstile verifier, rate-limit binding,<br/>Web Crypto hasher, ids, clock"]
  cfg["config.ts<br/>resolveMode (unknown → production),<br/>resolveConfig, createDependencies"]
  idx["index.ts<br/>fetch + scheduled handlers"]

  idx --> cfg --> http --> app --> ports
  idx --> maint --> ports
  d1 & notif & rt -. implement .-> ports
```

The application service has no dependency on the Workers runtime or an HTTP framework. Tests run it in Node with in-memory adapters and a `node:sqlite`-backed fake D1 that applies the real migration.

## 4. Publish hook (`apps/publish-hook`)

| Module | Responsibility |
|---|---|
| `signature.ts` | Parse `sanity-webhook-signature: t=<ms>,v1=<base64url>`; HMAC-SHA256 over `${t}.${rawBody}`; constant-time comparison; 5-minute tolerance |
| `handler.ts` | Path/method check, fail closed (503) when unconfigured, body limit (1 MiB), signature, dataset filter (wrong dataset → 200 ignored, so Sanity does not retry), idempotency check, dispatch, status mapping (GitHub failure → 502 so Sanity retries) |
| `adapters.ts` | KV-backed `DedupeStore` (TTL 24 h), GitHub `Dispatcher` (`event_type: sanity-publish`) |
| `ports.ts` | `Dispatcher`, `DedupeStore`, `Logger` |
