# Vespera · V1 baseline

This trace was taken **before the port**, as [PORTING](../../PORTING.md#boss-baseline-gate) and [PLAN](../../PLAN.md) ask. It describes what the V1 fight was. It does not bind the V2 design, which is a redesign, as the Keepers' were.

## How it was traced

- **Script.** [`tools/trace-v1-vespera.mjs`](../../../tools/trace-v1-vespera.mjs) is Vorag's tool with her class and arena swapped in. It runs the unchanged V1 boss (`src/game/bosses/vespera.js` at `538773c`) in Node at 60 Hz. To rerun it, use `node v2/tools/trace-v1-vespera.mjs` from the repository root. Two runs gave the same file.
- **Arena.** The V1 final arena: 408 × 128 px, 24 px wider than the Keepers'.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 60, 204 and 336, with no Relics left.
- **Phases.** One full cycle of each phase.
- **Output.** [`vespera-v1.json`](vespera-v1.json).

## What V1 Vespera does

These are the effective values: V1 takes the larger of the move's value and the rite's (the final rite's is 30 / 96 / 60). Reaches are from the run with the player at x 204.

| Move | Tell | Active | Recovery | Reach (arena px) | What it is |
| --- | --- | --- | --- | --- | --- |
| Holy Lance | 36 | 12 | 60 | 34 px wide, 112 px tall | A column of light where the player stood |
| Litany | 36 | 52 | 60 | Two waves, 8 px tall, about 60 px of travel each | Two low waves along the floor |
| Radiant Volley (feathers) | 36 | 42 | 60 | Three lanes, 28–92 px up | She rises 76 px and throws three darts, three times |
| Threefold Sword Vow | 40 | 30 | 60 | 96 px across, 14–52 px up | Three cuts downward past the player; she moves with them |
| Unmaking | 44 | 30 | 60 | Three 21 px beams, 112 px tall | Beams on fixed marks; in phase two they shift 17 px halfway |
| Petition (phase two) | 40 | 16 | 60 | A 21 px circle | The empty Ring closes on the player's footing |
| Abyssal Surge (phase two) | 42 | 48 | 60 | The whole floor, 18 px tall | A wave of black water from behind her |
| The final rite (after every move) | 30 | 96 | 60 | Wall to wall | Light spears fall in four lanes with a dark patch under the player; in phase two they rise, debris falls and a wall of light crosses the room |

- **HP:** 180. She can be hit only in recovery or stagger.
- **Body:** 42 × 129 V1 px. She starts at x 276 and moves only during the Sword Vow.
- **Phase two** starts at 50% HP: she soars for 48 ticks, two 32 px gaps open in the floor, and she floats 24 to 26 px up from then on.
- **Contacts on a player standing still:** 26, 21 and 25 at the three spots. **The rite makes 16, 9 and 14 of them**, and fills more than half of every cycle.
- **The Radiant Volley never touched the player.** Its lowest lane passes over a standing Vessel's head.
- **She says nothing.** She pleads nowhere in the fight, nothing of her binding shows, and the testimony changes only the menu afterwards. Both verdicts are chosen from buttons on the dais, whichever way the fight went.

## What carries into V2

- **The Sword Vow and the Holy Lance** suit an archangel under orders, and are worth keeping as moves with poses.
- **She takes wing in phase two.** V1 only floats her; V2 can use it, as long as she can still be reached with no Relics.
- **The Hollow Collapse** (the floor breaking) is a real change of arena, and worth a proposal.
- **Cut:** the rite after every move, the fixed beams, and lanes too high to matter.
- **New, from [STORY](../../design/STORY.md#the-finale):** she pleads as she fights, and the countersigned testimony frees her in mid-fight.
