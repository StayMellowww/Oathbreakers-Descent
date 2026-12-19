# Ignis · critic round 1

**Verdict: Not ready.** Her moves are fair and her tells are clear. But standing next to her and cutting wins in about 26 seconds with no Ward lost, and breaking the Hush pays better than keeping it. Both undercut the idea of the fight. One body hit is also unannounced.

All numbers are from my own simulations with the real controller, zero Relics and the Oathblade. Pictures are round 1.

## Must

**1. Staying beside her and cutting wins in 26 s, unhurt.**
- My player has four fixed rules: stand 14–22 px from her and cut without pause; walk out when Votive Hands are told; jump at the end of a swing or beam tell (and for the beam's return); step off fire. It never looks ahead.
- From the door, with three Wards and no refills, it won **36 of 36** timing variants in **25.5–28.4 s**. It lost no Ward in 26 of them and one Ward in the other 10. She began 10 or 11 moves. It rang no bell, and it broke the Hush by cutting on through it.
- In one such win 15 of the 50 cuts land in `ready` and 14 in `kneel`. Her 26-tick wait, her 30–36-tick tells and her 70-tick kneel are all safe to cut through.
- She hears every cut, but it does not matter: the place she hears is beside her anyway.
- The 104 s in the proof comes from a bot that may cut only in her openings, at most twice in each (`ignisPace`). It does not measure an aggressive player.
- Cutting without any rule costs 3–4 Wards in 16–17 s. Syrinx, Obediah and Midas are the same (3–5 Wards, 13–20 s), so part of this is shared. I did not try the four rules on them.
- More HP or less stagger is not enough. I tried each alone: HP 1600 gives 37–43 s; no stagger, 29–30 s; a 12-tick `ready`, 28–34 s.
- **Fix:** make being heard at arm's length cost something. For example, after two cuts heard within about 40 px she steps or sweeps herself out of reach before her next tell, or answers at once with a short, told shove. Then retune HP. I have not tested these. Add this four-rule player to the proof with a floor on its time (say 60 s).

**2. Breaking the Hush pays more than keeping it.**
- Both start beside her in phase two, and the proof's own bot plays on afterwards. No Ward was lost either way.

| Ticks from the Hush's start | Kept | Broken |
| --- | --- | --- |
| 290 | 140 damage | 200 |
| 420 | 180 | 200 |
| 600 | 220 | 260 |

- Cuts in the 40-tick tell are free and unheard, and one more lands as it breaks. The blows that follow can be cut through, and lead to a stagger. The weeping gives five cuts after 120 ticks of nothing.
- **Fix:** keep the approved rule that breaking costs no Ward by itself, but change the pay. Let blows do nothing, or be turned, in `hushTell` and `start`. Make the weeping worth more: longer, or heavier damage. Check in the proof that kept beats broken over 420 ticks.

**3. Set outside her, a still Vessel is struck three ticks later.**
- `pushOut` leaves a 1 px gap. If her last sound was on that side and more than about 46 px off, she walks at once and her body hits.
- After `rise` she is on her feet at tick 10 and hits at tick 13. After `open` it is ticks 35 and 38. The result was the same for all eight places I tried.
- This is most likely after The Heart Opens. She is harmless for 96 ticks there, so players will walk into her.
- It is the same kind of fault as Syrinx's second blocker. `ignisRise` misses it because its Vessel walks away for the 8 ticks it checks.
- **Fix:** set the Vessel at least 12 px clear, and hold her feet for about 20 ticks after `rise` and `open`. Add a still Vessel, with a far sound on its side, to `ignisRise`.

## Should

**4. She does not look low enough to vault.**
- Bent, her body is 26 px tall, but she is drawn 55 px tall in the Long Light and 49 px with her hands stuck. A full jump rises 43 px. The answer "vault her" looks impossible, and the Vessel passes through lit candles.
- **Fix:** in `POSE.beam`, `cool` and `slam`, tip her head forward so the candles sweep back along her spine. Aim for a drawn top of about 34 px.

**5. Fire is drawn lower than it hurts.**
- Votive Hands hurt 24 px high for all 10 ticks. The drawn fire averages 10 px on the first tick, 17 at its peak and 10 on the last. At its lowest it is 5 px.
- The fire left behind hurts 10 px high. It averages 6–8 px, then sinks to 2 px over its last 14 ticks while still hurting the full 10.
- **Fix:** draw the burst to its full height from the first tick, or cut the hazard to what is drawn. Stop the floor fire hurting once `left` is under about 12, and draw the last wisps as harmless smoke.

**6. The proof would miss several broken rules.** I broke 17 rules in memory and ran the eight rule checks, every-spot and a minute of avoidance in each phase. Six were caught. These 11 passed:
- the swing's tell cut from 30 ticks to 14, and the hands' from 34 to 20. The length check compares the tell with `V` itself;
- the beam 6 px taller, and a second beam 120 px long added beside her that is never drawn;
- her crown no longer turning pogos;
- spent bells ready again after 1 s instead of 12;
- the Hush every 5 s instead of 18, or begun while the Vessel is in the air;
- the same move twice in a row;
- no stagger at all;
- no harm to her during her tells.

  I did not run the wins or the pace on these, so some may fail there. **Fix:** assert the tell floors as plain numbers, the bell's 720 ticks, the Hush's 1080, the crown, the no-repeat rule and that she can be hit in every tell. Compare `ignisHazards` with the drawn rects.

**7. Her candles read as an even crown.**
- The lock's notes say "never an even crown". In its side view the candles are tall at the back and step down to the brow. Built, the tallest stands near the middle with shorter ones on both sides. It shows most in `dormant` and `stand`.
- **Fix:** in `CANDLES`, put the tallest at the back and step down to the brow. Make the rear one thicker and slumped.

**8. In the Hush she nearly disappears.**
- Her body averages 17 of 255 in brightness against 13 for the wall behind. Standing normally it is 64 against 27. The Vessel and the heart read well. She doesn't, and the player has to walk quietly up to her without touching her.
- **Fix:** give her a thin red rim from the great heart, or keep a faint ember in both censers.

## Could

**9. The hall barely changes state.** The design asks for a hall that is dark but for the coal before the fight, and full of red light in phase two. The hall averages the same before the seal as in the fight (42.8, 34.1, 63.1 against 42.5, 34.1, 62.8). In phase two only the heart and the wall near it redden, and the west floor does not. **Fix:** use `hushed`-style dimming in `forgeLights` while `dormant`, and a wide, low red light once open.

**10. Her low poses look alike.** The beam's tell, the cooling, the stuck hands, the stagger and the weeping are all one crouch. Weeping and the stagger are her two best openings and should stand out. **Fix:** hide her face in her hands for the weeping, and put one hand to the floor for the stagger.

**11. The opener can stall.** Hug her when the Long Light is due and she does nothing for 126 ticks, because the light needs 90 px (`choose`, `waited >= 100`). **Fix:** cut the wait to about 30, or let the opener's light ignore distance.

## What is good

- **Chained hits: none.** I took each blow on purpose (288 cases), froze for 0, 14 or 24 ticks, then let the bot play. No second Ward was lost within four seconds, walls and the beam's return included.
- **The beam's return** shows its thread for 32 ticks.
- **Walking:** she takes 33 ticks to reach a silent Vessel 30 px away. It can be seen coming.
- **Riding her crown** does no harm to her. Mixing pogos with cuts cost 49–58 Wards a fight.
- **Camping on the west ledge** and cutting cost 72 Wards in 150 s and did no damage. Silence does no damage either, and she always finds the Vessel.
- **The three tells** (arm hauled back, bent low, both arms up) are clear poses. The sound ring, the bells and the calling note read at 640 × 360. The beam and the swing are drawn where they hurt.
- **The bells** are optional and useful, by the builder's own pace figures (104 s against 147 s). But they matter only to a player who keeps away from her, which finding 1 makes the slower way to play.

## Not judged

- Sound and music, her claim and Remembrance (4.9e and 4.9f).
- Motion in the real renderer, and frame time. I had stills only.
- The whole proof's result, which was still running.
- Other weapons, worn Relics and techniques.
- How real players find the bells and the Hush.
