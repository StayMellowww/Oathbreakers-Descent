# 5.4c: the finale in grey

**Approved for the time being by the owner (2026-12-22), not yet played by hand.** Ask again about its feel before 5.8 paints it.

The Ascent, the Archbishop's stages and the climb, playable in plain shapes with no boss and no art ([ARCHBISHOP](../design/ARCHBISHOP.md)). Built to be judged by hand before anything is painted. Rules in `src/game/ascent.js`, drawing in `src/game/ascent-art.js`. [Pictures](m05/ascent/grey.png).

**Practice only.** The story has no way in until Vespera's fight exists, and a save that stands in these rooms is refused.

## To play
- `?room=ascent`: from three Wards and no Relics to the shrine, then his stage.
- `?room=last-stage`: the broad stage, both sides open (phases 1–3).
- `?room=last-climb`: the six platforms (phase 4), the climb (5) and the two at the top (6).

## The Ascent
| Stretch | What it asks |
| --- | --- |
| Lantern | Gold stones that are there only within its light |
| Wings | Gaps that the first jump cannot cross |
| Veil | Two curtains of light; only a shadow dash passes. One is taken in the air |
| Aegis | A low passage with a blade thrown along it, to be turned aside |
| Censer, Chalice, Crown | A platform with two shapes on it (borrowed grey walkers) |
| The last rise | Stones on a beat, 100 ticks there and 60 gone |

Each Relic refills Wards and Soul as it returns. A fall or a curtain costs one Ward and returns the Vessel to its last firm footing, never leaving it without its last Ward. The shapes can kill.

## Proved with the real controller (`tools/ascent-routes.mjs`)
- The whole Ascent in one run, 3 Wards to 8, in 47 s with no stops. That is a machine's time; the plan's guess for a first-time player is 90 s.
- Every gap of the Wings' stretch is beyond the first jump and a dash.
- All six platforms in and out; the climb in 23 s ahead of the void, which rises 36 px a second and always stays at least 40 px under the last footing.
- Dead on his stage: awake at the shrine at 8 Wards, 1.2 s from the stage. The Ascent is not repeated.
- The ordinary rooms' camera still never moves vertically.

## Found and fixed while proving it
- The jump-finder emptied the curtains out of the shared room data, so the first pass through them proved nothing. Each room now has its own; the route passes with them there.
- A curtain returned the Vessel right against the light, where a held stick cost Ward after Ward. It now returns a step back.
- The far shapes in the sky read as ledges. They are upright now.

## Not proved, or not here yet
- How it feels. No one has played it by hand.
- The driver skips the two shapes; they are not fought in the proof.
- A returned Relic is remembered for the visit only: a page reload starts the Ascent again. Saving it comes with the story's way in.
- Two-Ward blows wait for the boss (5.9a). Doors between his stages stand in for the breaks between phases.
