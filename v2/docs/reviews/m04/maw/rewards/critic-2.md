# Critic round 2: Gluttony's altar, Vorag's claim, Brann's Count and the Lamprey Greatsword (4.10e)

**Verdict: not ready.** There is one Must. The drawing and the claim are now good, and every picture fault from round 1 that you chose to fix is fixed. The bite rule still lets careless play win, by a kind of play that `careless()` does not try.

## Must

**M1. A Vessel that hops and cuts without looking still beats Keepers, and the bite's Ward is what does it.** (`player.js:123` and `:281`, `armory.js` `FULL_GROOVE = 9`, `gluttony-routes.mjs:265`)

`careless()` only jumps on one tick in 53, and never when near (`jump: (i + s * 7) % 53 === 0 && !near`). I took your own function and changed only that rule, to a plain 30-tick hop held for 14 ticks. Your limit is 2 wins in 24:

| | malakor | aurelia | midas | obediah | syrinx | ignis | vorag |
|---|---|---|---|---|---|---|---|
| Your bot, hopping: wins | 2 | 0 | **24** | 1 | **11** | **13** | 0 |
| Wards gained | 21 | 19 | 47 | 38 | 36 | 56 | 7 |

My own bot reads no tells and wears no Relics. It walks in, hops and cuts, and bites when full and hurt. Wins in 24, with the hop written as period/ticks held. "No heal" is the same bot and the same bite, with only the Ward removed:

| Hop | With the Ward | No heal |
|---|---|---|
| 24/10 | malakor 5, midas 23, obediah 8, syrinx 1 | all 0 |
| 30/14 | malakor 5, midas 24, syrinx 17, ignis 24 | midas 4, others 0 |
| 40/16 | malakor 3, midas 15, syrinx 16, ignis 17 | midas 1, ignis 2, others 0 |
| 60/14 | malakor 6, midas 2 | all 0 |

- Keepers not named won or lost nothing: they are 0. Aurelia and Vorag are 0 throughout.
- The Oathblade with the 30/14 hop also wins 0 against all seven.
- The 24 fights differ only in hop timing, so read them as "this rhythm works", not as odds.

**Raising the count alone is not enough.** With the 30/14 hop, 15 blows still gives midas 12, syrinx 12, ignis 6. Twenty gives midas 12, syrinx 12.

**Emptying the groove when the Vessel is struck works far better.** It also suits the sword: it is fed only while you are not being hit.

| Struck empties it | Wins above 2 in 24, over the four hops |
|---|---|
| 9 blows | midas 5 to 20 (2 at 60/14), syrinx 3 and ignis 9 (both at 40/16 only) |
| 12 blows | midas 9 to 22 (2 at 60/14), ignis 3 (at 40/16 only) |
| 15 blows (24/10 and 30/14 only) | midas 21 and 10 |
| 18 blows (24/10 and 30/14 only) | midas 9 and 10 |

- **My suggestion:** 12 blows, emptied when struck, and the card saying so.
- **Midas stays a special case.** He is weak to hopping even with no bite used at all: 9 or 10 wins at the two shorter hops. Either accept and record that, or fix it as his own fault.
- **Whatever you choose,** add hopping at two or three rhythms to `careless()`, and compare it with a no-heal run. That shows what the Ward adds.

## Should

**S1. Several new behaviours have no proof.** I broke each of these in a scratch copy, one at a time. `altar`, `claims`, `forge`, `drawnClaim`, `drawnSword` and `greatsword` all still passed:
- The bite does not end when the technique does (`player.js:272`, `e.done=true` removed). This is part of your M2 fix.
- The full groove's sign shows with any weapon in hand (`greybox-art.js:241`, weapon test removed).
- That sign shows during later actions too (same line, action test removed).
- One swing through two foes fills the groove twice.
- Pogo no longer feeds it.
- The card says 5 blows when the rule is 9.
- The token never turns after coming out face on.
- His jaw opens for the token only at the last moment.
- The lunge streaks, the spittle and the ready glint are removed (three breaks, the least important).

The first, second, fourth and sixth matter most.

## Could

- **C1. The token does not leave alone.** The film shows it leave his mouth at tick 84, while the last gulp is still running and pouring into the Vessel until about tick 96. It is worst on the ledge and east falls, where both are large and bright. Starting the gulps earlier, or the token about 10 ticks later, would give the pause you describe.
- **C2. The waiting sign for a full groove is very faint.** After the 22-tick ring it is a drip one pixel wide, shown for 11 ticks in every 44 (`gluttony-art.js:140`). In the film I had to search for it. The lit groove and mouth on each swing carry the message, so this is not serious. A steady glint at the hand would read better.
- **C3. What empties the groove is uneven.** Doors, drowning and respawning empty it. Resting and swapping weapons keep it. The card mentions none of this.
- **C4. Stale words.** The comment at `armory.js` ~143 ("its picture stays to be drawn back in") and the one at `greybox-art.js` ~214 ("run out, and drawn back in") describe the old bite. `hungry()` returns true when the sword is full.
- **C5.** The upward wind-up dips the mouth a pixel or two into the floor at tick 8.

## What holds

**Round 1 fixes, seen in film and stills**
- **Bite:** it is the same sword, levelled, thrust, shut to a ring of teeth, brought home and dissolved. I saw no one-frame pops. It stays on the Vessel while falling, landing and beside a wall.
- **Upward swing:** the whole sword is drawn behind the shoulder first, and the arc follows the mouth.
- **Claim:** four separate gulps, each with its swell. The token comes out face on, then turns.
- **Ledges, both sides and at the lip:** the stream goes out round the edge and along the top, never through the stone.
- **Light on the Vessel:** it now fades instead of cutting off.
- **Groove:** partial and full are easy to tell apart on the blade.

**Is nine fair and legible?** It is legible. For a careful player it is a fair wait: nine pogo blows on a foe took 316 ticks. It fails only on M1.

**Rules tried**
- One swing through two foes feeds once.
- A bite that kills still gives its Ward.
- Being struck around the bite neither crashes nor loses a Ward already owed.
- While sliding a wall, picture and hit agree.
- The other bots won nothing through the bite: rushing, pogo only, and never biting all won 0. Stepping back from every tell beats Midas 24 times with no Wards gained, as in round 1.

**Proofs**
- The unbroken copy passes, and so do `confession` and `run`.
- All 11 breaks I re-ran from my round 1 table are now caught.
- Nine fresh breaks are caught too:
  - a groove of 6
  - feeding by any weapon
  - a bite that stays behind
  - no ready sign
  - a groove always shown full
  - a token that starts edge on
  - a bite drawn late
  - a bite that leaves the groove part filled
  - no light fade

**Shared code:** the Lust, Envy, Sloth and Greed reward checks pass with the new light fade and `player.js`. Lust's includes every weapon and technique against raised shields.

## What I did not check

- The full verifier, and all timings, as told.
- Pride's and Wrath's reward checks against the shared light fade.
- Whether the longer card text fits: I read the text but did not capture the armory card with it.
- The bite on stairs beyond two frames, or during a dash.
- C2, C5 and C6 from round 1, which you left as they are. The caption still covers part of the stream in the pool.
- My bots react to nothing. I did not test how strong the bite is for a skilled player.

Nothing in the project was changed. All experiments were in the scratch copy, whose source and tools still matched the project when I finished.
