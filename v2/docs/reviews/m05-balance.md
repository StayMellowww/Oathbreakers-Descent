# Milestone 5.1 · Balance, and Roland's countersignature

**Approved by the owner (2026-12-22)**, with a weapon review to follow (5.4b). The rule picked: Focus waits 90 ticks after a blow, and the Twin-Spear hits softer.

## Focus and the Twin-Spear

- **Why careless play won.** After a blow nothing hurts the Vessel for 66 ticks, and a Ward took 56 of them from the stagger on. So being struck bought a free heal. The Twin-Spear won without healing at all (60 of 140).
- **Focus** cannot begin until 90 ticks after a blow (`FOCUS` in `player.js`). Held through the wait, it begins by itself. Its price stays 18 Soul.
- **Twin-Spear:** its thrust deals 16, not 21, and the shadow after it 7, not 13. The downward stab in the air uses the same number, so it is softer too; the trial had left that at 21. Its technique still deals 20.

- **In the air (owner, 2026-12-22):** the Vessel hangs still while it heals, once until it lands. Moving, jumping, letting go or being struck breaks it. It has its own pose (`focusAir`).

Careless wins of 140 (seven Keepers, 20 fights each, no Relics; `node v2/tools/balance.mjs`, [numbers](m05-balance.json)):

| Weapon | Before | Now, on the ground only | **Now** |
| --- | --- | --- | --- |
| Oathblade | 8 | 3 | **3** |
| Chain-Whip | 22 | 13 | **10** |
| Wing-Blades | 1 | 0 | **0** |
| Greatsword | 37 | 10 | **13** |
| Bell-Staff | 41 | 27 | **21** |
| Chakram | 21 | 10 | **8** |
| Twin-Spear | 86 | 55 | **58** |
| Scythe | 41 | 19 | **21** |

- **A correction.** The owner chose from numbers that were too low. That careless player stood idle, cutting nothing, whenever it wanted Focus and could not begin. It showed trial B at 13 with the Greatsword and 29 with the Twin-Spear, against 65 and 93 before. This table's player goes on cutting. The rule still helps every weapon, but less with the Twin-Spear than was said.
- **Tried with the corrected player:** a wait of 120 gives the Twin-Spear 50 and one of 150 gives 46; a thrust of 13 and a shadow of 5 give 54. Neither number mends it.
- **Tried and dropped:** losing Soul with each Ward, and 6 Soul a Greatsword blow instead of 9. Both were judged with the earlier player.
- **One check changed.** The Greatsword's bite was held to no more careless wins than Focus. Against Ignis Focus now wins almost none, so that comparison is gone; the bite's fixed limit stays. The bite is unchanged.

## The countersignature

Roland's `ROLAND_COUNTERSIGN` was written but never shown. He now says it after the seventh page, whichever it is. The test presents all seven in three orders, with and without a reload between pages.

## The verifier

Its sections now run in worker threads, and each practised clear is its own job (`seeded.mjs`). `--serial` runs them in order; `--times` prints the slowest. On the same code, run side by side, the two ways gave byte-identical results and logs (2026-12-22): about 25 minutes in order, about 5 in parallel. New: Focus's wait, and careless play with each of the eight weapons.

## Limits

- **Corrected by [5.4b](m05-weapons.md):** this player strikes from 30 px with every weapon, which flatters the long ones and starves the short.

- The careless player is a script. No careful player has been measured with the wait.
- The Twin-Spear still beats Midas-Vane in 20 careless fights of 20, Malakor in 19 and Obediah in 14.
- Nothing on screen shows that Focus is waiting.
