# Critic 2: the Envy wing's rewards (4.8e), round 2

I am the round 1 critic, back to check the fixes. I did not build this work. I read the changed code, viewed the `round-2/` captures (listed at the end), ran `drawn`, `spear` and `claims`, recorded what the real modules draw, and broke scratch copies outside the repo to test the proofs.

**No Must. One Should: `drawn()` passes with several of the features it names broken. The game itself is sound: 12 of the 14 fixes hold fully, and items 8 and 10 hold in part.**

Grades: **Must** blocks approval, **Should** is to fix this round, **Could** is optional.

## The 14 fixes

| # | Fix | Holds? | Evidence |
| --- | --- | --- | --- |
| 1 | The claim over the last glass | Yes | envy-claim-sin shows slivers and glints on the pane. envy-claim-lift shows the shard in front of it |
| 2 | The planted shadow on stairs | Yes | It stays at one height in east-walk. Undoing the fix makes `drawn` fail |
| 3 | Three spears at once | Yes | spear-draw shows one spear. The planted one dithers in from age 8 |
| 4 | The shadow's strike | Yes | spear-shadow-strike: a whole bright edge and a lit blade. It is now clearly stronger than the wait |
| 5 | Her dulling, and her image's | Yes | envy-claim-late against envy-claim-kneel: both lose their blue together, and envy-spent matches |
| 6 | Dulling waits for the Sin | Yes | The code follows the Sin's beats. On the floor it falls steadily, levels off as the Sin ends, and does not jump when she goes cold. I read the air case and did not measure it |
| 7 | No slivers at NaN | Yes | Undoing the guard makes `drawn` fail at age 0 |
| 8 | Proofs of the drawings | In part | See the Should |
| 9 | The upward butt in the floor | Yes | `spearStrike` now drops every cell below the feet when grounded. Read in the code; no capture shows the draw-back |
| 10 | The shaft off the eye | In part | Clear in spear-air. See Could 2 for the ground |
| 11 | The almond sigil | Yes | envy-altar-paid reads as an eye, also when cold |
| 12 | The face in the claim | Yes | Readable in envy-claim-lift and envy-claim-glass |
| 13 | The landing above the floor | Yes | Nothing is drawn below y 310 at age 148; the floor is 312 |
| 14 | The shadow off the anvil | Yes | Whole edges in envy-forge-rise |

## Should

1. **`drawn()` passes with the slivers, the shadow's strike or the shadow's aim broken** (`tools/envy-routes.mjs`, `drawn`).
   - I made 19 broken copies and ran `drawn` and `spear` on each. Five failed as they should: the claim behind the pane, the NaN guard, the stair shift, the anvil spear's shadow, and the left thrust.
   - The other 14 passed. One is Could 5; the rest are:
     - **No slivers at all.** The swirl round the Vessel uses the same green, so 10 rects are still counted and the limit is 8. With slivers the count is 79 to 115.
     - **Slivers that skip the glass** and fly straight to the Vessel.
     - **The Remembrance starting at the Vessel**, not at the glass. The check tests paint order, not place.
     - **The shadow never drawn as it strikes.** Only ages 14 to 18 are looked at.
     - **The shadow aimed wrong.** A left thrust's shadow drawn to the right, and an upward one drawn down, both pass.
     - **The shadow's body missing**, and **its stair offset dropped.**
     - **No dulling**, **no lower lane in the hand**, **no glass on the anvil**, **no sigil**, and the spear popping in whole.
   - Fix, in order of worth:
     - Count green only inside the pane's columns. The Vessel stands at x 200, so the swirl is then left out.
     - Require the shard's first cut cells to lie within the pane's columns.
     - For right, left and up, record a frame at age 22 and check that the `z` 0.157 cells reach 40 px the right way, within 2 px, and that `z` 0.158 body cells exist.
     - Compare her mean colour at claim ages 1 and 148.
     - Count the glass's cells on the anvil before the first blow.

## Could

2. **On the ground the shaft and front hand still cover most of the eye** (spear-thrust, spear-left). The strike pose leans the head down, so only about 2 px of the eye shows below the hand. It no longer looks cut, and it lasts a few ticks. Moving the front hand 2 px forward would free it.
3. **The Remembrance ends behind the Vessel's head and crown** (envy-claim-late). For the last ticks it reads as a pale hood rather than a shard. Fading it over the last 8 ticks, or landing it in front of the chest, would be clearer.
4. **On stairs the shadow is drawn a few pixels from its hit line.** In east-walk the drawn spear's middle is 4.5 to 5.5 px below the line it hits on, against 0.5 px on flat floor. This comes from the stair smoothing that the Vessel's own drawing already uses, so it is consistent and I would leave it.
5. **No proof paints any other Keeper's claim.** Removing `drawClaim` for every wing but Envy passes these checks, and I found no painted claim in the other route files in round 1. The line in `quarry-art.js` now decides by wing, so one painted claim per wing would guard it.

## Looked for regressions

- **Other wings' claims.** I painted Malakor's, Aurelia's, Obediah's and Midas-Vane's claims with this tree and with the last commit, every sixth tick. All 24 frames of each were identical, rect for rect, lights included.
- **The Vessel in front of the pane.** With her at 400 and the Vessel at 356, the claim is painted after the pane and before the Vessel. The same holds with the Vessel behind her at 440, and near the wall (60 and 104). Each reaches the Door with no claim left over.
- **Spent state.** Her colour does not change when the claim ends and she goes cold. envy-spent matches envy-claim-late.
- **A shadow alive as the claim begins.** It finishes its strike at the start of the claim and is gone by claim age 30.
- **The lift.** Starting a ride clears the shadows, so `rideOffset` never reaches one.
- **The technique.** Cast on the floor and in the air, its spear is within 0.5 px of its hit line and stays still. On stairs it stays still too (Could 4).

## Not checked

- I did not run `verify-rooms.mjs`, the story run, `altar`, `confession` or `forge`, a browser, or any new capture.
- Frame time, sound, and feel in the hand.
- Aurelia's, Midas-Vane's and the others' claims were compared with the last commit only, not judged again.
- No capture shows a thrust against a wall or at a ledge, two shadows at once, the claim from the air, or the Vessel in front of the pane. I checked the last by recorded rects, not by eye.
- I viewed envy-altar-rite-hang, envy-altar-rite-chains, envy-forge-lay, envy-forge-blow, envy-forge-rise, spear-shadow-wait, spear-shadow-tell, spear-technique and envy-saint-shut only in the zoom sheets. I did not view envy-altar-menu, envy-altar-rite-drive, envy-forge-confirm, envy-forge-done, envy-roland, envy-card-glass, envy-saint-at, envy-saint-read or envy-saint-empty this round.
