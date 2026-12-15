# Milestone 4.6b · The Vault of Gilded Sorrow rooms

Step 4.6b of [M4-BUILD](../design/M4-BUILD.md). Six rooms and the assay flue, drawn in code from the locked Vault studies (`refs/locked/vault-*.png` and their lock notes). The Brass Bailiff and Coin Scarab (4.6c), Midas-Vane (4.6d), the altar and Odile's Confession (4.6e) come later.

## The rooms

| Room | What is there |
| --- | --- |
| Counting Hall | The way in from Greed's arch in the East Walk. A long counting floor of obsidian desks, small scales, chained ledgers on lecterns and coin heaps, under two chandeliers; two lit lancets, two blinded with tablets of accounts, one great arch broken open onto the drowned treasury. The auditors' dais at the east end (80 px, one wall climb) carries the assay flue's hatch. |
| Balance Bridge | The west abutment with the rest shrine and the Ledger Room's door; a deck on arched spandrels over the chasm, broken under the great balance (a 40 px jump). A fall through the break lands between two piers, and either pier is climbed out (136 px). |
| The Ledger Room | Off the bridge. Ledger presses, the clerk's desk, a press shelf and a reading loft (each one jump), and a broken arch onto the depths. C5 (Odile) goes here in 4.6e. |
| Hoard Descent (top and foot, stacked) | Down from the west ledge over a coin slope, past a toppled column, into the shaft. At the foot a stack of strongboxes is climbed over on either face (288 px) to reach the side landing to the west and the way on to the east; its top is one jump below the shaft's lowest shelf, and three shelves lead back up. |
| The Hoard Chamber | One screen: coin dunes, two brass vault doors, the treasury scale hung from chains with no base plate, three cracks in the vault leaking narrow shafts of gold light, and a ledge on each wall reached from a stepped mound that walks like a stair. Midas-Vane's arena in 4.6d. |

## The assay flue (passage 0-4)

A round iron hatch on the Counting Hall's dais leads to the Assayer's Loft in the Quarry, and back. It is the first passage between two wings.

- **In the story** the Loft's hatch starts barred (an iron bar across it; Up does nothing). Going through from the Vault side unbars it for good. That is saved the moment the Vessel arrives, and it survives a reload. The save gains a `latches` list; saves from before 4.6b load with no passage open, and an unknown passage is refused.
- **Greed's arch** is a paid gate like Pride's: barred in the story until its altar is built (4.6e). Practice opens both.

## Proof (verifier, exit 0)

`tools/vault-routes.mjs` replays the route with the production controller, zero Relics, zero Soul and the Oathblade. It goes from the East Walk's Greed arch through all six rooms and back, and through the flue to the Loft and back: 46 checkpoints and 32 wall kicks, with all 8 named climbs used and no Ward lost. The camera never moves vertically. `vaultRooms()` checks that every door leads back and that the stacked shaft's openings match. `vaultLatch()` proves the story latch above. The Vault art is checked inside the light budget at both ends of each room, worn and stripped.

## Layout changes made while proving it

- **The chasm:** the deck roofed the chasm right up to both abutments, so their faces could not be climbed. Piers either side of the break now carry the climbs out.
- **The strongbox stack** walled off the floor of the shaft's foot. Both faces are named climbs now, and the stack moved 48 px west so the climbs clear the low ceiling.
- **The Hoard Chamber's ledges** first needed 20 wall kicks up the room's walls. They are now reached from a stepped mound in front of each, walked like a stair (your rule), so a plain jump does it.

## Critic rounds

| Round | Verdict | Outcome |
| --- | --- | --- |
| [1](m04/vault/rooms/critic-r1.md) | Pass with fixes | Four Musts: gold cracks that read as lightning, strongbox doors like wardrobes, falls with no source, coin that read as dirt. Shoulds: empty hall, a hollow under the deck, a floating slab, a flat strongbox column, too little foliage and water. |
| [2](m04/vault/rooms/critic-r2.md) | Pass with fixes | One Must: the chamber's gold light still did not read. Shoulds: a stray post, the stack, the Ledger Room with no vista, blank panels. |
| [3](m04/vault/rooms/critic-r3.md) | **Pass, no open Must** | Shoulds: the gold shafts read a little like rope, the blank panels, the hatch hardware too small. |

After round 3 the builder fixed those three Shoulds (softer, widening shafts; tablets of accounts in the blind lancets; hinge straps, a handle and a soot-dark leaf on the hatch). Captures in [r4](m04/vault/rooms/r4/); no critic has seen the last fixes. The critics judged stills, not motion.

**Still open (Could):** water in the hall's west vista; crag feet for the tree and tower seen through the bridge's under-arches; the two lit hall slits are alike. **Left on purpose:** the pale ceiling drips are the shared near-framing of every room in this pipeline, the Spire included.

## Owner's decision

Approved 2026-12-14.

## Captures

[Before (r1)](m04/vault/rooms/r1/sheet.png) · [After (r4)](m04/vault/rooms/r4/sheet.png) · [Last fixes](m04/vault/rooms/r4/final-fixes.png)
