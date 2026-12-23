# The valley and its sky (2026-12-23)

**The sky and valley are approved by the owner (2026-12-23).** The two follow-ups below await approval. Asked for by the owner: the black void over the early backgrounds should be a real sky, or a deep valley that reads as one. It covers every room before the finale.

![Before (left) and after (right): the Choir Gallery, the East Walk and the Undercroft](m05/valley-sky/before-after-hub.jpg)
![Before and after: the crossing, the West Walk and the Gardens](m05/valley-sky/before-after-more.jpg)
![The Door hall, and the Choir again](m05/valley-sky/door-hall.jpg)
![Behind four Keepers: Malakor, Aurelia, Syrinx and Midas](m05/valley-sky/keepers.jpg)

## What was black
The hub had a near-black cave ceiling with hanging rock, up to 32 px deep in the Undercroft, over flat grey haze. The wings' windows looked onto the same haze.

## What is there now (`valley-sky.js`)
- **Sky:** a night gradient, stars, a moon, slowly drifting cloud and a few birds.
- **Valley:** three ridges of moonlit rock with pines, ledges, lit towers and thin falls.
- **Descent:** the Choir Gallery sees the widest sky, the walls rise at the crossing, and the Undercroft and the Door hall see only a strip.
- **Roof:** the hub's cave ceiling is now a fallen church roof: coursed stone over the halls, broken edges where it opens, and beams that hold the chains.
- **Wings:** the same night through each wing's windows, in that wing's colours.

## Follow-ups (owner, 2026-12-23)
![The crossing, every overhanging ledge on chains](m05/valley-sky/crossing.jpg)
![The new church in the East Walk, the Vault and the Door hall, and the wall meeting the East Walk's stair](m05/valley-sky/church.jpg)
- **Chains at the crossing:** ledges near a wall were treated as built into it. Any that reach out past the wall now hang by both ends, from the roof or from the ledge above. Ledges wholly on the wall keep their stone brackets.
- **The ruined chapel** was the weakest thing in the backgrounds, a box with a stepped gable. It is redrawn everywhere it stands: a staged bell tower with its spire whole or snapped, and a roofless nave with bare rafters and traceried windows open to the sky.
- **No loose pieces:** the owner saw bits of the church floating. Its rafters now stand on the wall and the ridge rests on them. A check of all 24 churches finds every pixel joined to the building.
- **Walls over stairs:** where a hall wall ended above a descending stair it left a gap. It now carries on down behind the steps, at both ends of the East Walk and both sides of the crossing. Every other room's walls were measured against their floors and already reach them.
- **The rock behind the right-hand ledges** was a plain block and now has a broken slope.

## Unchanged
- Collision, routes and room shapes. The roof line is still solid at the same height.
- The finale: the parkour, the Archbishop's stage, the climb and the road. In the passage and Vespera's hall only the ruined church is new; in Vespera's hall every other pixel matches the last commit.
- The wings keep the dark edge of their own ceilings; they are indoors.

## Checks
- Great window whole in 25 of 33 views in the Choir and all 33 in the East Walk, as before. Falls visible as the capture tool requires.
- Frame times on the RTX 4070 Ti, old against new, in the Choir, the Door hall and the Undercroft: 95th percentile graphics time 4.4 to 5.5 ms before, 5.4 to 5.7 ms after; processor time 0.5 to 0.6 ms both.
- Not checked: a modest laptop.
- Full verifier: every section passes. Every part of all 24 churches is joined; every hall wall reaches its floor (the Maw's two breached walls were not measured).
