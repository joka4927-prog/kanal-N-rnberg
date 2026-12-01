# ADR 002: Sanity as headless CMS

- **Status:** accepted
- **Date:** 2026-11-30

## Context

Editors must manage relationship-heavy content without code changes:
- regions, cities, city landing pages;
- services, blog posts, case studies;
- legal pages and redirects.

They need a draft/review/approved workflow and validation that mirrors the website's quality rules. The budget favours free tiers.

## Decision

- Use **Sanity** with a standalone Studio (`apps/studio`), project `ooyooxhm`, and a public dataset `production`.
- The website reads content through the official **`@sanity/astro`** integration with `apiVersion: '2025-02-19'`, `perspective: 'published'` and `useCdn: false`.
- **One GROQ query** (`SITE_CONTENT_QUERY`) loads the whole site per build.
- The query result is validated with **Zod** and mapped into domain types before any template sees it.
- The editorial workflow uses a custom `status` field (Freigabestatus) on top of Sanity's publish action.
- Studio validation reuses `packages/domain`: the slug rules, the quality limits, and reserved-slug checks.

## Considered alternatives

| Alternative | Why not |
|---|---|
| Markdown/MDX in Git | Editors would need Git; relationships (city ↔ region ↔ services) are awkward; no validation UI |
| WordPress (headless) | Hosting/maintenance and plugin security surface; weaker structured modelling |
| Contentful / Storyblok | Comparable features; Sanity's open-source, code-defined Studio and GROQ fit the custom validation and relationship needs better, and the user chose Sanity |
| Sanity with a private dataset + read token | Possible. It adds a secret to every build; content is public website content anyway. Drafts stay private in a public dataset. |

## Justification

- Schemas are code, so they are reviewed, versioned and share rules with the website.
- GROQ projections flatten references into id arrays, giving one request and no N+1 queries.
- `perspective: 'published'` is set explicitly because the integration's default API version would otherwise return drafts.
- Async validations prevent the common mistakes up front: two pages for one city, a page for the primary city, indexing an unapproved or unconfirmed page.

## Consequences

- The dataset is **public**: anything published is readable by anyone. Form submissions and customer data must never be stored in Sanity. They go to D1 via the lead API.
- Content is validated twice: in the Studio for editor feedback, and in the build (authoritative).
- Seed content is created by an idempotent script (`pnpm --filter @nsp/studio seed`) with Sanity-generated ids.

## Known limitations

- **Free plan has no custom roles.** All editors can edit all document types; content-type-specific permissions are not promised. Approval discipline is organisational, supported by the "Wartet auf Freigabe" list.
- No scheduled publishing on the Free plan. Future-dated posts appear with the next build after their date.
- The Studio is not deployed yet (`studioHost` is commented out in `sanity.cli.ts`). A hosted Studio needs its origin added to the project's CORS settings.
- No TypeGen yet. Types come from the Zod schemas in the web adapter; TypeGen could replace the hand-written raw schema later.
