# Milestone 4.8b Mirror-Spire Gardens rooms: critic review, round 1

Reviewer: independent critic, 2026-12-18. I did not build this work.

**Verdict: Pass with fixes.** Four Musts. The layouts are sound and the wing has its own character. The faults are in how a few pieces read.

**What I judged.** All 17 `gardens-*-1x.png` captures in `round-1/`, each viewed at 2x with a pixel ruler, with closer crops of doubtful spots. I compared them with the four locked room studies, the lock notes, the 4.8a critic notes and the Cloister's round 3 sheet. I read the grids, `rooms.js` and parts of `gardens-art.js` to check what is solid and what each piece is meant to be. These are stills: I did not judge motion, play or timing, and the drifting petal cannot be judged from them.

Coordinates are screen pixels in the named 640x360 capture, read by eye to within 2-3 px.

## Musts

1. **The true mirrors' reflection reads as a second figure standing on the Vessel's head.** `gardens-court-true` (x 383-405, y 220-246), `gardens-terrace-mirror` (x 312-332, y 202-225), `gardens-corridor` (x 117-137, y 257-282), `gardens-court-east` (x 558-576, y 175-200). The likeness is drawn 14 px up (`dy = -14`). The Vessel is 16 px tall, so his body hides nearly all of it. What shows is a second halo and an orange, faceless head balanced on his own. His warm light turns it flesh-orange. This is the main clue to the false mirror, so it must read at once. **Fix:** raise it only 3-4 px, and move it 10-12 px sideways toward the glass's middle (or a fixed side when he stands at the middle), so a whole body shows beside him. Draw it in one cold silver-blue, not tinted by his light, with the pale eye included and the halo dimmer than his.

2. **The fountain's solid base looks like decoration.** `gardens-court` and `gardens-court-fountain` (base at x 352-448 and x 192-288, y 240-264). The grid makes this a 24 px solid block across the only floor route. It is drawn as a row of balusters, like the Pale Terrace balustrade that the Vessel walks past (`gardens-terrace`, x 432-480, y 215-240). It is also very dark, about (12, 13, 32), and the floor's lit edge stops at its foot. A player will try to walk through it. **Fix:** draw a solid stone basin: coursed blocks, a rounded kerb, the same lit top edge as the floor and a lit vertical edge on each side. No balusters on anything solid.

3. **The fountain's top stands lower than it looks.** `gardens-court` (bowl rim at x 383-417, y 191-193; solid top at y 216). The bright rim is the obvious place to land, but it is not solid. The Vessel stands 24 px lower, inside the bowl and stem. No capture shows him there; this comes from the grid and the art. **Fix:** lower the carving so its rim is the solid top at y 216 and nothing wide rises above it, with a thin broken finial at most. Or raise the solid to the rim and re-prove the jumps. Add a capture of the Vessel on it at world x 400, feet 216.

4. **The near willows read as torn curtains or organ pipes, not trees.** `gardens-terrace` (x 242-375, y 165-255) and `gardens-terrace-mirror` (x 365-482, y 105-200). The crown is a slab of hard vertical stripes, flat on top, with a small lollipop of leaves in front of it. The first one spills over the pier left of its bay (x 242-250). The second runs across the breach's right edge onto the wall beyond (x 457-482, y 115-160), where its stripes look like loose pipes. This is the wing's signature plant and the owner's "grown-in foliage". **Fix:** drop the striped fill. Draw three to five visible boughs arching from the trunk, each with separate thin strands of uneven length and sky between them, in bone and lilac-grey. Give the crown a rounded, broken outline. Keep each tree inside its opening, or clearly in front with its trunk showing.

## Shoulds

1. **The silver gate's lit head reads as a pair of eyes.** `gardens-terrace` (x 201-208, y 230-232), `gardens-court` (x 232-240, y 206-208), `gardens-corridor` (x 64-72 at y 248, and x 576-584 at y 88). One eye split by a dark pupil becomes two mint rectangles: a small robot or a lurking creature. **Fix:** draw one almond at least 9 px wide and 4 px tall with a slit pupil, like the Envy arch's eye.

2. **The barred gate reads as a cupboard with shelves.** `gardens-gate-barred` (x 184-226, y 242-288). It differs clearly from the open one, black against lit blue. But two level bars across a black arch, ending in pale blocks, look like shelves. **Fix:** cross the bars or tilt one, add a lock plate and a short chain at the crossing, and keep a faint glint of dark glass behind, so it is still a mirror door.

3. **The broken empty frame is a false door.** `gardens-court` (x 475-513, y 195-262), `gardens-court-fountain` (x 315-353) and `gardens-cell` (x 120-155, y 215-288). A black arch at floor level with a sill looks more like a way in than the real secret does. In the cell it competes with the real exit. The lock notes want an empty frame as a hint, so keep it. **Fix:** show the court's wall stone through it a step darker, not black, with more jagged glass round the rim and a few shards at its foot.

4. **That frame's tip runs into the bracket above it.** `gardens-court` (x 488-500, y 193-206) and `gardens-court-fountain` (x 327-342). The bracket's corbel covers the arch point and the two merge. **Fix:** lower the frame to about 50 px, or move it 24 px east, so there are at least 6 px of wall between them.

5. **The false mirror's crest is not its own cue.** `gardens-terrace-mirror` (x 317-340, y 125-137) shows the same crest on a true, cracked mirror, two rooms before the false one. The 4.8a notes kept the crested frame for the false mirror only. **Fix:** give the terrace mirror a different head, such as a scroll or a finial, or drop it.

6. **The false mirror's glass reads as a blank panel or a blocked door.** `gardens-court-true` and `gardens-court-false` (x 320-360, y 160-260). With no bands it is flat grey, slightly redder than the mirrors. **Fix:** keep it whole, with no bands and no reflection, but give it the same cold hue as the others, a 1 px bevel inside the frame and a soft dark-to-light fall from top to bottom, so it is plainly glass. Do not add a glow or a prompt.

7. **The creeper does not look as if it grows from behind the frame.** `gardens-court-false` (x 300-318, y 185-245; x 362-390, y 175-250). It shows as six short, dark, separate twigs, partly lost over the neighbours' frames and cracks. **Fix:** join them into two stems that start at the frame's edge, one each side, with leaves that get smaller away from it. Leave 2-3 px of shadow where they come out.

8. **The fallen glass in the Shattered Hall reads as dark spikes.** `gardens-hall` (x 500-605, y 225-312). They are symmetrical, upright pyramids rising from flowers: rock spires, tents or a hazard. They also stand at the foot of the east wall climb, under its ledge. The lock notes ask for flat mirror pieces. **Fix:** draw two or three flat, straight-edged panes leaning on the wall at 20-40 degrees, with light bands across them like the great mirror's and one bright edge. Pile the rest as low slivers under 12 px. Keep the last 40 px before the east wall clear.

9. **The Reflecting Stair's fall has no source and a jagged outline.** `gardens-stair` (x 270-284, y 55-240) and `gardens-head` (x 268-284, y 47-318). It starts in mid-air just under the arch. Its stepped, dark-edged sides make it look like a crystal column or a torn ribbon. At the head it ends in a flower bed with no pool. The Cloister had the same "falls like poles" fault. **Fix:** let it enter from above the opening's top edge, or from a broken spout. Use the soft sheet fall with no dark outline. End it in mist and a small pool or channel, not flowers.

10. **The bridge's piers look as solid as the walls.** `gardens-head` (x 96-108, 188-200, 240-252, 332-344, 384-396 and 444-456, y 122 down). They are dark coursed stone with lit edges, and the second flight passes through three of them. The player has to find out that they are not walls. **Fix:** set them a step back: lighter and hazier than the masonry, no lit edge, no courses below the first 20 px, and the stair drawn plainly in front.

11. **The haze is slate, not indigo.** In `gardens-terrace` (x 255-290, y 90-140) it averages about (118, 123, 146), and in `gardens-court-true` (x 430-500, y 90-140) about (96, 101, 125). Green is above red. The 4.8a rule was red at or above green. The Cloister's sky in round 3 measures about (79, 76, 95). The dark masonry is properly blue. **Fix:** in the Gardens' sky, fog and distance colours, bring red up to or just above green and add a little blue.

12. **The breach on the Pale Terrace ends in a ruler-straight edge.** `gardens-terrace-mirror` (x 457, y 16-120) and `gardens-terrace-wall` (x 449, y 16-120). The left side crumbles in steps; the right side is one vertical cut, so it looks like the end of a layer. **Fix:** step and crumble the right side too, with two or three missing blocks and a creeper over it.

## Coulds

1. **`gardens-stair-top` (x 344-400, y 24; x 440-496, y 40):** the two climbing brackets are thin and sit near the ceiling's drips. Light both top edges evenly; the right one is dimmer.
2. **`gardens-head` (x 344-400 and x 440-496, y 352):** the opening's brackets show only their last 8 px at the foot of the screen, in mist. Keep the mist off their top edges.
3. **`gardens-hall` (x 32-104 and x 552-608, y 232):** both ledges are at the same height, against the 4.8a advice. Two heights would break the symmetry, if the duel allows it.
4. **`gardens-hall` (x 270-360, y 18-30):** the ceiling's drips cross the top of the mirror's frame. Keep them behind it.
5. **`gardens-cell` (x 203-237, y 187-287):** the way back reads as a lit window or a glass cabinet. A faint arch shape or the creeper's shadow on the glass would tie it to the false mirror.
6. **`gardens-cell` (x 300-335, y 225-285):** the covered glass is almost invisible, and a dark block shows through it. Lighten the cloth and give it folds.
7. **`gardens-court-true` (x 424-507, y 145-165):** the bough across the east arch floats in the view like a stray line. Join it to the arch's side and add leaves.
8. **`gardens-court-true` (x 424-507):** from this camera the east arch shows only cloud and mist. One ruined spire would keep the distance rich.

## The five questions

1. **Do walkable surfaces read?** Mostly. The floors, stairs, garden wall, alcove slab and bridge spans have a lit top edge and read well. The exceptions are the fountain (Musts 2 and 3) and the bridge piers (Should 10).
2. **Is the false mirror fair but not obvious?** The idea is fair, and it is not obvious. It is the only whole, unbanded glass, it stands between two cracked ones, and no prompt shows. It is not yet fair in practice, because the strongest clue, the missing reflection, depends on a reflection that does not read (Must 1). The crest, glass and creeper also need work (Shoulds 5-7). The petal needs a motion check.
3. **Barred gate against open gate?** Clearly different at a glance: black and crossed by bars against lit blue, with the head light out. What it looks like needs work (Should 2).
4. **Is the Envy arch right?** Yes. `gardens-arch` (x 403-452, y 115-188): the green slit eye on the keystone, green motes and steps in a dark arch, on its own masonry tier with candles and a lantern. It is the only green in the view and reads as a paid gate. The motes and the light wash the Vessel to pale grey-green while he stands in it (x 421-434, y 165-188). I would accept that as the gate's effect.
5. **Bugs, floating or overlapping pieces?** No unsupported walkable ledge. The overlaps are the frame under the bracket (Should 4), the willow over the wall (Must 4) and the drips over the great mirror (Could 4). Things that read as something else: the willows, the gate's eyes, the barred gate and the fallen glass.

## What works

- **The Shattered Hall's great mirror** (`gardens-hall`, x 194-430, y 18-264). The blow is off-centre, whole shards are gone, the spires show through, the cracks are dim and the frame is low and scrolled. It does not repeat the Dormitory's clock.
- **The duel floor.** The hall is flat from wall to wall at y 312, and its middle is clear.
- **Room for the Glass Sentry.** The upper terrace is flat for 368 px (world x 400-768), and the mirror and beds stay behind the play plane.
- **The Moth's alcove** (`gardens-court-fountain`, x 362-424, y 75-168). Plain dark stone, no glass or cracks, on two stepped corbels. A thin silver line will show there.
- **The stairs** are side-on slopes with a clear edge. The great flight over its blind arches (`gardens-stair`) and the long stair of mirrors (`gardens-corridor`) are the wing's best compositions.
- **Mirror cracks** are dim enough to leave the bright accents free.
- **The distance.** The aqueduct, spires and falls give real depth, above all on the Terrace and behind the fountain.
- **One true landmark a room:** the terrace mirror, the great flight, the bridge, the fountain, the round mirror.
- **No text, numerals or perspective** anywhere that I could see.

## For round 2

Please add: the Vessel on the fountain's top; a true mirror with him off-centre; the false mirror with the petal in view; and a short film of him walking past the three mirrors in a row.
