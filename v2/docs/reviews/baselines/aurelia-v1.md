# Aurelia · V1 baseline

**Recorded late.** M4-BUILD (4.5d) and PORTING ask for the V1 trace before the port. It was taken in the wing review on 2026-12-14, after V2 Aurelia was built and approved. The V1 source (`src/game/bosses/`) has not changed since `538773c`, so the trace is the one an early run would have given. It did not shape the V2 fight, which follows the BOSSES redesign the owner approved in 4.5d, as Malakor's did.

## How it was traced

- **Script.** [`tools/trace-v1-aurelia.mjs`](../../../tools/trace-v1-aurelia.mjs), Malakor's tool with her class, runs the unchanged V1 boss (`src/game/bosses/aurelia.js` at `538773c`) in Node at 60 Hz. Run `node v2/tools/trace-v1-aurelia.mjs` from the repository root.
- **Arena.** The V1 non-final arena: 384 × 128 px, left wall at x 984, floor at y 216.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316.
- **Phases.** Phase one runs one full cycle. HP is then set to half during a recovery, and phase two runs one full cycle.
- **Output.** [`aurelia-v1.json`](aurelia-v1.json): for every move its tell, active and recovery lengths, first and last active ticks, hazard IDs, reach (arena-local box: left, rise, right, top) and each contact tick.

## What V1 Aurelia does

Tells and recoveries are the effective values: V1 takes the larger of the move's and the rite's.

| Move | Tell | Active | Recovery | Reach (arena px) | What it is |
| --- | --- | --- | --- | --- | --- |
| Dive | 30 | 12 | 48 | 20 wide, full height, at the player's x | She drops on a chalk footprint |
| Quill | 30 | 24 | 48 | Three feathers in lanes 8, 62 and 92 px high | Feathers cross the arena |
| Light-Spear Volley | 38 | 48 | 48 | Three spears at the player's x, falling | Three volleys of three |
| Antiphon (phase two) | 36 | 32 | 48 | Two 32 px floor strips, 10 high | Two strips under the player, one after the other |
| Afterimage Dive (phase two) | 30 | 12 | 48 | As the Dive, at her last dive's target | |
| Mirage (phase two) | 38 | 24 | 48 | Two 24 px columns | Her and a false seraph strike in turn |
| Pride's rite (after every move) | 26 | 78 | 48 | Most of the arena, 12–109 high | Arena-wide hazard |

- **HP:** 138; she can be hit only in recovery or stagger.
- **Phase two** starts at 50% HP.
- **Contacts** on a player standing still: 22, 22 and 29 at the three spots.

## Against V2

| V1 | V2 |
| --- | --- |
| Dive, Afterimage Dive | Cantor's Dive (after a Hymn left unanswered, at a distant Vessel, or after a Descent), and the Descent across the whole belfry |
| Quill | The Wingbeat's gust along a lane |
| Light-Spear Volley, Mirage | Cut: the Hymn of Precedence and the Bell Reply teach the ledges instead |
| Antiphon (floor strips) | The Bell Reply strikes half a ledge |
| Pride's rite after every move | Gone. The Hymn is her answerable signature |
| Hit only in recovery | Cut at any time after the reveal |
