# 4.7d Obediah: critic round 1

**Verdict: not yet.** Four Musts. The Counterweight's floor marks sit 15 px off its hurt box. The lowered bob is drawn under the actors, so it hides behind him. The bob starts to hurt mid-swing as the lowering ends. And the apron's gauge reads as a lit eye while the real head is lost.

## Findings

1. **Must: the Counterweight's warning strip and spark line start 15 px beyond the hurt box.** (weight-tell-2x, the dotted glint at x 440–604, y 622. The gap that is live but has no mark is about x 600–630.)
   - `obediahHazards` makes the strip live from `front + W.inner` (70 px past his front edge) (obediah.js:112).
   - The tell's glint and the skid's sparks loop from `d = V.w / 2 + W.inner` (85), and they add it to `front` (obediah-art.js:174, :179). `front` is already the edge, so the half-width is counted twice. The marks cover 85–215. The hurt runs 70 to `far + 12`.
   - A Vessel that reads the glint and stops 1–14 px short of it, to step "in under the arc", is hit on bare floor. This is the same kind of fault as the 4.7c Must.
   - Fix:
     - Start both loops at `d = W.inner`.
     - End the glint at `a.weight?.far ?? W.far` plus `W.size / 2`. In the tell, `a.weight` isn't set yet, so compute the same `far` clamp `weightTell` uses (obediah.js:256–257) into a helper and use it in both places.

2. **Must: in phase two the bob is drawn under every actor, so it hides behind him, and the Stopped Hour's tell can't be seen.** (stopped-tell-2x, x 900–980, y 470–530. Only a brass sliver of the frozen bob shows past his head. The same happens in p2-2x at x 900–960, y 470–520.)
   - The bob is painted in the room's `paint` (cloister-art.js:506–511), which runs before the actors. `bz = 0.14` is a lighting depth, not a draw order: the batch has no depth test.
   - Where he stands (`ARENA.clear` 184 / 456, obediah.js:19), his body (x 441–471 or 169–199, up to y 228) covers the end of the swing on his side. That is x 155–181 or 459–485, y 238–264. So every second beat the bob vanishes into him. The Stopped Hour freezes the bob at an end of its swing, so its frozen pose is usually the hidden one.
   - The design's "frozen, quivering" bob and the release's "second bob's afterimage" are not drawn at all.
   - Fix:
     - In phase two, draw the rod's last 40 px and the bob from `drawObediahEffects` (after the actors), not from the room.
     - In `stoppedTell`, jitter the bob ±1 px every 2 ticks and give it a BRASS_LIT rim at 0.6 emissive.
     - In `stopped`, draw a ghost bob at the position from 3 ticks earlier, at 0.35 emissive.

3. **Must: the bob starts to hurt partway through a swing, after passing through the Vessel harmlessly during the lowering.** (lowering-2x: the bob at about x 384, y 494, already in play height while the hazard is off.)
   - `lowering` swings the bob at its growing length for 90 ticks with no hazard (obediah.js:123). At `timer >= 90` it switches straight to `ready` (obediah.js:304), wherever `phi` is.
   - If the bob is at the bottom of its swing on that tick, a Vessel standing under it is hit with no beat and no warning. The 90 ticks before have just shown it doing no harm.
   - Fix: end the lowering on a beat, with `if (a.timer >= V.pendulum.lower && a.beat)`. At a beat the bob is at an end of its swing, 48 px over the floor and clear of a standing Vessel, so the first live pass is a whole half-swing away. Also hold `a.len` at `lenTwo` once `k` reaches 1.

4. **Must: the apron's gauge reads as a lit eye, and the real head doesn't read.** (p2-2x, about x 931, y 521. sweep-tell-2x, about x 790, y 560.)
   - At 1x the apron's top (h 52–60, APRON brown) makes a small hooded shape. The bib gauge (`px(2 + bb, 52, 2, BRASS, E(0.25))`, obediah-art.js:109) glows in its middle like an eye, so he reads as having a lit eye. The lock forbids that.
   - The real hood (h 64–84, HOOD at 0.03 emissive) merges with the dark frame and the wall. The hollow and the loupe (obediah-art.js:121–124) can't be seen.
   - The key's bow, a brass ring with an INK centre at h 80–89 in `stoppedTell` (obediah-art.js:47, :132), also reads as a big glowing eye at face height.
   - Fix:
     - Make the gauge BRASS_DARK with no emissive, or move it below the belt (h 34).
     - Give the hood a 1 px HOOD_LIT rim along its top and front at 0.15 emissive.
     - Enlarge the loupe to a 3 px disc of BRASS_DARK with a 1 px BRASS rim, at 0.1 emissive, not 0.35.
     - In the stopped pose, bring the key's hand to h 70 so the bow sits clear of the face.

5. **Should: in phase two he can be made to cross the room for about 10 s at a time without attacking.** (Measured: with the Vessel held at x 580 until he settled, then moved to x 60, his first move came 633 ticks later. He walked 481 → 149 at 28 px a beat.)
   - While `leaving`, he steps `2 × 14` px a beat and starts nothing (obediah.js:228–236). `a.side` flips whenever the Vessel is clear of the span on the other side (obediah.js:224).
   - A player who keeps changing sides spends much of phase two unthreatened. Each hit slows the tempo, so every crossing gets slower still.
   - Fix:
     - Cross at a hurry of 56 px a beat (`stepTicks` 10, `step × 4`), so a crossing takes at most 5 beats.
     - Let the Hour Hand start while leaving, since it doesn't put him in the bob's path.
     - Change `a.side` only after the Vessel has held the far side for one full beat.

6. **Should: where he stands, the end of the swing overlaps him and the Vessel that strikes him.** The bob's end of swing (x 155–181 / 459–485, y 238–264) lies over the spot a Vessel jumps from to strike him, or to jump the drag, right by his front. The bot passes because it skips with 16 px hops. A human's full jump (top near y 240) clips the bob. Fix: `clear: [150, 490]`, so the bob never reaches him or the cell in front of him. This also makes Must 2's hiding rarer.

7. **Should: the Key Sweep hurts at full reach before it is drawn there.** (sweep-2x, x 584–766, y 600–624.)
   - The hurt box is the full 96 px from tick 0 (obediah.js:103–104).
   - The drawn arc grows 24 → 96 px over ticks 0–3 (obediah-art.js:182). It is also a pale STEEL band on the lavender window, and the key's shaft can't be seen. Only the floating "III" bit shows.
   - Fix:
     - Give the hurt box the drawn reach: `reach × min(1, timer / 4 + 0.25)`.
     - Draw the arc BRASS_LIT at 0.8 emissive, 3 px tall.
     - Give the shaft a 1 px IRON_DARK outline in `sweep`.

8. **Should: the Hour Hand hurts 6 px wide but is drawn 3 px wide.**
   - The hurt box is `capsule(..., V.hand.width)` with radius 3 (obediah.js:30, :121).
   - The hand is drawn as 3×3 squares at `d - 1` (obediah-art.js:154). The lock-time dots are 2×2.
   - Fix: draw a 3 px BRASS core with a 1 px BRASS_DARK edge each side, at 0.3 emissive (5×5 at `d - 2`), and set the radius to 2.5. The lit dots in the tell become 3×3.

9. **Should: the great clock face doesn't show the tempo.** The design makes it the only readout ("its one hand creeps round faster or slower… There is no bar on the HUD"). `clockFace(rect, 320, 110, 76, 0.41, [-2.3, -0.75], …)` is static (cloister-art.js, Dormitory paint). Fix: drive one hand from the keeper's tempo. Map 40–72 to an angle of −2.6 to −0.6 rad, ease 0.1 a tick, and nudge it 0.03 rad on each beat so it visibly ticks.

10. **Should: the sleep looks the same as the wind and the stagger.** (sleep-2x, wind-2x and kneel-2x, all at x 880–1000, y 540–625.) The sleep is the payoff of the gimmick, yet all three use `slump = 1` (obediah-art.js:35). Its only marks are two 2×1 "z" pixels at 0.25–0.4 emissive (obediah-art.js:125), which can't be seen. Fix:
    - In `sleep`, stop the frame's bob (`sw = 0`) and droop the hour hand to `+π/2 − 0.3`.
    - Draw three rising 3×3 ROBE_LIT glyphs at 0.6 emissive, one every 20 ticks, drifting up 1 px every 3 ticks.
    - In `wind`, swing the key-hand in a 6 px circle at the chest every 12 ticks, so the two poses differ.

11. **Should: the silhouette strays from the lock.** He stands almost upright (`neckLean = 5`, obediah-art.js:86). The lock is deeply stooped: the head forward of the chest, the back bowed, the key held out in front. The dark-iron frame is right per the design, but at IRON with 0.12–0.18 lit edges it disappears into the wall (reveal-2x, x 830–900, y 400–620). Fix:
    - Set `neckLean` to 12 and push the hood's base forward 6 px.
    - Give the uprights a 1 px IRON_LIT outer edge at 0.3 emissive.
    - The scale is right: 84 px is 5.25× the Vessel. Keep the tools, apron and key bit.

12. **Could: the frame's little bob swings outside the frame.** Its swing is ±0.35 rad on a 46 px arm, about 16 px, inside a frame 12 px wide (obediah-art.js:66, :72–73). It hangs outside the frame in reveal-2x at x 980, y 500. Use ±0.12 rad.

13. **Could: at his fall the pendulum snaps to vertical.** `still ? 0` drops the bob to the bottom of its swing in one frame (cloister-art.js:503). Ease the swing to 0 over 120 ticks from `defeatedAt`.

14. **Could: the lowering lacks the design's dust from the vault, and the bob's path is never lit faintly at the end of a swing.** Add 1×1 flecks falling from y 40, 6 a beat, during `lowering`. Add a 1 px BRONZE.dark arc of the low span at 0.15 emissive, shown for 6 ticks on each beat.

15. **Could: the drag hurts 12 px tall, but the bell is drawn 24 px tall** (obediah.js:116 against obediah-art.js:170). This is lenient. Draw it 14 px tall while it is dragged, or accept the leniency.

16. **Could: the Hour Hand's lock is 11–17 ticks.** That is about one human reaction time. Moving keeps you safe, but a Vessel standing on a ledge has little warning. Give it a floor of 18 (`Math.max(18, …)` at obediah.js:278 and obediah-art.js:150).

## The builder's departures

- **HP 960 (48 cuts):** accepted. Aurelia takes 54 and Midas-Vane 40. Re-measured on 3 seeds: 101.6–103.0 s, with 3 sleeps and 0 staggers each.
- **Tempo floor 48 in phase two:** accepted for the bob's cadence. Note that it makes phase two's tells no shorter than phase one's (pace is 0.8 at both floors). Only the ×0.8 recoveries tighten it.
- **Keeping out of the bob's low span:** accepted in principle, but see Shoulds 5 and 6.
- **24-tick recovery floor and the opener walking in:** accepted.

## What works

- **The Counterweight's tell:** the bell is raised high and warm-lit over his back, with the floor strip glinting. It is the clearest tell in the fight, and the bell is bronze, as round 4.7c asked.
- **The Hour Hand on the ledge** (hand-ledge-2x): the dotted lock line runs straight to the Vessel's chest. You read it at once.
- **The clock rule is sound:** 4 blows to sleep from 60, waking at 56, a 12 s cooldown, the stagger still reachable at a quick tempo. No stuck states were found. A sleep or stagger mid-move clears the weight. The phase change waits for `ready` or `turn`. The stagger is shut out during the lowering. The rise pushes the Vessel out safely.
- **Every move starts on the pendulum's beat**, and the tick and tock voices follow the tempo. The rhythm can be heard.
