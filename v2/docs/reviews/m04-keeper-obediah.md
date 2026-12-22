# Milestone 4.11 · Obediah's new look

## The Long Case, in the game

**Approved by the owner (2026-12-21).** [Every pose in his hall](m04/keepers/obediah/final/poses.png) · [the claim](m04/keepers/obediah/final/claim.png) · [spent](m04/keepers/obediah/final/spent.png)

Film strips, a frame every four ticks: [Key Sweep](m04/keepers/obediah/final/strip-sweep.png) · [Counterweight](m04/keepers/obediah/final/strip-weight.png) · [Hour Hand](m04/keepers/obediah/final/strip-hand.png) · [Stopped Hour](m04/keepers/obediah/final/strip-stopped.png) · [sleep](m04/keepers/obediah/final/strip-sleep.png) · [stagger](m04/keepers/obediah/final/strip-kneel.png) · [lowering](m04/keepers/obediah/final/strip-lowering.png) · [fall](m04/keepers/obediah/final/strip-fall.png)

**What the clock does.** The dial's long hand steps a mark on each of his beats, so it runs faster as he tightens and slower as he is struck. When he runs down or falls, both hands drop to six. The Hour Hand now comes off the dial itself: it swings out, lights along the locked line, and is shot from there. When he kneels, the clock comes to the floor and leans on him.

**What moves that did not.** His own hand works the Counterweight's chain and points with the Hour Hand; he turns edge-on instead of flipping; he goes down and gets up over several ticks; he gathers himself at the end of a recovery.

**One tell looks different.** The Counterweight's bell is wound up 16 px further behind him than before, because the clock would have hidden it. The timing, the landing and what hurts are the same.

**Unchanged:** `obediah.js`, which holds his moves, timings, HP and hurt boxes, was not edited. While he sinks to his knees (7 ticks) his hurt box is already at its kneeling height, as it was before; only the picture now takes time to get there.

**Checks.** `obediahDrawn` (tools/obediah-routes.mjs) draws every tick of every move in both phases, facing both ways: numbers finite, nothing under the floor, no vanishing between ticks, the Hour Hand leaving the dial, the swept key inside the height that hurts, and the body down after the fall. Frame time in his two profile scenes: CPU p95 2.7 and 2.1 ms (budget 4), GPU p95 3.6 and 3.7 ms (budget 10), no slow frames. The full verifier passes, all 96 sections.

**Limits.** No independent critic has seen it, and nobody has fought him by hand with the new look. The clock's pediment stands about 105 px high, over his 84 px hurt box, as the old frame's top did at 100.

The method now lives in `keeper-clay.js` for the next Keepers. Vorag keeps his own copy, untouched.

## The options

The first Keeper of 4.11, after the [audit](m04-keepers-audit.md). Four looks are drawn in code and captured in the real Dormitory, each in the same three poses: standing, the Key Sweep's tell, and kneeling to wind. The first row is the present game.

**The owner picked B, the Long Case (2026-12-21).** No FAL was spent.

[Compare](m04/keepers/obediah/looks/compare.png) · [A](m04/keepers/obediah/looks/look-a.png) · [B](m04/keepers/obediah/looks/look-b.png) · [C](m04/keepers/obediah/looks/look-c.png) · [D](m04/keepers/obediah/looks/look-d.png)

| Look | What it is | For | Against |
| --- | --- | --- | --- |
| **A · The Horologist** | The locked reference: slate hood, leather apron, tools, a brass clock frame | Truest to the lock | The plainest of the four. The lock note asked for a dark-iron frame; brass was used because iron sinks into the wall |
| **B · The Long Case** | The same man, bowed under a whole long-case clock, with a dial and a swinging bob | Reads as a clockmaker at once. The dial could show his fight, whose clock tightens and slows | The case is heavier than the lock's open frame |
| **C · The Sleepwalker** | Pale nightclothes, a long nightcap with a bell, a blanket dragging behind, sheets hung on the frame | The clearest picture of Sloth, and the palest against the wall | Less of a clockmaker: the tools are gone |
| **D · The Clockwork** | A dial where his face should be, a brass forearm, his side open on the wheels that run him | The strangest | Loses the loupe, and changes who he is: a machine and not a man |

**The builder's pick is B.** Parts can be mixed, such as B's clock with C's clothes.

**All four share:** a real hood with a black hollow in it, hands with brass thimbles, a sleeve with a bend in it, a great key with a proper bow and bit, and a cool rim of light down his back.

**Not done yet:** these are options, not finished art. Only the three poses shown have been judged. His other poses, the draining after his fall, movement and frame time come with the chosen look. His moves, timings, HP and hurt boxes stay as they are. No critic has seen them.

The code is kept in [prototype](m04/keepers/obediah/looks/prototype/); `LOOK` picks the letter. The game does not load it.
