# Playtest fixes: visual critique, round 3 (final check)

I judged only from the captures in `r3/`, compared against `r2/`. I viewed them at 1x and 2x, and zoomed them 7–24x with nearest-neighbour scaling. All coordinates are in game pixels (640×360). The door passed in round 2 and was not recaptured.

| Item | Verdict |
|---|---|
| Checkpoint shrine | **Reads. Ready for owner review.** |
| Slag Warden flail | **Reads in every frame but one. One small must-fix (tell-early), then ready.** No rake, no face, no floating ball, no ladder, no rod. |

---

## Round-2 must-fixes

| # | Must-fix | Status | Notes |
|---|---|---|---|
| A | Shrine: newly lit votives glowed top to bottom, and the holder formed a "U/O" glyph | **Landed** | In kindle, the three front-left votives (x≈88, 93, 96, y 276–282) are ochre wax with a 1 px orange flame and a pale tip. The right side and back row are cold stubs, and the tall centre candle (x≈99–101) is the brightest point. So the order reads clearly: the Vessel's candle first, then the left votives one by one. The holder bar (x 86–114, y≈283) stays dark, and the "lOJ" glyph is gone at 1x and 2x. In rest-zero, the lit votives on both sides (x≈88, 93, 105, 108) read the same way. In lit, every votive is a separate ochre candle with a small flame. The softer flare no longer blows out the wax. The shrine light now warms the cross and the niche instead of the stand. |
| B | Warden tell: the arm read as a pole and the haft as a T antenna | **Landed** | In tell and zero, the arm now leaves the shoulder, goes out to an elbow cop at x 346–349, y 261–264 (about 7 px in front of the hood), and turns up into a fist at x 351–355, y 250–253. At 2x real size this reads as a bent, raised arm, not a stick from the hood. The crossbar is gone. The haft is a short dark stub (x 353–355, y 247–250) with the chain leaving its tip. In terrace, the arm rises diagonally from the hood front (about x 430, y 232) to the fist (x 425–429, y 213–219), which is also a clear improvement over r2's straight pole. The forearm is still carried mostly by its 1 px rim, because the mail grey is only slightly lighter than the tree (see nice-to-haves). |
| C | Tell-early: no chain, so it read as a mace on a stick | **Partly landed** | There are now about three links between the haft and the ball (x≈352–355, y 241–246). But in this frame the ball (x 349–361, y 231–241) sits **directly above** the haft. Ball, links, haft and forearm make one vertical column from y 231 to y 259. The ball is also unlit, a dark disc against the dark tree with only its orange crack showing. At 1x and 2x the frame still reads as a dark ball on top of a staff (a mace or sceptre). See must-fix C2. |
| D | Chain read as a rigid rod plus ladder rungs | **Landed** | In sweep (x≈298–347, y 281–287) and retract (x≈311–348, y 281–286), the chain alternates flat ovals and side-on links with small lifts. The retract run sags in a gentle curve. Both read as an iron chain lying on the floor, not a pole. Where the chain rises to the hand (sweep x 344–348, y 276–286; retract x 345–350, y 276–286), the links zigzag and no longer stack as rungs. The recover slack (x 341–347, y 278–287) is a small hump between the ball's eye and the fist. It is not a clean U, and it sits in front of the dark tree trunk, but nothing about it reads as a ladder or a comb. |
| E | The ball's lug stayed on top, so it read as a bomb | **Landed** | The eye now faces the chain: sweep x 297–299, y 280–282; retract x 309–310, y 280–283; recover x 337–339, y 281–284; and in tell and terrace it faces the fist. With the cap gone from the top, the bomb-and-fuse reading is gone. |

---

## Checkpoint shrine: final verdict, ready for owner review

A first-time player sees a wayside shrine: an arched niche, a cross, an altar with steps, and a stand of memorial votives. The three states read distinctly:
- **cold:** dim stubs and a grey cross.
- **kindle:** the Vessel's tall candle lights first, then the votives spread from it, with sparks rising past the cross.
- **lit:** a full row of separate small flames, with the cross warmed.

The zero-light capture holds up. I have no must-fixes.

**Nice-to-have (carried over)**
- The `^` prompt (x≈70–80, y≈210–215 at 1x) floats about 20 px above the arch apex. Hide it once the shrine is lit.
- The box right of the altar (x≈131–155, y≈312–318) is still an unexplained brown block. Make it a kneeler or an offering box.

## Slag Warden: final verdict, one small fix, then ready

- **Rake?** No, in any frame.
- **Pole?** No in patrol, tell, zero, terrace, sweep, retract and recover. Yes in tell-early only (C2).
- **Floating ball?** No. It is attached by visible links in every frame.
- **Face?** No.
- **Ladder or rod?** No. The floor chain now reads as chain.
- **Tell:** a raised, bent arm whirls a glowing spiked weight on a short chain, with sparks. This is the strongest frame and reads at a glance.

**New must-fix**
- **C2. Tell-early: the chain stands straight up over the haft.**
  - At tick 12 the ball (x 349–361, y 231–241), the links (x 352–355, y 241–246), the haft (x 353–355, y 247–250) and the forearm (x 351–354, y 250–259) line up in one vertical column. With the ball dark against the tree, it reads as a mace head on a staff.
  - In motion the whirl probably sells itself. But this is the frame the owner reviews, and it is the one pose that looks like "a weapon on a pole".
  - Fix: move the whirl's centre about 6–8 px forward of the fist, or flatten the orbit into a tilted ellipse in front of the hood. Then the chain never stands straight up over the haft, and the ball never sits in line with the forearm.
  - Also start the ball's heat glow (even dimly) from the first turn, so it separates from the tree as it does in tell.

**Nice-to-have**
- **Tell arm contrast:** lift the forearm fill (x 350–352, y 250–259) one step lighter, so the arm reads as a solid limb against the tree and not mostly as a rim line.
- **Terrace haft cap:** a 3–4 px pale run sits on top of the haft (x 425–428, y≈213). It is too small to read as a T now, but cutting it to the single ring pixel would match the tell.
- **Spikes like ears:** in recover (spikes at x≈329 and 334, y 275–276) and terrace (x≈411 and 415, y≈218), two symmetric spikes sit on top of the ball. At a glance the ball reads a little like a beetle or a small head. Rotate the spike pattern so no matched pair sits on top.
- **(Carried over)** In sweep and retract the forward fist (x≈347–351, y 273–277) still shows no haft. Add a 2–3 px grip.
- **(Carried over)** The recover slack could be a cleaner U lying on the floor. The current hump is acceptable.

---

## Summary
- **A, B, D, E:** landed. **C:** partly landed.
- **Shrine:** ready for owner review.
- **Warden:** one small must-fix (C2). The tell-early chain stands straight up, so ball, links, haft and forearm form one vertical "mace on a staff" at x 349–361, y 231–259. Offset or tilt the whirl, and warm the ball from the first turn. After that, ready for owner review. No new must-fixes elsewhere.
