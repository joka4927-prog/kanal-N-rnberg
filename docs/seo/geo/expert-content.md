# Original expert content and documented work (strategy, 2026-12-10)

**Why.** Google's guide on AI features recommends content made from your own knowledge with a unique point of view. It names first-hand experience, good images and videos, and a Business Profile for local services ([strategy.md](strategy.md) § 1). AI answers draw on pages that add something the others do not have.

**What the site has:**
- Local research with sources: rules, sewer operators, water hardness, flood events. Nobody else has collected it for these 25 places.
- Answer-first Ratgeber articles.

**What it lacks:** proof from the business itself. There are no job reports, no own photos of real work, no verified reviews and no named expert. The service pictures are labelled AI symbol images.

This plan builds that evidence from real work. All of it follows the honesty rules in CLAUDE.md: never invent cases, results, figures or reviews.

## 1. What we publish, in order of value

| # | Content | Where on the site | Data model (exists) | Needs |
|---|---|---|---|---|
| 1 | **Job reports** („Referenzen“): one real job, the actual Ortsteil (never street or house number), date, the problem, what the camera showed, what was done, what the owner of the house can do now. No price. | town page of the actual place (already built) | `caseStudy`: service, city, `locationDetail`, date, approved description, own photos, before/after pair, `publicationAuthorized` | a real job, written customer consent, own photos |
| 2 | **Camera findings** („Blick ins Rohr – echte Befunde“): stills from our own inspections with a short explanation: root ingress at a joint, scale in a cast-iron stack, a displaced joint, fat deposits. Each says the pipe material and what it means for the owner. | inside Ratgeber articles and service pages, where the text explains exactly that finding | `imageWithRights` (own, `rightsConfirmed`, not AI) | consent of the property owner, no address visible |
| 3 | **Equipment and team** as they are: vehicles, the spiral machine, the high-pressure unit, the camera, the team at work (faces only with consent). Replaces the AI symbol images step by step. | Über uns (`ProofCards`), service pages | `proofItem` (owner-verified, never AI, rights and consent confirmed) | photos, the owner's confirmation |
| 4 | **Expert review** of Ratgeber articles: „Fachlich geprüft von … (Rolle), Datum“. | Ratgeber article header | `author` (one exists) | a real person who agrees to be named; true facts only (years of experience only if confirmed) |
| 5 | **Observations from our own job records:** e.g. „Was wir im Winter in Nürnberger Altbauten am häufigsten finden“. Only counted figures, with period and basis (form: „{Zahl} Einsätze in Nürnberg, {Zeitraum}, laut Auftragsbuch“). | Ratgeber, homepage „Nürnberg vor Ort“ | `blogPost` | job records as a table without customer data |
| 6 | **Questions from real calls**, worded as people ask them, as FAQs and Ratgeber topics. | town and service FAQs, Ratgeber | existing FAQ fields | a short weekly note from whoever answers the phone, without names |
| 7 | **Reviews**, verified, with consent, from the Business Profile or our own request. | review row (live only with real reviews) | `review` | real customers (§ 5b UWG) |
| 8 | **Short videos** of a method (spiral, camera), own footage. | service pages | not built: needs a video host (not Sanity files), consent-based embedding and a Datenschutz section | owner decision; later |

Items 1–3 change the most for AI answers and for visitors, because nobody else can publish them.

## 2. On the job: a two-minute routine for the Monteure

1. **Ask first:** „Dürfen wir Fotos vom Rohr und der Arbeit machen und den Einsatz ohne Namen und Adresse auf unserer Website zeigen?“ Use a signed consent form. The lawyer drafts it; it is kept in the office, never in the public Sanity dataset.
2. **Photos (landscape, daylight, nothing personal in the picture):**
   - **before:** the problem as the customer saw it;
   - the tool at work;
   - **the camera still** of the cause;
   - **after:** water running freely, the camera image of the clean pipe.

   No faces without consent. No house numbers, car plates, other companies' names or adverts.
3. **Note in three lines:**
   - Ortsteil, date, service;
   - pipe material and age if known, the cause;
   - what was done and the advice given.

   No price, no names.
4. **Hand-over:** once a week into a shared folder: photos, note, and the consent form noted as „ja“.

## 3. From job to page

1. The editor drafts the `caseStudy` in Studio, in the style of the Ratgeber brief: scene, cause, what we did, what the reader can do. It is written from the note, without adding anything.
2. The owner checks it against the job and sets `publicationAuthorized` only with the signed consent.
3. Images: own photos get `rightsConfirmed`; never `aiGenerated`. Before/after only as a pair (`beforeAfterPair`).
4. Publish. The report appears on the town page of that place. Showing it also on the matching service page of the town would need a small code change and the owner's approval.

**Target (proposal, the owner decides):**
- one job report per month in each of Nürnberg, Fürth and Erlangen;
- ten camera findings by the end of March 2027;
- every AI symbol image on a service page replaced by an own photo as soon as one exists.

## 4. What we never do

- Invent a job, a customer, a result, a figure or a review. Example stories exist only as openly labelled stories (`ratgeber-5.ts`).
- Present stock photos or AI images as our work. AI images stay labelled „KI-generiertes Symbolbild“ and are refused as evidence by the code.
- Name prices or price ranges (owner, 2026-12-04).
- Name, quote or compare competitors.
- Publish customer data, addresses or faces without consent.
- Claim qualifications that are not confirmed (Güteschutz Kanalbau, VDRK, DWA-KI-Pass: open, CLAUDE.md).

## 5. How we see whether it works

In the weekly GEO report ([weekly-geo-report.md](weekly-geo-report.md)):
- pages linked in AI answers before and after a job report;
- our site among the cited sources in the manual checks;
- local-pack hits once reviews and photos are in the Business Profile.

Expect months, not weeks.

## 6. Owner decisions

1. Who takes the photos and notes, and from when.
2. Consent form: ask the lawyer, together with the legal pages.
3. Whether a named person reviews the Ratgeber, and with which true details.
4. Whether job records may be counted for observations (item 5), and in which form we receive them.
5. Videos: later, after the points above.
