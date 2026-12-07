# Threat Model

**Method:** STRIDE per component. **Controls** are mapped to OWASP ASVS 5.0 chapters by name (chapter titles as of ASVS 5.0.0): V1 Encoding and Sanitization, V2 Validation and Business Logic, V3 Web Frontend Security, V4 API and Web Service, V6 Authentication, V8 Authorization, V11 Cryptography, V12 Secure Communication, V13 Configuration, V14 Data Protection, V16 Security Logging and Error Handling. Requirement numbers are intentionally not cited; verify them against the published ASVS 5.0 text before an audit.

**Status:** controls marked *implemented* exist in code and are covered by tests, but have **not been penetration-tested or deployed**.

## 1. Assets

| Asset | Sensitivity |
|---|---|
| Customer inquiries (name, phone, optional e-mail, location, message) | Personal data (GDPR) |
| Hashed client IPs | Pseudonymous personal data |
| Secrets: Turnstile secret, Resend key, IP hash salt, Sanity webhook secret, GitHub token, Cloudflare API token | High |
| CMS content and the live website's integrity | Reputation and legal exposure (false claims, defacement) |
| Deployment pipeline | High (it can publish anything) |

## 2. Data flows and trust boundaries

1. Visitor → static site (read-only).
2. Visitor → lead API (untrusted input).
3. Lead API → D1 / Turnstile / Resend.
4. Editor → Sanity Studio → Content Lake.
5. Content Lake → publish hook (webhook).
6. Publish hook → GitHub API.
7. GitHub Actions → Sanity (read) → Cloudflare (deploy).

## 3. STRIDE analysis

### 3.1 Lead form (browser) and lead API

| Threat | Example | Controls | ASVS chapter | Status |
|---|---|---|---|---|
| **S**poofing | Bots submitting spam leads; forged origin | Turnstile server-side verification (required in production), honeypot field, minimum fill time (3 s), Origin allow-list (`ALLOWED_ORIGINS`; missing Origin → 403) | V2, V4 | implemented |
| **T**ampering | Malformed or oversized payloads, type confusion | Zod schema (`packages/contracts`), JSON content type only (415), 16 KB body limit (413), length limits per field, enum for service | V2, V4 | implemented |
| **R**epudiation | Disputed whether an inquiry was received | Lead stored with id, timestamp, page URL, notification status and attempts; structured logs (Workers observability) | V16 | implemented |
| **I**nformation disclosure | Leaking stack traces, raw IPs, other leads | Generic error messages; raw IP never stored (salted SHA-256); no read endpoint for leads; `cache-control: no-store`; data retention 180 days | V14, V16 | implemented |
| **D**enial of service | Flooding the endpoint or the mailbox | Rate Limiting binding (5/min per hashed IP, approximate), Turnstile, dedupe of identical submissions, Cloudflare edge | V2 | implemented (rate limiting is per location and approximate) |
| **E**levation of privilege | Injection into e-mail or SQL | Parameterised D1 statements only; plain-text e-mail body; reply-to set only from a validated address | V1, V2 | implemented |
| Duplicate submissions | Double-click, network retry | Client idempotency key + server dedupe key (UNIQUE) → same `leadId`, `status: duplicate` | V2 | implemented |
| Misconfiguration | Production without secrets | Unknown mode → production; missing secret or binding → 503 `not_configured` (fail closed) | V13 | implemented |

### 3.2 Publish hook

| Threat | Controls | ASVS chapter | Status |
|---|---|---|---|
| Spoofed webhook triggering deployments | HMAC-SHA256 signature over `timestamp.body` with shared secret; constant-time comparison; 401 on failure | V6, V11 | implemented |
| Replay of a captured webhook | 5-minute timestamp window; idempotency-key dedupe in KV (24 h) | V11, V2 | implemented |
| Event flooding → many builds | Dedupe + GitHub concurrency group cancels superseded runs | V2 | implemented / CI untested |
| Token theft | Separate Worker from the public lead API; GitHub fine-grained token limited to one repository, "Contents: write" only; Worker secret storage | V13, V8 | designed (token not created) |
| Wrong dataset events | `SANITY_DATASET` filter (ignored with 200) | V2 | implemented |
| Information disclosure in errors | JSON error codes only, no internals | V16 | implemented |

### 3.3 Sanity Studio / CMS

| Threat | Controls | Status |
|---|---|---|
| Account takeover of an editor | Sanity login with SSO providers; require MFA on the identity provider (organisational); remove unused members | organisational, pending |
| Malicious or mistaken publication (false claims, fake reviews) | Two-step model: publish + approval status; validations (coverage, indexing, case-study authorisation); production readiness guard; output checks; preview environment | implemented |
| Overly broad permissions | **Sanity Free plan has no custom roles.** All editors can change all types. Mitigation: few editors, approval checklist, "Wartet auf Freigabe" list, Sanity history for audit. | limitation |
| Private data in a public dataset | Dataset is public by design. Policy: never store inquiries or internal data in Sanity (`reviewNotes` is readable by anyone who queries the published document, so keep internal notes free of personal data). | policy |
| XSS via CMS content | Portable Text rendered as structured components, no raw HTML field; JSON-LD escaped; CSP | implemented |

### 3.4 Build pipeline (GitHub Actions)

| Threat | Controls | Status |
|---|---|---|
| Malicious dependency (install scripts) | pnpm 12 blocks install scripts except allow-listed `esbuild`, `workerd`; lockfile with `--frozen-lockfile`; supply-chain policy check in pnpm | implemented |
| Secret exfiltration via PR workflows | `ci.yml` uses no secrets; deploy secrets are only available in `deploy.yml` on `main`/dispatch; `permissions: contents: read` | designed (untested on GitHub) |
| Deploying unchecked content | Deploy job `needs` the full check job; production readiness guard; `check:output` gate; fixture content refused when `DEPLOY=true` | designed |
| Over-privileged Cloudflare token | Use an API token scoped to Workers Scripts (Edit) on one account (and D1/KV if Workers are deployed from CI) | pending |

### 3.5 Static site

| Threat | Controls | ASVS chapter | Status |
|---|---|---|---|
| XSS, clickjacking, MIME sniffing | `_headers`: CSP (`default-src 'self'`, scripts from self + Turnstile, frames only Turnstile/OSM, `frame-ancestors 'none'`, `object-src 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` | V3 | implemented (verify after deploy) |
| Downgrade / MITM | HTTPS via Cloudflare; HSTS `max-age=31536000; includeSubDomains` | V12 | implemented (enable HTTPS-only on the zone) |
| Privacy leaks to third parties | No analytics or tracking cookies; self-hosted fonts; OpenStreetMap only after consent; Turnstile only on form interaction; `Referrer-Policy: strict-origin-when-cross-origin` | V14 | implemented |
| Indexing of demo or staging content | `SITE_ENV` defaults to development; preview → `noindex` on every page (checked before each upload), only Googlebot may crawl, unless the owner opens it with `PREVIEW_INDEXING` (since 2026-12-06): then pages failing their quality check stay `noindex`, no example reviews, no placeholder on an indexable page (`check:output`); production build blocks placeholder data | V13 | implemented |

**Known CSP trade-off:** `script-src` and `style-src` allow `'unsafe-inline'`, because Astro inlines small scripts and styles. Hardening option: hashes or `astro.config` `experimental.csp`, once verified for Astro 7.

## 4. Privacy (GDPR) notes

- Legal basis and texts: the Datenschutz template lists the processors (Cloudflare, Resend), Turnstile, OpenStreetMap, retention and data-subject rights. It **requires legal review**. Open question: whether Turnstile needs consent under § 25 TDDDG.
- Data minimisation: optional e-mail; IP stored only as a salted hash; user agent truncated; 180-day retention, deleted by cron.
- Data-processing agreements with Cloudflare and Resend must be concluded before go-live. Resend is a US provider, so check the EU-US Data Privacy Framework or SCCs.
- Data-subject requests: leads can be found and deleted in D1 with `wrangler d1 execute` (document a runbook before go-live).

## 5. Residual risks and follow-ups

1. Penetration test and ASVS verification against the final deployment.
2. D1 backup/restore (Time Travel or exports) to be configured and tested.
3. Monitoring and alerting for `notification_failed` leads (currently logs only).
4. MFA enforcement for all Sanity and GitHub accounts.
5. Tighten CSP (remove `'unsafe-inline'`) when feasible.
