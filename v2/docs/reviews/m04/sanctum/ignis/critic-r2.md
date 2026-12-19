# Ignis · critic round 2

**Verdict: Pass with fixes.** No open Must. All three round 1 Musts are closed, and I found no new unannounced hit. The outcry works and suits her, but it comes too often. A player who dashes back in still wins in 36 s, and one small change closes that.

All numbers are from my own simulations with the real controller, zero Relics and the Oathblade. Pictures are round 2.

## Round 1, checked

| # | Finding | Now |
| --- | --- | --- |
| 1 | Cutting beside her won in 26 s | **Mostly closed.** True Wards, from the door: 18 of 36 timings win, in 42–53 s; the other 18, slow to leave Votive Hands, die. See Should 1 |
| 2 | Breaking the Hush paid more | **Closed.** I ran `ignisHushPay` and it passes. In a rougher test of my own, cutting through the Hush dealt 20 before the blows began, and keeping it 60 by the time she stood |
| 3 | Body hit after `rise` and `open` | **Closed.** A still Vessel now has 36 ticks after she is on her feet, in all eight places |
| 4 | Too tall to vault | **Closed.** Drawn 36 px in the light, 34 with her hands stuck; a full jump rises 43 |
| 5 | Fire lower than it hurts | **Closed.** The floor fire is drawn 10 px high and stops hurting as it turns to smoke |
| 6 | Proof misses broken rules | **Mostly closed.** 14 of the 17 are caught. See Should 3 |
| 7 | Even crown | **Closed.** They step down from back to brow, as in the lock |
| 8 | Lost in the Hush | **Closed.** The red rim gives a clear outline |
| 9 | The hall's state | **Closed before the fight** (about a quarter darker). **Partly in phase two:** see Could 6 |
| 10 | Low poses alike | **Closed for the stagger.** The weeping still looks close to the cooling at 1x |
| 11 | Opener stalls | **Closed.** 44 ticks with the Vessel beside her, was 126 |

## The outcry

**Keep it, and ask the owner, since it is not in the design.**
- **It suits her.** A singer who is heard too close and screams fits, and it makes sound matter at arm's length.
- **It is readable.** The mouth, the lean and the bright arcs say what happened. It needs no tell because it does no harm.
- **It is safe.** I set it off in 398 places: both phases, nine places for her, the Vessel on the floor, in the air and over her crown, and at both walls. Nobody was hurt within 150 ticks, nobody left the hall, and the gap was always 120 px.
- **The 42 s floor.** I accept it instead of my 60 s. That player answers every tell correctly, and mistimed versions now die. But the floor is not true yet: see Should 1.

## Must

None.

## Should

**1. Dashing back in wins in 36 s, unhurt.**
- I added one rule to the four-rule player: dash at her during her recoveries and stagger. With true Wards it won in 36 s, 36 s and 50 s at the three distances, and lost nothing. That is under the proof's own 42 s floor.
- The cause is the stagger. The dash closes the 120 px in time to land five cuts in two seconds, so she kneels five times in the fight.
- **Fix, tested in memory:** allow one stagger every 15 seconds. The dashing player then takes 46–49 s and the plain one 47 s. Add the dash to `ignisHugger`.

**2. She cries out too often.**
- The proof's practised player draws 19 or 20 cries in a 97–124 s fight, about one for every two moves. The player cutting beside her draws 19 in 50 s.
- It becomes the normal end of an opening. It also moves the Vessel away for the player, which the design wanted the player to do: strike, go quiet, be elsewhere.
- The practised player never staggers her at all (0 in six runs), so that reward has gone from ordinary play.
- The count never fades. Two single blows 20 seconds apart still set her off (`close` is reset only by the cry and by the heart opening).
- **Fix:** forget a close blow after about 90 ticks. In memory this left the players of finding 1 at the same times. Then try three cuts instead of two, with the stagger limit above, and recheck the floor. I have not tested three cuts.

**3. The proof still misses some rules.** I reran the 17 broken rules and added 7 for the new parts. These passed every check I ran, the wins and the pace included:
- fire that burns for 400 ticks instead of 90;
- no deafness after a bell beyond the move it draws;
- no stagger at all;
- the beam back after 24 ticks instead of 44. `ignisBeam` compares it with `V` itself;
- floor fire that hurts to its last tick;
- blows that land in `hushTell` and `start`, as in round 1. `ignisHushPay` still passes.

  **Fix:** assert 90, 70, 44 and 12 as plain numbers. Check that five quick cuts make her kneel, and that a blow in `hushTell` and in `start` does nothing.

## Could

**4. A blow turned in the Hush gives no answer.** In `hushTell` and `start` the blade passes through her with no spark, no ring and no sound. The player will think it missed. **Fix:** show the shield ring and play its sound, as her crown does for a pogo.

**5. Hopping and cutting blindly can still win.** From the door with true Wards it won 9 of 60 timings in 30–37 s, with one or two Wards lost. Syrinx falls to the same player in 19 of 60 and Obediah in 5 of 60, so she is in line with them. The stagger limit may help; I did not test it here.

**6. Phase two is still mostly indigo.** The west floor averages 33.9, 23.1, 45.8 with the heart open against 33.9, 25.3, 47.4 before. There is a purple tint near the pillars, but the hall is not full of red light. **Fix:** raise the low red light, above all on the floor.

**7. The bells save less time now.** The practised clear is 108 s with them and 120 s without, where it was 104 and 147. They are still useful and still optional. If cries become rarer, measure this again.

## Still good

- **Chained hits: none.** I reran the 288 cases and no second Ward was lost.
- **Riding her crown, the west ledge and silence** still gain nothing.
- **The practised clear** is 107.9 s by my run of `ignisPace`, inside 95–115.

## Not judged

- Sound and music, her claim and Remembrance (4.9e and 4.9f).
- Live motion and frame time. I had stills only, so how the throw feels in the hand is for a playtest.
- The whole proof's result, which was still running.
- Other weapons, worn Relics and techniques against the outcry. The long whip may reach her from beyond the 44 px that counts as close.
