# 4.7d Obediah: critic round 2

**Verdict: passes, with no Must open.** All four round-1 Musts are fixed in the code and the captures, and I measured the shipped HP of 1140 myself. Two Shoulds remain. When phase two begins he can walk away from the Vessel for two beats and then turn back. And the p2 and Stopped Hour captures are staged at a spot he never holds.

## Round-1 findings, checked

| # | Finding | Status |
|---|---|---|
| M1 | The floor marks were off the Counterweight's hurt box | **Fixed.** The glint runs from `W.inner` to the landing clamp plus `W.size/2` (obediah-art.js:187–189), the same clamp as `weightTell` (obediah.js:262–263). The skid's sparks run from `W.inner` to `at − 12`, and the bell covers `at ± 12` (obediah-art.js:178, :182). So the marks cover the hurt strip `e + 70 … e + at + 12` (obediah.js:113–114) with no gap. weight-tell-2x shows the dotted strip ending where the bell lands. |
| M2 | The bob was hidden behind the actors | **Fixed.** `drawObediahFront` runs after `paintPlayer` (quarry-art.js:718–719). The room skips its own bob while `phase === 2 && alive` (cloister-art.js:511–512). The bob is lit and in front in stopped-tell-2x, stopped-2x and p2-2x. The quiver (±1 px every 2 ticks) and the afterimage are drawn. See the Shoulds for the ghost's brightness. |
| M3 | The bob started to hurt mid-swing as the lowering ended | **Fixed.** The lowering ends with `timer >= lower && a.beat` (obediah.js:310), and `len` and `swing` are clamped at k = 1 (obediah.js:307–309). A beat falls at an end of the swing, and there the bob's lowest edge is at y 264, clear of a standing Vessel (296–312). |
| M4 | The gauge read as a lit eye | **Fixed.** The gauge is BRASS_DARK at 0.03 (obediah-art.js:109). The loupe is a dull 3 px disc at 0.05 (:124). The hood has a HOOD_RIM edge at 0.22 (:127–128) and now holds off the wall (reveal-2x, hand-tell-2x). The Stopped Hour's hand is at h 60, so the key's bow sits at h ≈ 53, below the hood (:47). No lit eye reads at 1x. |
| S5 | The phase-two crossings were long | **Mostly fixed.** He crosses at 56 px a beat (obediah.js:234). He changes sides after two beats on the far side (:228). He can turn the Hour Hand while crossing (:241). Measured: with the Vessel run from x 560 to 70, he crossed 491 → 149 in 6 beats (≈ 4.8 s at tempo 48), down from about 10 s. See S-1 for a new fault. |
| S6 | Keep-out band | **Done.** It is `clear: [150, 490]`. Note that the bob's swing still ends 10 px inside his body at x 490 (bob 459–485, body 475–505). It overlaps his back frame, not the Vessel's strike spot, so this is cosmetic (C-2). |
| S7 | The Key Sweep hurt before it was drawn | **Fixed.** `sweepReach` is shared by the hurt box and the arc (obediah.js:78, :105; obediah-art.js:193). The arc is brighter (STEEL_LIT 0.7). The key's shaft still isn't visible in sweep-2x (C-4). |
| S8 | The Hour Hand's width | **Fixed.** The capsule radius is 2, drawn 4×4 at `d − 2` (obediah.js:30; obediah-art.js:162). |
| S9 | The clock face showed no tempo | **Fixed.** The minute hand steps π/30 a beat (cloister-art.js:488). It stops when `beats` stops. |
| S10 | The sleep looked like the wind and the stagger | **Partly fixed.** The sleep has z's, and the frame's bob is still (obediah-art.js:72, :130–133). The hour hand doesn't droop, and the wind's key-hand circle wasn't added, so the wind and the kneel still share one pose (C-5). |
| S11 | The stoop and the frame | **Fixed.** `neckLean` is 11, and the uprights have IRON_LIT edges at 0.3 (obediah-art.js:67, :86). |
| C12 | The frame's bob swung outside the frame | **Fixed.** It swings ±0.1 rad (obediah-art.js:72). |
| C13 | The pendulum snapped still at his fall | **Fixed.** It eases with `exp(−t/40)` (cloister-art.js:506). The room draws the bob again once `alive` is false (actors.js:101), so it doesn't vanish. |
| C14 | The lowering's dust and the lit path | The lit path is done (obediah-art.js:215–221). Its marks cover x 216–427, and a standing Vessel's hurt span is about 219–421: a good match. The dust is not done. |
| C15, C16 | The drag's height and the hand's lock floor | Not done. They are still Coulds. |

### drawObediahFront against the hurt box

- The drawn disc is the same circle as `obediahHazards`: `bob(a)`, with radius `V.pendulum.bob` = 13 (obediah.js:125–127; obediah-art.js:207, :222).
- Rounding makes it at most 1 px wider on the right and bottom.
- The quiver moves only the drawing, by ±1 px. So for 1 px on the side it leaves, the circle hurts past the drawn edge.
- This happens only in `stoppedTell`, while the bob is frozen at the end of its swing (y 237–264), above any standing Vessel. **Acceptable.**
- The 3×3 IRON_LIT cap above the bob is the rod's end. It does no harm, which is correct.

### The phase-two side logic (obediah.js:225–245)

I staged three cases (scratch harness, Vessel invulnerable):

- **A:** him at 300 after the lowering, the Vessel at 560.
- **B:** him settled at 491, the Vessel running to x 70.
- **C:** him at 149, the Vessel at 200 inside the span.

Results:

- **No stuck crossing and no oscillation.** The overshoot clamp places him at `want ± 1`, which is outside the span and on his side, so `leaving` ends (:235). The Vessel can't flick between sides: the sides are 340 px apart across the bob, and the counter resets whenever the Vessel is in the span (:229).
- **The Hour Hand while crossing** starts only when he faces the Vessel (:241). In A it fired once at x 300, facing the Vessel. `a.last !== "hand"` stops a second one in the same crossing.
- **Facing:** while crossing, `a.face = dir` (:236). Moving towards the Vessel's side, he faces it, and on arrival `choose` turns him if needed. The exception is the start of phase two (S-1).
- After an overshoot, the leftover `stepLeft` ticks keep him walking at the normal pace in his facing direction, which takes him 8 px past `want` (to 499 or 136 in A and B). This is harmless. He stays outside the span.

### The shipped HP

I ran `obediahPace()` and `obediahWin()` at HP 1140:

- **Pace:** mean **103.2 s**, range 89.0–116.6. All 8 runs won with 0 Wards lost, 4–5 sleeps each, and 1 stagger in total.
- **Win:** defeated with 0 Wards lost, in 57.1 s.

The mean is inside the design's 95–110. The proof's assertions (obediah-routes.mjs:409–410) hold at 1140, so the "final run pending" is now done. The verifier still has to be run in full and the result recorded. 57 cuts is more than Aurelia's 54, and the design approved 760, so this is the owner's call. I accept it on the measurement.

The win's bot logged 12 "unsafe" ticks (3111–3122). It was in the air at x 476, between his front (x 501, facing into the span) and the end of the bob's swing. It landed unhurt. That is the spot S6 tried to clear: it is tight, but it is fair.

## Findings

### Must

None.

### Should

**S-1. At the start of phase two he can walk away from the Vessel for two beats, then turn back.** (obediah.js:226, `a.side ??= outSide(a.x)`)
- The first side comes from his own x, not the Vessel's. He is usually inside the span when the lowering ends.
- Staged case A: him at 300 and the Vessel at 560 gives `side = −1`. He walks west, facing away from the Vessel (300 → 244), until the two-beat hold flips the side. Then he turns and walks back east.
- This is the first thing the player sees of phase two, and it reads as indecision. For those two beats his back is turned and the Hour Hand can't fire.
- Fix: seed the side from the Vessel when it is outside the span, and from him otherwise:

  ```js
  a.side ??= inSpan(p.x) ? outSide(a.x) : outSide(p.x);
  ```

  Also set `a.sideHeld = 0` there.

**S-2. The p2, stopped-tell and stopped captures stage him at x 470, inside the keep-out band. The real Stopped Hour can never start there.** (tools/capture.mjs:373–375, `x470`)
- `choose` is reached only when he isn't `leaving` (obediah.js:242–243). So the Stopped Hour always starts at x ≤ 150 or ≥ 490.
- At 470 the frozen bob sits over his hood and frame (stopped-tell-2x, x 900–980, y 470–530). That pose overstates the overlap, and it is not what a player sees.
- Fix: stage these three at `x491`, so the owner judges the real stance. p2 can stay at 470 only if its label says it shows the Hour Hand turned while crossing.

**S-3. The Stopped Hour's afterimage is as bright as the live bob.** (obediah-art.js:210–213)
- The ghost's lit rows are drawn at emissive 0.5. The real bob's are at 0.25 (:222).
- In stopped-2x the ghost (x 940, y 505) and the live bob (x 883, y 540) read as two equal bronze balls, and only one of them hurts.
- For the release's first ~2 ticks, `phi − 0.5` puts the ghost *ahead* of the bob, nearer the centre. The bob has only just left the end of its swing, where the ghost should begin.
- Fix:
  - Draw the ghost at 0.12 emissive in BRONZE dark, or as a 1 px ring only.
  - Clamp its phase: `phi: Math.max(a.stopFrom, a.phi - 0.5)`.

### Could

- **C-1. The rod passes behind the actors while the bob is in front of them** (cloister-art.js:509 against obediah-art.js:222). Where the rod crosses him or the Vessel, the depth reads wrong. In phase two, draw the rod's last 40 px in `drawObediahFront`.
- **C-2. At x 490 the swing's end covers his back frame by 10 px** (obediah.js:19). This is cosmetic: the bob passes over his clock. `clear: [146, 494]` would let it just kiss the frame.
- **C-3. The extra wait in the lowering** (obediah.js:310). After `timer` 90, he waits up to one beat for the next one. In that time the full-length bob can pass the bottom harmlessly, in front of the play. That is the same "harmless pass" the round-1 Must 3 warned of, though it is now shorter. Fade the bob's emissive to 0.1 until `ready`, or end the lowering on the first beat after 60 ticks, so `len` meets `lenTwo` on that beat.
- **C-4. The Key Sweep's shaft still can't be seen** (sweep-2x, x 560–700, y 600). Only the bit shows. Give the shaft a 1 px IRON_DARK outline in `sweep` (obediah-art.js:139).
- **C-5. The wind and the stagger kneel still share one pose** (obediah-art.js:35, :48). Swing the key-hand in a small circle during `wind`, and droop the crest's hour hand during `sleep`.
- **C-6. A crossing takes up to 6 beats, not the 5 asked in round 1** (obediah.js:234; 128 → 490 is 362 px). If the hand has just been used, `a.last === "hand"` blocks the crossing's hand, so a crossing can pass with no threat. Step `×5` (70 px a beat), or let `a.last` reset once a crossing starts.
- **C-7. Round 1's C15 (the drag's height) and C16 (the hand's lock floor) are still open.**

## What works

- **The bob in front of the play** is the biggest improvement. Lit gold, with the floor arc dotted at the ends of its swing, it is the clearest thing in phase two, and the lit arc matches the hurt span to within a few px.
- **The Counterweight's marks** now begin and end where it hurts.
- **His head reads as a hood** with no eye. The rim light holds the hood's shape against the wall.
- **The side logic is sound once it is running.** The crossings are shorter and can't be ping-ponged, and the hand while crossing is gated on facing the Vessel.
- **HP 1140 measures 103.2 s on average** with no Ward lost, inside the target.
