# Milestone 4.10d · Vorag, the Ossuary Leviathan

Built from the approved design ([VORAG](../design/VORAG.md)), his lock (`refs/locked/vorag-turn.png`) and four pose studies ([record](m04/maw/vorag/refs/record.json)), drawn in code. V1 numbers: [baseline](baselines/vorag-v1.md).

His behaviour is in `src/game/vorag.js` and his art in `src/game/vorag-art.js`. The pool, the tide and the dry bed are in `maw-art.js`. His proof is `tools/vorag-routes.mjs`, run by `tools/verify-rooms.mjs`.

## Changed from the design

| What | Design | Built | Why |
| --- | --- | --- | --- |
| HP | 1000 | **1340** (67 full hits) | Retuned with the thick hide |
| **The thick hide** (new) | Every blow counts the same | Risen or swimming, blows do half. Stranded, coughing, fallen, staggered, with his tail on the bank, or in the dry hall, they do full. A dull thud, a shorter stop and grey chips show it | Critic round 1: cutting through his tells at the water's edge won as fast as a long bait |
| The stranding | 40 ticks, plus one for every 2 px | 28 ticks at 16 px, 66 at 48, 105 at 80, 143 at 112; about a fifth less in phase two | Short baits paid as well as long ones. This is the idea the fight is built on |
| The Bite's range | Any Vessel on a bank | The same. Beyond about 136 px it can't reach, and strands him 90 ticks at most | So the furthest place is not the best |
| The Bite's flight | Not stated | 5 ticks in the air before its 6 live ticks | He has to be seen to throw himself |
| The Retch | At a far Vessel, or after two moves unfed | On a ledge, in the pool, or after 2 to 4 other moves | At a far Vessel it replaced the Bite and punished the brave |
| A Vessel in the pool | Tail Lash only | The Retch and the Rising too, in phase one as well, and his openings there are about half as long | Staying in the pool won without ever baiting him |
| The Tail Lash's range | Within 90 px of the water | Any Vessel on the floor | It sweeps the whole bank |
| The second Tail Lash | Once each way | Twice outwards | The tail falls from the pool both times |
| The Rising against a wall | 36-tick tell | Up to 12 ticks longer | The ring can't follow the Vessel into a wall, so there is further to walk |
| The lids | Turn blows and pogos | Turn pogos. A slash over his back just misses | He lies too low for a slash to meet them |
| The dry hall | Short Bites and Lashes | The same. He turns about to lash, and his body does no harm unless he is striking | Too full to turn over |

His altar, claim art, the Lamprey Greatsword and Brann's Count belong to 4.10e. His recorded sounds and theme belong to 4.10f; his cues are procedural until then.

**Shared code.** `Player.hit` reads a target's `hide` (the share of a blow that gets through) and `strikeTarget` reads a second hurt box, `head`. Only Vorag sets either.

## Proof

`tools/verify-rooms.mjs` runs all of it with the real controller, zero Relics and the Oathblade.

- **Avoidance:** a minute in each phase with no Ward lost, and every move answered from every 24 px of floor, both walls, the pool and both ledges, in both phases and with the hall dry.
- **Both ways to win, no Ward lost:** short baits only, and long baits only.
- **The bait pays.** The further from the water he is tempted, the longer he lies and the more cuts he takes.
- **A greedy player** who cuts at every chance (the critic's, now in the proof) needs 60–68 s at the water's edge, 52–62 s further back and 71–109 s in the pool. The proof fails if any drops under 45 s, or if the edge or the pool becomes the quicker place.
- **Careless play does not work:** 156 fights (hop, mash, pogo, fixed gaps, camping) all lost Wards; a win cost 15 at the least. The proof refills Wards in these.
- **Hiding does not work:** 62 places, each struck within 4.7 seconds.
- **The Great Draught** is walked out of from 26 places by a Vessel 20 ticks late. A swallow costs one Ward and never two.
- **Under the water** he stays 63 ticks at a time at most in the proof's fights, and never more than a third of one.
- **What hurts is drawn:** every hazard is compared with its picture on every tick it is out.
- **The Osseous Maw's route** fights him to his fall with no Ward lost, sees his lock break, comes back to find him spent, and goes on.

| Move | Tell | Punish, phase one / two |
| --- | --- | --- |
| The Long Bite | 38 | 28–143 / 22–114 |
| Tail Lash | 34 | 44 / 35 |
| The Retch | 40 | 40 / 32 |
| The Rising | 36–48 | 70 (39 in the pool) |
| The Great Draught | 36 | The hall dry for 480 |

**Length.** A practised clear averages **106.7 s** over eight seeds (92.1–123.2), against a target of 95–115.

## Performance

600 frames each, nothing else of the builder's running, on the owner's machine.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| Phase one, live (`vorag`) | 1.7 / 2.5 ms | 2.1 / 3.7 ms | 0 |
| The Great Draught and on (`vorag-draught`) | 2.0 / 2.5 ms | 2.2 / 3.6 ms | 0 |

## Critic rounds

**Round 1: Not ready** ([review](m04/maw/vorag/critic-r1.md)). Four Musts, eight Shoulds, six Coulds.

| Finding | Answer |
| --- | --- |
| Distance does not change the fight | The thick hide, a steeper stranding, and the Retch no longer replacing far Bites |
| The pool skips him | More moves there, and shorter openings |
| In the dry hall his tail grows in front of his face | He turns about for the Lash |
| He vanishes in one tick after most moves | He sinks, and his wake shows first |
| The tail flashes instead of falling | It falls over the last ticks of the tell |
| The Rising is tighter at a wall | A longer ring there |
| His head is hidden after a Rising in the pool; his pool Retch floats | He lies on the water; a pose of his own, chest deep |
| Stagger and death snap | Blends from what he was doing |
| His head can't be cut where it is drawn | A second hurt box |

**Round 2: Not ready** ([review](m04/maw/vorag/critic-r2.md)). Two Musts, both in the dry hall: he sank into bare stone after a Bite, and could not be cut during the Lash. Both are fixed and in the proof. Its Shoulds (the dull hit too quiet, the over-far bait, the fixed order) are answered above.

**Round 3: Ready, no Must and no Should** ([review](m04/maw/vorag/critic-r3.md)). Its one Could, a pop when he is staggered as he rises, is fixed since; no critic has seen that fix.

## Not judged

His sound, which is procedural until 4.10f; how the bait and the half blows feel in the hand; how long a real person takes; weapons other than the Oathblade; and slower hardware.

## Captures

[Round 1](m04/maw/vorag/round-1/) · [Round 2](m04/maw/vorag/round-2/) · [Round 3](m04/maw/vorag/round-3/), with film strips of whole moves in the last two. Move windows across five fights: [traces](m04/maw/vorag/traces.json).

## Owner's decision

**The owner approved 4.10d (2026-12-21) except his appearance**, the thick hide and HP 1340 included. He looks a little low in quality; the owner asked for further options for his look.

## The new look (2026-12-21)

The owner found him a little low in quality. Set beside his lock, the reasons were plain: one flat fill for the hide, a thin arm, a few square teeth, sparse lids, and the same indigo as the wall behind him.

**Options.** Four looks were drawn in code and captured in the real hall ([compare](m04/maw/vorag/looks/compare.png)): A the Leviathan, B the Reliquary, C the Drowned Graveyard, D the Glutton. **The owner picked A**, with a few of the tombstones replaced by stone crosses. The hide is lighter and warmer than in the option.

**How it is made.** `src/game/vorag-sculpt.js` lays every part down as a height and a material; one light shades them in seven tones each, with ink where one part stands over another. The poses, moves, timings, HP and hurt boxes are as approved. The stole and the thin chain of the first drawing are gone.

- Thirteen stones along his back, three of them crosses, one short of an arm; one more cross rides on his tail, and one cuts the water when he swims.
- He moves by whole pixels, and the slow heave and most of each tell are drawn on every second tick, so the marks on him do not shiver.
- New in the proof: moved by whole pixels, he must be the same picture.

| Scene | CPU p50 / p95 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| `vorag` | 1.5 / 2.9 / 3.3 ms | 1.8 / 3.7 ms | 0 |
| `vorag-draught` | 1.7 / 3.5 / 3.8 ms | 2.1 / 3.7 ms | 0 |

This is inside the budget of 4 ms at p95 on the owner's machine, but near it. The laptop the budget is set for has not been measured.

**Critic round 4: Not ready, but close** ([review](m04/maw/vorag/critic-r4.md)). The marks on the stones stayed still while he moved; the crosses fell apart in the breach and on the tail; teeth and ribs switched in one tick. All are fixed.

**Critic round 5: Ready, no Must and no Should** ([review](m04/maw/vorag/critic-r5.md)). Three Coulds are left as they are: the cross on his raised tail is small, most of the crest sinks in one tick as he turns about in the dry hall, and his first cough opens in one step. He was not seen in a browser at full speed by the critic.

Captures: [Round 4](m04/maw/vorag/round-4/) · [Round 5](m04/maw/vorag/round-5/)

**The owner approved the new look (2026-12-21).** The full verifier passed on it: 90 sections, none failed.
