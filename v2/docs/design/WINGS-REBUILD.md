# The Vault, Spire and Cloister rebuilt (2026-12-23)

After the Quarry ([QUARRY-REBUILD](QUARRY-REBUILD.md)), the owner said to go on with the other three plain wings. Each gets one machine of its own, met on the way to its Keeper. The machines are painted (2026-12-23; [Quarry and scales](../reviews/m05/wings/machines-1.png), [bells and clockwork](../reviews/m05/wings/machines-2.png), [gold lifts](../reviews/m05/wings/machines-3.png)): the paint is fixed to each machine, so a changed speed or place costs no art.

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

## Paint, sound and speed (2026-12-23)

- **What the paint tells the player:** a clockwork step's studs light one a beat, then go out one by one while it waits; the last one dark means it is about to rewind. A scale's needle leans with its beam. A struck sack hangs slack until the lift is ready again. The hammer's face whitens before it falls.
- **Every walkable top is one pale lip, exactly as wide as the deck.** Movement and hit areas are unchanged.
- **Sounds, made in code:** each bell rings a cast bell's partials, neighbours a minor third apart; the clockwork's tick climbs with each beat and its last stride rings; carts, hoists, gold, thorns and the hammer have their own. The drop-hammer shared the name `hammer` with Cassian's forge and played his clang; it is now `drop-hammer`.
- **Frame time** (RTX 4070 Ti, 300 frames in each of eight rooms, `capture.mjs --profile-scene quarry-cart` and the rest of `WINGS` in `tools/verification.js`): no frame of 25 ms or longer; CPU 95th percentile 2.7 ms at most, GPU 6.7 ms. Not measured on a modest laptop.
