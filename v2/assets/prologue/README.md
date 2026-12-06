# Prologue panels

Art that ships in the game, by owner exception (2026-12-05; AGENTS.md: "the title background and the prologue panels"). All panels are 16:9. The owner made five of them as mockups; the rest are generated in that style.

| # | Panel | Source | Notes |
| --- | --- | --- | --- |
| 1 | aftermath.webp | Owner mockup `refs/owner-concepts/prologue-mockup-aftermath.webp` (1672×941) | Mankind's defeat: the bloodied battlefield. |
| 2 | reliquary.webp | Owner mockup grid, top right (crop 832×466 at 839,1) | The retreat to the Church, the last stronghold. |
| 3 | miracle.webp | Owner mockup grid, top left (crop at 1,1) | The miracle: mankind fights back with the Church's help. |
| 4 | victory.webp | Owner mockup grid, bottom left (crop at 1,473) | Victory, the people worshipping. |
| 5 | betrayal.webp | Generated, `docs/reviews/m02b/prologue/round-3/betrayal-nb-1.png` (21:9) | **Placeholder.** The seven heroes are not designed yet (before or after corruption, boss forms). Replace this panel once they are. |
| 6 | wings.webp | Generated, `round-4/wings-nb-2.png` | Seven sealed doors and the chained followers. |
| 7 | vessel.webp | Generated, `round-4/vessel-nb-1.png` | Cassian's workshop with his notes; the Vessel in black. |
| 8 | descent.webp | Owner mockup grid, bottom right (crop at 839,473) | Full screen behind the closing charge: the Vessel begins the descent. |

The mockup grid is `refs/owner-concepts/prologue-mockups-grid.webp` (1672×941, four 16:9 scenes split by a 2 px line); the crops leave out that line. Every panel was converted to WebP with ffmpeg: quality 92 for the mockups, 86 for generated panels.

Generated panels use Nano Banana Edit (`fal-ai/nano-banana/edit`). Prompts and request ids are in each round's `prompts.json` and `record.json`. Rounds 1–3 (earlier painterly and pixel sets) are kept as history; the rejected candidates were deleted after review. Cost: round 1 ≈ $0.77, round 2 ≈ $0.16, round 3 ≈ $0.84, round 4 ≈ $0.24 (6 images); total ≈ $2.01.
