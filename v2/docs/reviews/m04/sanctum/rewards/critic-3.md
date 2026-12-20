# Critic round 3: the ring of fire on stairs, and the added proofs (4.9e)

**Verdict: ready for the owner. No Must.** One small Should is left, with a one-line fix that was tried and works. It is best taken first, and needs no further critic round if the checks named below pass.

This round covers only what changed since round 2. The captures that changed were viewed (`scythe-ring-stair` and the claim's thread, lift and near). Eight more were taken in a scratch copy. Nothing in the repo was changed except this report.

## Should

**S1. On the Candle Tiers' two thin stairs, the far end of the ring burns inside the stone.**
- **Where:** `candle-tiers` (Vessel at x 140-260) and `candle-tiers-foot` (x 172-356), facing up the stair to the left. All 40 bad places that matter are on these two stairs.
- **In the picture:** with the Vessel at x 140, feet 120, a block of flame about 14 px wide sits in the side of the stair, below the step it should stand on. Between burns it glows there alone.
- **Cause:** these stairs are open underneath. Where the column is empty just below the ring's floor, `groundUnder` (`armory.js`) does not climb to the step above. It calls `floorBelow` from inside the stone and gets a false surface.
- **Fix:** start the climb at the ring's own floor when the stone above it is solid: `let g = solid(floor - 4) ? floor : floor + 8;`. In a scratch copy this cleared all 40 places, left flat floors unchanged, and the whole of `lustChecks` passed.
- **Proof:** add `candle-tiers`, facing left, to the stairs in `drawn()`. The two stairs there now are solid underneath, so they miss this.

## Could

- **C1. The roof has no proof.** With the roof limit removed, every check still passes. One low ceiling in `drawn()` would cover it.
- **C2. A few stray flame pixels (2 to 8) still enter stone** at four places at the very top of rooms (feet at y 24). Not worth a change by itself.

## Checked

Every open standing place on an 8 px grid in every room was tried, facing both ways: 9,052 rings, each at three ages.

| Case | Result |
| --- | --- |
| Solid stairs, up and down | **Fixed.** Flames stand on each step. The 20 places from round 2 all show fire on the foe that is struck |
| Open ground the ring reaches | Never left dark |
| Flames standing on air | None |
| Ledge | **Fixed.** The outer half thins out raggedly instead of ending in a flat cut |
| Wall | Right. Nothing is drawn in the masonry |
| Low ceilings | Right, but for C2 |
| Flat floor | **Unharmed.** All 19,749 pictures on level floor match an unmasked ring exactly |
| Threads | Clear of the floor, and they still look natural |

**The new proofs are real.** Each of these was broken alone in a scratch copy and made `drawn()` fail: the fire in front of the Vessel, the threads through the floor, the wick appearing full size, the beam through the platform, no floor sparks, no burning trail, the round 2 stair fault, and no mask at all.

## Not judged

Sound, the feel of the scythe in a person's hands, frame time, slower hardware, and the full verifier, which was running separately. The Ignis, Syrinx and other Keepers' checks were not rerun, because no code of theirs changed since they passed in round 2.
