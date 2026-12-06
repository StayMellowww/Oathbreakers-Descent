# Milestone 3 · build order

The owner started Milestone 3 on 2026-12-06. Scope and evidence are [PLAN](../PLAN.md)'s Milestone 3 row; the boss is [BOSSES](BOSSES.md#5--malakor-the-iron-executioner-approved-2026-12-06) §5, the wing route is [WORLD](WORLD.md)'s Iron Cinder-Quarry row. Bosses are redesigned, so "compare Malakor with the V1 trace" means: show what changed against [the baseline](../reviews/baselines/malakor-v1.md) and prove each answer with replays, not match V1 timings.

Steps run in this order. Each one ends with verifier checks; visual steps get two or three critic rounds.

| # | Step | Builds | Needs FAL | Proof |
| --- | --- | --- | --- | --- |
| 3.1 | Saves and the campaign record | `engine/storage.js` (the only persistence boundary), New Game / Continue, overwrite confirmation, checkpoint respawn, a story Vessel (all Relics worn) separate from the practice Vessel (stripped) | no | Save round-trip, corrupt-save fallback to the previous copy, revision check, Continue resumes at the checkpoint |
| 3.2 | Combat foundation | A shared actor module: hurtboxes, contact damage, knockback, Ward loss, death and checkpoint respawn, enemy reset on rest/death/load (WORLD rule) | no | Unit replays: hit, trade, contact, death, respawn |
| 3.3 | Reference studies | Slag Warden, Malakor (turnaround, tell poses), and the four Wrath rooms | yes, estimate below | Candidates, critic pick, locks in `refs/locked/` |
| 3.4 | The Wrath wing rooms | Furnace Walk, Slag Stairs (stacked), the Assayer's Loft, Offering Floor (rest station, antechamber), Cinder-Anvil; quarry stone, iron and slag materials; the return path to the Narthex | no | Zero-Relic route both ways, named wall climbs, captures, critic rounds |
| 3.5 | Wing teachers | Slag Warden, the slag cart, chain drips, the rest station | no | Placement, respawn, each tell and answer replayed |
| 3.6 | Malakor | Phase one, phase two, stagger, the reveal and the kneel; boss framing | maybe (motion clips) | Every move's tell, active and punish windows traced; zero-Relic avoidance and win replays; heaviest-sequence profile |
| 3.7 | Altar, ritual and reward | Relic altar by the Wrath arch, the sacrifice choice and committed ritual, the Remembrance claim (2,500 ms), a Door lock breaking, return to the Ring | no | Paid-gate resume, retry, reload during the claim |
| 3.8 | Forge, Armory and C1 | Cassian's forge (weapon or Ember), Armory equip, Yseld's Tally found behind a saint's face, read in the inventory, presented to Roland | no | Persistence of both forge choices and the first Confession |
| 3.9 | Cues and music | Altar, Keeper, reward and Warden cues; a Malakor theme | yes (music) | Audible check, verifier schedule |
| 3.10 | Review package | Title to persisted victory and back to the Ring; captures, traces, profile | no | The PLAN evidence list |

The Narthex rework (the Ring moves to the Great Door below the lift, an altar by each arch) is done inside 3.4 and 3.7 only as far as the Wrath arch needs; the rest waits for Milestone 4.

## FAL estimate for 3.3 (recheck rates before submitting)

At the rates last verified in 2a ($0.0398 per Nano Banana Edit image, about $0.01 per FLUX.2 Flash Edit image at 1 MP, $0.21 per 5 s Kling clip):

| Subject | Model | Count | Subtotal |
| --- | --- | --- | --- |
| Slag Warden: side view and sweep pose | Nano Banana Edit, from the locked Vessel sheet for scale | 4 | $0.16 |
| Malakor: turnaround and standing body | Nano Banana Edit | 4 | $0.16 |
| Malakor: tell poses (sweep rear-back, slam crouch, charge, kneel) | Nano Banana Edit | 4 | $0.16 |
| Wrath rooms: Furnace Walk, Slag Stairs, Offering Floor, Cinder-Anvil, 3 each | FLUX.2 Flash Edit, from the locked descent concepts | 12 | $0.12 |
| Malakor motion: slam, charge and wall stun (optional) | Kling, 5 s | 3 | $0.63 |
| **Total** | | 27 | **≈ $1.23** ($0.60 without motion) |

Music for 3.9 is estimated separately when that step starts.

**Result (2026-12-06):** approved and run for ≈ $1.18 (a second round of tell poses replaced the third clip). [Review](../reviews/m03-references.md).
