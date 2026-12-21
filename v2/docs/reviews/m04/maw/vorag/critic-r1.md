# Vorag · critic round 1

**Verdict: Not ready.** His moves are fair, his tells are clear, and he looks like his lock. But the bait does not matter yet. Standing at the lip, or standing in his pool, wins in about half the target time, and standing far back pays no better. Several poses also break: a tail grows out in front of his face, his head vanishes in one opening, and he blinks out of sight after most moves.

All numbers come from my own simulations with the real controller, zero Relics and the Oathblade. My player follows fixed rules, reacts 10–18 ticks late and never looks ahead. Pictures are round 1. Film strips are my own raster of `drawVorag` and `drawVoragEffects`, without the room's lights.

## Must

**1. Choosing the distance does not change the fight.**
- The rules: stand at one place, step out of the mouth, jump the tail, step off the bone marks, walk out of the ring and away from the Draught, and cut whenever he is in reach, tells included.
- From the door, with three Wards and no refills:

| Where it stands | Wins | Time | Wards lost |
| --- | --- | --- | --- |
| At the lip, 4–16 px | 36 of 36 | 43–60 s | 0 to 2, mostly 0 |
| 50–80 px | 36 of 36 | 44–58 s | none |
| 95–124 px | 36 of 36 | 53–60 s | 0, or 1 in three runs |
| **In the pool**, near the middle | 36 of 36 | 58–118 s | **none** |

- Per bite, damage a second is the same at both ends. This is phase one, counting 55 ticks under water: 1.78 cuts a second from 8 px and 1.74 from 112 px. In between it dips to 1.29.
- At the lip his whole 38-tick rise is free cutting. That makes up for the short stranding.
- Far back he also spends turns on the Retch (`V.retch.far` is 70), which slows the player who takes the risk.
- The 103.9 s in the proof comes from a bot held to 2–3 cuts an opening that skips one opening in seven. A player who uses every opening takes half that.
- Changing the stranding alone does not fix it. I tried 10 + 0.85, 4 + 1.1 and 0 + 1.2 × reach. The lip stayed at 45 s.
- **Fix, partly tested:** set `V.retch.far` to about 128, so he always bites where he can. That takes far play from 61 s to 48 s, level with the middle. With a stranding of −20 + 1.2 × reach as well, it is lip 49, middle 49, far 54.
- The lip still needs a cost of its own. For example, a bite at under about 30 px leaves him hardly stranded, or he shoves off the lip when cut twice in his tell. I have not tested these. Retune HP afterwards. Add this player to the proof with a floor on its time.

**2. The pool skips him entirely.**
- `fitting` allows no Bite and no Draught at a Vessel in the pool. A Vessel near the middle gets only Tail Lash and Retch, plus the Rising in phase two.
- It wins every time without a Ward lost, never baits him, never sees the dry hall, and at its best (58 s) is quicker than the design's 95 s.
- The proof's careless `pool` kind misses this, because it only stands and swings on a beat.
- **Fix:** make the pool his. For example, let the Rising fit there in phase one, or shorten the Retch and Lash openings when the Vessel is in the water, so a player is pushed to a bank.

**3. In the dry hall his tail grows out in front of his face.**
- During a dry Tail Lash he lies facing the Vessel, and the tail stands up between his mouth and the bank. His own tail end is still drawn at the other side. So he has two tails, one at his nose (`vorag-art.js`, `beast`, the `lashTell` branch for `!wet`).
- This is the long opening of the fight, and a Lash fell in it in all four fights I traced.
- **Fix:** turn him round for this move, head to the middle and tail to the lip. Or drop the Lash while dry and give him a short arm sweep.

**4. After most moves he vanishes in one tick.**
- `slide` 15 draws his whole head and all his lids above the lip. The next tick, `under` 0, draws only the small lid tips. The silhouette changes by 94%. This happened after every slide in the wet hall.
- The same happens from `reveal` 149 to `under`, and from `lashed` to `under`, where the tail first shrinks to a lump.
- **Fix:** let `slide` end with him sinking. Use the same drop that `sink` has, over the last 6–8 ticks. Sink the tail instead of scaling its length. In the reveal, add about 12 ticks of going down.

## Should

**5. The tail does not fall. It flashes.**
- `lashTell` 33 is upright. `lash` 0 is flat and full length (left edge at x 129). `lash` 1 is short (x 195). Then it grows out again. The second lash does the same at ticks 49–51.
- The cause is that `lashLive` is false on the first tick, so `tailPose` falls through to `flat(all)`.
- The full-length frame is drawn one tick before anything hurts, so it lies to the player.
- **Fix:** draw a falling arc for the last 2–3 ticks of the tell, and use the live length on the first tick.

**6. The Rising is much tighter at a wall.**
- The design says walking out takes 19 ticks at a wall too. It does not, because the ring is clamped 28 px off the wall and the Vessel has to cross nearly all of it.
- The latest moment to start walking, after the 36-tick tell begins, is tick 18 on open floor, tick 10 at x 44 and 596, and only **tick 6** at x 36 and 604. A dash from the wall gives 21.
- A player who has backed off to a wall for a long bait has a tenth of a second.
- **Fix:** let the ring's centre follow the Vessel to the wall and cut the hazard there. Or hold the ring about 12 ticks longer when it is clamped.

**7. Phase one near the water is two moves in turn.**
- At any place under 70 px the order is Bite, Lash, Bite, Lash to the end of the phase. The Retch does not fit there until two moves pass without a Bite, and that never happens.
- In phase two each player met the Draught once and the Rising once or twice. Phase two lasted 22–35 s.
- **Fix:** let the Retch come every fourth or fifth move at any distance, and raise the weight of the Rising. Longer fights from finding 1 will help too.

**8. A fall in the pool hides his head.**
- After a Rising in the pool he lies along the bed, and everything below the tide line is cut away. For 70 ticks he is three lids and a hump with no head or arms.
- **Fix:** lift him about 14 px there, so his head and jaw lie on the surface, or draw the sunk part dim through the water.

**9. For a Vessel in the pool, his Retch pose floats.**
- He faces into the pool from the far lip. His hands press on nothing, about 5 px above the water in phase one. His hindquarters lie on top of the dry bank behind him.
- **Fix:** give this move its own pose, chest in the water and arms sunk, and bring him about 30 px further into the pool.

**10. The stagger and the death snap.**
- `retchTell` to `kneel` drops his head about 40 px in one tick, with no fall drawn.
- Killed while his tail lies on the bank (`lashed`), he jumps to a whole beast rearing at the lip on the next frame.
- Killed as he breaches at x 90, he appears at the lip some 125 px away.
- **Fix:** blend into `kneel` over 6–8 ticks. For a kill with only the tail showing, let it slide under first, then let him haul himself up. For a kill in `breach`, let him fall where he is, as `fallen` does.

**11. His head can't be cut where it is drawn.**
- Reared, he is drawn out to x 188 at the west lip, but the box that can be cut starts at x 222.
- A slash only lands from x 194 or nearer. From further out the sword can pass through his jaw and arms and do nothing. The Vessel can also stand inside his arms and chest unharmed.
- **Fix:** add a second hurt box for the head and neck. Keep the contact box as it is.

**12. Standing past 128 px, he almost never bites.**
- There is no sign of this line. From 130–150 px a win takes 137–201 s. At 176 px my player landed nothing in four minutes and lost nothing.
- The design's lesson is that further is better. Here further suddenly means nothing.
- **Fix:** let the Bite fit at any distance on the bank. `voragStart` already clamps where it lands.

## Could

**13. The Draught swallows a Vessel in the air above him.** At x 198 it is taken with its feet at 252, about 25 px above his drawn head (`p.feet > 250`). **Fix:** use about 270.

**14. The dry hall is not a clear prize.** It paid 240–400 damage over 408–633 ticks. His ordinary cycle pays about the same. **Fix:** let him lie longer between moves while dry, 40–50 ticks against 26.

**15. The opener does not teach the bait by itself.** A Vessel that keeps its place sees two equal strandings: 74 and 74 ticks, 95 and 95, 108 and 111. **Fix:** make the difference easier to see. For example, he digs his arms in and pants harder when far out, and slides back almost at once when near.

**16. The Draught's mouth is not his widest.** It looks much like the Bite's, only lower, while the study shows a gulf. **Fix:** drop the jaw further and thin the teeth in `DRINK`.

**17. The tail's tell is the dimmest.** It averages 30 of 255 against 37 for the wall right beside it. The dashes on the floor carry the tell instead. **Fix:** give it the pale rim his back has.

**18. The tail beating the pool at half HP** looks like a grey stump behind the lid tips. It is his biggest beat. **Fix:** make it as tall as the Lash tell.

**Already known, and I agree:** he barely struggles while stranded; his wake lies over the dry bank in phase one; his tail tip is cut off square, most visibly when dry.

## What holds up

- **Chained hits: none.** I took every blow on purpose from 11 places, froze for 0, 14 or 24 ticks, then played on. No second Ward was lost within four seconds.
- **Tells are long enough.** Stepping out of the Bite can start as late as tick 25–29 of 38. One jump clears a lash from a window of 22 ticks or more everywhere I tried.
- **The swallow** cost one Ward and always gave the Vessel back.
- **No stuck states.** Forty fights of random input gave no softlock, no lost Vessel and no bad numbers.
- **The Bite reads very well.** The slow gape, the bracket on the floor, the throw and the shut jaw are his best sequence.
- **Scale and material.** He is well over the 2–3× size rule. Hide, stone lids, wax and bone are easy to tell apart. The jaw is shut at rest, the teeth are blocks and there are no hind legs, as the lock asks.
- **Against the vault** his reared body is clearly lighter than the wall (35 against 22).
- **The resting pose** at the end is quiet and sad, as designed.
- **Hiding** is within the limit: 22–36% under water, near the cap only for a Vessel that stays in the pool or in a corner.

## Not checked

- Sound, music, his altar, claim, relic and confession.
- The builder's whole proof: I read it but did not run it, and I did not test which broken rules it would miss.
- Motion and frame time in the real renderer. I had stills and my own strips, and I took no new captures.
- Pogo loops and ledge play as strategies of their own.
- Other weapons, worn Relics and techniques.
- Leaving the room mid-fight, and saving or reloading. I read the seal code only.
- How real players find the bait.
- My times leave out hit-stop, so real fights run a few seconds longer.

I changed nothing in the repository. The scratch folder `critic1` already held older pictures from another review. My crops are named `a.png` to `f.png`, so any older files with those names were overwritten.
