# Milestone 4.10c · The Osseous Maw's enemies

Step 4.10c of [M4-BUILD](../design/M4-BUILD.md) covers the wing's two regular enemies. Both are new, drawn in code from their locks (`refs/locked/maw-rib-crawler.png`, `maw-cistern-leech.png`) and the lock notes. No FAL was spent.

## What was built

| Enemy | Where | Tell | Answer | Numbers |
| --- | --- | --- | --- | --- |
| **Rib Crawler** (`rib-crawler`) | Rib Walk, the floor between the two drops from the ledges, patrol x 532–616 | It stops, crouches, and its rib cage springs open like a trap: 38 ticks | Step back out of the mouth, then strike while its teeth are stuck in the floor | 4 hits. It opens only for a Vessel within 20 px, bites on the spot, and is stuck and harmless for 50 ticks |
| **Cistern Leech** (`cistern-leech`) | The channel under Cistern Steps, x 560–628, only once the cistern is dry | The hump stirs the water (14 ticks), then the body stands tall with its head drawn back (40) | Jump the lunge, then strike while it lies stretched out | 4 hits. The lunge runs 88 px, 11 px high, the way it faced. Spent and harmless for 48 ticks |

**What the Crawler teaches.** Shut, its ribs turn every blow, from any side and from above. Its mouth has to open before it can be hurt, and the open mouth is the danger. Step back, let it bite the floor, then cut. It never charges, so it is not the Coin Scarab. An open cage gives a pogo no footing.

**What the Leech teaches.** Nothing touches it under the water, and blows slide off its hide while it stands. It has to be baited into a lunge. A Vessel that chases the hump crowds it to the end of its water, where it stirs for longer (20 ticks) and stands anyway. This leads to Vorag, who submerges in the tide and has to be baited out ([BOSSES](../design/BOSSES.md)).

**Where things live.** Behaviour is in `src/game/maw-actors.js`, art in `src/game/maw-actors-art.js`, placement in `rooms.js`. The sounds are procedural voices in `audio.js`; recordings belong to 4.10f.

## Proof

`tools/verify-rooms.mjs` runs all of these. The full run on the final source passed: 87 sections, none failed, every earlier wing included.

**The route** (`mawRoute`). At zero Relics it fells the Crawler on the way in, the Leech after the lever, and the Crawler again on the way out after the rest. No Ward is lost (96 checkpoints).

**Rib Crawler** (`mawEnemies`):
- Its bite (x 498–650) stays clear of every door and of both ledge drops.
- The whole tell comes before the bite. Standing in the mouth is always bitten (14 starts, both ways), never before the teeth come down.
- Stepping back 6, 10 or 14 ticks into the tell is always clear (42 cases).
- It never runs, leaves its beat, or opens for a Vessel on the ledges.
- Shut, it turns cuts from before and behind, and pogos. Open or stuck, blows go in.
- 146 careless fights (standing and cutting, hopping, pogos, and a blade held 16 to 34 px off): none is won without losing a Ward.

**Cistern Leech** (`mawEnemies`):
- It is hidden while the cistern is full and while it drains. Its lunge (x 472–716) reaches neither the channel's mouth nor its door.
- It stirs, then stands its whole tell, before every lunge. Standing still is hit from 59 places.
- A jump 10, 7 or 4 ticks before the lunge is always clear (177 cases).
- Chased from five starts, it always stands in the end, so nobody can stop the fight by following it.
- Stretched out it can be walked through and pogoed anywhere along its back.
- 135 careless fights: none is won without losing a Ward.

**Drawing.** Every tick of whole cycles of both is drawn and checked: every number finite, nothing larger than the enemy should be, and each drawn blow within a few pixels of what it hurts.

## Performance

600 frames each, on the owner's machine.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| The Crawler fighting on Rib Walk | 1.6 / 2.1 ms | 1.2 / 5.8 ms | 0 |
| The Leech fighting in the channel | 1.2 / 2.1 ms | 1.5 / 6.2 ms | 0 |

## Critics

| Round | Verdict | Findings |
| --- | --- | --- |
| [1](m04/maw/enemies/critic-r1.md) | Pass with fixes | **Musts:** a blade held 27 px off beat the Crawler free every time; both blows hurt up to 3 ticks before they were drawn; following the hump stopped the Leech fight for good. **Shoulds:** the Leech vanished as it stood; its standing box was taller than its body; a turned blow showed nothing; the rising Crawler's front half could not be struck. |
| [2](m04/maw/enemies/critic-r2.md) | **Pass, no open Must** | **Shoulds:** a Vessel standing on a crowded Leech had too little time to step off; the Crawler hurt on the first tick it pulled free. |

Round 2's two Shoulds and three Coulds are fixed. The critic asked for no third round, so no critic has seen those last fixes. The critic judged stills and stepped simulations, not play or sound.

**The builder's own change between rounds:** hopping and cutting still beat the Leech free in 28 of 45 fights, because two cuts landed while it stood. Its standing hide now turns blows.

**Left as it is:**
- The Chain-Whip pierces shields by design, so it cuts the Leech standing and the Crawler shut. Using it carelessly still costs Wards.
- A player who waits for the tell can pogo onto the standing Leech and ride it down into the lunge. It takes watching, so it stays as a reward.
- **Open, older than this step:** a parry does not stop the rest of a blow. After parrying the Leech's lunge the Vessel can still be hurt by it, and the Wax Penitent does the same. It belongs to the shared parry code, so it is left for the wing review.

## Captures

[Final](m04/maw/enemies/final/sheet.png) ([close](m04/maw/enemies/final/close.png)) · [Round 1](m04/maw/enemies/round-1/sheet.png) ([close](m04/maw/enemies/round-1/close.png)) · [Round 2](m04/maw/enemies/round-2/sheet.png) ([close](m04/maw/enemies/round-2/close.png))

## Owner's decision

Approved 2026-12-20, with the items above left as they are.
