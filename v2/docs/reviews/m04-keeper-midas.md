# Milestone 4.11 · Midas-Vane's new look

## The Treasurer, in the game

**Approved by the owner (2026-12-22).** [Every pose in his hall](m04/keepers/midas/final/poses.png) · [the claim](m04/keepers/midas/final/claim.png) · [spent](m04/keepers/midas/final/spent.png)

Film strips, a frame every four ticks: [Ledger Slam](m04/keepers/midas/final/strip-slam.png) · [in phase two](m04/keepers/midas/final/strip-slam-two.png) · [the Weighing](m04/keepers/midas/final/strip-weigh.png) · [the Audit](m04/keepers/midas/final/strip-audit.png) · [the Collection](m04/keepers/midas/final/strip-collect.png) · [Back Tally](m04/keepers/midas/final/strip-tally.png) · [in phase two](m04/keepers/midas/final/strip-tally-two.png) · [Dividend](m04/keepers/midas/final/strip-dividend.png) · [stagger](m04/keepers/midas/final/strip-kneel.png) · [Insolvent](m04/keepers/midas/final/strip-burst.png) · [fall](m04/keepers/midas/final/strip-fall.png)

**The arms.** The owner saw that an arm seemed to come out of his chest in every option. The near shoulder sat at the front of a body drawn side-on. He now stands three-quarters on, his shoulders are at the two edges of him under the first fall of the cape, and each sleeve leaves from there in every pose. The check below holds the shoulders there on every tick.

**What his hands do.** At rest the ledger hangs shut on its chain from his trailing hand. He lifts the Weighing's pan in his leading hand, writes the Audit with it, and beckons the coins with it. Both hands raise and slam the ledger. The Back Tally swings the ledger out behind him. In phase two he keeps the ledger open ahead of him.

**What moves that did not.** The ledger and the hands are carried from one pose to the next. Only the blows and the Audit's stamp still jump.

**Unchanged:** `midas.js`, which holds his moves, timings, HP and hurt boxes, was not edited.

**Checks.** `midasDrawn` (tools/midas-routes.mjs) draws every tick of every move, facing both ways: numbers finite, nothing under the floor, no vanishing between ticks, shoulders at his edges, no arm overstretched, the slammed ledger on the floor inside its reach, and the body down after the fall. The full verifier passes, all 96 sections.

**Frame time** (p95; budget CPU 4 ms, GPU 10 ms; no slow frames in any run):

| Scene | CPU | GPU |
| --- | --- | --- |
| The old look, fight | 3.0 | 4.3 |
| New, first reading, fight and Collection | 4.2 and 4.1 | 3.0 and 3.3 |
| New, after the fix, fight and Collection | 3.4 and 3.5 | 3.7 and 4.2 |

The first reading was over, so the shared clay now works only on the box the figure fills. The rects drawn for Midas-Vane and Obediah were compared before and after over seven moves and are identical. These are single runs, and the margin is thin.

**Limits.** No independent critic has seen it, and nobody has fought him by hand with the new look. The red robe leaves the lock's ledger-black, as the owner chose.

## The options

The second Keeper of 4.11, after [Obediah](m04-keeper-obediah.md). Four looks are drawn in code and captured in the real Hoard Chamber, each in the same four poses: writing, the Ledger Slam's tell, the Weighing's tell, and staggered. The first row is the present game.

**The owner picked D, the Treasurer (2026-12-21), with one fault to fix: in all four looks an arm seems to come out of his chest.** The near shoulder was set at the front of the body, not at its side. No FAL was spent.

[Compare](m04/keepers/midas/looks/compare.png) · [A](m04/keepers/midas/looks/look-a.png) · [B](m04/keepers/midas/looks/look-b.png) · [C](m04/keepers/midas/looks/look-c.png) · [D](m04/keepers/midas/looks/look-d.png)

| Look | What it is | For | Against |
| --- | --- | --- | --- |
| **A · The Auditor** | The locked reference: a ledger-black robe sewn with coins, a scale for a yoke, gold hands | Truest to the lock | The darkest of the four against a dark wall |
| **B · The Gilded** | The same man, turning to gold from the hem up and from the hands in | Shows his Greed at a glance, and stands out from the wall. The gold could climb higher in phase two | His gold robe is close in colour to the loose coins the player has to watch |
| **C · The Hoarder** | An iron-bound chest strapped to his back, forced open by coins | The plainest picture of hoarding, and the heaviest outline | Busy: the chest and the scale's rear pan crowd each other |
| **D · The Treasurer** | Wine-red vestments, a pale cape edged in gold, a jewelled crown | The strongest colour, and his old office in the Church | Leaves the lock's black robe, and says less about Greed |

**The builder's pick is B.** Parts can be mixed, such as D's cape on B.

**All four share:** a hood with a gold mask in it and a dark cut for the eye, a crown grown from the brow, long gold fingers, a proper scale with chains and heaped pans, and folds in the robe.

**Not done yet:** these are options, not finished art. The raised arm in the Ledger Slam's tell is not joined cleanly at the shoulder, and the crown's tines crowd the scale when he is staggered. Both would be fixed in the chosen look, along with his other poses, movement, the draining after his fall, and frame time. His moves, timings, HP and hurt boxes stay as they are. No critic has seen them.

The code is kept in [prototype](m04/keepers/midas/looks/prototype/); `LOOK` picks the letter. The game does not load it.
