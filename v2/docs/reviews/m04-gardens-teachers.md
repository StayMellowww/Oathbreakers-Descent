# Milestone 4.8c · The Mirror-Spire Gardens' enemies

Step 4.8c of [M4-BUILD](../design/M4-BUILD.md#48--mirror-spire-gardens-owner-2026-12-17) covers the wing's two regular enemies. Both are new, drawn in code from their locks (`refs/locked/gardens-glass-sentry.png`, `gardens-mirror-moth.png`, `gardens-mirror-moth-dive.png`) and the lock notes.

## What was built

| Enemy | Where | Tell | Answer | Numbers |
| --- | --- | --- | --- | --- |
| **Glass Sentry** (`glass-sentry`) | Pale Terrace, the upper terrace, patrol x 488–660 | Draws its rapier back for 38 ticks while a glint runs from the hilt to the point | Jump the long level thrust (or back out of its reach), then strike while its arm is out | 4 hits. Keeps 34–48 px from the Vessel: gives ground as it comes on, follows as it backs away. The thrust steps 14 px and reaches 44 px, 8–15 px above the floor, live 12 ticks. Arm out 50 ticks. First thrust no sooner than 45 ticks after it notices the Vessel; cooldown 36 |
| **Mirror Moth** (`mirror-moth`) | Mirror Court, the alcove, bay x 524–640 | A shimmer climbs the silver line for 44 ticks; in the last 22, dashes mark the whole curve it will take | Step off the curve, then strike while it hangs with its wings open | 2 hits. Sweeps at 4.5 px a tick to the Vessel's place and up to 34 px past it. Hangs 52 ticks, folds, is gone 40 ticks, and shows again in the alcove |

**What the Sentry teaches.** Its guard turns every strike from the front and every pogo on its head. A turned blow draws a quicker thrust (28 ticks of tell). So a careless strike costs something, and the safe way in is to wait for the thrust. Its back is always open.

**What the Moth teaches.** Folded edge-on, it is one thin silver line and harmless. The player learns to look for the true line and to leave a marked path. A jump does not answer it: it goes up into the wings.

Both lessons lead to Syrinx, whose fight is a fast duel with reflections.

**Where things live.** Behaviour is in `src/game/gardens-actors.js`, art in `src/game/gardens-actors-art.js`, placement in `rooms.js`. The turned pogo is a new hook: a kind may have a `helm` (`actors.js`, read by `player.js`). Only the Glass Sentry has one. The sounds are procedural voices in `audio.js`; recordings belong to 4.8f.

## Proof

`tools/verify-rooms.mjs` runs all of these.

**The route** (`gardensRoute`). At zero Relics it fells the Sentry on the way in, the Moth on the court floor, and the Sentry again on the way out after the rest. No Ward is lost (62 checkpoints, 11 kicks).

**Glass Sentry** (`gardensEnemies`):
- Its blade's reach (x 438–710) stays clear of every door, the stair's head and the garden wall's climb.
- The whole tell comes before the thrust. Wherever it thrusts at a Vessel standing still, the blade lands (36 starts, both ways).
- A jump 14, 9 or 4 ticks before the thrust clears it (108 cases). From the far half of its reach, backing out 10 ticks into the tell clears it too (22 cases).
- From 8 to 20 px a strike rings on its guard and draws the riposte. A jump 14 ticks after the ring clears that.
- A pogo on the guarded head does no harm and draws the riposte; with the arm out it bites. Pogos alone take at least two exchanges. A strike at its back lands.
- It gives ground to a Vessel walking in, and neither it nor its blade ever leaves its terrace.

**Mirror Moth** (`gardensEnemies`):
- It wakes for a Vessel anywhere in its bay, on the floor or the alcove's slab (44 places), and the whole shimmer comes before every sweep.
- Standing still costs a Ward. Stepping off the curve 15 or 30 ticks into the shimmer never does (88 cases).
- Its whole body stays clear of stone at every point of every curve, from both perches.
- It never wakes for a Vessel at the shrine, the silver gate, the fountain, the bracket, the false mirror or the east landing.

**Drawing.** Every tick of whole cycles of both enemies is drawn and checked: every number finite, nothing larger than the enemy should be.

## Performance

600 frames each, nothing else running, on the owner's machine.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| The Sentry fighting on Pale Terrace | 2.2 / 3.9 ms | 0.8 / 6.0 ms | 0 |
| The Moth fighting in Mirror Court | 2.4 / 4.4 ms | 0.7 / 5.7 ms | 0 |

While measuring these, the builder found that 4.8b's Mirror Court run had paced into the fountain and hardly scrolled the room. Both 4.8b scenes were measured again and their figures corrected in [that review](m04-gardens-rooms.md#performance); they still have no slow frame.

## Critics

| Round | Verdict | Findings |
| --- | --- | --- |
| [1](m04/gardens/enemies/critic-r1.md) | Pass with fixes | **Must:** for one tick the Moth's first sweep drew a solid 51 px square of glass. **Shoulds:** the sweep's wings swung forward, not back; the curve's glints were lost among white flowers; the Sentry's footwork was hardly ever seen; a pogo beat its guard; it read as a glass skeleton; one proof could not fail, and it hid a strip where the Moth never woke. |
| [2](m04/gardens/enemies/critic-r2.md) | **Pass, no open Must** | **Should:** as it straightened, the Sentry's front was guarded but its head was open, so a fight of pogos alone was won in one exchange with no Ward lost. |

After round 2 the builder closed the head as it straightens, brought the blade up first so the pose shows it, and made a blow turned then draw the riposte too. Pogos alone now need at least two exchanges, and the verifier checks it. The critic tried the main fix in memory and recommended it, but has not seen the finished change. The critic judged stills and stepped simulations, not play or sound.

**Left as it is:** two jumping strikes from the alcove's slab can kill the folded Moth before it sweeps, a prize for spotting the line.

## Captures

[Round 1](m04/gardens/enemies/round-1/sheet.png) ([close](m04/gardens/enemies/round-1/close.png)) · [Round 2](m04/gardens/enemies/round-2/sheet.png) ([close](m04/gardens/enemies/round-2/close.png)) · [Straightening, after the last fix](m04/gardens/enemies/round-3/gardens-sentry-rise-1x.png)

## Owner's decision

Approved 2026-12-18, including that two jumping strikes from the slab may kill the folded Moth before it sweeps.
