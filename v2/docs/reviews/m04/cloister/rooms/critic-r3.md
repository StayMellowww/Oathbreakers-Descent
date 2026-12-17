# Clockwork Cloister rooms (4.7b), build critic round 3

**Verdict: pass with fixes. No Must is open.** Both round-2 Musts landed. The route checks still hold: `cloisterRooms()`, `cloisterLatch()` and `cloisterRoute()` give 63 checkpoints, 21 wall jumps and 7019 ticks. Three Shoulds and one Could remain, all polish.

**Round 2 items**
1. Must, rope span in the play plane: **fixed.** Nothing walkable is left at foot level. The span is in the backdrop, sagging between towers. At the Spire end it reads well (spire-pilgrim-buttress 500–595 × 295–320). See new item 1 for the Cloister end.
2. Must, falls read as pipes: **fixed.** Each fall now curves off its lip, widens and has a ragged edge. The court fall shows its foot in a bay (cloister-court 1065–1110 × 345–505). See new item 2 for its tone.
3. Should, counterweights: **fixed.** They have lit tops, bronze bands, shackles and a light nearby (cloister-stair 1030–1250 × 200–390). They read as weights now, not vents.
4. Should, alcove corbels: **partly.** They are larger and stepped, but they still sit under the speckled drip band (see new item 3).
5. Could, gnomon: **fixed.** The slots and the pale hypotenuse edge read as a pierced bronze blade.
6. Shared ragged ceiling band: accepted, as in round 2.

**New findings**

1. **Should (cloister-head-gate, ties 995–1030 × 95–160; span 1110–1200 × 140–160):** At the Cloister end the walk goes **east**. `ropeSpan(L.L, 470, 62, 640, 70, …)` leaves the tower behind the gate and runs right, behind the Vessel. But `ropeGate` always draws its ties from the **west** post, so here the hand-ropes and hanging planks point back into the room and away from the span. The span also crosses just behind the Vessel's waist (the deck is about 16 native px above the landing floor) with little haze, so it reads like a rail on the landing. Fix:
   - Give `ropeGate` a side, taken from the door's facing or a `d.walk: "e" | "w"` field, and draw the ties from the post that faces the span.
   - In `counterweight-stair-head`, raise the span so its deck sits at or above the frame's top rail (y0/y1 about 20 px higher). Darken it a step toward the haze, as at the Spire end.
2. **Should (cloister-court 1065–1110 × 345–505; cloister-stair 725–765 × 250–610; cloister-workshop 650–675 × 310–400):** The falls now have the right shape, but their body is *darker* than the pale haze behind them. Dark ragged edges on a mid-indigo core read as a twisted trunk or a vine-wrapped column, especially the stair's full-height fall. The flat dark slab at the foot (court 1065–1110 × 495–500) reads as a column base. Fix: in `sheetFall`, for the Cloister palette, lift the core to near `t.frost`. Keep only one dark edge line on the shadow side. Add two or three bright streaks that scroll with `t`. Replace the foot slab with a pale foam puff, 3–4 px tall, wider than the fall, that fades into `mist`. The dormitory fall (635–655 × 450–570) already has this pale core. Match it.
3. **Should (cloister-head 20–110 × 480–520):** The corbels are drawn under the drip and speckle band, so they still read as part of the ragged underside. The `S.lip` tops are barely visible at 2x. Fix: paint the corbels after the dressing, or clear the dressing for 24 px under the slab. Butt the top step against the slab's lower edge so it visibly carries the slab.
4. **Could (cloister-rope-spire / -open, 500–555 × 290–310):** In the narrower rope-spire framing, only a short, faint stretch of the span shows in the west window, and it is hard to tie to the gate's ropes. Darken its rope line one step, or move `x1` a little west so the sag sits fully inside the window.

**What works**
- The rope walk now tells its story without false footing. A frame of ties sits at the gate, the span hangs in the haze, and each end is tied to a tower. In story mode the barred gate is still the clearest read in the wing.
- The falls finally move like water in silhouette. The court's tree no longer hides the foot.
- The counterweights add warm bronze points to the stair's indigo wall. They balance the lantern and the great gear.
- The Spire room is unharmed. Its arcade, banners, balustrade and latch pillar match round 2, and the span adds depth to the west window.
- The palette, side-on framing and tick-mark-only faces all hold.
