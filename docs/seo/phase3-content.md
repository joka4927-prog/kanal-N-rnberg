# Phase 3 content changes (2026-12-10) and how they reach Sanity

The owner's Phase 3 brief approved these changes for local preparation; on 2026-12-10 the owner ordered „push all“, and they were applied to Sanity the same day (section 3). Only the Datenschutz section 7 is still held back.

## 1. What changed in the seed

| Brief | Document(s) | Change | Checked |
|---|---|---|---|
| §4 Rohrsanierung | service `abwasserrohre-erneuern` (`seed/service-rohrerneuerung.ts`) | H1 (`title`) „Rohrsanierung in Nürnberg und Umgebung“, `shortTitle` „Rohrsanierung“ (link label „Rohrsanierung Nürnberg“), SEO title „Rohrsanierung Nürnberg – Abwasserrohre fachgerecht sanieren“ (569 px), description „Rohrsanierung in Nürnberg: Rohr undicht oder gerissen? …“ (830 px). Methods intro names „Kanalsanierung“ once (Grundleitungen, Hausanschlüsse). Cost paragraph: no comparison advice, written offer, call/callback line. URL, canonical, links unchanged. | builds, quality, SERP widths |
| §4 Kanal-TV | 21 service × town pages `kanalinspektion` (`seed/cityServices/*.json`) | one sentence per page now says „Kanal-TV-Untersuchung“, each worded for its page (mapping: `reports/content-edits-2026-12-10/kanal-tv-edits.json`). All 24 inspection pages now name Kanal-TV: 22 with the full phrase, Ansbach („Kanal-TV“ in the title) and Oberasbach („Kanal-TV-Protokoll“) unchanged. „Kanalsanierung“ was **not** added to the town pages (7 of 24 Rohrsanierung pages already name it): more only after the owner confirms the methods (§ 2) | uniqueness < 0.45 unchanged |
| §7 Prices | Ratgeber `was-kostet-eine-professionelle-rohrreinigung` (`seed/ratgeber-1.ts`) | factor table extended (Art und Schwere, Diagnose, Folgearbeiten); paragraph on extra work and the written offer; still no amounts or ranges | `check:output` |
| §9 New article | `rohrreinigung-spirale-oder-hochdruck` (`seed/ratgeber-6.ts`) | „Rohrreinigung mit Spirale oder Hochdruck – Welche Methode ist sinnvoll?“: authorities, research institutes and press as sources, one table, four questions, no equipment claims, no manufacturer sources | builds, SERP widths (512/906 px) |
| §9 Draft | `docs/seo/drafts/rohrsanierung-ohne-aufgraben.md` | conditional draft; publish only after the owner confirms the methods (claims table in the draft) | – |
| §9 Sources | 8 articles without any source (toilette, dusche, spüle, rohr verstopft, notdienst, Beispiel-Einsatz, gluckert, „in der Nähe“) | 15 source lines, 4 links in the text, 20 wording fixes where a source said less than the text; log with before/after: `reports/phase3-2026-12-10/ratgeber-sources-applied.md`. Also: gluckert excerpt „fast immer“ → „häufig“; Hausmittel article: cleaners „können Rohre und Dichtungen angreifen“ (as the Verbraucherzentrale says) | builds |
| §10 Sources | townResearch, 7 cityServices files, `ratgeber-2.ts`, `ratgeber-3.ts`, `apps/web/src/lib/caseNotes.json` | 12 permanently redirected source URLs replaced by their verified targets (all answer 200; list `reports/phase3-2026-12-10/source-redirects.json`) | `check:sources` |
| §2 Datenschutz | page `datenschutz` (`seed/legal.ts`) | section 7 „Statistik (nur mit Ihrer Einwilligung)“, section 2 no longer says „keine Analyse“; numbering 8–10. **Held back** until lawyer review and statistics go-live (`docs/legal/datenschutz-statistik.md`) | quality (legal pages stay noindex) |

Not in Sanity (code, deployed with the next build): footer heading and place-name links (§6), AI label on the team image and the evidence cards (§8), consent switch „Statistik“ (off without configuration, §2/§14), `caseNotes.json` URLs.

## 2. Claims that need the owner's confirmation

- **Renovation methods.** The service page explains Kurzliner, Schlauchliner and Neuverlegung as possibilities (source: Bayerisches Landesamt für Umwelt) and promises none of them. But 32 sentences on 23 service × town pages of 2026-12-07 say „wir“ / „unsere Monteure“ carry them out (Schlauchliner, Kurzliner, Inliner, new pipes): `reports/phase3-2026-12-10/method-claims.md`. Needed: which methods the own Monteure really carry out, whether liners are structural (statisch tragend) or sealing only, whether trenchless (grabenlos) work and full replacement are offered. Until then these sentences are claims without confirmation; if a method is not offered, the sentence becomes „kommt infrage“ instead of „wir …“.
- **Dichtheitsprüfung qualification** (unchanged open point, CLAUDE.md).
- **New article photo:** `rohrreinigung-spirale-oder-hochdruck` got the AI symbol image of the spiral as its header (`docs/seo/ai-images.md`).

## 3. Migration (applied 2026-12-10)

Applied on 2026-12-10 after the owner's „push all“: 48 documents changed, 1 article created, 0 conflicts, Datenschutz held back; a second dry run found nothing left except the Studio photo in the Hausmittel article (kept on purpose). Backups (not committed): `reports/push-all-2026-12-10/` (full dataset export without assets, `phase3-before.json`, applied plan). The script was deleted afterwards (exact values it wrote: `reports/content-edits-2026-12-10/phase3-patches.json`, not committed); the Datenschutz section 7 is in `seed/legal.ts` and goes to Sanity with a new one-off after the lawyer and the statistics go-live.

How it was run (for the record):

```bash
# once: the seed as it was before Phase 3
mkdir -p /tmp/phase3-head && git archive a8b2d87 apps/studio/scripts/seed | tar -x -C /tmp/phase3-head
# dry run (reads Sanity, writes backup + plan, changes nothing)
PHASE3_HEAD=/tmp/phase3-head pnpm --filter @nsp/studio exec sanity exec scripts/migrate-phase3.ts --with-user-token
# apply, only after the owner's approval (add PHASE3_LEGAL=1 only after the lawyer and the statistics go-live)
PHASE3_APPLY=1 PHASE3_HEAD=/tmp/phase3-head pnpm --filter @nsp/studio exec sanity exec scripts/migrate-phase3.ts --with-user-token
```

How it decides, per field: written only if Sanity still holds exactly what the old seed wrote (keys ignored, links resolved, photos compared by alt text). If an editor changed the field in Studio, only the blocks the seed changed are swapped, and only when each is found exactly once; otherwise it is a conflict and left alone. Unchanged blocks keep their keys and images. Every write is conditional on the revision that was read (`ifRevisionId`), so a parallel edit in Studio makes the write fail instead of overwriting it. Approved documents whose text changes go back to `in_review`.

Dry run of 2026-12-10 (`reports/content-edits-2026-12-10/phase3-plan.md`): 33 documents with text changes (1 held: Datenschutz), 16 with source URLs only, 1 new article, 0 conflicts, 1 field rebased onto a Studio change (Hausmittel article: Studio added a photo; the photo stays), 0 approved documents affected, no open drafts. Backup of every affected document: `phase3-before.json`; exact values: `phase3-patches.json`.

Verification without touching Sanity: the site's own GROQ query was evaluated locally (groq-js) on the published documents with the patches applied; groq-js gives the same result as the API (checked key by key). Fixture production build: 62 → 63 pages, all output checks pass, quality issues unchanged (3 known `service_unpublished`). Preview build (all pages, like the live site): 256 → 257 pages, all output checks pass, quality issues unchanged.

## 4. Rollback

- Restore single fields from `reports/push-all-2026-12-10/phase3-before.json` (same `patch.set` with the old values) or use the document history in Studio (each document › „Review changes“ › restore). Delete the new article in Studio if needed.
- Code changes: revert the commit; the next deploy rebuilds the site.
