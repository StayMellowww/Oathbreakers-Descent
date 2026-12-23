# The Vault, Spire and Cloister rebuilt (2026-12-23)

After the Quarry ([QUARRY-REBUILD](QUARRY-REBUILD.md)), the owner said to go on with the other three plain wings. Each gets one machine of its own, met on the way to its Keeper. The machines are plain for now, to be painted after the owner has played them.

**Thorns make the machines matter** (owner, 2026-12-23: "add either more enemies, spikes, or some hazard that makes player utilize the machines/bells/etc"). The machines are now on the required routes, and the climbs that went round them are gone. A fall into thorns costs one Ward and puts the Vessel back on the last firm ground; just after a blow it costs nothing more. The Quarry's slag already does this.

| Room | Under or round the machine |
| --- | --- |
| Counting Hall | Thorns at the dais's foot; the Brass Bailiff below the rest |
| Balance Bridge | Thorns over the whole chasm |
| Hoard Descent | Thorns over the coin slope; a belt of them round the hoard, so only the gold lifts pass it |
| Pilgrim Landing, Bell Shaft | Thorns under the bells; the bracket that skipped the ladder is gone |
| Sundial Court | Thorns under the cloister wall; the Custodian below the rest |
| Counterweight Stair | No thorns (the stone flight is under the steps), but the bracket that skipped them is gone |
| Sleeping Gallery | Thorns over the fallen floor |

The shrines of the Balance Bridge and the Sleeping Gallery moved to the far side of their crossings, so a retry never makes them again. A retry of Midas-Vane still crosses the Hoard Descent's scale.

| Wing | Machine | Rooms |
| --- | --- | --- |
| Vault (Greed) | **Scales**: two pans on one beam. The pan stood on sinks at half a pixel a tick as the other rises; left alone it comes level. **Gold lifts**: strike the sack, ride up; it comes down by itself | Counting Hall (tally stack, clerks' gallery, scale to the dais), Balance Bridge (the break widened from 40 to 200 px, the great balance is the way over), Hoard Descent (a scale to the assessors' walk; a lift each side of the hoard) |
| Spire (Pride) | **Bells** that swing: stand on the shoulder, or pogo off it | Pilgrim Landing (two over the fallen span), Bell Shaft (a four-bell ladder, the way up) |
| Cloister (Sloth) | **Clockwork steps**: a stride a beat, a wait, then a rewind in one run | Sundial Court (over the Custodian's head), Counterweight Stair (up from the weights' landing), Sleeping Gallery (over the fallen floor) |

New enemies: a Coin Scarab on the clerks' gallery; a Choir Sentinel on the pilgrim floor; a Bell Moth in the archive. The Cloister gets none: every open floor there is within reach of an arrival, a climb or the shrine.

No new enemy stands between a shrine and its Keeper, so a retry stays short. (The first try put two there; the verifier's retry check caught it.)

Code: `src/game/decks.js` (movement), `src/game/quarry-machines.js` (drawing), `tools/machine-moves.mjs` (how the test player uses them).
