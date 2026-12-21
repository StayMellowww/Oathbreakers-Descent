# Review: the Osseous Maw's altar, claim, Confession and forging (4.10e, 2026-12-21)

Step 4.10e of [M4-BUILD](../design/M4-BUILD.md). It follows the approved patterns of the earlier wings ([4.9e](m04-sanctum-rewards.md)). Only what differs is recorded here. The pictures are in `docs/reviews/m04/maw/rewards/` ([overview](m04/maw/rewards/overview.png)).

**The owner approved 4.10e (2026-12-21),** the nine-blow rule included.

## What was built

**The altar.** It stands in the Undercroft (x 562, feet 288), carved with a chalice. Any Relic opens any arch. The balustrade beside it now starts at x 586.

**The claim.**
- Everything Vorag swallowed goes back up him in four gulps, seen as light under his hide, and runs out of his mouth to the Vessel. It follows the floor and the water, and leaps round the lip of a ledge to a Vessel standing on one.
- He lies still a moment. Then his jaw opens once more, for a small tin token: his Remembrance, the Supper Token.
- His mouth shuts for good and he goes grey. The hall never seals again.

**The Confession.** Brann's Count (C3) is behind a carved saint at the dry end of the Low Channel (x 550). It takes no Relics. The ceiling there was raised three tiles to make room.

**The forging.** Cassian forges the Supper Token into the Lamprey Greatsword, or burns it for an Ember. The sword is a slab of eel with hooked teeth down its cut and a round mouth for a point.

**Changed from V1: the bite must be fed.**
- In V1 every bite gave back a Ward. A test player that only ran in, cut and bit when hurt then beat Malakor, Midas, Obediah and Ignis in all 24 fights each, and Syrinx in 21.
- Now nine blows that land fill the groove along the blade. The mouth lights, a ring closes on the Vessel's hand, and the next bite gives back one Ward and empties it. Being struck spills it, and a door empties it. The weapon's card says so, but for the door.
- Tested with careless players at five hopping rhythms, 40 fights a Keeper, wearing no Relics:

| Wins in 40 | Malakor | Aurelia | Midas | Obediah | Syrinx | Ignis | Vorag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Never healing | 0 | 0 | 7 | 0 | 0 | 1 | 0 |
| The bite | 1 | 0 | 11 | 0 | 0 | 5 | 0 |
| Focus, with the same sword | 1 | 3 | 38 | 38 | 1 | 30 | 13 |

- So the bite never wins careless play more than the healing every Vessel already has.
- **For the Maw wing review: the Greatsword with Focus is strong in careless hands.** With the Oathblade the same Focus player wins 1 of 40 against Obediah, 19 against Midas and 7 against Ignis. Giving the Greatsword the Oathblade's Soul and power still leaves 32, 32 and 14, so most of the difference is its reach, arc and timing. Its numbers are V1's and are not changed here.
- **A question for the owner:** nine blows also earn enough Soul for four Focuses. The bite's merit is that it heals in mid-fight without standing still. Is that enough for the sword's special trait?
- Damage, reach, speed and Soul are V1's, unchanged. The bite now moves with the Vessel while it strikes; V1's stayed where it began.

**Changed in shared or approved work:**
- The light each Sin throws on the Vessel now fades over ten ticks at the end of every Keeper's claim. It used to cut off in one.
- Upward swings of this sword wind up from over the shoulder.

**Where things live.** Art: `src/game/gluttony-art.js` and the claim section of `vorag-art.js`. Wiring: `altar-art.js`, `forge-art.js`, `vessel-rig.js` (`greatswordStrike`, `lampreyThrust`), `greybox-art.js`, `armory.js`, `player.js`, `rooms.js`.

## Checked

**Every section of the full verifier passes on the final source** (93 sections, run in parallel on a frozen copy, its hash checked before and after). It now runs `tools/gluttony-routes.mjs`, which checks:
- **The altar:** as in the other wings, and that paying it does not pay Sloth's altar in the same room.
- **The claim, from 62 endings:** the Vessel on both banks, both ledges and in the pool, running for the door, in his mouth and dying to the last blow; Vorag in thirteen states, on each side; R in the story and in practice. The token leaves him at tick 99 of 150 at the latest.
- **The Confession:** reached with no Relics once the lever is pulled, saved as it is found, read, and presented to Roland.
- **The forge:** only the Supper Token is spent; Cassian's lines; the Ember gives Soul and no sword.
- **The Greatsword:** the blow (32) lands once on its arc at both facings and overhead; the bite (22) strikes only where it is drawn. Nine blows fill the groove, a pogo included, and one swing through two foes counts once. A miss or another weapon fills nothing. A Ward comes only from a full groove; a blow that lands on the Vessel spills it and a parry does not.
- **Careless play:** the table above, run again each time.
- **What is drawn:** four gulps, then the token, face on, from his mouth to the Vessel, never through a floor or a ledge; him grey and shut after; the sword in its blow on each tick, held through the whole bite, falling or walking; the groove lit as far as it is filled; the ring, glint and spill.
- **One story run:** Gluttony's altar, the Maw, the live fight, the claim, the Door and home, with 49 checkpoints, 144.9 s and no deaths.

**The checks were tested by breaking the game.** In scratch copies, 34 features were broken one at a time, and every break is caught. The lunge streaks and the spittle on the bite are not proved.

**Frame time** (Chrome, 600 frames): the claim's CPU p95 was 4.3 ms in one run and 6.3 and 6.5 ms in two later ones, when the machine was slower. Ignis's approved claim read 6.2 ms in the same minutes, so the two cost about the same. **All of these are over the 4 ms budget**, which goes to the wing review. GPU p99 was 3.7 ms at most. There are one or two slow frames (49 to 67 ms) as the Remembrance's title first appears, as in every claim.

**Not checked:** how the sword feels in a person's hands, and slower hardware. The claim uses the shared claim sound, the sword the shared blade cue, and the Ward and the ninth blow have no sound; sounds belong to 4.10f.

## Critics

Three rounds by one independent critic.

**Round 1** ([report](m04/maw/rewards/critic-1.md)) found two Musts, both fixed.
- The proof of the first bite rule (a seven-second wait) never held the Greatsword, and the rule failed once it did. It was replaced by the groove.
- A bite in the air left the sword hanging behind.
- Its seven Shoulds are fixed. The main ones: the bite did not read as a mouth, the upward swing had no wind-up, the token was not last out of him, the stream passed through the ledge, and proofs passed with features broken.

**Round 2** ([report](m04/maw/rewards/critic-2.md)) found one Must: a Vessel that only hops and cuts still won through the bite. Being struck now spills the groove. Its Should, missing proofs, is fixed but for the lunge streaks and spittle.

**Round 3** ([report](m04/maw/rewards/critic-3.md)) found no Must and called it ready for the owner. Its three Shoulds are fixed: a wrong reason in this review, the spill hidden by the Vessel's blinking, and a missing picture. **No critic has seen those last fixes.**

**Left as it is (Could):**
- Beside a wall the sword is drawn over the masonry; the blow passes through too.
- On the floor the blade stops for the last two ticks of its blow.
- In the pool, his last line covers part of the stream.
- Drowning empties the groove with nothing drawn.
