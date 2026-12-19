# Ignis · critic round 3

**Verdict: Pass.** No Must and no Should. Every round 2 Should is fixed. What is left is small, and none of it needs to hold her back.

All numbers are from my own simulations with the real controller, zero Relics and the Oathblade, with true Wards unless I say otherwise. Pictures are round 3.

## Round 2, checked

| Finding | Now |
| --- | --- |
| Dashing back in won in 36 s | **Closed.** 48–52 s at four distances, no Ward lost; it dies at the closest one (10 px) |
| Cutting beside her, no dash | 45–46 s at the same four distances, no Ward lost, and it dies at 10 px. Over my 36 timings 18 win, in 42–50 s, and 18 die |
| She cries out too often | **Closed.** The practised player draws 3–7 cries a fight, was 19–20 |
| The practised player never staggers her | **Better.** Once or twice in two of six fights |
| The proof missed broken rules | **Closed.** All six that got through are caught. One old one now slips: see 2 |
| Turned blows gave no answer | **Closed.** The shield ring shows and plays |
| Blind hopping won 9 of 60 | **Closed.** 0 of 60 |
| Phase two was still indigo | **Better.** The west floor averages 40.4, 22.5, 45.6 in the fire picture; the heart-open picture was 33.9, 23.1, 45.8. It reads as red at the floor and walls |
| The weeping looked like the cooling | **Closed.** An upright kneel, drawn 48 px tall against 33 |
| The bells saved less time | **Closed.** `ignisPace` gives 105 s with them and 135 s without |

I still suggest that the owner is asked about the outcry, as it is not in the approved design.

## The shield's push in the Hush

- **No new hit on clear floor.** I cut through the tell, through the whole Hush, and late in the tell, from both sides and at both walls. None of the 96 cases without fire cost a Ward in 320 ticks.
- **No exploit found.** Turned blows do no damage, and `ignisHushPay` still holds.
- **It can push the Vessel into fire.** See 1.

## Must

None.

## Should

None.

## Could

**1. The push reaches about 3 px further into fire.**
- A turned blow moves the Vessel back 8.4 px. An ordinary cut moves it 5.7 px. With her fire 6 to 8 px behind, the first burns and the second does not.
- It is rare. Her fire can still hurt for about the first 13 ticks of the Hush's tell, if Votive Hands came just before it. The fire is in plain sight, so it is not unannounced.
- **Fix:** clear `a.fires` as the Hush begins. It also suits every light going out.

**2. The proof no longer notices a cheap stagger.**
- With two cuts enough to stagger her instead of five, everything I ran passes, the wins and the pace included. `ignisRules` only checks that five cuts are enough.
- **Fix:** assert that four quick cuts do not make her kneel.

**3. The outcry's fade is not proved.** With close blows never forgotten, all I ran passes, the wins and the pace included. **Fix:** assert that three close blows spread over more than 120 ticks draw no cry.

**4. A cut begun in the last ticks of the tell lands free.** Started at tick 36 to 39 of 40, it deals 20 in the Hush and is not heard. It is worth one hit every 18 seconds, so it can stay.

## What I ran on the proof

- **The 17 broken rules from round 1:** 16 are caught. The stagger in finding 2 is the one that is not. Repeating the same move is caught only by the wins.
- **The seven I added in round 2:** all caught.
- **Two new ones:** a stagger with no 15-second limit is caught. The fade in finding 3 is not.

## Not judged

- Sound and music, her claim and Remembrance (4.9e and 4.9f).
- Live motion and frame time. I had stills only.
- The full verifier's result, which was still running.
- Other weapons and techniques. From the code, the Flayer's Chain-Whip pierces shields, so it should still harm her in `hushTell` and `start`. Check that this is wanted.
