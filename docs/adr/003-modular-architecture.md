# ADR 003: Modular architecture — pure domain package, ports and adapters, pnpm workspace

- **Status:** accepted
- **Date:** 2026-11-30

## Context

The spec asks for separated domain, application, infrastructure and presentation responsibilities. It also asks for bounded contexts (Geography, Service Catalog, Content Publishing, Lead Management, Site Configuration) and hexagonal boundaries where they protect real business logic. It equally warns against unnecessary packages and interfaces.

## Decision

A **pnpm workspace** with:

```text
apps/web            presentation + infrastructure (Sanity/fixture adapters, Zod boundary)
apps/studio         CMS schemas (imports domain rules)
apps/lead-api       Worker: application service + ports + adapters
apps/publish-hook   Worker: small, with ports for dispatch and dedupe
packages/domain     pure TypeScript domain logic, zero runtime dependencies
packages/contracts  Zod contract of the lead API (+ dependency-free field definitions)
```

- **Domain first:** publication policy, quality validation, geography, routing, linking and SEO live in `packages/domain`. It imports no framework, CMS or HTTP library. Astro pages call `getSite()` and render; they do not decide.
- **Ports where they pay off:**
  - the content source (`ContentSource`: Sanity or fixtures), which enables deterministic builds and E2E tests;
  - the lead API's `LeadStore`, `Notifier`, `RateLimiter`, `BotVerifier`, `Clock`, `IdGenerator`, `Hasher`, `Logger`, which make the inquiry logic testable in Node without the Workers runtime;
  - the publish hook's `Dispatcher` and `DedupeStore`.

  Presentational components have no interfaces.
- **Packages are consumed as TypeScript source** (`exports: ./src/index.ts`). Vite, Wrangler (esbuild), Vitest and the Sanity CLI all compile TypeScript, so internal packages need no build step.
- **The spec's separate `packages/validation` is merged into `packages/contracts`.** The only shared runtime validation is the lead contract. CMS validation belongs to the web adapter (Zod over GROQ results), and content-quality validation belongs to the domain. A third package would split one schema across two packages without a separate responsibility. `contracts` exposes `@nsp/contracts/lead-fields` (constants, no Zod) for browser code, so the form bundle stays small.
- **The repository root is the project root** (`nuernberg-seo-platform`, checked out as `kanal2` locally). No extra top-level folder.

## Considered alternatives

| Alternative | Why not |
|---|---|
| Everything inside `apps/web/src/features/*` | Business rules would depend on Astro, and the Studio could not reuse them |
| Full clean architecture with repositories/use-case classes per entity | Ceremony without benefit for build-time transformations |
| Separate packages per bounded context | Five tiny packages with heavy cross-imports (linking needs geography, routing and publication); module boundaries inside one package are enough |
| Monorepo tool (Nx/Turborepo) | pnpm workspaces + Vitest projects cover the needs |

## Justification

- The rules that matter most are unit-tested in isolation: indexability, coverage, near-duplicates, link targets and readiness.
- Adapters can be swapped without touching rules. A different CMS or host changes `infrastructure/*` or one Worker adapter.
- Dependency direction is one-way: apps → packages, and contracts → zod only. There are no cycles.

## Consequences

- The `SiteModel` is the single read model for templates; adding a page type means extending `buildSite` and the registry.
- Bounded contexts are modules, not deployables. Only Lead Management and the publish webhook are separate runtimes, for security reasons ([ADR 004](004-hosting-strategy.md)).

## Known limitations

- `packages/domain` is one package containing several contexts. If it grows large, `geography`/`linking` and `quality` can be split without API changes.
- Some shared presentation text (cost factors on city pages) lives in a component rather than the CMS. It is accurate generic text with no figures, and can be moved into the CMS later.
