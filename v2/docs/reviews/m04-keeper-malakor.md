# Milestone 4.11 · Malakor's new look

## The Executioner, in the game

**Approved by the owner (2026-12-22).** The owner's mix: the Executioner (A), the Headsman's red hood (C), opening into the Furnace (B) in phase two. [Every pose in his hall](m04/keepers/malakor/final/poses.png) · [the claim](m04/keepers/malakor/final/claim.png)

Film strips, a frame every four ticks: [reveal](m04/keepers/malakor/final/strip-reveal.png) · [turn](m04/keepers/malakor/final/strip-turn.png) · [Chain-Sweep](m04/keepers/malakor/final/strip-sweep.png) · [in phase two](m04/keepers/malakor/final/strip-sweep-two.png) · [Anvil Slam](m04/keepers/malakor/final/strip-slam.png) · [in phase two](m04/keepers/malakor/final/strip-slam-two.png) · [Brand Leap](m04/keepers/malakor/final/strip-leap-two.png) · [Brand Charge](m04/keepers/malakor/final/strip-charge.png) · [Back-Hack](m04/keepers/malakor/final/strip-hack.png) · [in phase two](m04/keepers/malakor/final/strip-hack-two.png) · [stagger](m04/keepers/malakor/final/strip-kneel.png) · [the burst](m04/keepers/malakor/final/strip-roar.png) · [fall](m04/keepers/malakor/final/strip-fall.png) · [in phase two](m04/keepers/malakor/final/strip-fall-two.png)

**The furnace.** In phase one ember cracks run over his chest, brighter and longer as he is hurt. At half his strength the roar bursts the plate: a grate of fire opens in his chest, two flues push up through his back and smoke, and the hammer splits with heat. It stays open to the end, goes out as he dies, and is cold and grey once the claim has drawn his Wrath.

**Two tells look different.** In the Back-Hack he now looks over his shoulder and lifts the hammer straight up, then wheels about on the blow. In the Anvil Slam both fists are on the haft, and the hammer hangs behind his hood. Their timing, reach and what hurts are the same.

**His width.** The option sketches were wider than his hurt box, which the owner had set to his drawn back on 2026-12-07. The finished figure was slimmed to it: standing, he is drawn 21 px behind and 26 in front, over a box of 20 and 24. The hammer, the chain and the brand are not counted, as before. In the blows and their tells his arms reach further, as they did.

**Unchanged:** `malakor.js`, which holds his moves, timings, HP and hurt boxes, was not edited.

**Checks.** `malakorDrawn` (tools/malakor-drawn.mjs) draws every tick of every move in both phases, facing both ways: numbers finite, nothing under the floor, no vanishing between ticks, shoulders at his edges, no arm overstretched, the hammer up in the slam's tell and in the stone after it, the charge under 44 px, the furnace shut in phase one, and the body down after the fall. `malakor-extent.mjs` still holds his drawing to his hurt box over a whole fight. The full verifier passes, all 96 sections.

**Frame time** in his phase-two profile scene (p95; budget CPU 4 ms, GPU 10 ms): CPU 2.4 and 2.3 ms in two runs, against 2.0 for the old look; GPU 3.3 against 3.4. No slow frames.

**Limits.** No independent critic has seen it, and nobody has fought him by hand with the new look.

## The options

The third Keeper of 4.11, after [Midas-Vane](m04-keeper-midas.md). Four looks are drawn in code and captured in the real Cinder-Anvil hall, each in the same four poses: standing, the Chain-Sweep's tell, the Anvil Slam's tell, and staggered. The first row is the present game.

**The owner picked a mix (2026-12-22): A, the Executioner, with C's red hood, opening into B's furnace in phase two.** No FAL was spent, and the game has not changed.

[Compare](m04/keepers/malakor/looks/compare.png) · [A](m04/keepers/malakor/looks/look-a.png) · [B](m04/keepers/malakor/looks/look-b.png) · [C](m04/keepers/malakor/looks/look-c.png) · [D](m04/keepers/malakor/looks/look-d.png)

| Look | What it is | For | Against |
| --- | --- | --- | --- |
| **A · The Executioner** | The locked reference: a pointed iron hood, slate plate split by ember cracks, a torn oxblood skirt | Truest to the lock, and the cleanest outline | The plainest of the four |
| **B · The Furnace** | The same man as a walking forge: a grate burning in his belly, chimneys on his back, a hammer cracked with heat | Shows his Wrath at a glance | Always lit, so phase two, when his chestplate bursts, has less left to show. His glow is the colour of the fire the player has to watch |
| **C · The Headsman** | A blood-red cloth hood, bare branded arms, leather straps, one pauldron | The most human, and the strongest colour | Loses most of the armour, and his skin is dark against the hall |
| **D · The Chainbound** | Black plate wound in his own chain, a lock on his chest, a full torn cloak, horned pauldrons, a taller hood | The most menacing outline | The chain on his chest is too fine to read well |

**The builder's pick is A, opening into B's furnace in phase two,** where the chestplate already bursts in the fight as approved.

**All four share:** a hood narrower than his shoulders with a hollow in it and the wide amber slit; a shoulder at each edge of him, so no arm starts at his chest; a hammer head about half as big again as now; and a chain of real links.

**Not done yet:** these are options, not finished art. Only the four poses shown have been judged. In the Anvil Slam's tell the leading arm is lost behind the hood, and at rest the butt of the hammer's haft is cut off from the hand. His other poses, the brand at his hip, the sparks and embers, the draining after his fall, movement and frame time come with the chosen look. His moves, timings, HP and hurt boxes stay as they are. No critic has seen them.

The code is kept in [prototype](m04/keepers/malakor/looks/prototype/); `LOOK` picks the letter. The game does not load it.
