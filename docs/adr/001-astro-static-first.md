# ADR 001: Astro, static-first

- **Status:** accepted
- **Date:** 2026-11-30

## Context

The website must:
- rank for local search intents;
- load fast on mobile (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 as targets);
- stay cheap to host;
- scale to hundreds of editorially approved pages without a redesign.

Content changes a few times per week at most. Interactivity is limited to a mobile menu, filters, a consent-gated map and a callback form.

## Decision

Use **Astro 7** with `output: 'static'`, TypeScript (strict), Tailwind CSS 4, and small vanilla `<script>` islands. No UI framework runs in the browser.

- All pages are pre-rendered at build time from one content snapshot.
- Routes are generated from the domain model's route registry (`getStaticPaths`).
- `trailingSlash: 'always'` and `build.format: 'directory'` match Cloudflare's `auto-trailing-slash` handling.

## Considered alternatives

| Alternative | Why not |
|---|---|
| Astro with on-demand rendering (SSR adapter) | Not needed for content that changes rarely. Adds a runtime, cold starts, and a larger attack surface. Can be added later per route. |
| Next.js / React SPA or SSR | Heavier client JavaScript; the spec forbids client rendering of primary SEO content |
| Plain HTML or another SSG (Eleventy, Hugo) | Weaker TypeScript integration and no first-party Sanity integration; components and typed props matter for maintainability |
| Readdy / visual builder output | Proprietary hosting/database coupling; the spec forbids hard dependencies on it |

## Justification

- Static HTML is the most crawlable and cacheable format, and it costs nothing on Cloudflare static assets.
- A build either succeeds completely or does not deploy, which gives a simple, reliable failure mode.
- Astro's `astro:env` schema gives typed, validated environment variables (`SITE_ENV`, `CONTENT_SOURCE`, public lead API settings).

## Consequences

- Content changes need a rebuild, so a publish webhook triggers a build (see [publishing-workflow](../architecture/publishing-workflow.md)).
- All business rules run at build time in `packages/domain`, which keeps them testable.
- Forms need a separate backend: the lead API Worker.

## Known limitations

- Build time grows with page count. One GROQ request and in-memory rendering keep it small, but a few thousand pages would need measurement.
- No instant content preview. Editors use the preview environment (`SITE_ENV=preview`) after a rebuild. Sanity Visual Editing could be added later.
- Workaround in `astro.config.mjs`: Astro's `cookie` dependency is bundled (`noExternal`), because a `node_modules` folder in a parent directory outside the repo shadowed it on the development machine.
