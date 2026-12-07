# Milestone 4.2 · Great Door level, critic round 2

**Verdict: Pass after fixes.** The Door now reads as the owner's Door. All seven medallions can be counted at 1x in door-sealed. The chains bind the leaves to the jambs and the archivolt. Medallions and locks pair on the same side, clockwise from the top. The cage drops behind a well rim. Two Musts remain. The fall is almost unchanged from round 1, and the guardians' heads still read as box helms rather than hoods.

All coordinates are 1x screen pixels in the named capture under `r2/`.

## Round-1 items

| # | Item | Status | Note |
| --- | --- | --- | --- |
| M1 | Chains do not bind | Fixed | 2 px runs from each lock to jamb staples at x ≈ 340 / 492, and from the top lock to the archivolt (416, 62). They are visible at 1x. The fallen heap is weak (see new S1). |
| M2 | Unlit medallions not countable | Fixed | Seven discs at about 28 px with a mauve glyph. All seven can be counted at 1x in door-sealed. The frame is a C-arc, not the spiked frame (see new S2). |
| M3 | Guardians read as steles | Partly | Shoulders, hands, crossguard (249–281, 163) and blade are in. The head is still a flat-topped box with a square face hole and a finial, and there is no rim light. See new M2. |
| M4 | Cage sinks through floor | Fixed | lift-sink: an iron rim at x 546–615, y 231–236, and the cage is clipped cleanly behind it. It reads as a well. |
| M5 | Fall reads as a pillar | Not fixed | hall-west / hall-bridge: the same hard-edged column with a flat pale cap. It still has no broken lip and still stops at the deck. See new M1. |
| S1 | Medallion and lock pairing | Fixed | door-four / door-six: lit medallions sit on the same side as the broken locks. |
| S2 | Stair reads as a ramp | Waived | Per house rule, stairs walk as slopes. |
| S3 | Near tree is a black blob | Not fixed | hall-west (273–330, 230–270), hall-bridge (232–292, 230–270): still trunkless lumps floating behind the balustrade. |
| S4 | Little grown-in foliage | Partly | There is one crystal sprig at the Door terrace's right end (612–625, 220–238). The landing, deck edge and piers are still bare. |
| S5 | Door screen's lower third empty | Partly | The blind arcade, plinth course and iron candle stands (x ≈ 228, 605) are in. There is no terrace balustrade, but it is acceptable without one. |
| S6 | No vault chains; stray fragment | Not fixed | No swagged chains. The note-shaped fragment is still at (487–495, 10–37) in every Door capture. |
| S7 | Lit medallions are flat coins | Partly | They are still bright amber coins with a C-arc. There is no dark spiked iron frame holding against the blaze. |
| S8 | Door text hides medallions | Not fixed | door-read: the panel still spans y 12–80 and covers the top medallion (416, 36) and the upper pair. |
| S9 | Cage is a plain box | Partly | It now has a dome, a lamp and a base plate. There are no ribs, crown ring or finial, and no headframe where the chains meet the Undercroft roof (lift-quay 555–605, 30–40). |
| S10 | Empty shaft wall | Not fixed | hall-west / lift-landed (10–180, 10–275): it is unchanged. The banner rod (144–161, 54) still has no bracket. |
| N | Nice-to-haves | Not fixed | Pride is still a chevron (486, 60). The stair-foot candles still burn white (298–308, 256–278). The chasm graves remain. The white Relic (452, 137) still blooms near-white. The lift-landed gate is still three crossbars. |

## Must

1. **The fall is still a pillar.** Captures: hall-west, x 361–373, y 145–280, and hall-bridge, x 340–352, y 145–275. Compared with r1 the only change is that the cap moved up about 5 px. The pale flat cap is still there. The edges are still hard and straight, and the streaks are still sparse 1 px dashes. Nothing pours below the deck: the diff against r1 has no change under y 280, and the river at y ≈ 318 gets no splash. No broken channel or lip is visible at the top.
   *Fix:* break the aqueduct deck over the fall. Make a ragged gap 10–14 px wide with a channel lip jutting 3–4 px. Start the water from under that lip with a curved spout and no cap. Use a soft 1 px darker edge, a brighter 2–3 px core, and 3–4 streaks per column that move. Draw the fall again below the deck (y 290–318) to the river. End it in a 4–6 px mist band and a small teal pool tint at the foot.

2. **The guardians' heads read as box helms or lanterns, not hoods.** Captures: door-sealed and every Door capture. The heads are at x 259–273, y 104–125 (left) and the mirror at about 557–571 (right). Each head is a rectangle with a flat top, a square black face hole and a spike finial. The whole figure is within about one value step of the wall, so at 1x the statues are only silhouettes.
   *Fix:* draw a cowl. Taper the hood to a point 4–6 px above the brow, with no finial. Make a rounded or pointed-arch face shadow instead of the square. Let the hood fold drop onto the shoulders. Lift the figure about 0.03 off the wall. Add a 1 px lavender rim on the side toward the Door, running down the hood, shoulder and the outer cloak fold. Brighten the pommel and crossguard one step so the sword reads.

## Should

1. **The fallen chain heap does not read.** Captures: door-one, door-four and door-six, dais x 347–485, y 233–238. The fallen links are a dark smear lost among the dais's frost ticks. The short ends hanging at the staples (492, 117 / 172 / 195) are good.
   *Fix:* pile each fallen run into a mound 6–8 px tall and 10–14 px wide at the foot of its jamb (x ≈ 340 and 492, or under the top lock at 416). Use 2 px links with a lavender top light like the intact runs. Clear the frost ticks under each mound.

2. **The medallion frame reads as a loading spinner.** Captures: door-sealed, every unlit disc, for example (416, 36) and (346, 60). The lit rim is a C-arc that covers about three quarters of the disc and is open at the lower right. The lit discs in door-four and door-six show the same.
   *Fix:* close the ring into a full 2 px iron frame. Keep the light on the top and left as a shade within the ring, not as a gap. Add the 8 short spikes from door-a and door-c, in dark iron on lit discs so the blaze sits inside the frame (closes S7 as well).

3. **Lit before broken in the pending state.** Capture: door-pending. The top medallion (416, 36) is already fully lit while its lock is still intact and heating. If the intended order is that the lock breaks and then the medallion lights, show the medallion at a dim ember (about 30%) while the lock is pending. If lighting on the Keeper's death is intended, ignore this.
