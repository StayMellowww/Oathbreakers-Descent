# Ignis · V1 baseline

This trace was taken **before the port**, as the first part of 4.9d, which is what M4-BUILD and PORTING ask for. It describes what the V1 fight was. It does not bind the V2 design, which is a redesign ([IGNIS](../../design/IGNIS.md)), as the other Keepers' were.

## How it was traced

- **Script.** [`tools/trace-v1-ignis.mjs`](../../../tools/trace-v1-ignis.mjs) is Syrinx's tool with her class swapped in. It runs the unchanged V1 boss (`src/game/bosses/ignis.js` at `538773c`) in Node at 60 Hz. To rerun it, use `node v2/tools/trace-v1-ignis.mjs` from the repository root.
- **Arena.** The V1 non-final arena: 384 × 128 px.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316, with all seven Relics. The Lantern changes only her rim light and the dark, never a hit box.
- **Phases.** One full cycle of each phase.
- **Output.** [`ignis-v1.json`](ignis-v1.json).

## What V1 Ignis does

The recoveries below are the effective values: V1 takes the larger of the move's value and the rite's (Lust's is 28 / 90 / 54).

| Move | Tell | Active | Recovery | Reach (arena px) | What it is |
| --- | --- | --- | --- | --- | --- |
| Procession | 36 | 36 | 54 | Three 8 px figures along the floor, and flames 34–42 px up | Wax pilgrims walk in from one wall at 2 px a tick; in phase two they turn back halfway. Three flames fly over them. |
| Reap | 30 | 12 | 54 | 38 px wide, 16 px tall | A thorn crescent on the spot where the player stood as the tell began |
| Kindle (phase two) | 40 | 32 | 54 | Two fixed 24 px beds, at x 120 and 264 | Wax beds burn and the hall dims |
| Lust's rite, Lantern Gaze (after every move) | 28 | 90 | 54 | A thin beam from the middle of the hall, 85 px up, to the floor | Its foot crosses the floor from x 54 to 330 in 90 ticks, at the same pace every time |

- **HP:** 156. She can be hit only in recovery or stagger.
- **Body:** 44 × 107 V1 px. She stands at x 260 and **never moves.**
- **Phase two** starts at 50% HP.
- **Contacts on a player standing still:** 7 at each of the three spots, 5 of them from the rite and 2 from Reap. **Procession and Kindle never touched the player**, at any of the three.
- **Nothing she does depends on sound.** She is called blind, but Reap strikes where the player stands, and Procession takes its side from the player. Kindle's beds and the rite's beam are fixed.

## What carries into V2

- **Reap**, a blow on the place where the player was, becomes Votive Hands: a blow on the place where the Vessel was last **heard**.
- **Lantern Gaze** becomes her light, thrown from a heart-censer in her hand instead of from empty air. A slanted beam that turns across the hall can't be kept: the Vessel would have to pass through it. V2's light is level, and is jumped.
- **The dimming of Kindle** becomes the Hush, when the hall goes dark and she listens.
- **Procession** is cut. The figures have nothing to do with her, and they never reached the player.
