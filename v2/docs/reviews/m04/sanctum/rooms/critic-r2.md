# Milestone 4.9b Ruby Sanctum rooms: critic review, round 2

Reviewer: independent critic, 2026-12-19. I opened all 18 round 2 captures at full size and enlarged the changed areas. I compared them with round 1 and read the round 2 code in the scratch copy. I replayed the room and route checks there once: they pass, with 63 checkpoints, 5 named climbs and a lowest headroom of 24 px. I did not run the full verifier.

"px" areas are in the 1280×720 captures. "World" positions are game pixels. Line numbers are left out where the scratch copy may still move.

## Verdict: Pass with fixes

One Must is open, and it is small. The round is a clear step up. The way down, the gate, the heart and the candle ledges are now right.

## Round 1 findings

| Round 1 | State | What the picture shows |
| --- | --- | --- |
| Must 1, way down under the bridge | **Closed** | The bridge stops at x 360, with 32 px over the stair. The half arch leaves the way open and easy to see. |
| Must 2, false platform in the foot's shaft | **Closed** | The ledge is gone. Only the two real brackets remain. |
| Must 3, pier and cleft | **Partly closed** | An arch and two jambs now carry the pier, and a lit cluster marks the passage. The drips are still there. See Should 1. |
| Must 4, forge's gate | **Closed** | There is one door, and it is the gate. |
| Must 5, heart's chains and hoop | **Closed** | The chains can be seen and end on the heart. The hoop is back. See Could 1. |
| Must 6, floating chapel | **Partly closed** | The chapel is gone, but its replacement has a new fault. See Must 1. |
| Must 7, candles on the dais | **Closed** | They are off the walking line. See Should 2 for their plinths. |
| Should 1, ledges brighter than real ones | **Closed** | Short corbels with a small wax lip. They read as wall brackets. |
| Should 2, wax behind Ignis's head | **Closed** | The ledge and its light are gone. |
| Should 3, string course and ledge | **Closed** | The course is lower and stops short of both ledges. |
| Should 4, the heart's shape | **Closed** | Two lobes, a bowed vessel and a dark body with a lit edge. It reads at once. |
| Should 5, candle-wheels | **Closed** | They read as hanging candle-rings, with spokes, a hub and cold stubs. |
| Should 6, the banks' steps | **Closed** | Each tier now stands on stone. |
| Should 7, the Penitent's ground | **Closed in the art** | The cold bank is low and dark. The patrol limit (east of x 400) is for 4.9c. |
| Should 8, the side platform's supports | **Closed** | One arch, no chains, no stray block. The Moth's air is clear. |
| Should 9, false climb strips | **Closed** | Gone from the pier's west face and from the niche. |
| Should 10, hole at the trough | **Closed** | No backdrop shows through. |
| Should 11, the great cloth | **Partly closed** | The even swag is gone. The fallen end hangs from nothing. See Should 3. |
| Should 12, heart over the gate | **Closed** | It is now in a keystone and no longer floats. It is hard to read. See Could 2. |
| Should 13, prayer desk | **Closed by removal** | Nothing unreadable is left. See Could 5. |
| Should 14, square backdrop blocks | **Partly closed** | The west cliff is better. Others remain. See Should 4. |
| Should 15, rows of crosses | **Closed** | Growth in the arches hangs from their edges. The forge's window was missed. See Should 5. |
| Should 16, untrue comments | **Closed** | All three were changed. One new comment is slightly wrong. See Could 6. |

## Musts

1. **Candle Tiers: the new cliff in the lower arch reads as a stair.**
   - Where: `sanctum-tiers-low-2x.png` and `sanctum-tiers-2x.png`, px x 255–345, y 470–575. `hub-backdrop.js`, "candle-tiers", the last depth: `cliff(L.L, -1, [[238, 136], [246, 146], [256, 156], [268, 172], [278, 210]], …)`.
   - It is four square steps in near-black, as dark as the real stone, and it comes down exactly to the landing the player stands on. When the Vessel's light falls on it, it looks like a flight of steps up and to the left. The background must not read as walkable.
   - Fix: move it back one depth, so it is hazed and paler than the play stone. Replace the steps with one uneven slope: many small drops of 2–5 px at unequal widths, with roots over the edge. Keep the tree on it.

## Shoulds

1. **Candle Tiers, foot: the drips at the passage.** `sanctum-foot-2x.png`, px x 720–910, y 560–605. The new candles light the drips pink, so they look more like teeth than before, right at the mouth. They also cross the new arch and hide its curve. Fix: draw no hanging drips under this pier, or keep them to 3 px. Make the arch's edge one step lighter, so the opening reads first.
2. **Pyre Altar: the plinths cannot be seen.** `sanctum-altar-west-2x.png`, px x 630–676 and x 876–920, y 474–497. Each looks like a tray of candles hanging 8 px above the dais, because the block under it is almost the colour of the wall behind. Fix: make each block two steps lighter, with a lit top edge and one lit side. Let a wax tongue run down to the dais.
3. **Pyre Altar: the great cloth's fallen end hangs from nothing.** `sanctum-altar-west-2x.png`, px x 865–917, y 172–390. The tail has a flat, level top in mid-wall, with no rod, hook or fold. The stripes of the swag also stop dead against it. Fix: end it on something. A broken iron hook at about world x 446, y 84 would do, with the cloth gathered to a point there and the folds fanning out below.
4. **Votive Aisle: flat blocks in the distance.** Two remain. In `sanctum-aisle-east-2x.png`, px x 155–300, y 410–480, the cliff has a ruler-straight top. In `sanctum-aisle-mid-2x.png`, px x 1010–1118, y 300–440, the small arch is half filled by one blank grey slab. Its new roots all start on one level line, in the middle of the slab. Fix: break both tops into small uneven steps, start the roots at those edges, and let mist take the lower half.
5. **Heart-Forge: growth floats in the round window.** `sanctum-forge-2x.png`, px x 330–515, y 103–150. The strands all start on one level line in the middle of the opening, touching nothing. The room's other arch was fixed and this one was not. Fix: hang each strand from the ring's inner edge at its own x.
6. **Soot hangs like a dark cocoon.** `sanctum-foot-2x.png`, px x 1143–1170, y 170–220; `sanctum-altar-west-2x.png`, px x 82–105, y 265–325 and x 740–780, y 205–248. It is darkest in a blob that comes to a point below, with a gap over the flame, and its top fades out of sight. Over the great candle it is a dark "V". Fix: start it at the flame's tip, narrow. Let it widen slowly and get fainter as it climbs. Make it lighter overall.

## Coulds

1. **The heart's east chain** passes behind the cut mouth of the great vessel and ends behind the east lobe (`sanctum-forge-2x.png`, px x 960–972, y 130–215). Its ring cannot be seen. Move the chain about 8 px east, or draw its ring in front.
2. **The gate's keystone** shows only a red slit. The heart cut round it is too close to the stone's colour (`sanctum-altar-gate-2x.png`, px x 1170–1220, y 376–420). Lighten the stone or the heart's rim.
3. **The candle-wheels' lowest piece** still drops away on dark wall, as a loose dark chip (`sanctum-aisle-mid-2x.png`, px x 993–1008, y 493–500). Give it a lit edge.
4. **The headroom check** looks only at the column under the Vessel's middle. The body is 8 px wide. Check both edges as well.
5. **The prayer desk.** The aisle reads well without it. If a trace of worship is wanted later, the niche or the chapel is a quieter place for a small kneeler.
6. **One comment** says the cloth's tail hangs "at the east pier". The tail is at x 434–458 and the pier at x 474.
7. **Candle Tiers' high bracket** (world x 568–631, y 144) still leads nowhere. It is fine to leave for 4.9c or 4.9e.

## The points I was asked to look at

- **Candle ledges:** fixed. They are small, varied and never look like a step.
- **The heart:** the best change of the round. It is dark iron, uneven and clearly a heart, and its coals are dim.
- **The gate:** it reads as the trial's door from the top of the stair. Nothing competes with it.
- **The passage under the pier:** it can be found now. The lit cluster shows from the stair, the pier and the buttress. Only the drips spoil it.
- **The candle-wheels:** the rim is the one clear place to stand. The lower ring is thin and dark enough not to look like a second platform.
- **The bridge's free end:** it works. The half arch carries it from the pier, and the 16 px gap shows the stair below. The route still crosses it both ways.

## What to keep

- Everything in round 1's list still stands.
- The fall running through a wet slot in the foot's landing.
- The wax run down the buttress, with both climb strips clear.
- The tree on its bank in the foot's east arch.
- The single side-platform arch over pale haze.
- The chapel's paired ledges at two heights, some lit and some cold.

## What I could not judge

- Motion: flames, falls, the coal's beat, the trough's water, and the gate's prompt, which is drawn only when the Vessel stands in front of it.
- Sound and performance.
- The full verifier on this code. I ran only the Sanctum's own room and route checks.
- The Penitent, the Moth and Ignis in place.
