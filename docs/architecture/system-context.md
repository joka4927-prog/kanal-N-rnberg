# System Context (C4 level 1)

The platform is the website of a drain-cleaning business in the Nürnberg region. Its core is a static website generated from CMS content, plus two small server-side functions:

- the **lead API**, which receives callback requests;
- the **publish hook**, which turns a CMS publish into a deployment.

```mermaid
flowchart TB
  visitor["<b>Website visitor</b><br/>[Person]<br/>Homeowner, landlord, property manager<br/>with a drain or sewer problem"]
  editor["<b>Editor</b><br/>[Person]<br/>Client staff maintaining content"]
  operator["<b>Business operator</b><br/>[Person]<br/>Receives inquiries, confirms<br/>coverage and business data"]

  platform["<b>Rohrreinigung Nürnberg Platform</b><br/>[Software system]<br/>Static website, lead API, publish hook,<br/>content model and Studio"]

  sanity["<b>Sanity Content Lake</b><br/>[External system]<br/>Hosted content storage + API"]
  cloudflare["<b>Cloudflare</b><br/>[External system]<br/>Workers, static assets, D1, KV,<br/>Turnstile, Rate Limiting"]
  github["<b>GitHub</b><br/>[External system]<br/>Repository + Actions CI/CD"]
  resend["<b>Resend</b><br/>[External system]<br/>Transactional e-mail"]
  osm["<b>OpenStreetMap</b><br/>[External system]<br/>Map embed, loaded only after consent"]
  search["<b>Search engines</b><br/>[External system]<br/>Crawl the production site"]

  visitor -- "Reads pages, calls, requests callback [HTTPS]" --> platform
  editor -- "Edits and publishes content [Sanity Studio, HTTPS]" --> sanity
  sanity -- "Content at build time [GROQ/HTTPS]<br/>Publish webhook [signed HTTPS]" --> platform
  platform -- "Hosted on / uses" --> cloudflare
  platform -- "Deploy workflow triggered via repository_dispatch" --> github
  github -- "Builds and deploys [Wrangler]" --> cloudflare
  platform -- "Inquiry notification [HTTPS API]" --> resend
  resend -- "E-mail" --> operator
  visitor -. "Optional, after consent" .-> osm
  search -- "Crawl production only" --> platform
```

## Trust boundaries

| Boundary | Inside | Outside | Control |
|---|---|---|---|
| Public web → static site | Generated HTML/CSS/JS | Any visitor or crawler | Read-only static assets, security headers, no server code |
| Public web → lead API | Validation, storage, notification | Untrusted form submissions | Origin allow-list, Zod, size limit, honeypot, timing, Turnstile, rate limit |
| Sanity → publish hook | Signature check, dedupe, dispatch | Webhook requests from the internet | HMAC signature with shared secret, 5-minute window, idempotency key |
| Publish hook → GitHub | Dispatch event only | GitHub API | Fine-grained token: "Contents: write" on one repository |
| CI → Cloudflare | Deploy of static assets | Cloudflare API | Scoped API token stored as a GitHub secret |
| Editors → Sanity | Content editing | — | Sanity accounts (Free plan: no custom roles) |

## Key external dependencies and why

| System | Why | Replaceable by |
|---|---|---|
| Sanity | Structured, relationship-driven content with a customisable Studio; free tier | Any headless CMS; only `infrastructure/sanity/*` and the studio would change |
| Cloudflare | Free static hosting with edge network, plus Workers/D1/KV/Turnstile in one account | Any static host for the site; Workers-specific code is limited to the two small APIs |
| GitHub Actions | CI and deploy pipeline next to the code | Any CI that can run pnpm and Wrangler |
| Resend | Simple HTTPS e-mail API (Workers cannot open raw SMTP connections easily) | Any HTTPS e-mail API, behind the `Notifier` port |
