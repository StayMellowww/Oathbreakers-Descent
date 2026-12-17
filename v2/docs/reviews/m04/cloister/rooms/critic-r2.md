# Clockwork Cloister rooms (4.7b), build critic round 2

**Verdict: pass with fixes.** Most of round 1 landed, and the routes still hold (`cloisterRooms()`, `cloisterLatch()`, `cloisterRoute()`: 63 checkpoints, 21 wall jumps, 7019 ticks). The barred gate now reads at a glance. Two problems remain. The new side-on rope span sits in the room at floor height and ends in mid-air. The falls still read as pale columns.

**Round 1 items**
1. Barred vs open gate: **fixed.** The barred gate has a black opening, an X of planks, a bar, a padlock and a chain loop. Open is lit.
2. Perspective bridge: **partly.** It is side-on now, but see new item 1.
3. Sundial: **fixed.** The slab, rim and ticks read. The gnomon is solid and tall (see Could 4).
4. Court fall: **partly.** It is in a bay now, but see new item 2.
5. Other falls: **partly.** The stair's fall is off the chain. All of them still read as pipes.
6. Counterweight Stair: **partly.** The flight reads as a walkable slope. The three weights are nearly invisible (new item 3).
7. Head's floor opening: **fixed.** It is a dark shaft, and the chains run on down into it.
8. Alcove corbels: **partly.** See new item 4.
9. Upper gallery: **fixed.** It has a floor on corbels, a rail and bunk niches.
10. Workshop door: **fixed.** It has a cracked great clock above it and a bench with tools beside it.
11. Ivy: **fixed.** Ivy trails down the court's columns and the dormitory's columns. On the gallery piers it is faint, but present.
12. Dormitory: **fixed.** The hanger beam and straps are visible, and the tree is gone.
13. Sloth's arch: **fixed.** The gear keystone sets it apart.
14. Pegboard: **fixed.** The hammer, wrench and caliper heads read.
15. Ceiling band: accepted as the shared near-framing.

**New findings**

1. **Must (cloister-rope-spire / -open, 425–640 × 285–360; cloister-head-gate, 810–1000 × 140–195):** The span in `ropeGate` is drawn at z 0.26, in the room's own plane. It starts at the Vessel's feet on the pillar top and runs west at walking height. That is a false affordance: the player will step onto it and fall to the balcony. Its far end also stops in mid-air at about (425, 285–315) with no post. In the head it is painted over solid masonry. That breaks "no floating pieces" and the backdrop rule that every span ends in a pier, tower or cliff. Fix:
   - In `ropeGate`, keep only the first 3 or 4 planks and the two hand-rope stubs tied to the west post. Start them at the frame's top rail rather than at foot level.
   - Paint the span itself in each room's backdrop recipe (`counterweight-stair-head`, and the Spire end's room) at depth 2. Let it sag from beside the frame to a `tower(...)` in the haze, like the aqueduct's `ends`, and fade it into the mist.
2. **Must (cloister-court 1075–1100 × 290–515; -stair 735–755 × 255–620; -workshop 650–670 × 310–400; -dormitory 635–655 × 450–570):** Every fall is still a straight bar of uniform width. The spout block (`aqueduct` `spouts`, 11 px wide over a 12 px fall) reads as a column capital, and the foot is hidden: behind tree 7122 in the court, and behind window sills elsewhere. The lock note's arcade fall and the owner's "flowing water" therefore still read as stone. In the court-wall capture the fall is not visible at all, hidden by a pier at that camera position. Fix:
   - Give each Cloister fall the fifth `soft` argument in `water.falls` (e.g. `[538, 176, 250, 12, 244]`). `sheetFall` then curves off a broken lip and widens as it drops.
   - Narrow the spout block to the fall's width and break its edge.
   - Move `tree(L.L, 560, ...)` to about x 640 so the foam and mist puff show.
   - Check that the court fall shows in a bay at both camera ends.
3. **Should (cloister-stair, 1030–1250 × 200–390):** The three counterweights are dark iron on a dark wall, with no lit edge. They read as wall vents. In `counterweight(...)`, give them a bright top edge, a bronze band and a hook or shackle where they meet the chain, or tint them `BRONZE.dark`. Add a `glow` near (580, 140) so they catch light.
4. **Should (cloister-head, 20–110 × 480–520):** The stepped corbels sit at z 0.2, in the solid's speckled underside, and they read as part of that ragged band, not as brackets. Draw them larger (three steps, 20/14/8 px wide, 6 px tall each). Give each step a bright `S.lip` top edge and paint them after the dressing so they read in silhouette.
5. **Could (cloister-court-dial, 540–640 × 370–505):** The pierced gnomon has three round holes, which read as a cheese wedge. Use a row of narrow slots or a small open scroll near the hypotenuse instead, and a thin pale edge on the hypotenuse.

**What works**
- The barred Spire end is now unmistakable in story mode, and the open end glows. It is the right contrast for a persistent latch.
- The Counterweight Stair's flight is a genuine walkable stair to a real landing.
- The upper gallery, the workshop door and the dormitory pendulum are all clearly supported now.
- The palette holds: indigo, lilac haze and warm bronze, with tick marks only and no mirroring or fog streaks.
