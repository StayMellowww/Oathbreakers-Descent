# Milestone 2a · Reference stills review

All images are references only and never ship. Every generation used the [cathedral anchor](../../../main-ref/Gothic%20Cathedral%20of%20Mist%20and%20Light.png) (SHA-256 `187b3e3a…8a27`, upload hash verified), or a still derived from it, as the edit input. Provenance, seeds, request IDs and output hashes are in each folder's `record.json`. Palette numbers come from the new [`tools/image-metrics.mjs`](../../tools/image-metrics.mjs).

## Spend

| Batch | Images | Estimate |
| --- | --- | --- |
| [Pilot](m02a/pilot/record.json): two prompts × two models | 4 | $0.100–0.106 |
| [Shortlist round 1](m02a/shortlist/record.json) | 12 | $0.37 |
| [Round 2](m02a/round-2/record.json), critic corrections | 8 | $0.27 |
| [Owner route round 1](m02a/owner-route/record.json), owner chibi sheet as design input | 6 | $0.24 |
| [Owner route round 2](m02a/owner-route/round-2/record.json), critic corrections | 6 | $0.24 |
| **Total 2a so far** | **36** | **≈ $1.22** |

Rates rechecked on fal: Nano Banana Edit $0.0398 per image, FLUX.2 Flash Edit $0.005 per processed MP, Kling 2.5 Turbo Standard image-to-video $0.042 per second.

## 1 · Model pilot

Same prompt, the same anchor input and a 16:9 frame for each model. [Images](m02a/pilot/) · [metrics](m02a/pilot/metrics.json)

| Subject | FLUX.2 Flash Edit | Nano Banana Edit |
| --- | --- | --- |
| Vessel turnaround | Soft painterly render, realistic proportions that collapse at sprite size, fittings change between views, no stripped view. | Real pixel clusters and outlines, readable fittings at small size. Chibi proportions and a white shell hood drift toward Hollow Knight's Knight. No stripped view. |
| Ring crossing | Layout follows the brief: tiers, doors, framing. Too bright (luma 91 vs the anchor's 51), ledges read as snow, green flora. | Texture closest to the anchor, but a teal cast (cyan share 0.13 vs 0), almost no warm light, a walled stage instead of tiers, and heavy black framing. |

**Selection, confirmed by an independent critic:**
- Nano Banana Edit for the Vessel, the only one usable as a 1:1 sprite reference.
- FLUX.2 Flash Edit for environments, where prompt fixes worked and it costs 3–4× less per image.

## 2 · Shortlist and corrections

Round 1 prompt changes:
- Adult proportions with the head at about ¼ of height.
- A cracked porcelain mask with thin cyan eye slits, and no horns or round helmet.
- Stitched linen panels, and a thin iron sword with a 1 px cyan edge.
- The same fittings in every view, plus an explicit stripped sheet and a five-pose sheet.
- For the Ring: dark indigo stone, "no snow", pale lavender flora, and exactly seven sockets.

A second independent critic ranked round 1 and blocked every lock: views were missing, the head-wear disagreed between sheets (circlet vs halo), stripped heads were oversized, there was no real fall pose, and the Ring was still bright and purple. Round 2 used the picked stills as inputs and applied the critic's corrective instructions.

| Subject | Round 1 pick | Round 2 result | Status |
| --- | --- | --- | --- |
| Vessel equipped turnaround | [turn-a](m02a/shortlist/vessel-turn-a.png) | [round-2 turn-a](m02a/round-2/vessel-turn-a.png): front, ¾, side right, back ¾ and back views. The circlet sits on the hood, the buckler, censer, lantern, chalices, wings and veil match across views, and the sword has a cyan edge. Limbs still lean toward bandage wraps. | **Proposed for locking** |
| Vessel stripped | none lockable | [round-2 stripped-b](m02a/round-2/vessel-stripped-b.png): five consistent views with a head of about 1/4.5 and a stitched chest seam. Defects: a stray sword in view 3, and a seam line splitting the head in the side views. | Usable for proportions. Needs one fix to lock. |
| Vessel key poses | [poses-b](m02a/shortlist/vessel-poses-b.png) | [round-2 poses-b](m02a/round-2/vessel-poses-b.png): idle, run, tucked jump and attack crescent are good. The halo was not replaced, and frame 4 is still not a fall. | Idle, run, jump and attack are usable. The fall comes from motion clips. |
| Ring crossing | [ring-c](m02a/shortlist/ring-c.png) | [round-2 ring-b](m02a/round-2/ring-b.png): luma 46, dark share 0.50, hue match 0.90 against the anchor. Thin violet rims on standable tops, cyan font, framing chains and pillars. The ring still shows ten sockets. | **Proposed for locking.** Seven sockets are authored in code. |

## 3 · Owner design route

The owner supplied their own Vessel concept sheets ([chibi](../../refs/owner-concepts/vessel-sheet-chibi.webp), [standard](../../refs/owner-concepts/vessel-sheet-standard.webp)). They show a dark hood with a shadowed face and small pale eyes, a thorned halo, a scarf, a tattered violet cloak and strapped armour. The owner chose **chibi in game**, with the standard sheet for portraits. These sheets are now the design authority. They supersede the porcelain-mask turnaround from section 2.

Both rounds used Nano Banana Edit with the chibi sheet, or a still derived from it, as the input. An independent critic reviewed each round against the owner sheet.

| Subject | Round 1 | Round 2 | Verdict |
| --- | --- | --- | --- |
| Equipped turnaround, seven fittings | [a](m02a/owner-route/vessel-equipped-a.png) had copied text labels, a duplicate back view and fittings that changed per view. [b](m02a/owner-route/vessel-equipped-b.png) had no side view. | [a](m02a/owner-route/round-2/vessel-equipped-a.png) has no text, a sword in the right hand and small shadowed eyes, but repeats the 3/4 view three times. Each fitting appears in only some views, and the chalice is missing. | **Reject.** Fittings are placed in code. Use the front view of r2 equipped-a only as a placement map. |
| Stripped turnaround | [b](m02a/owner-route/vessel-stripped-b.png) was closest to the owner design, but had no front sword and no 3/4 back. | [b](m02a/owner-route/round-2/vessel-stripped-b.png) has five views, a diminished silhouette and a gappy halo. The front sword is still missing. | **Lock with notes:** front sword in code, halo dimming and cracks defined in code, side profile from poses. |
| Key poses, side right | [a](m02a/owner-route/vessel-poses-a.png) was the most faithful, but lost the sword and had no fall. | [a](m02a/owner-route/round-2/vessel-poses-a.png) has the sword and halo in all five poses. Idle, run and attack are strong and on-model. Idle is still 3/4. There are no wings, and there is still no legs-down fall. | **Lock with notes. Canonical sprite base.** Jump and fall are authored in code from the run pose and sold by the motion clips. |

**Critic conclusion:** don't run a third stills round. Both rounds failed in the same two ways: fittings don't stay consistent across views, and there is no true fall pose. Better prompting won't fix a structural limit of the generator.

At 20–28 px sprite height, the critic recommends keeping only the fittings that read: wings (2–3 px), the buckler (a 3–4 px disc) and one warm glow (lantern or censer). Each is a separate layer that disappears when its Relic is sacrificed. The chalice, gold band and veil would appear in portraits and on the pause screen.

## Decisions for the owner

1. **Lock** owner-route round-2 `vessel-poses-a` (the canonical sprite base) and round-2 `vessel-stripped-b`, together with your two concept sheets, into `refs/locked/`. Also lock round-2 `ring-b` (from section 2).
2. **Fittings on the sprite:** wings, buckler and one warm glow on the in-game sprite, with chalice, band and veil in portraits only. The alternative is all seven drawn on the sprite at 1–2 px each.
3. **Defaults to confirm:**
   - Hero accent: the pale thorned halo plus a thin lavender rim light.
   - Lore: V1's stitched linen body sits under the hood.
4. **Motion budget for 2b:** five 5-second Kling 2.5 Turbo Standard clips from the locked owner-route stills (idle, run, jump-to-fall, attack and stripped idle). 5 × 5 s × $0.042 = **$1.05**.

## Builder and critic log

- Builder round 1: pilot. Critic A: model selection and per-subject prompt fixes.
- Builder round 2: shortlist. Critic B: rankings, no locks, corrective instructions.
- Builder round 3: corrections. The builder reviewed the results against the anchor using the metrics. Critic B's checklist is resolved for the turnaround and the Ring, and open for the stripped sheet and the poses as listed above.
- Builder round 4 (owner route): two rounds from the owner sheet. Critic C (independent) rejected all of round 1. For round 2 it locked stripped-b and poses-a with notes and rejected the equipped sheets. It advised against a third round.
- The owner-route metrics in `owner-route/metrics.json` are dominated by the plain navy background. They are recorded for completeness and not used for ranking.
- Metric caveat: `hueMatch` is unreliable for low-saturation lavender scenes. It scored round-1 Rings at 0.15–0.45, although their mean colour was close to the anchor. Use it alongside mean RGB, luma and dark share.
