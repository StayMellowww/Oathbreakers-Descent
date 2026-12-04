# Milestone 2a · Reference stills review

All images are references only and never ship. Every generation used the [cathedral anchor](../../../main-ref/Gothic%20Cathedral%20of%20Mist%20and%20Light.png) (SHA-256 `187b3e3a…8a27`, upload hash verified), or a still derived from it, as the edit input. Provenance, seeds, request IDs and output hashes are in each folder's `record.json`. Palette numbers come from the new [`tools/image-metrics.mjs`](../../tools/image-metrics.mjs).

## Spend

| Batch | Images | Estimate |
| --- | --- | --- |
| [Pilot](m02a/pilot/record.json): two prompts × two models | 4 | $0.100–0.106 |
| [Shortlist round 1](m02a/shortlist/record.json) | 12 | $0.37 |
| [Round 2](m02a/round-2/record.json), critic corrections | 8 | $0.27 |
| **Total 2a so far** | **24** | **≈ $0.74** |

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

## Decisions for the owner

1. **Lock** round-2 `vessel-turn-a` and round-2 `ring-b` into `refs/locked/`.
2. **Head-wear:** the stills disagree, with a circlet on the turnaround and a halo on every pose sheet. Pick one for the rig.
3. **Optional fix round (≈ $0.08):** two Nano Banana edits of round-2 `vessel-stripped-b` to remove the stray sword and the head seam. Poses need no stills round. The fall and in-between frames come from motion clips.
4. **Motion budget for 2b:** five 5-second Kling 2.5 Turbo Standard clips from the locked stills: idle, run, jump-to-fall, attack and a stripped idle. Estimate 5 × 5 s × $0.042 = **$1.05**.

## Builder and critic log

- Builder round 1: pilot. Critic A: model selection and per-subject prompt fixes.
- Builder round 2: shortlist. Critic B: rankings, no locks, corrective instructions.
- Builder round 3: corrections. The builder reviewed the results against the anchor using the metrics. Critic B's checklist is resolved for the turnaround and the Ring, and open for the stripped sheet and the poses as listed above.
- Metric caveat: `hueMatch` is unreliable for low-saturation lavender scenes. It scored round-1 Rings at 0.15–0.45, although their mean colour was close to the anchor. Use it alongside mean RGB, luma and dark share.
