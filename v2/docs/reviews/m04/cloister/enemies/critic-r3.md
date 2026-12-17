# 4.7c Cloister enemies: critic round 3

**Verdict: pass with fixes.** No Must is open. The drag home is now warned, and from the main punish spots the window is fair. Two Shoulds remain: the window is short beside the spent bell, and the drag now hurts behind the Custodian's back.

## Round-2 items

1. **Must (the drag had no tell): fixed for the punish spots.** The `custodian-rewind` cue fires at slack 30, and the box is null on rewind ticks 0–1. I stepped a Vessel standing still, measured from the warning cue. At 16–34 px from the Custodian's centre, it is hit 16–20 ticks after the cue (267–333 ms). Any jump from the cue up to the hit tick clears it, because a tap jump stays airborne for 41 ticks. See new finding 1 for the spots further out.
2. **Should (the bell popped): fixed.** The drag now ends at −28 from the front edge, which is −20 from the centre and equals `weightAt`'s rewind `from`. Ticks 19→20 go −17 → −20, with no pop.
3. **Could (knockback): changed, but not as described.** The source is the bell + 20, so a struck Vessel is pushed about 14 px *toward* the Custodian, along the bell's direction of travel. I measured this at every spot. That reads correctly as being swept along by the bell, so keep it, and fix the note that says the Vessel is pushed away. My round-2 suggestion was the weaker choice.
4. **Could (8 px box vs 12 px bell): left as is.** Agreed.
5. **Regressions:** none found. `cloisterEnemies()` passes: 6 reactions, a duel with no Ward lost, and the Moth is unchanged. The lock notes still hold: strict side view, drum on the back, weight lands in front, faceless bell-dome, 32 px.

## New findings

1. **Should: the warning is too short beside the spent bell.** I placed a still Vessel during the slack. At 52–76 px from the centre, which is between the body and the bell (the strip the swing just covered, where a Vessel lands after jumping the swing), it is hit 11–12 ticks after the cue (about 190 ms). That is below a human reaction to a sound. The cause is the faster drag: compressing it to 0.7 × 28 ticks moves the bell about 5 px a tick, where it was 3.5.
   - Fix: keep the box null until rewind tick 4, or ease the drag in over its first 4 ticks (it also reads heavier). Either way the bell-side spots get 15 or more ticks.
   - The test checks only 16–31 px, and only that *some* jump from cue+10 to cue+30 clears. Extend it out to the bell, and assert that the hit lands at least 15 ticks after the cue.

2. **Should: the drag hurts behind the Custodian.** The drag box follows the bell through the body to −20 from the centre. A Vessel standing 12–27 px behind the Custodian's centre is hit at cue+25–28 (all spots I tried in that range; at 30 px and beyond the drag never hits). Behind its back is the natural place to punish a machine that takes 30 ticks to turn, and the bell reads as reeling into its drum, not as coming out the back.
   - Fix: clip the rewind box at the back edge (`front − S.w` on the facing side), or null it once `at < 0`.

3. **Should: the visual warning is faint.** In the slack and warn crops, the sag going from 4 to 0 and the 2 px twitch are just visible at 3× zoom. In play, on a 2 px dark chain against the balustrade, they will not be noticed. For now the sound is the only real tell.
   - Fix: during `warn`, run a 1 px IRON_LIT glint down the taut chain, or flash the drum's pawl on each ratchet click.

## What works

- **The tell is a sound with a purpose:** two dry clicks and a low pull, 10 ticks before the bell moves. It matches the house rule that every tell's sound comes before its blow.
- **The fair case is generous:** from the main punish spots, the player has a third of a second and a forgiving jump.
- **The drag now hands off cleanly into the lift**, with no pop.
- **The knockback sells the sweep:** the Vessel is carried with the bell, not bounced against its travel.
