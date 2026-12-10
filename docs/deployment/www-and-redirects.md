# www → apex and other host-level redirects (prepared 2026-12-10, not active)

Status: **prepared only.** Nothing here is switched on. The owner activates it in the Cloudflare dashboard at the final deployment approval (Phase 3 brief §1: „Do not activate production Cloudflare rules until the final deployment approval“).

## What the live site does today (checked 2026-12-10, read-only requests)

| Request | Answer | Problem |
|---|---|---|
| `http://kanalreinigung-zentrale.de/` | 301 → `https://kanalreinigung-zentrale.de/` | none (Cloudflare „Always Use HTTPS“) |
| `http://www.kanalreinigung-zentrale.de/` | 301 → `https://www.kanalreinigung-zentrale.de/` | ends on www |
| `https://www.kanalreinigung-zentrale.de/` and every other www URL | **200, full copy of the site** | duplicate host; canonicals point to the apex, so Google picks the apex, but links and shares to www split signals |
| `https://kanalreinigung-zentrale.de/rohrreinigung-fuerth` (no slash) | 307 → `/rohrreinigung-fuerth/` | temporary code for a permanent rule |
| `…/rohrreinigung-fuerth/index.html`, `/index.html` | 307 → folder URL | same |
| `/einsatzgebiete/fuerth/` (old URL) | 301 → `/rohrreinigung-fuerth/` (`_redirects`) | correct |

`www` resolves to Cloudflare (proxied A/AAAA records), so a rule at the edge can answer it.

### Where the 307s come from

Workers static assets with `html_handling: "auto-trailing-slash"` (`apps/web/wrangler.jsonc`) answer a request for `/x` or `/x/index.html` with a redirect to `/x/` when `x/index.html` exists. Cloudflare answers with **307** (observed); the documented asset options (`html_handling`, `not_found_handling`) have no setting for the status code.

Effect: none on indexing in practice. Internal links, canonicals and the sitemap already use the trailing-slash URLs (`check:output` fails otherwise), so Google rarely sees the 307. A 307 passes the request on, and Google treats a redirect that never changes like a permanent one over time. A 301 is still cleaner and costs nothing at the edge, so the rule set below also covers it.

## Cloudflare configuration (Rules › Redirect Rules, „Single Redirects“)

Order matters: rule 1 first. All rules keep the query string („Preserve query string“ on). No rule redirects to a URL that another rule matches again, so there are no loops. The longest possible chain is http → https (Always Use HTTPS) → apex; a www URL without the trailing slash adds one more hop, which never happens for linked URLs (they all end with `/`).

**Rule 1 – www to apex (301)**

- When incoming requests match (custom filter expression):
  `(http.host eq "www.kanalreinigung-zentrale.de")`
- Then: Dynamic redirect, expression
  `concat("https://kanalreinigung-zentrale.de", http.request.uri.path)`
- Status code: **301**, Preserve query string: **on**

**Rule 2 – `index.html` to the folder URL (301)**

- Filter: `(http.host eq "kanalreinigung-zentrale.de" and ends_with(http.request.uri.path, "/index.html"))`
- Dynamic redirect: `concat("https://kanalreinigung-zentrale.de", substring(http.request.uri.path, 0, -10))`
- Status code: **301**, Preserve query string: **on**

`substring(…, 0, -10)` removes `index.html` (10 characters) and keeps the slash.

**Rule 3 – missing trailing slash (301), optional**

- Filter: `(http.host eq "kanalreinigung-zentrale.de" and not ends_with(http.request.uri.path, "/") and not http.request.uri.path contains "." and not starts_with(http.request.uri.path, "/cdn-cgi/"))`
- Dynamic redirect: `concat("https://kanalreinigung-zentrale.de", http.request.uri.path, "/")`
- Status code: **301**, Preserve query string: **on**

The `contains "."` test keeps files (`/favicon.ico`, `/sitemap.xml`, `/_astro/…css`, `/robots.txt`, `beacon.min.js`) out of the rule. `/cdn-cgi/` is Cloudflare's own path (also used by Web Analytics). Without rule 3 the 307 of Workers stays, which is acceptable (see above); add it only together with the test list below.

Plan limit: the Free plan allows several Single Redirect rules per zone (10 at the time of writing; the dashboard shows the current number), so three rules fit.

## Test list after activation (read-only, copy into a terminal)

```bash
UA="redirect-check/1.0"
for u in \
  http://www.kanalreinigung-zentrale.de/ \
  https://www.kanalreinigung-zentrale.de/ \
  "https://www.kanalreinigung-zentrale.de/rohrreinigung-fuerth/?utm_source=test" \
  https://www.kanalreinigung-zentrale.de/sitemap.xml \
  https://www.kanalreinigung-zentrale.de/favicon.ico \
  https://kanalreinigung-zentrale.de/rohrreinigung-fuerth \
  https://kanalreinigung-zentrale.de/rohrreinigung-fuerth/index.html \
  https://kanalreinigung-zentrale.de/index.html \
  https://kanalreinigung-zentrale.de/einsatzgebiete/fuerth/ \
  https://kanalreinigung-zentrale.de/sitemap.xml \
  https://kanalreinigung-zentrale.de/robots.txt \
  https://kanalreinigung-zentrale.de/favicon.ico ; do
  printf '%-75s ' "$u"; curl -s -o /dev/null -A "$UA" -w '%{http_code} %{redirect_url}\n' "$u"
done
# Full chain for the worst case (must be at most 2 hops: http→https, then www→apex):
curl -sIL -A "$UA" http://www.kanalreinigung-zentrale.de/rohrreinigung-fuerth/ | grep -i '^\(HTTP\|location\)'
```

Expected: www URLs → **301** to the same path on the apex with the query string; `/x` and `/x/index.html` → **301** (with rule 3; 307 without); files and the sitemap → 200; `/einsatzgebiete/fuerth/` → 301 (unchanged). Then run the read-only post-deploy check with the new expectations: `pnpm --filter @nsp/web verify:live --expect-www-redirect` (add `--expect-permanent-slash` with rule 3; all sitemap URLs, canonicals, sitemap). Add the same flags to the `verify:live` step in `.github/workflows/deploy.yml` in the same change, so that every later deploy checks the redirects too.

Canonicals and the sitemap need no change: both already name `https://kanalreinigung-zentrale.de/…` (`PREVIEW_SITE_URL` in `deploy.yml`).

## Rollback

1. Cloudflare › Rules › Redirect Rules: switch the rule off (toggle) or delete it. Takes effect within seconds; nothing in the repository changes.
2. Browsers cache 301s. If a rule was wrong, fix it rather than switching it off, because visitors who already got the wrong 301 keep it until their cache expires. For a first test, create the rule with **302**, run the test list, then change it to 301.
3. Record the change in the ops log (date, rule, who).
