# AI symbol images (2026-12-10)

The owner supplied six AI-generated WebP images (`apps/web/src/assets/kanalreinigung-bilder/`) with file names and alt texts, to be used on service pages and Ratgeber articles. They are illustrations, not photos of our jobs, vehicles or team.

## Where they go

Source of truth: `apps/web/src/lib/aiImageMap.ts`.

| Picture (uploaded as …-symbolbild.webp) | Service pages (after the first section) | Ratgeber |
|---|---|---|
| hochdruck-kanalreinigung | Kanalreinigung, Hochdruckspülung | header of „Kanalreinigung: Wann ist sie nötig …“ (replaces the manhole photo with the English „Sewer“ lettering) |
| mechanische-rohrreinigung-spirale | Rohrreinigung, Abflussreinigung | header of the new article „Rohrreinigung mit Spirale oder Hochdruck“ (Phase 3, had no photo) |
| kanal-tv-untersuchung | Kanalinspektion | – (the inspection article keeps its real crawler photo) |
| rohrreinigung-vorher-nachher | Rohrwartung | header of „Rohrverstopfung vermeiden …“ (replaces the coiled spiral photo) |
| grabenlose-rohrsanierung | – (method not confirmed) | inside „Wurzeln im Abwasserrohr“, after the list of the three repair methods |
| kanalreinigung-servicefahrzeug-ausruestung | Notdienst | – |

Not used: WC-Verstopfung (the spiral picture shows a washbasin) and „Abwasserrohre erneuern“ (Schlauchliner, Kurzliner and new pipes wait for the owner's confirmation, `reports/phase3-2026-12-10/method-claims.md`). Town pages and service × town pages get no picture: the same picture on 24 pages adds nothing local.

## Rules in code

- `imageWithRights.aiGenerated`: every place that renders a CMS image shows „KI-generiertes Symbolbild“ right after it (`AiLabel`, `data-ai-label`, `data-nosnippet`). `pnpm check:output` fails on an AI image without it.
- The Schlauchliner picture may appear only under `/ratgeber/` (`check:output`).
- `beforeAfterPair` and proof items refuse AI images: an illustration is never evidence.
- Alt texts: the owner's, word for word, no place names (unit test `tests/aiImages.test.ts`, which also checks file, size and SHA-1).
- The upload name stays in the URL (`…/ee1a…-1448x1086.webp/hochdruck-kanalreinigung-symbolbild.webp?auto=format`); the CDN serves WebP or AVIF per browser.
- Service pages: 4:3, `loading="lazy"`, width/height set, after the first section (below the first screen on phones and desktops, never the LCP element). Article headers keep `fetchpriority="high"` (7:3, crop in the map).

Checked on the fixture build with the local files served in place of the CDN (Edge, 1440×900 and 390×844): CLS 0, lazy images load only when scrolled to, labels visible, alt texts exact.

## Label removed (owner, 2026-12-11)

The owner asked to delete the visible label („KI-generiertes Symbolbild delete this text“) after it went live; the risk was named (§ 5 UWG: realistic pictures of workers and a service vehicle can be taken for the business's own; EU AI Act Art. 50 (4), applicable since 2026-08-02, asks deployers to disclose realistic AI images that could pass as real). `SHOW_AI_IMAGE_LABEL = false` in `apps/web/src/lib/aiImageMap.ts` hides it on every page; the flag `aiGenerated` and the marker `data-ai-image` stay, so `true` brings it back at once and `check:output` requires it again. The Schlauchliner rule (only in the Ratgeber) and the rule that AI images are never evidence are unchanged. The same day the owner had the team picture's label on Über uns removed as well („i dont want to see them no where“); it follows the same switch, and „Symbolbild“ stays in its alt text.

## Applied (owner: „push all“, 2026-12-10)

The one-off script `migrate-ai-images.ts` uploaded the six files and assigned them in the `production` dataset on 2026-12-10, after the Phase 3 migration had created the Spirale/Hochdruck article: 11 changes (7 service pages, 3 article headers, 1 picture in the text of „Wurzeln im Abwasserrohr“), 0 skipped, 0 conflicts; a second dry run found nothing left. The fixture snapshot was re-recorded afterwards and the script deleted. `seed.ts` still fills empty places in a new dataset (`seed/aiImages.ts`).

Rollback: `reports/push-all-2026-12-10/ai-images-before.json` (not committed) holds every changed document as it was; restore single fields from it or use the document history in Studio.
