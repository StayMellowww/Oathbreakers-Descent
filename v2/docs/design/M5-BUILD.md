# Milestone 5 · build order (approved 2026-12-22)

**Approved by the owner (2026-12-22).** The scope is [PLAN](../PLAN.md)'s Milestone 5 row, and the finale is [STORY](STORY.md#the-finale)'s. Milestone 4 left the Great Door open, with a passage running down to a sealed gate.

The finale is larger than V1's. V1 has one last fight and two buttons. STORY has Vespera's fight with two outcomes, the Archbishop as a second boss in Ending B, and two endings that play out in the world.

## Steps

Each step ends with verifier checks and waits for the owner's approval before the next, as in Milestone 4. The full verifier runs before every approval.

| # | Step | Builds | Needs FAL | Proof |
| --- | --- | --- | --- | --- |
| 5.0 | Vespera's V1 baseline and this plan | [Baseline](../reviews/baselines/vespera-v1.md) | no | A trace that repeats exactly |
| 5.1 | Balance and one fix before the finale | Roland's missing countersignature (below). Then Focus with the Twin-Spear and the Greatsword, which win too much careless play. Options with measured results; the owner picks after trying them by hand. It comes first because Vespera's and the Archbishop's HP are tuned against these weapons. | no | The careless player over every Keeper, before and after; every boss's zero-Relic proof still holds; all seven pages presented in one run |
| 5.2 | Vespera's design | `VESPERA.md`: her arena, moves, phases, what she says, the gimmick, and the moment she is freed | no | Owner's approval of the page |
| 5.3 | Looks: Vespera at arms and the hall beyond the Door | Studies, then locks. She is drawn to 4.11's standard from the start | yes | Candidates and the owner's picks |
| 5.4 | Beyond the Door | The passage, a rest shrine, a short way back to the fight, and her hall, built and lit. The sealed gate stays shut until her fight (5.5) | no | Routes at zero Relics, saves, captures, frame time |
| 5.4c | The finale in grey (owner, 2026-12-22), before 5.4b | The Ascent, the Archbishop's three stages and the climb in playable grey blocks, with no boss ([ARCHBISHOP](ARCHBISHOP.md)) | no | The real controller up every stretch; falls, returns and the skip after a restart; the owner's hands |
| 5.4b | Weapon review (owner, 2026-12-22) | All eight weapons together, the Twin-Spear first: it still wins 58 of 140 careless fights ([5.1](../reviews/m05-balance.md)). Its reach and speed are untried. Before 5.5, whose HP is tuned against the weapons | no | The careless player with every weapon; the owner's pick by hand |
| 5.5 | Vespera's fight | Built from 5.2, with both outcomes: beaten, or freed by the testimony | no | Avoidance and win replays at zero Relics, every tell and punish traced, a practised pace, frame time |
| 5.6 | Ending A, The Seal of Ash | The Vessel steps into the Ring; the epilogue; the penance summary; what Continue does afterwards | no | A story run from New Game to Ending A; closing and reopening at every beat |
| 5.7 | The Archbishop's design | [ARCHBISHOP](ARCHBISHOP.md) holds the approved plan. This adds every tell and timing, his true name and his lines | no | Owner's approval of the page |
| 5.8 | Looks: the Archbishop, the sky and the rain | His ultimate form, the sky over the void, and the scene outside | yes | Candidates and the owner's picks |
| 5.9a | The tearing-out, and phases 1–3 | The Sins and Vespera's wings taken; the broad stage | no | As 5.5, at full strength |
| 5.9b | The break and phases 4–6 | The six platforms, the climb and the summit | no | As 5.5, at full strength |
| 5.9c | The finale's visual pass | The Ascent, his stage, the six stones, the climb and the summit painted from the locked night and dawn skies: far ruins out of the cloud, falling water, growth, light on the stone, the void itself, and his effects and hands finished to match. After the owner has played the grey rooms and is happy with the jumps | no | Captures of every room and phase, every attack still readable against the new sky, frame time, the fight's proofs unchanged |
| 5.10 | Ending B, Oathbreaker | The Ring shatters; the walk out into the rain with the four; the summary | no | A story run with all seven Confessions; reopening at every beat; it is never offered without them |
| 5.11 | Final sounds and music | Themes for both fights and both endings, their effects, and a listen through the whole game's levels | yes | Every cue heard in play, levels measured |
| 5.12 | Loose ends | The prologue's placeholder betrayal panel, now that the seven are designed; stale room hints; the open items in STATUS, each fixed or closed by the owner | maybe | The list, item by item |
| 5.13 | Offline release | The V2 desktop app and the demo (Narthex and Wrath only) | no | The packaged app started cold with no network; saves kept through a crash; keyboard and controller |
| last | Review package | The whole game, cold start to both endings, and the demo | no | PLAN's evidence for Milestone 5 |

## What the audit found

- **The desktop build still packages V1.** `package.json` lists the root `index.html` and `src/`. V2 needs its own entry, and must leave out references, reviews and tools.
- **The desktop save can be lost.** `electron-main.js` overwrites the save file in place, so a crash in mid-write loses it. PORTING already asks for an atomic replacement, and 5.13 builds it.
- **The demo switch exists, but only guards the save.** Nothing yet stops a demo player at the other six arches.
- **Roland never says his countersignature.** Its text is written (`ROLAND_COUNTERSIGN`), and the seventh page presented does record it, but `confessions.js` shows only that page's own reply. Ending B rests on this moment, and no test presents all seven pages. Fixed in 5.1, with a test that does.
- **Vespera's side is ready.** At seven kills she leaves her perch and a scratched note.
- **The hardware floor is untested.** PLAN names an Intel i5-1135G7 laptop with Iris Xe graphics. Everything so far was measured on an RTX 4070 Ti. Only a run on such a machine can prove it.

## Decisions for the owner

None of these blocks 5.1. Each is needed by the step named.

| Decision | Needed by | Recommendation |
| --- | --- | --- |
| The Archbishop's true name | 5.7, decided 2026-12-22; changed by the owner the same day | Dantalion (was Nehushtar, still his name in the code) |
| What Continue does after an ending | 5.6, decided 2026-12-22 | It returns to just before Vespera's fight, with the ending recorded, so a player can find the missing Confessions and earn Ending B on the same save |
| Dying to the Archbishop: back to him, or back to Vespera | 5.7, decided 2026-12-22 | From phase 1. Back to him. She is freed once, and the save remembers it |
| A laptop at the hardware floor | 5.13 | Borrow one for a single test run, or state the floor as unproven |

## FAL estimate for 5.3 (rates checked 2026-12-22)

**Approved by the owner (2026-12-22).** References only; nothing here ships.

| Subject | Model and settings | Count | Rate | Subtotal |
| --- | --- | --- | --- | --- |
| Vespera at arms: front, side and back, wings folded and open, with the collar and chain. Four different looks for the owner to pick from | Nano Banana Edit, 16:9, from the owner's simplified Vessel for style and scale | 4 | $0.0398 an image | $0.16 |
| Her poses, from the picked look: the lance drawn back, the sword raised, the wings barring the way, hauled and kneeling | Nano Banana Edit, 16:9, from the pick | 4 | $0.0398 an image | $0.16 |
| The hall before the sealed gate | FLUX.2 Flash Edit, 1344 x 768, from the locked `door-open.png` | 3 | about $0.013 an image | $0.04 |
| The passage down, with the shrine | FLUX.2 Flash Edit, 1344 x 768, from the locked `door-open.png` | 3 | about $0.013 an image | $0.04 |
| **Total** | | 14 | | **about $0.40** |

The poses run only after the owner has picked her look. The first figure for this step, $0.36 for 9 images, was a rough one.

## FAL estimate for 5.8 (rates checked 2026-12-22)

**Approved by the owner (2026-12-22).** References only; nothing here ships.

| Subject | Model and settings | Count | Rate | Subtotal |
| --- | --- | --- | --- | --- |
| Nehushtar: the black shape in six stolen wings, front, side, folded and open. Four different looks to pick from | Nano Banana Edit, 16:9, from the simplified Vessel for style and scale, and Vespera's locked look for the wings and halo | 4 | $0.0398 an image | $0.16 |
| His poses, from the pick: gathering, casting, hanging in the middle, held by the seven hands | Nano Banana Edit, 16:9, from the pick | 4 | $0.0398 an image | $0.16 |
| The sky at night: the start of the Ascent, over the drowned towers | FLUX.2 Flash Edit, 1344 x 768, from the locked `door-gate-hall.png` | 3 | about $0.013 an image | $0.04 |
| The sky at dawn: his stage and the last two platforms | the same | 3 | about $0.013 an image | $0.04 |
| Outside, in the rain, for Ending B | the same | 3 | about $0.013 an image | $0.04 |
| **Total** | | 17 | | **about $0.44** |

The poses run only after the owner has picked his look. The attacks, the hands and the colours between night and dawn are drawn in code. The rooms are painted only after the owner has played them in grey.

## Cost

A rough figure, **not a request**. Each batch comes with its own itemized estimate at that day's rates and waits for approval. These use the rates last checked on 2026-12-19 and 2026-12-21.

| Batch | Roughly | Subtotal |
| --- | --- | --- |
| 5.3 Vespera, her hall and the passage | 9 images at $0.0398 | $0.36 |
| 5.8 The Archbishop's two forms, the changed hall, the rain | 10 images | $0.40 |
| 5.11 Four pieces of music, about 5 minutes in all | $0.60 a minute | $3.00 |
| 5.11 About 30 effects and room beds, two candidates each | $0.002 a second | $0.50 |
| 5.12 The betrayal panel | 4 images | $0.16 |
| **Total** | | **about $4.40** |

## FAL estimate for 5.11 (rates checked 2026-12-22)

**Approved by the owner (2026-12-22).** These ship in the game, like the earlier sounds (`assets/audio/README.md`). ElevenLabs Music v2.5 at $0.60 a minute, ElevenLabs Sound Effects v3 at $0.002 a second. Two candidates of each effect and bed, one take of each piece of music.

| Subject | Count | Length | Subtotal |
| --- | --- | --- | --- |
| Vespera's theme: grief and duty, a solo voice over strings, lifting for her second phase; looping | 1 | 90 s | $0.90 |
| Nehushtar's theme: a false hymn, organ, brass and choir, lifting when the stage breaks; looping | 1 | 120 s | $1.20 |
| Ending A: two voices far away, then quiet | 1 | 45 s | $0.45 |
| Ending B: rain giving way, warm strings and a small bell; from the road on | 1 | 60 s | $0.60 |
| Vespera: the lance thrown, the lance sticking, the cuts, her landing, the wings barring, the ground burning, the chain tight, the haul, a throw, the stagger (3 s each); the collar breaking, her death (5 s each) | 12 x 2 | 80 s | $0.16 |
| Nehushtar: gathering, a ray, the blades, a brand, a clock-hand wall, the curtain, the coin, the teeth, the stagger, a phase's end, the last cut (3 s each); the gate bent, the wings torn off, six wings opening, the floor going, the stage breaking, the seven hands, the void rising, his going (5 s each) | 19 x 2 | 146 s | $0.29 |
| A Relic coming home, a stone taking shape, a blow of two Wards (3 s each) | 3 x 2 | 18 s | $0.04 |
| The Ring breaking, the gate shutting for good (5 s each) | 2 x 2 | 20 s | $0.04 |
| Room beds: the passage and Vespera's hall; the sky over the void; the rain outside (30 s each) | 3 x 2 | 180 s | $0.36 |
| **Total** | 4 pieces, 78 candidates | | **about $4.04** |

The first figure for this step was $3.50. The pieces come to 5 min 15 s, not 5 minutes, and the finale grew by the tearing-out, the six stones and the climb. Every tell stays procedural, for exact timing. Any remake is a new request.
