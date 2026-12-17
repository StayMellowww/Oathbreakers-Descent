# 4.7d Obediah: critic round 3

**Verdict: passes, with no Must open.** All three round-2 Shoulds are fixed. One older fault, which round 2 missed, is now the top Should: in phase two he body-checks a Vessel standing on his side of the span. The round-3 captures also show the Stopped Hour's frozen bob covering his face.

## Round-2 findings, checked

| # | Finding | Status |
|---|---|---|
| S-1 | He walked away from the Vessel at the start of phase two | **Fixed.** `a.side ??= inSpan(p.x) ? outSide(a.x) : outSide(p.x)` (obediah.js:226). `side` starts null (:367), so the seed runs once, and `sideHeld` is 0 there. I staged the end of the lowering with him at 200, 300, 330 and 440 and the Vessel at 110, 132, 140, 505, 512, 530 and 560 (scratch harness, the real controller). In all 28 cases his first step went towards the Vessel's side, facing it. The first move he made, crossing or not, was aimed at the Vessel. When the Vessel is in the span he still picks his own nearer side. He walks there with his back to it, then turns (boss 330 / Vessel 300). That is fine, because the Vessel is under the bob. |
| S-2 | The phase-two captures were staged at x 470 | **Fixed** in tools/capture.mjs (`x491` for p2, stopped-tell and stopped). The staging now shows a real fault (S-2 below). The proof's own phase-two spots still stage him at 470 (C-1). |
| S-3 | The afterimage was as bright as the bob, and it led the bob | **Fixed.** The ghost is one flat BRASS_DARK disc, `r − 2`, at emissive 0.12 (obediah-art.js:216–218). Its phase is `max(stopFrom, phi − 0.5)`, so it never leads the bob. In stopped-2x it reads as a dull shadow where the bob was, clearly second to the lit bob. |
| C-4 | The Key Sweep's shaft couldn't be seen | **Fixed.** 52 px long, STEEL_LIT, 3 px wide in `sweep` (obediah-art.js:138–139). In sweep-2x the key now reads end to end: bow, shaft and bit. |
| C-5 | The wind and the kneel shared one pose | **Partly fixed.** The crank arm and its rotating glint are drawn (obediah-art.js:146–150). They are small, though (C-2). |

## Did the changes break anything?

- **The side seed:** no. It can't oscillate, because it runs only while `side` is null. The two-beat hold (:228) runs as before.
- **The ghost clamp:** for about the first 4 ticks of the release, the ghost sits still at `stopFrom`, then trails. This is correct.
- **The sweep shaft** is drawing only. The hurt box is still `sweepReach` × 18 at the floor (obediah.js:104–106).
- **The wind crank** is drawn through the squashed `px` and `disc` (k = 0.54), so it sits on his kneeling chest, not floating.
- **The Dormitory, quarry-art and actors.js** diffs match round 2. The front draw comes after `paintPlayer` (quarry-art.js:719), and the room skips its own bob while `phase === 2 && alive` (cloister-art.js:511).
- I re-ran `obediahChecks()` at HP 1140 with the side fix, and every assertion passed:
  - the win took 57 hits with no Ward lost;
  - the pace measured a mean of **103.2 s** (89.0–116.6), with 4–5 sleeps and 1 stagger in total;
  - all 210 spots passed.

  Those numbers match the builder's.

## Findings

### Must

None.

### Should

**S-1. In phase two his crossing body-checks a Vessel standing near the edge of the span.** (obediah.js:232–237; contact at actors.js:117/128)
- While `leaving`, he walks at four times the step pace (5.6 px a tick for 10 ticks a beat) straight to `want ± 1`. Nothing checks where the Vessel is, and his body keeps `contact: 1`.
- After the overshoot clamp, the leftover `stepLeft` ticks walk him a further ~8 px in his facing direction (:233–235). Round 2 called this harmless. It isn't: it carries him into the first tiles outside his slot.
- Measured (the Vessel standing still, him crossing from the far side): a Ward is lost to contact at every Vessel x from **120 to 174** on the west and **466 to 520** on the east.
  - The parts inside the span (150–174, 466–490) can be argued: the Vessel is in his path.
  - The parts outside it (120–150, 490–520) are the safe floor beside the bob's sweep. That is where the Vessel waits out the lowering, and where it stands to strike him.
- With the new seed, this can now happen on the very first beats of phase two (staged: him at 200, the Vessel at 132 or 140, contact at tick 184. Him at 440, the Vessel at 505, contact at tick 185).
- He is visible coming, so this isn't a Must. But it is a hit the design never describes: phase one never walks him closer than `V.near + 40`. And the bot only avoids it by reading the future.
- Fix:
  - When the overshoot clamp places him at `want + a.side`, set `a.stepLeft = 0`, so he stops on his slot.
  - Then either make him harmless while `leaving` (set `a.crossing` and add it to `obediahHarmless`, :358), or cap `nx` at `p.x − dir·(half + BODY_WIDTH/2 + 2)` while the Vessel is outside the span ahead of him.
  - Add the staged case to `obediahChecks`.

**S-2. The Stopped Hour's frozen bob can sit over his hood and loupe for its whole 40-tick tell.** (obediah.js:147, :168; seen in round-3/obediah-stopped-tell-2x.png and obediah-p2-2x.png)
- At its end the lowered swing puts the bob at x 459–485, y 238–264 (pivot 320, len 260, swing 0.625). He stands at 491.
- When he faces into the span (the Vessel in it), his hood spans about x 471–490 at y 230–250. The lit, quivering bob (emissive 0.6, drawn in front) covers his head completely.
- The Stopped Hour is held at whichever end the bob is on when `choose` picks it. So about half of all Stopped Hours freeze on his own end.
- This is his signature tell. The lock's hood and loupe vanish behind a gold disc, and the bob reads as part of him, not as the thing about to swing.
- Facing out of the span, it covers his back frame instead (round 2's C-2), which is acceptable.
- Fix: start the Stopped Hour only on a beat where the bob is at the far end from him. In `choose`, gate `stop` on `Math.sign(Math.sin(a.phi)) !== a.side`, so the release swings through the span towards his side. Then re-stage stopped-tell and stopped so the owner sees that stance.

### Could

- **C-1. The proof's phase-two spots stage him at x 470, inside the keep-out band** (tools/obediah-routes.mjs:299, `bx = phase === 1 ? 320 : 470`). Every phase-two move, the Stopped Hour included, is proven from a stance he can only take mid-crossing. Use 491, or test both 491 and 149.
- **C-2. The wind's crank is small.** It is a 2 px brass dot with a 2×1 glint, below the loupe (obediah-art.js:147–149). At 1x the wind still reads as the kneel. The glint is BRASS_LIT at 0.7 just under the hood, so at a glance it can read as a second lit eye, which round 1's M4 removed. Drop the glint to 0.4, and make the crank's circle 6 px with a 1 px IRON_LIT handle, so the turning reads as an arm and not a light.
- **C-3. The Key Sweep's bit rides above the hurt band.** At the sweep's angle the bit is drawn about 25 px up (obediah-art.js:141–143), over a standing Vessel's head (sweep-2x), while the hurt band is the floor's 18 px. The pale arc carries the read, so this is minor. Angle the sweep's shaft slightly down (`ang` towards 1.75 at r = 1, :46), so the bit skims the arc.
- **C-4. A Vessel in the span at the start of phase two sees his back.** He crosses to his own nearer side facing away (obediah.js:226, :236). It is acceptable, but `a.face` could stay on the Vessel while he crosses away (a backstep) for the first crossing.
- **Still open from earlier rounds:** C-1 (the rod behind the actors), C-3 (the extra wait in the lowering), C-6 (crossing hands blocked by `a.last`), C15 (the drag's height) and C16 (the hand's lock floor).

## What works

- **Phase two now opens cleanly.** He goes straight to the Vessel's side, facing it, and his first move is aimed at it.
- **The afterimage is right.** It is a dull trailing shadow that starts at the hold point and never competes with the live bob.
- **The Key Sweep reads as a key** for the first time: steel shaft, bow and bit across the arc.
- **The p2 and Stopped Hour captures show his real stance at x 491**, so the owner judges what a player sees.
