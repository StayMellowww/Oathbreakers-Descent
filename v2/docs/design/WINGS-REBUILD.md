# The Vault, Spire and Cloister rebuilt (2026-12-23)

After the Quarry ([QUARRY-REBUILD](QUARRY-REBUILD.md)), the owner said to go on with the other three plain wings. Each gets one machine of its own, met on the way to its Keeper. The machines are plain for now, to be painted after the owner has played them.

None of these machines is on a required route: every gap has a floor below it and named wall climbs out, and missing a machine costs no Ward. Doors, shrines, Confessions, saves, stories and the Keepers' arenas are unchanged.

| Wing | Machine | Rooms |
| --- | --- | --- |
| Vault (Greed) | **Scales**: two pans on one beam. The pan stood on sinks at half a pixel a tick as the other rises; left alone it comes level. **Gold lifts**: strike the sack, ride up; it comes down by itself | Counting Hall (tally stack, clerks' gallery, scale to the dais), Balance Bridge (the break widened from 40 to 200 px, the great balance is the way over), Hoard Descent (a scale to the assessors' walk; a lift each side of the hoard) |
| Spire (Pride) | **Bells** that swing: stand on the shoulder, or pogo off it | Pilgrim Landing (two over the fallen span), Bell Shaft (a four-bell ladder, a second way up) |
| Cloister (Sloth) | **Clockwork steps**: a stride a beat, a wait, then a rewind in one run | Sundial Court (over the Custodian's head), Counterweight Stair (up from the weights' landing), Sleeping Gallery (over the fallen floor) |

New enemies: a Coin Scarab on the clerks' gallery; a Choir Sentinel on the pilgrim floor; a Bell Moth in the archive. The Cloister gets none: every open floor there is within reach of an arrival, a climb or the shrine.

No new enemy stands between a shrine and its Keeper, so a retry stays short. (The first try put two there; the verifier's retry check caught it.)

Code: `src/game/decks.js` (movement), `src/game/quarry-machines.js` (drawing), `tools/machine-moves.mjs` (how the test player uses them).
