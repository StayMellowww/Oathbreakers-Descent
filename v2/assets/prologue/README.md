# Prologue panels

Art that ships in the game, by owner exception (2026-12-05; AGENTS.md: "the title background and the prologue panels"). All panels are 16:9. Three are the owner's own mockups; the rest are generated in their style.

| # | Panel | Source | Notes |
| --- | --- | --- | --- |
| 1 | aftermath.webp | Owner mockup `refs/owner-concepts/prologue-mockup-aftermath.webp` (1672×941) | Mankind's defeat: the bloodied battlefield. |
| 2 | reliquary.webp | Owner mockup grid, top right (crop 832×466 at 839,1) | The retreat to the Church, the last stronghold. |
| 3 | miracle.webp | Generated, `round-5/miracle-r7-3.png` (seam-fixed edit of `miracle-r6-3.png`) | The miracle: mankind and the angels on the left, only demons on the right. It replaced the owner's battle mockup, which had humans on the demons' side. |
| 4 | victory.webp | Owner mockup grid, bottom left (crop at 1,473) | Victory, the people worshipping. |
| 5 | betrayal.webp | Generated, `docs/reviews/m05/betrayal/shadows-c2.png` (the owner's pick, 2026-12-22) | The seven heroes before their fall, as silhouettes in the doorway, their shadows over the cornered Archbishop: five people, the angel Aurelia and the guardian beast Vorag. |
| 6 | wings.webp | Generated, `round-4/wings-nb-2.png` | Seven sealed doors and the chained followers. |
| 7 | vessel.webp | Generated, `round-5/vessel-nb-2.png` (floor repaired from `round-4/vessel-nb-1.png`) | Cassian's workshop with his notes; the Vessel in black. |
| 8 | descent.webp | Generated, `round-5/descent-nb-1.png` (a sharper redraw of the owner's bottom-right mockup) | Full screen behind the closing charge and the title: the Vessel begins the descent. Cropped on 2026-12-06 from 1344 × 768 to 1234 × 694 (x 110, y 37) so the beam of light runs down the centre line (owner). |

The mockup grid is `refs/owner-concepts/prologue-mockups-grid.webp` (1672×941, four 16:9 scenes split by a 2 px line); the crops leave out that line. Every panel was converted to WebP with ffmpeg: quality 92 for the mockups, 86 for generated panels.

Generated panels use Nano Banana Edit (`fal-ai/nano-banana/edit`). Prompts and request ids are in each round's `prompts.json` and `record.json`. Rounds 1–3 (earlier painterly and pixel sets) are kept as history; the rejected candidates were deleted after review. Cost: round 1 ≈ $0.77, round 2 ≈ $0.16, round 3 ≈ $0.84, round 4 ≈ $0.24 (6 images), round 5 ≈ $0.60 (15 images); total ≈ $2.61.
