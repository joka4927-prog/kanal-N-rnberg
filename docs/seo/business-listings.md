# Business identity (NAP) and directory listings (research 2026-12-10)

Phase 3 brief §15 and §16. **Research and preparation only:** no account was created, no listing published, no access restriction bypassed (pages that answered 403 are marked „nicht geprüft“). The comparison with other drain-cleaning firms is kept outside this public repository (`reports/phase3-2026-12-10/research/competitors-directories.md`, not committed); CLAUDE.md forbids naming competitors.

## 1. One identity everywhere (NAP)

| Item | Today (site) | Rule | Open decision |
|---|---|---|---|
| **Name** | „Kanalreinigung Zentrale“ (`siteSettings.brandName`): title suffix, JSON-LD, contact cards, Impressum. The logo shows „Rohr- & Kanaltechnik“ as a second line. | Google: use „den Namen, den Sie auch außerhalb von Google … gebrauchen“; no added keywords (https://support.google.com/business/answer/3038177?hl=de). The name must match invoices, vehicles, signage. | With or without „– Rohr- & Kanaltechnik“? Decide **before** any listing, then use it identically everywhere. |
| **Address** | none shown in indexed builds; Katzwanger Straße 150 stored with `addressVerified = false` | Only a real, staffed place of business may be a listing address; a rented postal address („virtuelles Büro“) is not allowed. Without such a place: service-area profile with the address hidden. The 25 branch addresses (town halls) and Innerer Laufer Platz 3 (Ordnungsamt) must never appear in any directory. | Owner confirms the right to use the office, then sets „Anschrift bestätigt“ in Studio. |
| **Phone** | one number in `siteSettings.phoneE164` / `phoneDisplay` (a mobile number) | Google: a local number where possible; no forwarding numbers that do not connect directly; no Sonderrufnummern. | Keep the number, or get a separate one for this site (see 2). |
| **Website** | `https://kanalreinigung-zentrale.de/` | the apex, never `www` (see `docs/deployment/www-and-redirects.md`) | – |
| **Operator** | Zentral Rohr & Kanalreinigung, Katzwanger Straße 150, 90461 Nürnberg (Impressum, Datenschutz, AGB; since 2026-12-10, before MEDIA MARKETING LIMITED) | the legal operator belongs in the Impressum, not into the listing name | – |

## 2. Separate phone number: already central

Every phone link and the structured data come from one place, so a new number needs no code change:

- **Source:** `siteSettings.phoneE164` (dialled, `+49…`) and `phoneDisplay` (shown) in Sanity Studio › Website-Einstellungen.
- **Used by:** `phoneView()` (`apps/web/src/lib/view.ts`) for all `tel:` links (header, call bar, contact cards, CTAs – 2,023 links on 257 pages in the build of 2026-12-10), `organizationJsonLd` (`packages/domain/src/seo.ts`, `telephone`), and the rich-text rewrite „Rufen Sie uns an unter {phone}“ (`phoneInsteadOfCallback`, `apps/web/src/lib/callback.ts`).
- **Guarded by:** `pnpm check:output` fails if any `tel:` link dials another number than the configured one or shows a different number than it dials (`contactLinkIssues`, `apps/web/scripts/output-checks.ts`); third-party numbers in the text get `data-nosnippet`.
- **Procedure for a new number:** change both fields in Studio → publish → the deploy rebuilds every page → `pnpm --filter @nsp/web verify:live` checks all 253 URLs → update the Google Business Profile and every directory on the same day (old and new numbers must not coexist in listings).

## 3. Directories and platforms (Germany, Nürnberg/Mittelfranken)

Relevance: high = ranking or citation signal, or a source others copy from; medium = local citation or traffic; low = little value.

| Platform | Cost (official statement) | Service-area business without public address | Relevance | Note |
|---|---|---|---|---|
| **Google Business Profile** | free; ranking cannot be bought (answer/7091) | yes: profile for the business location, address hidden, up to 20 service areas within about 2 h drive (answer/9157481) | **high** (map pack, reviews) | precondition for real reviews; category names only visible in the editor („Klempner“ would suggest the Installateur trade) |
| **Gelbe Seiten + Das Telefonbuch + Das Örtliche** (one free profile) | free profile; paid packages via regional publishers (prices nicht geprüft) | address fields required and shown | **high** | owner only; company name as in the Impressum; data passed to Apple Maps, Bing Maps, Alexa |
| **Bing Places** | free per third parties (Microsoft: nicht geprüft) | address needed for verification; service areas outside the US unclear | medium | also feeds Copilot/ChatGPT search (Einschätzung) |
| **Apple Business (Business Connect)** | branding free | place card needs a building address | medium, once a real office exists | |
| **KennstDuEinen** | free entry | not stated | medium | reviews syndicated to Gelbe Seiten and golocal; website link nofollow |
| **golocal** | membership free (snippet) | nicht geprüft | low–medium | link nofollow |
| **11880.com** | free entry (snippet) | nicht geprüft (403) | medium | its reviews show on Gelbe Seiten |
| **VDRK** (Verband Rohr- und Kanaltechnik) | fees not public | n/a | medium–high | membership; trade link |
| **Güteschutz Kanalbau** (RAL-GZ 961/968) | fee schedule 2026 (PDF) | n/a | high for Dichtheitsprüfung | only after audit; Nürnberg and Wendelstein name group I as accepted proof |
| **Handwerkskammer für Mittelfranken** | mandatory | n/a | high as a legal duty | „Rohr- und Kanalreiniger“ is a handwerksähnliches Gewerbe (HwO Anlage B2 Nr. 15); notification duty § 18 HwO once a Niederlassung exists |
| Cylex, meinestadt.de, Yelp, Hotfrog, Marktplatz Mittelstand, werkenntdenBESTEN, ProvenExpert, MyHammer, Check24 Profis, infranken.de | various | mostly nicht geprüft | low | lead portals are not citations; review seals only with real reviews (§ 5b UWG) |

**Order (Einschätzung):** 1. decide the office question and the exact name; 2. Google Business Profile; 3. Gelbe Seiten (covers three directories, feeds Apple and Bing); 4. Bing Places; 5. Apple, once the address is real; 6. KennstDuEinen, golocal, 11880; 7. VDRK and, only if qualified, Güteschutz Kanalbau.

**Regional listings that need a local seat:** municipal company directories (e.g. Oberasbach: only firms with a seat in the town; Baiersdorf and Schwabach: conditions nicht geprüft), Umwelt- und Klimapakt Bayern (needs a Bavarian Betrieb and real environmental measures). Not recommended: bought links, link exchanges, directories made only for links.

## 4. Owner decisions this depends on

1. Exact business name (with or without „– Rohr- & Kanaltechnik“).
2. Office: staffed place of business at Katzwanger Straße 150 (then address in listings), or no public address.
3. Phone: keep the current mobile number or a separate local number for this brand.
4. Handwerkskammer notification and memberships (VDRK, Güteschutz Kanalbau) – only what exists may be shown.
