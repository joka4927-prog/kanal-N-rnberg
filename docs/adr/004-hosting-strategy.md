# ADR 004: Hosting on Cloudflare (Workers static assets + two Workers + D1)

- **Status:** accepted (not yet deployed)
- **Date:** 2026-11-30

## Context

The site is static. The only server-side needs are:
- receiving inquiries securely;
- turning CMS publishes into deployments.

Requirements: low cost, simple operations, EU visitors, GDPR-aware processing, no proprietary site-builder hosting.

## Decision

1. **Website:** Cloudflare **Workers static assets**, as an assets-only Worker (`apps/web/wrangler.jsonc`: `assets.directory ./dist`, `not_found_handling: "404-page"`, `html_handling: "auto-trailing-slash"`). There is **no Astro adapter**: Cloudflare's and Astro's guides state that a purely static Astro site needs none. `_redirects` is generated from CMS redirects; `_headers` (`public/_headers`) sets CSP, HSTS, nosniff, frame-ancestors and the immutable cache for `/_astro/*`. A `preview` environment (`nsp-web-preview`) serves staging builds.
2. **Lead API:** a dedicated Worker (`nsp-lead-api`) with **D1** for durable storage, the Workers **Rate Limiting binding**, **Turnstile** server verification, **Resend** for notification e-mail over HTTPS, and a daily **cron trigger** for retries and retention.
3. **Publish hook:** a separate Worker (`nsp-publish-hook`) with **KV** for idempotency and a GitHub fine-grained token.
4. **CI/CD:** GitHub Actions builds and deploys with Wrangler.

## Considered alternatives

| Alternative | Why not |
|---|---|
| Cloudflare Pages | Workers static assets is Cloudflare's current recommended path for new projects. Pages would also work for the static site. |
| Render / Netlify / Vercel | Viable for the site. Keeping site, APIs, storage, bot protection and rate limiting in one free account reduces moving parts. |
| PostgreSQL (e.g. Supabase, Neon) for leads | Not required at this scale. D1 (SQLite) covers it with no extra service and is free. The spec says to use PostgreSQL only when operational persistence requires it. |
| One Worker for leads + webhook | Would put the GitHub deploy token in the Worker that parses untrusted public input (least-privilege violation) |
| SMTP from the Worker | Workers favour HTTPS APIs; an HTTPS e-mail API with idempotency keys is simpler and testable |

## Justification

- Static asset requests are free and unlimited on Cloudflare; deploys are atomic and can be rolled back.
- D1, KV, Turnstile and cron triggers are available on the free plan (Rate Limiting binding: availability on Free not stated in the docs; production fails closed with 503 if the binding is missing).
- Everything is configured as code (`wrangler.jsonc`) except secrets.

## Consequences

- One Cloudflare account and API token are needed, with permissions limited to Workers scripts, D1 and KV.
- Data processing: Cloudflare (hosting, D1 storage of inquiries) and Resend (a US provider) must be named in the privacy policy and covered by data-processing agreements. The Turnstile consent question (§ 25 TDDDG) needs legal review.
- Leads are deleted after `LEAD_RETENTION_DAYS` (default 180).

## Known limitations

- Rate limiting is approximate and per Cloudflare location, not global. Turnstile is the main bot control.
- D1 is regional SQLite; no point-in-time recovery has been configured or tested yet. Time Travel and exports must be checked before go-live.
- Nothing here has been deployed. Database ids, KV ids, `GITHUB_OWNER`/`GITHUB_REPO` and allowed origins in the `wrangler.jsonc` files are placeholders.
- Workers' free-plan request quotas apply to the two APIs (not to static assets); exceeding them needs the Workers Paid plan.
