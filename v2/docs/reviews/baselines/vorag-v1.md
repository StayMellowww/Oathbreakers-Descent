# Vorag · V1 baseline

This trace was taken **before the port**, as the first part of 4.10d, which is what M4-BUILD and PORTING ask for. It describes what the V1 fight was. It does not bind the V2 design, which is a redesign ([VORAG](../../design/VORAG.md)), as the other Keepers' were.

## How it was traced

- **Script.** [`tools/trace-v1-vorag.mjs`](../../../tools/trace-v1-vorag.mjs) is Ignis's tool with his class swapped in. It runs the unchanged V1 boss (`src/game/bosses/vorag.js` at `538773c`) in Node at 60 Hz. To rerun it, use `node v2/tools/trace-v1-vorag.mjs` from the repository root.
- **Arena.** The V1 non-final arena: 384 × 128 px.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316, with all seven Relics.
- **Phases.** One full cycle of each phase.
- **Output.** [`vorag-v1.json`](vorag-v1.json).

## What V1 Vorag does

These are the effective values: V1 takes the larger of the move's value and the rite's (Gluttony's is 33 / 78 / 66). Reaches are from the run with the player at x 192.

| Move | Tell | Active | Recovery | Reach (arena px) | What it is |
| --- | --- | --- | --- | --- | --- |
| Ladle | 33 | 10 | 66 | 36 px wide, 14–20 px up | A spoon swung at a fixed distance in front of him |
| Gulp | 36 | 36 | 66 | A 32 px circle, 52–84 px up, at his mouth | He pulls the player in at 0.6 px a tick and bites, once in phase one and twice in phase two |
| Skull Volley | 33 | 48 | 66 | 5 px skulls, floor to 84 px up | Four skulls are thrown and bounce up to four times |
| Spill (phase two) | 40 | 36 | 66 | Three 36 px pools, 8 px tall | Bile where the player stood and 58 px to each side, for 210 ticks |
| Gluttony's rite, Bile Core Radiation (after every move) | 33 | 78 | 66 | The whole floor, up to 19 px tall | A tide of bile rises over the entire floor and falls again, with three drifting motes 40 px up |

- **HP:** 168. He can be hit only in recovery or stagger.
- **Body:** 109 × 99 V1 px. He stands at x 260 and never walks. He moved once in one run, to x 164.
- **Phase two** starts at 50% HP.
- **Contacts on a player standing still:** 8, 8 and 11 at the three spots. **Seven of them are the rite every time.** The rest are one bile pool, and at x 316 two skulls and a push. **Ladle and Gulp never touched the player** at any of the three.
- **Nothing links him to water or to eating** except the names. The tide comes from nowhere, and the pull works against a bite too high to reach a standing player.

## What carries into V2

- **Gulp** becomes the Great Draught: a pull along the floor, toward a mouth that is really there.
- **Skull Volley** becomes the Retch: old bones thrown to marked places, not bouncing at random.
- **The bile tide** becomes the arena's change in phase two: real water, from his own pool, ankle deep and harmless. A hazard over the whole floor after every move is cut.
- **Ladle** is cut. He is a beast, and holds nothing.
