# Milestone 4.9b Ruby Sanctum rooms: critic review, round 1

Reviewer: independent critic, 2026-12-19. I opened all 18 captures at full size and enlarged 21 crops. I compared them with the four locked room studies, their notes and the Gardens round 4 sheet. I read the grids, the art, the recipes and the route. I ran one small check of my own with the production controller (Must 1). I did not run the verifier.

"px" areas are in the 1280×720 captures. "World" positions are game pixels.

## Verdict: Pass with fixes

The wing has its own look, and the layout works. Seven things must be fixed first. Most are places where the picture and the solids disagree.

## Musts

1. **Candle Tiers: the way down looks shut, and is as tight as it can be.**
   - Where: `sanctum-tiers-2x.png`, px x 690–770, y 380–425. `tools/sanctum-grids.mjs:43-45`; `src/game/sanctum-art.js:470`.
   - At world x 376 the bridge's underside is at 192 and the gallery is at 208. That is a 16 px gap, and the Vessel's body is 16 px high. It walks through with nothing to spare.
   - The arcade's last pier, at x 370, is drawn across that gap. The player sees a closed wedge of stone on the only way on.
   - Fix: end the bridge two tiles sooner (columns 33–44, so it stops at x 360). The stair below is at 224 there, which gives 32 px. Remove the pier at 370 and spring the arch from the bridge's end, well above the stair. Run the route again.

2. **Candle Tiers, foot: a candle ledge reads as a platform inside the shaft.**
   - Where: `sanctum-foot-2x.png`, px x 48–130, y 60–85. `sanctum-art.js:406`, `ledge(24, 64, 34, …)`.
   - It sits between the two real brackets (24 and 48) and is brighter than both. Its west end is hidden behind the upper one. The player lands here and must climb back through here.
   - Fix: remove it, or move it east of the shaft, to about x 120–160 and above y 40. Move its light at (44, 22) too.

3. **Candle Tiers, foot: the pier hangs over the passage, and nothing marks the way to the niche.**
   - Where: `sanctum-foot-2x.png`, px x 720–960, y 370–625. `sanctum-art.js:501-502, 508-511`.
   - The pier is 96 px wide and 96 px high. Its east end rests on nothing. Only four faint posts stand behind it.
   - Its underside is fringed with pale drips. Over a 32 px passage they look like a spiked ceiling.
   - The cleft has one weak blue light and no other cue. The niche's door can be seen from the stair, but nothing joins it to the cleft.
   - Fix: draw the passage as a low stone arch, with a stout jamb at each end (about x 360–370 and 446–456) reaching the floor at 312. Cut the drips short there. Put one small lit cluster on the back wall just inside the passage, visible from the cleft, and let its light spill to the foot of the cleft. Keep it off the floor.

4. **Pyre Altar: the forge's gate is not the door.**
   - Where: `sanctum-altar-gate-2x.png`, px x 1115–1268, y 345–608. `sanctum-art.js:570-579`; `rooms.js:500`.
   - The great gate is painted at world x 886–946. The real door is the plain lilac mouth at x 944, drawn over the gate's right leaf and jamb. The player sees two doors, and the grand one does nothing.
   - Fix: make the gate the door. Put door 2 at the gate's middle as an "enter" door, and list it in `gates` so that the gate draws itself, as the Gardens do (`gardens-art.js:562`). Or keep the walk door, centre the gate on the room's east edge, and hide the lilac mouth.

5. **Heart-Forge: the heart hangs from nothing, and its hoop is missing.**
   - Where: `sanctum-forge-2x.png`, px x 810–980, y 60–390. `sanctum-art.js:329, 343-345`.
   - The three chains are nearly the wall's colour and cannot be seen at play size. The outer two end in the air: the west one at about x 431, with its vessel's mouth at about x 421; the east one at about x 469, with its vessel at about x 480.
   - The hoop is drawn but lost. `cacheLayer` replays rectangles that cross a 64 px bucket first (`hub-detail.js`, `record` and `replay`). The hoop runs x 411–483 and crosses 448, so the body's small pixels paint over it. Only the rivets and two stubs are left.
   - Fix: draw the hoop in a second cached layer, after the body. Use the kit's chain, one step lighter and with a lit edge. End each chain on a ring fixed to the crown.

6. **Candle Tiers: a chapel floats in the lower arch.**
   - Where: `sanctum-tiers-low-2x.png`, px x 270–345, y 450–575. `hub-backdrop.js`, "candle-tiers", `chapel(L.L, 140, 27, 280, …)`.
   - Its flat foot stops at y 280 with bright haze under it, above the sill at 288. It is small, dark and sharp, and reads as a cupboard standing in the window.
   - Fix: move it back a depth into the haze and stand it on a cliff or rubble that fills the arch's foot. Or remove it and leave distance and a fall.

7. **Pyre Altar: candles stand on the walking line.**
   - Where: `sanctum-altar-west-2x.png`, px x 600–690, y 465–500 and x 850–935, y 468–500. `sanctum-art.js:287, 304`.
   - Two heaps of wax and candles stand on the dais itself, at y 248, where the Vessel walks. Their outer ends (x 300–304 and x 464–468) pass the dais's edge.
   - Fix: lift them onto a low plinth against the altar's foot, 8–10 px above the floor, at about x 318–338 and 438–456. Or keep only wax run over the dais's lip.

## Shoulds

1. **Candle ledges outshine the real ledges.** In `sanctum-forge-2x.png` the candle ledge at px x 672–742, y 395–435 is far brighter than the two real ledges at px x 64–175, y 465 and x 1090–1216, y 433. The same is true in the tiers and the niche. Fix: narrow wall ledges to under 24 px, or draw them as corbelled brackets. Drop their lips two steps. Give every real shelf an unbroken light lip.
2. **Heart-Forge: white wax behind Ignis's head.** The ledge at world x 336–372, y 206 (`sanctum-art.js:410`) has wax down to about y 222, 90 px above the floor. Her candles reach that height. Fix: raise it above y 180 or remove it. Remove its light too.
3. **Heart-Forge: the string course runs into the east ledge.** The course is at y 214 and the ledge at 216 (`sanctum-art.js:605`). In `sanctum-forge-ledge-2x.png`, px x 1036–1216, y 430–436, they make one line, so the course looks walkable right across the room. Fix: move the course to about y 226 and stop it short of both ledges.
4. **Heart-Forge: the heart does not read as a heart.** It is a smooth teardrop in the wall's own colour, like a seed or an acorn (px x 825–970, y 175–390). Its right side vanishes. Fix: add the study's two unequal lobes and a thick curved vessel over the crown. Make the body darker than the wall, with one clear rim light. The four small censers fail the same way: only a rim shows.
5. **Votive Aisle: the candle-wheels read as planks on chains.** `sanctum-aisle-wheel-2x.png`, px x 415–1055, y 415–450. Nothing says wheel or candle. The lit stem under each hub also looks like a loose chip over dark wall (px x 820–828, y 442–452; `sanctum-art.js:236`). Fix: draw a side-on wheel: a thicker iron rim, a hub with two or three spokes below, and a few cold stubs on the lower rim, never on top. Join the stem to the hub in a lighter iron.
6. **Votive banks: the stone steps disappear.** `sanctum-aisle-2x.png`, px x 455–745, y 480–590. The lines of wax seem to hang in the air. Fix: raise the risers and step edges one or two steps (`sanctum-art.js:102`), so each tier clearly stands on stone.
7. **Votive Aisle: the Penitent's ground.** The flat floor is x 208–704, but the lit bank stands behind x 226–378 and bright haze behind x 396–542. Only about x 560–694 is dark. The cold bank there is about 50 px tall and full of pale wax, behind a 24 px pale enemy. Fix: darken the cold bank's wax and drop its top step. In 4.9c keep its patrol east of x 400, and check it against the arch.
8. **Candle Tiers: the side platform has two supports and a stray block.** `sanctum-tiers-jetty-2x.png`, px x 960–1088, y 40–415. Two chains cross the Moth's air although the platform stands on an arch. The `walls` span (`sanctum-art.js:475`) covers x 484–532, and the chain points are x 483 and 540, so it just misses both. It also adds a corbel in the arch's open middle. Fix: leave this shelf out of `supportShelves` and let the arch carry it, with springers at both ends.
9. **False climb strips.** The ruby strip means "climb here". It is also on the pier's west face inside the grotto (`sanctum-foot-2x.png`, px x 722–728, y 430–550), which ends under the stair, and on both walls of the niche (`sanctum-niche-2x.png`, px x 248 and 1030), which lead nowhere. Fix: leave the strip off faces with no landing.
10. **Pyre Altar: a hole in the wall at the trough.** The chapel wall stops at y 264, the broken wall starts at x 596, and the trough starts at x 592 (`sanctum-art.js:549, 554-555`). Bright backdrop shows through at world x 592–596, y 264–270 (`sanctum-altar-trough-2x.png`, px x 584–592, y 528–540). Fix: start the broken wall at x 588, or run the first wall down to 280.
11. **Pyre Altar: the great cloth is a theatre swag.** `sanctum-altar-west-2x.png`, px x 615–940, y 75–190. Both ends are up and its foot is an even row of points. The code says one end is torn down; the picture does not show it. The studies' notes asked for no even swags. Fix: let the east end fall to about y 150 in a torn tail, with uneven folds and no scallops.
12. **Pyre Altar: the heart over the gate floats.** px x 1175–1210, y 343–372 in `sanctum-altar-gate-2x.png`. It stands clear of the arch and is as flat as a playing card. Fix: carve it into the keystone, in iron, with a small ruby slit.
13. **Votive Aisle: the prayer desk is unreadable.** `sanctum-aisle-mid-2x.png`, px x 425–510, y 535–592. It looks like a U-shaped frame. Fix: draw a sloped board, one upright and a kneeling step, leaning on its side, one step lighter.
14. **Votive Aisle: the backdrop has hard square blocks.** `sanctum-aisle-east-2x.png`, px x 155–272, y 380–490; `sanctum-aisle-mid-2x.png`, px x 395–472, y 465–540 and x 1010–1118, y 300–438. The cliffs show as flat grey rectangles with no roots or texture. This falls below the Gardens. Fix: break the cliff tops into small steps, hang roots over them and fade their feet into mist. Keep the edges away from the two arches at common camera positions.
15. **Growth on masonry makes rows of crosses.** `sanctum-aisle-mid-2x.png`, px x 390–440 and x 630–690, y 80–150. `strands` puts each flower and leaf at the same height on every strand (`sanctum-art.js:172-173`). Fix: offset each strand by its own hash, and clip growth to the opening or hang it from a real edge.
16. **Comments that are untrue.** `tools/sanctum-routes.mjs:3` says "both flights of each"; the foot has one flight. `sanctum-art.js:562` says the cloth is torn down at one end. `sanctum-art.js:574` describes two iron leaves drawn back, but the door mouth covers the right one.

## Coulds

1. **Soot** is loose black specks that look like hanging weeds (`sanctum-aisle-mid-2x.png`, px x 95–220, y 350–480). Soft vertical streaks, densest at the flame, would read better.
2. **The wax buttress** is plain masonry with a little wax on top (`sanctum-foot-buttress-2x.png`, px x 960–1040, y 430–625). More wax down its middle would earn the name. Keep both climb strips clear.
3. **The foot's east arch** has a tree on a thin broken line of rubble with haze under it (`sanctum-foot-2x.png`, px x 1065–1218, y 505–610). Give it a bank to stand on.
4. **The thin fall** goes behind the foot's upper landing and comes out below it with no sign of why. A wet slot in the landing would explain it.
5. **Candle Tiers' high bracket** (x 568–631, y 144) leads nowhere. Give it a use in 4.9c or 4.9e.
6. **The heart-forge's blind arcade** has one arch half hidden by the pier at x 322. Space the arches between the piers.

## Layout and route

- I found no place where the player can be trapped. The trough is 16 px deep. The grotto's way out is a 96 px wall climb, available from the start.
- The main road crosses the buttress every time, at 96 px from the east. This is fair once, and a little slow on repeat trips.
- A player who walks off the pier can drop into the cleft. That helps them find the niche, if the passage reads (Must 3).
- The return through the opening needs the two brackets. Must 2 matters most there.
- **The route proof is sound for reachability.** It uses the production controller, checks room and feet at each mark, uses every named climb and goes both ways without losing a Ward.
- **It does not prove that a way is comfortable or readable.** It passes the 16 px gap in Must 1 without comment. Add a check that the main way has at least 24 px of headroom.
- The sealed edges, matching openings, 45-row limit and two-way doors are checked. The lists in the art hold at most 11 lights a room, well under 32 before the player, doors and shrine are added.
- The heart's point is at world y 194, 118 px above the floor. That meets the 110 px rule.

## What works and should be kept

- **The wing has its own identity.** Indigo stone, white wax over every lip, small amber flames and torn crimson. It does not read as Malakor's quarry.
- **The long lit bank** in the aisle, with about half of it burning and the rest cold.
- **The altar.** One tall candle as a landmark, a lopsided mound of wax, and a clear bare place on its top (`sanctum-altar-2x.png`, px x 505–545, y 415).
- **The confessional stalls**, with the one smashed, empty stall.
- **The round window**, off-centre, broken, with roots through it.
- **The dark wall behind Ignis's floor.** The blind arcade averages about (23, 18, 43). Her white candles will stand out.
- **The long flight on raking arches** in the foot. It is the best room structure in the set.
- **The far churches, bridges and falls** through the arches in the tiers and the chapel.
- **The pale haze behind the Moth's platform**, with no crimson near it.
- **Lust's arch** on the East Walk, with its heart keystone.

## What I could not judge

- Motion: flames, falls, the coal's beat, water in the trough, and the parallax between captures.
- Sound. None is made yet.
- Performance and the total of lights on screen.
- The Penitent, the Moth and Ignis in place. I judged only the ground they will use.
- How the rooms feel in the hand. I read the route and did not play it.
