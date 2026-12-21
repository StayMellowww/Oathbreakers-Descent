# Vorag · critic round 2

**Verdict: Not ready.** It is close. Most round 1 findings are fixed, and I found no new way to cheese him. Two faults remain, both in the dry hall and both plain to see. At the end of a dry Bite he sinks through stone and pops back whole. During a dry Lash his whole body is on screen but cannot be cut.

## Round 1 findings

My player is a fixed-rule simulation: 36 runs per place, three Wards, no healing.

| # | Finding | Now |
|---|---|---|
| 1 | Lip pays as well as far | **Fixed.** Lip averages 62.8 s, mid 54.8 s, far 51.6 s. |
| 2 | Pool skips him | **Mostly fixed.** Averages 95.5 s, 32 of 36 won. It is now the slowest place, but 27 of 36 runs still lost no Ward. |
| 3 | Dry Lash tail in front of his face | **Fixed in the picture.** It created Must 2. |
| 4 | Slide, reveal and lash end in one tick | **Fixed when wet, broken when dry** (Must 1). |
| 5 | Tail flashes full length | **Fixed.** It grows from `lash` 0. |
| 6 | Rising unfair at walls | **Fixed.** Latest walk is tick 18 at all eight spots tested, walls included. Latest dash is tick 26 or later. |
| 7 | Phase one is only Bite and Lash | **Partly.** It now runs `BLBLrLBLB`: one Retch, then the same alternation. |
| 8 | Head hidden after pool Rising | **Fixed.** |
| 9 | Pool Retch pose floats | **Fixed.** One new slip when staggered (Could 1). |
| 10 | Stagger and death snap | **Fixed** in the cases I filmed. |
| 11 | Head not cuttable where drawn | **Fixed.** A slash lands from x174; it was x194. |
| 12 | Never bites past 128 px | **Partly.** He bites, but cannot reach (Should 2). |
| 13 | Draught swallows in the air | **Fixed in code** (`feet > 270`). Not re-run. |
| 14 | Dry hall pay uneven | **Better.** 300–460 damage in 544–613 ticks; it was 240–400 in 408–633. |
| 15 | Equal strandings | **Fixed.** Length now follows reach. |
| 16 | Draught mouth not widest | **Fixed.** |
| 17 | Tail tell dim | **Better.** The pale rim reads. I did not re-measure brightness. |
| 18 | Tide tail beat small | **Better** in the lit still. |

The wake is now clipped to the pool and the tail tip tapers. The struggle while stranded is still weak (Could 2).

## Must

**1. In the dry hall he sinks into solid stone, then pops back whole.**
- Scene: phase two, dry, Bite at a Vessel at x170, `slide` 8 to 15.
- The drawn body shrinks from 4,333 px at tick 8 to 323 at tick 14 and 36 at tick 15. On the next tick, `lie` 0, it is 6,281 px.
- He goes down through the bare bed. The empty pool shows for a moment, then all of him is there.
- Cause: the `slide` case in `voragPose` always lowers him by 46 px. That is right for water only.
- Fix: when `isDry(a)`, do not lower him. Blend from the stranded pose to the `lie` pose over the 16 ticks, and move the origin from the lip to `wx`. The blend you made for kneel should do it.
- Add a proof: while the hall is dry, his drawn area never falls below about half between two ticks.

**2. During a dry Lash his body is drawn in full but cannot be cut.**
- He is drawn from x222 to x382. His only hurt box is the tail: x235–251 in the tell, x146–236 in the lash and after it.
- I put the Vessel in the dry pool at x250, 270, 300, 330 and 350 and cut once in each state. Every cut did 0 damage in `lashTell`, `lash` and `lashed`. In `lie`, the same cut does 20 at x250, 270 and 300.
- This lasts the whole move, over two seconds. It is also the phase that tells the player to come in and cut him.
- In round 1 this was hidden by the wrong pose. Turning him round has made it obvious.
- Fix: in a dry `lashTell`, `lash` and `lashed`, set `a.head` to his body, about x240–350, from y270 to the bed. It is strikable only and does no harm, so the lash itself does not change.
- That may make the dry hall pay more. Re-run the greedy proof, and trim HP or dry time if needed.

## Should

**1. Half damage is fair, but half hidden.**
- It is fair because it mostly touches players who hug the water. The lip player made 16 half cuts out of 75. The mid and far players made none.
- There is a cue: a dull flash (`DULL`, vorag-art.js:9). It is weak. It is close to his lit hide (0.36 against 0.30), and darker than his rim (0.47) and lit stones (0.56). Those parts dim instead of flashing.
- The sound, hit-stop and shake are the same as a full cut (player.js:101–110).
- Fix: play a duller cue when `target.hide < 1`, with a shorter hit-stop. Add two or three grey chips at the point of contact. Keep the white flash for full cuts only.

**2. Past about 130 px his Bite cannot hit, and still pays the most.**
- A Vessel standing still at 140, 150, 170 and 180 px is not hurt. At 132 and nearer it is.
- Every one of those bites still gives the longest stranding, 143 ticks.
- It is not the fastest way to win: 55–65 s, against 51–56 s for far. But the main attack asks nothing of a player who stands there.
- Fix: when the Vessel is beyond his reach, cap the stranding at about 100 ticks. Or pick Rising more often there once phase two starts.

**3. Phase one is still a strict alternation on the bank.**
- Homes 60, 112 and 150 all open `BLBLrLBLB`. Home 8 opens `BLBLrLBLBr`.
- Fix: allow one repeat of Bite or Lash, by the fight's own seed. Or let the first Retch come on move 3 or 4 instead of always move 5.

**4. The fight may still be short.**
- My player clears in 48–68 s from the mid and far bank. The design asks for 95–115 s for a practised person.
- My player reacts in 10 to 18 ticks and wastes nothing, so a person will be slower. The 45 s floor in the proof does not show the target is met.
- Fix: time two or three real clears before changing HP.

## Could

1. **Pool stagger slides him back.** Staggered during a pool Retch, his hindquarters jump onto the west bank for a few ticks (`kneel` 1 to 4), then he slides forward again. The kneel blend starts from the wrong origin. Start it from `a.cx`, as the death blend does.
2. **The struggle is still small.** From `stranded` 3 to 107 the outline barely changes. One clear heave every 30 ticks or so, with a foreleg scraping, would sell it better than constant small motion.
3. **The tail kill has an empty beat.** Killed in `lashed`, nothing is drawn around `defeated` 10. Then the body comes up. A wake or bubbles there would join the two.

## What holds up

- **Pogo loops:** none pay. In one long stranding, pogo did 80 damage and slashing did 160. Whole fights by pogo took 148–174 s from the bank. From the lip my player was still at 900 HP after 264 s.
- **Ledge play:** staying on a ledge for 60 s brings only Retch, 23 times. It can be dodged without loss, but he takes no damage either. Dropping for the cough pays at most 60. A full loop from the east ledge had not won after 230 s and had lost 8 Wards.
- **Other bosses:** `hide` and `head` are safe. No other actor sets either name, `hide` defaults to 1, and a missing `head` is skipped. This is from reading and searching the code.
- **No chained hits:** 174 staged first hits, and none led to a second within 4 s.
- **Lash:** one jump clears it with a window of 22 to 29 ticks in both phases, at every place tested.
- **Dry deaths:** killed in a dry slide or dry lashed state, he falls and the doors open.
- **Random play:** 40 fights gave no softlock, no bad number and no Vessel outside the walls.
- **Art:** the wet Bite, pool Rising, wet Lash and breach death all read well now.

## Not checked

- Sound by ear, the game in a browser, and real frame times.
- The full proof suite. I read `voragGreedy` but did not run it as part of the checks. I did not read `vorag-traces.mjs`.
- The west ledge loop. My random search never found the climb, so only the east ledge was looped.
- Other weapons, techniques and Relics against the half damage.
- Other bosses' own proofs after the shared change.
- Three of 36 runs that ignored Bites past 140 px did not finish in time. I took that as my player's fault and did not trace it.

I changed nothing in the repository.
