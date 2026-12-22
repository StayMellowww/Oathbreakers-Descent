# 5.9c review: the finale's visual pass, first part

**2026-12-22.** The owner asked for the parts that don't depend on their playtest. No jump, platform, hit area or timing in the finale was changed.

## The skies (`sky-art.js`, new)
- Drawn in code from the two locked pictures: [night](../../refs/locked/finale-night.png) and [dawn](../../refs/locked/finale-dawn.png). They cover the Ascent, his stage, the six platforms, the climb and the summit.
- Far to near: stars and a moon seen only as a glow, or a pale sun with soft beams; high cloud; a sea of cloud; far towers; the drowned city in its water; leaning towers, broken windows and arcades with ivy; falling water; near cloud and drifting wisps. Every ruin stands up out of the cloud.
- The Ascent is night, lightening a little toward the top. Over his fight each phase has its own hour, ending in dawn, and turns over in 1.5 seconds.
- The void is now heaped black cloud. Its height, where a fall ends, is unchanged.

![The Ascent](m05/visual-pass/ascent.png)

## His attacks (`nehushtar-art.js`)
- All seven keep their Sin's colour, where some used to burn out to white, and each has finished detail: sparks where rays land, feathered blades, brands with fire behind them, a trail behind the clock hands, a curtain of moving cloth, struck coins, rooted teeth.
- The stage breaks with sparks and falling stone. The seven hands pulse with the light they carried.

![Attacks](m05/visual-pass/attacks.png)
![Break, platforms, climb and summit](m05/visual-pass/heights.png)

## Older rooms
| Flaw | Result |
| --- | --- |
| Pieces crossing the Choir's great window | The high slab moved 32 px east and one hanging lantern was removed. The window is whole in 25 of 33 camera positions, up from 21. Vespera's perch still passes in front of it; moving the perch was not tried. Moving the window was tried and undone: it ended up behind the hanging rock and Pride's arch |
| Graves standing in the Undercroft pool | Gone: none is placed where the pool can show behind it |
| Glow on the walkways' foundations | Halved |
| West Walk's bright far band | One more ×0.9 |
| The halo's hooks | The two end rays now point up and out |
| Sparse lower floor faces | Looked at again: brickwork already fills them, so nothing was added |
| Run-cape notches | Left alone: they are part of the approved running animation |

## Checks
- Full verifier: exit 0, before the review and records were written. The fight's proofs still hold: 429 and 216 attack-and-place pairs escaped with no Ward lost. The hub route, with the moved slab, passes.
- Frame time on the RTX 4070 Ti, 600 frames in each half of the fight: none of 25 ms or longer; CPU 95th percentile 9.6 and 9.2 ms (9.8 and 8.3 at most when grey), GPU 95th percentile 4.4 and 4.3 ms. The Ascent itself was not profiled. Not measured on a minimum-spec laptop.
- Pictures of twelve moments, and no console errors in the capture runs or in the Ascent and his stage opened live.

## Left
- The platforms' and stage floors' stone, edges and undersides stay plain until the owner has played. The platforms only gained a dark outline and a brighter top edge, so they read against the painted sky.
- No independent critic has seen this, and nobody has played it by hand.
