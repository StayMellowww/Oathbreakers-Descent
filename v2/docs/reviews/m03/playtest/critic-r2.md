# Playtest fixes: visual critique, round 2

I judged only from the captures in `r2/`. I viewed them at 1x and 2x, and zoomed them 4–20x with nearest-neighbour scaling. All coordinates are in game pixels (640×360).

| Item | Verdict |
|---|---|
| 1. Arena portcullis | **Reads. Ready for owner review.** |
| 2. Checkpoint shrine | **Reads. One small must-fix**, in the kindle frame only. |
| 3. Slag Warden flail | **Much better, but not ready.** There is no rake, no face and no floating ball. But the tell still reads as *a weapon on a pole*, and the chain on the floor looks like a rigid rod. That is close to what the owner complained about. |

---

## Round-1 must-fixes

| # | Round-1 must-fix | Status | Notes |
|---|---|---|---|
| 1 | Door: arch top lost when sealed | **Landed** | In boss-card and boss-idle, the dark arch ring (about x 10–31, y 252–257) now stays drawn above the bars, and the left curve of the arch shows clearly. The only thing left is that the centre bar's tip reaches about y 254 at x≈21, about 3 px into the ring (see nice-to-haves). |
| 2 | Shrine: kindle should show one-by-one lighting | **Landed (sequence); see new must-fix A** | In kindle, the tall centre candle (x≈99–101) and the front-left votives (x≈88–97) are lit. The back row and the whole right side are cold stubs. The beat now shows. |
| 3 | Shrine: cold-2x showed lit | **Landed** | cold-2x now matches cold-1x: unlit stubs and a dim cross. |
| 4 | Shrine: `^` prompt over arch apex | **Landed** | The prompt now sits at about x 95–105, y 204–210, well above the apex (y≈231). |
| 5 | Shrine: candles merge into a comb | **Landed in lit; partly in kindle** | In lit, every votive is an ochre body with a 1 px flame and a pale tip, with gaps between neighbours, so they read as separate candles. In kindle and rest-zero, the newly lit votives are still lemon yellow from top to bottom (see A). |
| 6 | Warden: haft and continuous chain in every tell frame | **Partly** | In tell, zero and terrace, the haft sits in the fist and the chain runs to the ball, so nothing floats. In tell-early the ball sits directly on the haft tip (ball x 352–363, y 234–246, haft tip y≈247) with no visible chain. That frame reads as a mace on a stick (see C). |
| 7 | Warden: arm raised in tell, extended in sweep | **Partly** | The sweep arm (x≈347–354, y 271–275, pushed forward and down) and the recover arm read well. In the tell, the raised arm's dark fill disappears against the dark tree, and only its 1 px pale rim shows (x≈357, y 252–264). So it reads as a thin pole growing out of the hood, not an arm (see B). |
| 8 | Warden: ball reads as a face | **Landed** | The ball is grey iron with a highlight, one diagonal crack and spikes around it. I see no eyes or mouth in any frame. In tell, the hot ball (x 368–379, y 240–253) reads clearly as glowing metal. |
| 9 | Warden: patrol ball on floor and over leg | **Landed** | The ball now spans x 315–327, y 273–285. That leaves 3 px of clear floor (floor at y≈288) and puts it clear of the front leg (x≥331). It hangs from the fist through about three pale links (x 322–325, y 265–273). |
| 10 | Warden: recover too close to patrol | **Mostly landed** | The hood drops about 7 px (top at y≈265 against about 258 in patrol), the slit dims to dull brown, and the arm hangs low. The "slack loop" (x 341–346, y 280–287) reads as a short stack of rungs, not a loop (see D). |

---

## 1. Arena door: final verdict, reads

A first-time player sees an open arch when the boss is dormant, and an iron gate dropped into that arch when sealed. The gate fills the opening, sits on the threshold, and the arch outline stays on top. I have no must-fixes.

**Nice-to-have**
- Cut the centre bar's spike tip back to y≥257 at x≈21, so no bar enters the ring at all.
- The small dark stub on the right jamb (x≈32, y≈259) is still there in all three door captures. Make it clearly a bracket, or remove it.
- (Carried over) Add a 1 px cool highlight on each bar. The gate is still close in value to the wall.

## 2. Checkpoint shrine: final verdict, reads (after A)

The niche, cross, altar and steps read as a wayside shrine at once. The lit state shows a row of separate memorial votives around a taller centre candle, which is what the owner asked for. In the zero-light capture (wrath-rest-zero) the shrine lights itself and stays fully readable.

**New must-fix**
- **A. Newly lit votives glow from top to bottom, and two of them spell a glyph.** This shows in kindle and rest-zero (zoom x 84–116, y 267–285). The front-row votives that have just lit (x≈88, 92–93, 96–97, and on the right x≈105, 108 in rest-zero) are pale yellow from top to bottom, instead of an ochre body with a yellow tip. The holder bar under the pair at x 92–97, y≈282 is lit the same yellow, so the two candles and the bar form a bright **U/O**. At 1x and 2x the left group reads as the letters "lOJ". Meanwhile the cold back row is orange from the glow, so cold candles look like wax and lit ones look like solid flame, which is backwards. Fix: when a votive lights, keep its wax the same ochre it has in the lit state, and let the ignition flash brighten only the 1–2 px flame (and the bloom). Keep the holder bar dark.

**Nice-to-have**
- Hide the `^` prompt once the shrine is lit, or bring it down a little. At about 21 px above the apex it floats slightly apart from the shrine.
- (Carried over) Make the box to the right of the altar (x≈126–138, y≈306–311) clearly a kneeler or an offering box.

## 3. Slag Warden: final verdict, not yet

- **Rake?** No. Nothing in any frame looks like rake tines on a head.
- **Floating ball?** No. The ball is attached in every frame.
- **Face?** No.
- **What a first-time player may still see:** in the tell, a stick standing straight up out of the hood with a T on top and a ball beside it. In tell-early, a ball on a staff. In sweep and retract, a straight dashed rod along the floor that ends in a ladder at the Warden's hand. The owner described "a rake on a pole that extended when slammed". The rake is gone, but "a pole that extends" is still what the tell and the floor chain suggest. The fixes below target exactly that.
- **Zero light:** wrath-warden-zero holds up. The body rim, the glowing ball and its sparks all read, and the chain's pale links show. It has the same pole problem as the tell.

**New must-fixes**
- **B. The tell arm reads as a pole, and the haft reads as a T antenna.** This affects tell, zero and terrace.
  - The arm is visible only as a 1 px pale rim at x≈357, y 252–264, because its dark fill disappears into the tree behind.
  - The haft has a pale crossbar (x≈356–362, y≈246–248), so the whole thing reads as a T-topped rod rising from the head.
  - In terrace it is the same: the T is at x≈431–433, y 214–225, and the rim line runs down to the hood.
  - Fix: make the raised arm 3 px wide in a mid-tone mail grey that separates from the tree, rimmed on the outer edge.
  - Bend it at the elbow so it leaves the shoulder at an angle rather than straight up the centre line.
  - End it in a fist that is visibly wider than the haft.
  - Drop the crossbar: a plain short grip with the chain leaving its tip.
- **C. Tell-early has no chain: the ball sits on the haft like a mace head.**
  - The ball (x 352–363, y 234–246), the haft (x≈355–358, y 247–252) and the arm rim (x≈357, y 255–258) form one vertical line.
  - Fix: on every whirl frame, put at least 3–4 links between the haft tip and the ball.
  - Never put the ball directly in line with the haft and arm. Offset it at least 6–8 px to the side, as the tell frame already does.
- **D. The chain is drawn as identical horizontal dashes, so it reads as a rigid rod plus ladder rungs.**
  - On the floor in sweep (x≈298–347, y≈284–286) and retract (x≈311–348), the chain is a dead-straight row of evenly spaced 2–3 px dashes. That looks like a pole sliding out, not a chain thrown along the ground.
  - Where it rises to the hand, the links stack as horizontal rungs: sweep x≈345, y 275–284; retract x≈347–349, y 275–286; the recover "loop" x 341–346, y 280–287. That looks like a ladder or a comb, which is uncomfortably close to rake tines.
  - Fix: alternate the links, one open oval (2×3 with a hole) and then one edge-on (1×2), turned along the chain's direction.
  - Give the floor run 1 px of irregular sag or bounce.
  - Draw the recover slack as an actual curve (a U or S of links lying on the floor) rather than a vertical stack.
- **E. In sweep and retract the ball looks like a cartoon bomb.**
  - The attachment lug stays on top of the ball (sweep x≈290–293, y 275–277; retract x≈302–304, y 275–277), while the chain actually leaves from the ball's lower right (x≈298 / 311, y≈284).
  - A dark sphere with a cap on top and a glowing crack reads as a bomb with a fuse.
  - Fix: move the lug to the point where the chain attaches in every pose: on top only when hanging (patrol), and on the side facing the Warden when on the floor.

**Nice-to-have**
- In recover, two spikes plus the lug sit side by side on top of the ball (x≈329–334, y≈275–277) and read a little like ears or a crown. Rotate the spike pattern so no symmetric pair sits at the top.
- In patrol, a thin dark drip line from the tree (x≈318–319, y 260–273) ends exactly on the ball's top. In this frame it looks as if the ball hangs from the tree. The Warden moves, so this is a coincidence of the capture position, but a different capture position (or a shorter drip) would avoid it.
- In sweep and retract no haft shows in the forward fist (x≈348–353, y≈272–276). Draw a 2–3 px grip there to match the other poses.
- In terrace, the ball (x 414–426, y 215–229) is at head height beside the hood and is unlit, so it is easy to read as a second head at a glance. Fix C and B will mostly solve this. Giving it the tell's heat glow there would finish it.
- (Carried over) Check in motion that the patrol weight swings by at least ±3 px.

---

## Must-fix summary
- **Door:** none. Ready for owner review.
- **Shrine A:** in kindle and rest-zero, newly lit votives are yellow from top to bottom, and the holder bar at x 92–97, y≈282 lights up to form a "U/O" ("lOJ" at 1x). Keep the wax ochre, flash only the flame, and keep the holder dark.
- **Warden B:** the tell arm is a 1 px rim line that reads as a pole (x≈357, y 252–264), and the haft crossbar (x 356–362, y 246–248) makes a T antenna. Use a 3 px mail-grey arm with an elbow and a fist, and drop the crossbar.
- **Warden C:** in tell-early, the ball sits on the haft tip with no chain (x 352–363, y 234–247), so it reads as a mace on a stick. Add 3–4 links and offset the ball sideways.
- **Warden D:** the chain is identical horizontal dashes, so it reads as a rigid rod on the floor (sweep and retract) and as ladder rungs where it rises (x≈345–349, y 275–286, and recover x 341–346). Alternate link orientation, add sag, and draw the recover slack as a curve.
- **Warden E:** in sweep and retract the lug stays on top while the chain leaves from the side, so the ball reads as a bomb. Move the lug to the chain's attachment point.
