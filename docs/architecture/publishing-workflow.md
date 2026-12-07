# Publishing Workflow

> **Status:** implemented in code. The Sanity webhook, the publish-hook deployment, the GitHub repository with its secrets, and the Cloudflare project **do not exist yet**, and **the workflows have never run on GitHub**. Until they are set up, deploy manually (see the deployment guide).

## 1. Editorial states

```mermaid
stateDiagram-v2
  [*] --> draft: create document
  draft --> in_review: Freigabestatus „In Prüfung“
  in_review --> draft: changes requested
  in_review --> approved: Freigabestatus „Freigegeben“
  approved --> in_review: content changed, needs re-check
  approved --> archived: withdraw
  archived --> draft
```

| State | Preview build (`SITE_ENV=preview`) | Production build |
|---|---|---|
| Sanity draft (unpublished changes) | not visible (builds read the `published` perspective only) | not visible |
| Published, `draft` / `in_review` | rendered, `noindex` (the yellow preview banner was removed on 2026-12-04, owner; the status stands in the CMS); with `PREVIEW_INDEXING=true` (domain since 2026-12-06, owner) `index` if the quality check passes | **not generated** |
| Published, `approved` | rendered, `noindex`; with `PREVIEW_INDEXING=true` `index` if the quality check passes | generated if quality and coverage rules pass; `index` only if `indexingAllowed` (city pages) |
| `archived` | not generated | not generated |

Sanity's own "Publish" action and the `status` field are two separate steps on purpose:
- Publishing makes content buildable and visible to reviewers on staging.
- Approval makes it eligible for the live site.

## 2. From "Veröffentlichen" to live

```mermaid
sequenceDiagram
  autonumber
  actor Editor
  participant Studio as Sanity Studio
  participant Lake as Content Lake
  participant Hook as publish-hook Worker
  participant KV as KV HOOK_DEDUPE
  participant GH as GitHub Actions (deploy.yml)
  participant CF as Cloudflare (nsp-web)

  Editor->>Studio: Publish document
  Studio->>Lake: mutation (published)
  Lake->>Hook: POST /sanity (signed, idempotency-key)
  Hook->>Hook: verify HMAC-SHA256 + 5 min window
  alt invalid signature
    Hook-->>Lake: 401 (no retry)
  else wrong dataset
    Hook-->>Lake: 200 ignored
  else duplicate idempotency-key
    Hook->>KV: seen?
    Hook-->>Lake: 200 duplicate (no dispatch)
  else new delivery
    Hook->>GH: POST /dispatches {event_type: sanity-publish}
    alt GitHub OK (204)
      Hook->>KV: remember key (24 h)
      Hook-->>Lake: 202
    else GitHub error
      Hook-->>Lake: 502 (Sanity retries; key not stored)
    end
  end
  GH->>GH: checks: typecheck, lint, tests, fixture build, output checks, E2E
  GH->>GH: production build from Sanity (SITE_ENV=production)
  alt ProductionReadinessError / validation error / output check fails
    GH-->>Editor: workflow fails, last good version stays live
  else success
    GH->>CF: wrangler deploy (atomic)
    CF-->>Editor: new version live
  end
```

### Repeated deliveries and bursts

- **Retries:** Sanity retries a delivery after 429/5xx responses, at least once (current Sanity docs: two retries at 30-second intervals). A retry carries the same `idempotency-key` and is skipped by the KV check.
- **Bursts:** an editor publishing several documents in a row produces several dispatches. `deploy.yml` uses a concurrency group (`production-deploy`, `cancel-in-progress: true`), so only the newest run completes, and it builds from the latest content. The build reads the full dataset, so coalescing never loses changes.
- **KV consistency:** KV is eventually consistent, so two near-simultaneous retries could both pass the check. The concurrency group makes this harmless.

### Deploy target before go-live

`deploy.yml` deploys to **preview** by default. Production must be enabled explicitly with the repository variable `DEPLOY_TARGET=production`, or chosen manually through `workflow_dispatch`. Before launch, content publishes therefore refresh the staging site instead of failing on the production readiness guard.

## 3. What a production build checks

| Check | Where | Effect on failure |
|---|---|---|
| Business identity complete (brand, legal name, E.164 phone, e-mail, business model, intermediary disclosure) | `validateBusinessIdentity` | Build aborts (`ProductionReadinessError`) |
| Homepage approved | `buildSite` | Build aborts |
| Impressum + Datenschutz present, approved, legally reviewed, no placeholders | `validateStaticPage` + readiness | Build aborts |
| CMS data matches the expected shape | Zod (`mapContent`) | Build aborts (`ContentValidationError`) |
| Duplicate URLs | `RouteRegistry` | Build aborts (`RouteConflictError`) |
| City page: approved, coverage confirmed, quality rules (see [publishing-quality](../seo/publishing-quality.md)) | `buildSite` | Page excluded (reported in `.reports/build-report.json`), rest of the site deploys |
| Service / post / page quality | validators | Item excluded and reported |
| Invalid redirects | `validateRedirects` | Redirect dropped with warning |
| Output: one H1, titles/descriptions, canonicals, robots vs. sitemap, internal links, JSON-LD, alt text, placeholders | `scripts/check-output.ts` | Workflow fails before deploy |

A single faulty city page cannot block a deploy. Missing legal or identity data blocks every production deploy, which is intended.

## 4. URL changes and deletions

| Event | Behaviour | Editor action |
|---|---|---|
| City slug changed | Old URL is no longer generated (404). All internal links switch to the new URL at the next build. | Create a **Weiterleitung** old → new (301). |
| Page unpublished, archived or set back to draft | Page disappears from routing, sitemap, directory and nearby-city links at the next build | Add a redirect to a related page if the URL had traffic |
| Document deleted | Same as unpublished; references to it are dropped (Zod defaults + registry lookups) | Same |
| City coverage set to „nicht bestätigt“ | Its page leaves production at the next build | — |
| Redirect target removed | Redirect is rejected at build time (warning) | Fix or delete the redirect |

## 5. Manual and scheduled triggers

- `workflow_dispatch` in GitHub: deploy preview or production manually.
- Future-dated posts appear with the first build after their `publishedAt`. There is no scheduler yet. Pending option: a scheduled workflow (`on: schedule`) for a daily rebuild.
