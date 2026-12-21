# Vorag · critic round 3

**Verdict: Ready.** Both Musts are fixed, and I checked each with my own scripts as well as yours. No new fault needs fixing before he is accepted. One small art fault is left, as a Could.

## Round 2 findings

| Finding | Now | Evidence |
|---|---|---|
| Must 1: sinks into stone after a dry Bite | **Fixed** | Drawn area grows steadily from 4,509 px at `slide` 0 to 6,297 at `slide` 15, then 6,281 at `lie` 0. It was 36, then 6,281. |
| Must 2: body not cuttable in a dry Lash | **Fixed** | One cut at x250, 270, 300, 330 and 350 does 20 in `lashTell`, `lash` and `lashed`. All were 0. |
| Should 1: half damage half hidden | **Fixed in code** | A `thud` replaces the clang, hit-stop is 0.6, and grey chips appear at the cut (player.js:108, vorag.js:200, vorag-art.js:282). I have not heard it. |
| Should 2: far Bite pays the most | **Fixed** | Standing still at 140, 150, 170 and 180 px strands him 90 ticks, not 143. Those homes now average 68.8 s, against 54.0 s for far. |
| Should 3: strict order in phase one | **Better** | Retch now comes after 2 to 4 moves: `BLBrLBLBLr`, `BLBrLBrLB`, `BLBrLBLBr`. The first four moves were the same from every bank home I ran. |
| Should 4: fight may be short | **Left to the owner** | Your proof gives a mean of 106.7 s, range 92–123. My faster player takes 51–69 s from mid and far. |
| Could 1: pool stagger slides back | **Fixed** | He goes down where he was. |
| Could 2: weak struggle | **Fixed** | A clear heave lifts his shoulders at about `stranded` 16 and again at 52. |
| Could 3: empty beat in the tail kill | **Fixed** | At least 455 px is drawn on every tick until the body rises. |

## New findings

**Must:** none. **Should:** none.

**Could: an early stagger makes him pop out of the water.**
- If the staggering cut lands in the first ticks of a reared tell, he is still almost all under water. The kneel then starts from the fully risen pose.
- In `biteTell` he goes from 704 px at tick 4 to 4,773 px on the next tick. Retch and Draught do the same. By tick 8 the jump is small.
- It is uncommon but real: 2 of 15 staggers in ten simulated fights, both at `biteTell` 4.
- The same early ticks may have done this in round 2. I had not tested them.
- Fix: start the kneel blend from how far he had risen (`a.wasAt`). Or do not let a stagger trigger before tick 8 of a tell, and hold it until then.

## What holds up

- **Greedy player, 36 runs per place, three Wards:** lip 62.5 s, mid 57.5, far 54.0, past reach 68.8, pool 95.5. All were won except 4 of the 36 pool runs. The lip and the pool still do not pay.
- **Far runs lost one Ward in 19 of 36.** I traced two of them. In both, my player turned back into a Rising it had time to leave. That is my player's fault, not his.
- **Random play:** 40 fights gave no softlock, no bad number and no Vessel outside the walls.
- **No chained hits:** 192 staged first hits, and none led to a second within 4 s.
- **Rising and Lash:** the margins are unchanged. The latest walk is tick 18 everywhere, and the Lash jump window is 22 to 29 ticks.
- **Dry hall pay:** 320–360 damage in 528–544 ticks. The new body box did not make it too rich.
- **Ledges:** still no gain. Staying brings only Retch, and he takes no damage.
- **Other bosses:** the thud and shorter hit-stop apply only when `hide` is below 1. Vorag is the only actor that sets it.
- **Your proofs:** `voragRules`, `voragDrawn`, `voragGreedy`, `voragHiding`, `voragCareless` and `voragPaceChecks` all pass when run on their own.

## Not checked

- Sound by ear, the game in a browser, and real frame times.
- The full proof suite, and other bosses' own proofs after the shared change.
- The grey chips and the dull flash in motion. I read that code but did not film it.
- The west ledge loop, and other weapons, techniques and Relics.
- How long a real person takes. The owner should judge that by playing.

I changed nothing in the repository.
