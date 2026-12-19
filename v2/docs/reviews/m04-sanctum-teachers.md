# Milestone 4.9c · The Ruby Sanctum's enemies

Step 4.9c of [M4-BUILD](../design/M4-BUILD.md) covers the wing's two regular enemies. Both are new, drawn in code from their locks (`refs/locked/sanctum-wax-penitent.png`, `sanctum-censer-moth.png`, `sanctum-censer-moth-tell.png`) and the lock notes.

## What was built

| Enemy | Where | Tell | Answer | Numbers |
| --- | --- | --- | --- | --- |
| **Wax Penitent** (`penitent`) | Votive Aisle, under the candle-wheels, patrol x 460–600 | It hears a sound (10 ticks: its candle flames stand up and lean to it), then rears a long wax arm for 40. Embers mark the floor the arm will cover | Strike, go quiet and step out of the place, then strike while its hand is stuck | 4 hits. Hears blows, dashes and landings within 120 px, never steps. The arm reaches up to 66 px along the floor, 16 px tall. Hand stuck 44 ticks |
| **Censer Moth** (`censer-moth`) | Candle Tiers, the side platform, bay x 478–546 | Wings up, the censer hauled high behind for 46 ticks; embers mark its way for the last 24 | Jump the censer, then strike while its weight drags the Moth down | 2 hits. The sweep takes 14 ticks and crosses 96 px, low over the platform. Dragged down 54 ticks, harmless until it is home |

**What the Penitent teaches.** It is blind. Walking up to it is safe, and the first blow always lands, but the blow is heard. Its wax then sets into a white shell that turns cuts until the arm is down, and each cut turned shows it where the Vessel is and hurries the arm. Noise costs; silence wins. The candle-wheels overhead carry the Vessel past it unheard.

**What the Moth teaches.** A low sweep crosses the whole floor: read which way it comes, and jump it. While it hauls, its chain is wound round it and turns blows.

Both lead to Ignis, who is blind, tracks sound and throws sweeping beams from her heart-censers ([BOSSES](../design/BOSSES.md)).

**Where things live.** Behaviour is in `src/game/sanctum-actors.js`, art in `src/game/sanctum-actors-art.js`, placement in `rooms.js`. The sounds are procedural voices in `audio.js`; recordings belong to 4.9f.

## Proof

`tools/verify-rooms.mjs` runs all of these. The full run on the final source passed, every earlier wing included.

**The route** (`sanctumRoute`). At zero Relics it fells the Penitent on the way in, the Moth on its platform, and the Penitent again on the way out after the rest. No Ward is lost (66 checkpoints).

**Wax Penitent** (`sanctumEnemies`):
- Its arm's reach (x 383–677) stays clear of both doors, the stair's foot, the last candle-wheel's drop and the first wax step.
- The whole tell (50 ticks) comes before the blow. Standing where the sound was made is always hit (44 starts, both ways, from before it and behind it).
- Stepping out 14 ticks into the tell is clear (44 cases), and so is a jump 14, 10 or 6 ticks before the blow (132 cases). A later jump on the spot meets the falling hand.
- It never hears a step, or anything done on the candle-wheels. It does hear a landing and a dash.
- A new sound early in the tell moves the blow; one in the last ticks does not. A cut turned by its wax leaves 20 ticks of tell.
- At the end of its beat it stands and faces the sound. It never leaves its beat.
- Its body hurts to touch, and it is low enough to vault while bent over its hand. Vaults begun at tell 2, 8, 14 and 18 are clear.
- Fights that never go quiet (hopping and cutting, standing and cutting, pogos alone) never win without losing a Ward (120 fights).

**Censer Moth** (`sanctumEnemies`):
- It wakes for a Vessel anywhere on its platform (33 places), and the whole tell comes before every sweep. Standing still is always hit.
- A jump from 10 ticks before the sweep to 4 ticks into it is clear, landing included (165 cases).
- The censer stays clear of stone at every point.
- It never wakes for a Vessel on the flights, the landings, the gallery, under its platform or on the high bracket.
- Hovering it hurts to touch; dragged down or climbing home it does not.
- Its wound chain turns a pogo. No careless fight fells it before it sweeps (72 fights).

**Drawing.** Every tick of whole cycles of both is drawn and checked: every number finite, nothing larger than the enemy should be.

## Performance

600 frames each, nothing else of the builder's running, on the owner's machine.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| The Penitent fighting in the Votive Aisle | 3.6 / 4.4 ms | 1.0 / 5.8 ms | 0 |
| The Moth fighting in the Candle Tiers | 3.3 / 3.8 ms | 1.2 / 5.6 ms | 0 |

## Critics

| Round | Verdict | Findings |
| --- | --- | --- |
| [1](m04/sanctum/enemies/critic-r1.md) | Pass with fixes | **Must:** hopping and cutting without pause beat the Penitent every time for no Ward, so its lesson was skipped. **Shoulds:** the Moth usually died before it swept; the Penitent twitched at the ends of its beat; the floor mark showed less than the arm covers; the freed hand passed under the robe; some proofs could not fail. |
| [2](m04/sanctum/enemies/critic-r2.md) | **Pass, no open Must** | **Shoulds:** the hurried tell (16 ticks) was only just fair, now 20; pogos alone still won for free, so a hand struck from above now grabs there. |
| [3](m04/sanctum/enemies/critic-r3.md) | **Pass, no Must or Should** | Two Coulds, both left open (below). |

The critic judged stills and stepped simulations, not play or sound, and only the Oathblade with no Relics worn.

**Before the first critic round** the builder redrew the Penitent's arm. The first version was smooth and skin-toned by candlelight. It is now a torn sleeve, a knotted forearm and a wide claw in cold grey wax.

**Left as it is:**
- A player who only hops and cuts can still fell the Moth without losing a Ward, though never before it sweeps. The critic asked for no change: jumping is its lesson.
- **Open (Could):** the Penitent's grab at a late pogo comes 0 to 6 ticks after the ring, and the hand does not close to show it. Curling the fingers for those 4 ticks would explain it. A job for the wing review.
- **Open (Could):** two unusual pogo patterns still fell the Penitent for free: 12 px behind its centre (26 of 28), and started late in the fall (14 of 28). Neither is faster than the careful fight.
- The Chain-Whip pierces shields by design, so it cuts through the Penitent's set wax.

## Captures

[Round 1](m04/sanctum/enemies/round-1/sheet.png) ([close](m04/sanctum/enemies/round-1/close.png)) · [Round 2](m04/sanctum/enemies/round-2/sheet.png) ([close](m04/sanctum/enemies/round-2/close.png)) · [Round 3](m04/sanctum/enemies/round-3/sheet.png) ([close](m04/sanctum/enemies/round-3/close.png))

## Owner's decision

Approved 2026-12-19, with the items above left as they are. The clearer grab is for the wing review.
