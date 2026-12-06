# Malakor · V1 baseline

The owner started this on 2026-12-06. They also decided the bosses need a heavy rework: "Bosses in the game should be formidable, but not just tanks you have to guess attacks on." So this trace is a record of what V1 did and why it felt clunky. It is not a timing target for V2. The rework is proposed in [BOSSES](../../design/BOSSES.md).

## How it was traced

- **Script.** [`tools/trace-v1-malakor.mjs`](../../../tools/trace-v1-malakor.mjs) runs the unchanged V1 boss code (`src/game/bosses/malakor.js` at `538773c`) in Node at 60 Hz.
- **Arena.** The V1 Wrath arena is 384 × 128 px, with its left wall at x 984 and the floor at y 216.
- **Player.** A V1-sized player (10 × 20) stands still with no input, at arena x 56, 192 and 316.
- **Phases.** Phase one runs one full cycle. HP is then set to half during a recovery, and phase two runs one full cycle.
- **Output.** [`malakor-v1.json`](malakor-v1.json) records, for every move: the tell, the active and recovery lengths, the first and last active ticks, hazard IDs, reach (arena-local box: left, rise, right, top), and each contact tick.
- **Repeatability.** Two runs gave byte-identical files.

V1 has no player replay harness for bosses, so the "avoidance" and "deliberate hit" replays in PORTING are not possible without porting V1's player loop. Since the fight is being redesigned, that work was skipped.

## What V1 Malakor does

Tells and recoveries are the effective values: V1 takes the larger of the move's and the rite's (`baseBoss.js:201, 204`), so the Hook's own 26-tick tell plays as 30. Distances are V1 px (V2 would scale them ×4/3).

| Move | Tell | Active | Recovery | Reach (arena px) | What it is |
| --- | --- | --- | --- | --- | --- |
| Hook | 30 | 10 | 54 | 58 in front, 16–24 high | A chain thrust toward the player. Phase two adds a reversed hook behind him. |
| Stamp | 32 | 24 | 54 | Waves 72 px each way, 6 high | Two floor waves from his feet. |
| Censer Slam | 42 | 24 | 54 | Impact 42 wide at the player; waves to the walls; three molten pools for 150 ticks | Targets the player's x. |
| Furnace (phase two) | 40 | 24 | 54 | Two of four floor bays, 40 wide | Bays chosen from the player's position. |
| Spilling Slag (rite, after every move) | 30 | 72 | 54 | Four columns across the arena, up to 52 high, alternating every 24 ticks | Arena-wide hazard. |

- **HP and damage.** 150 HP; the Oathblade does 20 a hit, minus 2 per Relic given. That is 8–9 sword hits.
- **Phase two** starts at 50% HP.
- **Size and position.** The body is 66 × 111 V1 px. He stands at x 260 and never moves.

## Why it felt clunky (measured)

- **He can only be hurt during recovery.** `canTakeHit` is true only in `recovery` or `staggered`. Hits during a tell or attack do nothing, so the fight is wait, dodge, then hit inside a 54-tick window. That is the "tank you guess on" feel.
- **He never moves.** `x` changes only in the crowd disengage, a 96 px hop away after 73 ticks of body contact. Position, spacing and getting behind him barely matter.
- **Half the fight is one repeated hazard.** The rite follows every move. In phase one it fills 468 of the 798-tick cycle (59%), and it is the same pattern every time.
- **Every recovery is 54 ticks.** The rite's recovery and tell override each move's own values (`max(rite, move)`). A quick hook and a heavy slam leave the same opening, so nothing teaches the player when to strike.
- **The order is fixed and doesn't react.** Moves loop in list order whatever the player does. There is no choice based on distance and no answer to a player behind him or above him.
- **The tells are abstract.** Each tell is a coloured floor box with a caption ("Chain straightens", "Grate hisses"). They are not body poses, so the player reads overlays, not the boss.
- **Phase two adds little.** It is the same moves plus Furnace, with no new behaviour, speed or arena change. The cycle grows from 798 to 1,326 ticks.
- **Contacts by standing place.** A player standing still is hit by 17, 10 and 22 hazards at x 56, 192 and 316. Every spot is unsafe at some point, but nothing tells the player what to do, so standing in the middle is the best plan.

## What to keep

- His kit: chain, stamp shockwaves, censer and molten pools, and furnace grates. The owner's notes add a chain-sweep and an anvil slam that sends a shockwave both ways.
- The weapon-tip pogo anchor (`weaponAnchor`) on the hook and the censer impact. It is the seed of "pogo off the attack".
- Molten pools that linger. They are a good arena-control idea once they are telegraphed by the body, not by boxes.

## Critic round (trace and BOSSES proposal)

An independent reviewer checked both docs against the V1 and V2 source and re-ran the trace (same hash). The V1 claims held.

| Finding | Severity | Action |
| --- | --- | --- |
| The pogo has no downward reach; it triggers only when the feet cross a target's top, so a 48 px charge can't be pogoed from a 43 px jump | must-fix | The charge pose is 36 px tall |
| The charge had no speed, impact box or safe wall height | must-fix | 4 px a tick, a 48 px impact box, feet at least 48 px up the wall |
| Slam, sweep, Back-Hack and shockwaves had no reach, speed or target timing | must-fix | A reach column was added; the slam targets the Vessel at the start of its tell |
| No boss HP, and nothing about zero-Relic damage | must-fix | 470 HP: 26 hits at the Wrath wing, 79 at zero Relics, with the curve flagged for tuning |
| The pogo bounce is 30.5 px, not 32 | should-fix | Corrected |
| Getting behind him was barely possible | should-fix | Ways past him are listed (over the charge, under the leap, during the stun) |
| The stagger (8 hits in 3 s) didn't fit the 90-tick stun | should-fix | 5 hits in 2 s; the stun is 100 ticks |
| The base dash has no invulnerability | should-fix | Every "dash through" claim was removed |
| New room names were not on WORLD's route | should-fix | WORLD's rooms are used; the rest station and antechamber sit in the Offering Floor |
| Teaching rooms leaned on Milestone 4 enemies | should-fix | A rolling slag cart teaches the pogo-charge in Milestone 3 |
| Syrinx's duel, bow, then pair, and a triple leap, were close to Hollow Knight | should-fix | Syrinx's reflections now split off on the Vessel's clean hits; the Brand Leap is two slams that leave erupting sigils |
| The rite's `max()` applies to tells too; V1 px weren't labelled | nit | Noted |
| Runback rule overstated as Hollow Knight's | nit | Called our rule |
| "Ward" not defined | nit | Linked to STORY |
