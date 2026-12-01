# Container Diagram (C4 level 2)

```mermaid
flowchart LR
  subgraph people[" "]
    visitor["Visitor<br/>[Person]"]
    editor["Editor<br/>[Person]"]
  end

  subgraph repo["Repository (pnpm workspace)"]
    direction TB
    web["<b>Website</b><br/>[Container: Astro 7, static HTML]<br/>apps/web<br/>Generated at build time; served as static assets"]
    studio["<b>Sanity Studio</b><br/>[Container: React SPA]<br/>apps/studio<br/>Schemas, validation, editorial structure"]
    leadapi["<b>Lead API</b><br/>[Container: Cloudflare Worker, TypeScript]<br/>apps/lead-api<br/>POST /v1/leads, GET /health, cron"]
    hook["<b>Publish hook</b><br/>[Container: Cloudflare Worker, TypeScript]<br/>apps/publish-hook<br/>POST /sanity"]
    domain["<b>Domain package</b><br/>[Library]<br/>packages/domain"]
    contracts["<b>Contracts package</b><br/>[Library: Zod]<br/>packages/contracts"]
  end

  lake[("Sanity Content Lake<br/>dataset production (public)")]
  d1[("Cloudflare D1<br/>nsp-leads")]
  kv[("Cloudflare KV<br/>HOOK_DEDUPE")]
  turnstile["Cloudflare Turnstile"]
  resend["Resend API"]
  gha["GitHub Actions<br/>ci.yml / deploy.yml"]
  assets["Cloudflare Workers<br/>static assets (nsp-web)"]

  visitor -- "HTTPS GET" --> assets
  assets -. "serves build of" .- web
  visitor -- "fetch JSON (CORS)" --> leadapi
  visitor -. "widget script" .-> turnstile
  editor -- "HTTPS" --> studio
  studio -- "Sanity API" --> lake
  web -- "GROQ at build (published perspective)" --> lake
  lake -- "GROQ webhook (signed)" --> hook
  hook -- "dedupe" --> kv
  hook -- "repository_dispatch" --> gha
  gha -- "build + wrangler deploy" --> assets
  leadapi -- "SQL" --> d1
  leadapi -- "siteverify" --> turnstile
  leadapi -- "send e-mail" --> resend
  web --> domain
  studio --> domain
  web --> contracts
  leadapi --> contracts
```

## Containers

| Container | Technology | Runtime | Responsibility | Deployed as |
|---|---|---|---|---|
| Website (`apps/web`) | Astro 7, TypeScript, Tailwind CSS 4, `@sanity/astro`, Zod | Build time (Node ≥ 22.23.4); browser for small scripts | Load content, validate, build site model, render static pages, sitemap, robots, `_redirects` | Cloudflare Workers static assets, `nsp-web` (assets-only, no Worker script) |
| Sanity Studio (`apps/studio`) | Sanity 6, React 19 | Editor's browser | Content model, field validation, editorial structure, seed script | `sanity deploy` (hosted Studio), not yet deployed |
| Lead API (`apps/lead-api`) | TypeScript, Zod | Cloudflare Workers | Validate and protect inquiries, store in D1, notify via Resend, retry and retention cron | Worker `nsp-lead-api` |
| Publish hook (`apps/publish-hook`) | TypeScript, Web Crypto | Cloudflare Workers | Verify Sanity webhook signatures, dedupe deliveries, dispatch the GitHub deploy | Worker `nsp-publish-hook` |
| Domain (`packages/domain`) | Plain TypeScript | Imported at build time and in the Studio | Publication policy, quality, geography, routing, linking, SEO | Source package (no build step) |
| Contracts (`packages/contracts`) | Zod 4 | Imported by website and lead API | Lead request/response contract, German field messages | Source package |

## Why two Workers instead of one

- The **lead API** receives untrusted public traffic.
- The **publish hook** holds a GitHub token that can trigger deployments.

Keeping them apart gives least privilege: a vulnerability in public form handling cannot reach the deploy credential. Each Worker also has its own secrets, bindings and logs. Running two small Workers costs nothing extra on Cloudflare's model. See [ADR 004](../adr/004-hosting-strategy.md).

## Communication

| From → To | Protocol | Authentication |
|---|---|---|
| Browser → static site | HTTPS GET | none (public) |
| Browser → lead API | HTTPS POST JSON, CORS | Origin allow-list + Turnstile token (production) |
| Website build → Sanity | HTTPS GROQ, API version 2025-02-19, perspective `published` | none (public dataset; drafts are not readable without a token) |
| Sanity → publish hook | HTTPS POST, `sanity-webhook-signature` | HMAC-SHA256 shared secret |
| Publish hook → GitHub | HTTPS POST `/repos/{owner}/{repo}/dispatches` | Fine-grained PAT (Contents: write) |
| GitHub Actions → Cloudflare | Wrangler (Cloudflare API) | API token (secret) |
| Lead API → Turnstile / Resend | HTTPS | Secret key / API key (Worker secrets) |
