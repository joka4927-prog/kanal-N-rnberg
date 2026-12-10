# E-mail DNS for kanalreinigung-zentrale.de (audit 2026-12-10, nothing changed)

Status: **audit and prepared records only.** No DNS record was changed (Phase 3 brief §3: „Do not modify live DNS records without final approval“). DNS is hosted at Cloudflare (nameservers `alina` / `kenneth.ns.cloudflare.com`).

## Current state (public DNS, queried 2026-12-10 via 1.1.1.1)

| Record | Name | Value today | Assessment |
|---|---|---|---|
| MX | `@` | `1 smtp.google.com` | Google Workspace receives mail for the domain. Keep. |
| SPF (TXT `v=spf1`) | `@` | **missing** | Receivers cannot check who may send for the domain. |
| DKIM | `google._domainkey` | **missing** | Google Workspace signs with its default key only (`d=…gappssmtp.com`), not with the domain. |
| DKIM | `resend._domainkey` | missing | Resend is not set up yet (expected; lead API not deployed). |
| DMARC | `_dmarc` | `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` | Strict enough, but with neither SPF nor DKIM aligned, **every message from @kanalreinigung-zentrale.de fails DMARC** and receivers are asked to put it in spam. Reports go to the registrar's service (`onsecureserver.net`), not to the owner. |
| TXT | `@` | two `google-site-verification=…` | Search Console / Workspace verification. Keep. |

**Consequence today:** mail that the owner sends from kontakt@ (Google Workspace) is likely to land in spam or be rejected. This is the most urgent item here; it does not affect the website.

## Records to add (exact values where they are known)

### 1. SPF – one record for the whole domain

Google Workspace, official value („Set up SPF“, https://support.google.com/a/answer/10685031):

```
Type: TXT   Name: @   Content: v=spf1 include:_spf.google.com ~all   TTL: Auto
```

- There must be **exactly one** `v=spf1` record on `@`. If another service later sends with an envelope sender on the root domain, add its `include:` to this same record (Google's own examples: `v=spf1 include:_spf.google.com include:amazonses.com ~all`), never a second record.
- Resend (planned for the lead API's notification mail) normally uses its own subdomain for the envelope sender (`send.kanalreinigung-zentrale.de`) with its own SPF and MX records there. Use the exact records the Resend dashboard shows when the domain is added; do not copy values from elsewhere. Only if Resend asks for an entry on the root domain does it go into the one record above.
- `~all` (softfail) is Google's recommendation; DMARC decides what happens to failures.

### 2. DKIM – Google Workspace

Not inventable: the public key is generated in the Google Admin console.

1. admin.google.com › Apps › Google Workspace › Gmail › **Authenticate email** (https://support.google.com/a/answer/174124).
2. Select the domain, **Generate new record**, key length **2048**, prefix (selector) **google** (Google's default).
3. Copy the shown TXT value into Cloudflare: `Type: TXT  Name: google._domainkey  Content: v=DKIM1; k=rsa; p=<value from the console>`. Cloudflare splits long values itself.
4. Wait until the record resolves (see checks below), then click **Start authentication** in the console.

### 3. DKIM and bounce records – Resend (when the lead API is set up)

Resend shows its records after „Add domain“ (DKIM TXT, SPF TXT and MX on its sending subdomain). Enter them exactly as shown, then click Verify in Resend. Selector and key come from Resend; none is listed here on purpose.

### 4. DMARC – keep the policy, fix the reports

Do not weaken the policy (`p=quarantine` stays). Change only the report address to one the owner reads, after SPF and DKIM pass:

```
Type: TXT   Name: _dmarc   Content: v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:kontakt@kanalreinigung-zentrale.de   TTL: Auto
```

(Google, „Set up DMARC“: https://support.google.com/a/answer/2466580.) Reports are XML attachments, once a day per receiver. A separate mailbox or alias (for example `dmarc@…`) keeps them out of the customer inbox. Raising to `p=reject` later is possible once the reports show only passing mail for some weeks.

## Order of work (owner, in the Cloudflare and Google dashboards)

1. Add the SPF record (minute 0).
2. Generate the DKIM key in Google Admin, add it, start authentication.
3. Send a test mail from kontakt@ to a Gmail address and an external address; check the headers (below).
4. Change the DMARC report address.
5. Later, with the lead API: Resend records, verify, then set `LEAD_MAIL_FROM` (deployment guide § 2.3).

## Verification (read-only)

```bash
nslookup -type=TXT kanalreinigung-zentrale.de 1.1.1.1          # exactly one v=spf1 … include:_spf.google.com ~all
nslookup -type=TXT google._domainkey.kanalreinigung-zentrale.de 1.1.1.1   # v=DKIM1; k=rsa; p=…
nslookup -type=TXT _dmarc.kanalreinigung-zentrale.de 1.1.1.1   # v=DMARC1; p=quarantine; …
nslookup -type=MX kanalreinigung-zentrale.de 1.1.1.1           # 1 smtp.google.com (unchanged)
```

In a received test mail (Gmail: ⋮ › „Original anzeigen“) all three must say **PASS**: `SPF: PASS`, `DKIM: PASS` with `d=kanalreinigung-zentrale.de`, `DMARC: PASS`. Google's Check MX tool (https://toolbox.googleapps.com/apps/checkmx/) shows the same from Google's side.

## Rollback

Delete the added TXT record in Cloudflare (DNS › Records). SPF and DKIM have no effect on receiving mail, so removing them cannot break the inbox; the MX record is not touched.

## Related open points

- The Datenschutz says the mailbox provider is „not known yet“. MX points to Google, so it is Google Workspace (the contracting Google entity is named in the owner's Workspace agreement): once the owner confirms, name it in the Datenschutz (section 5) and conclude Google's data processing terms in the Admin console.
- The contact form stays hidden until the owner has checked that the mailbox works (CLAUDE.md, „Contact form“).
