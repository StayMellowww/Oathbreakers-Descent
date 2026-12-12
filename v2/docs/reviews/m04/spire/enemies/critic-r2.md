# 4.5c Spire enemies · critic round 2

**Verdict: Pass after fixes.** There is one Must: the Moth can wedge under the bay ledge for good. The Sentinel fights fairly and round 1's drawing Musts are answered, apart from the pole's contrast in the lunge.

Captures: `r2/`, coordinates in the 1x frame. Replays: `Practice`, zero Relics, zero Soul, Oathblade.

## Round 1 checklist

| Item | State | Evidence |
|---|---|---|
| M1 blade floats | **Mostly fixed** | A solid neck joins the blade in every pose. The pole still vanishes against the pews in the lunge (S1 below). |
| M2 standing up hurts | **Fixed** | Jumps begun on every `recover` and `rise` tick, gaps 14–46 px, three drifts, with and without pogo: none was hurt with its feet 29 px or more up. |
| M3 punish looks like attack | **Fixed** | Recover (322–373, 244–271) is a kneel, with a slanted pole, a bitten blade and a sunk, dark visor. The streaks show in the lunge only. |
| M4 lavender crescent | **Fixed** | The guard's edge measures (210, 195, 187), was (187, 184, 225). The tell light is a tight halo on the blade. |
| M5 one white eye | **Fixed** | Two separate gold pixels in the tell (140, 185; 144, 183) and the dive, (255, 255, 117) to (255, 255, 145). |
| S1 first turn | **Fixed** | `turning ??= 0`. From behind it turns 26 ticks into patrol, then gives the full 34-tick tell. |
| S2 swings at nothing | **Fixed** | Pinned at x 360: 21 lunges, 21 hits. At 356: none. At the east end, 620 gives 18 of 18 and 624 none. |
| S3 tall hit box | **Fixed** | `height` is 14. The highest blade hit on a jump has its feet 12.75 px up. |
| S4 walking back beats the lunge | **Left, agreed** | See below. |
| S5 climb home hits a still Vessel | **Fixed** | 1973 ring-then-stand replays over the floor, brackets and ledge: no Ward lost. |
| S6 ledge line too level | **Improved, enough** | At x 24–32 a walk clears it from reaction tick 18. At x 12–20 it takes a 40 px walk or a jump toward it, and the jump still works at tick 30. |
| S7 muddled tell | **Fixed** | The helm and visor are clear at tick 30, and the glint sits on the edge. |
| S8 robe and helm | **Part fixed** | The dome and knob are right. The robe is lighter but still grey (S2 below). |
| S9 Moth on the floor | **Fixed** | The wings stop at the floor line and the note reads. |
| S10 tell glow | **Fixed** | The rim does the work. |

**S4:** leaving it is right. A longer reach would cover the ladder's foot (348; the blade now stops hitting at about 358). Backing off needs a start by tell tick 20–25 from 32–40 px, so it is an answer to the tell, not a way to ignore it.

## Must

**M1 · The Moth wedges under the bay ledge and never comes home.**
- Where: the pocket under the ledge, moth centre about (16, 249).
- Repro, no Ward lost: stand on the floor at x 24, feet 320. Jump once on tick 30, so the Vessel is in the air when the tell fixes its line. Walk east from tell tick 19 to x 200 and stand. The Moth rings at (16, 284), climbs to (17, 249), and is still in `rise` 1447 ticks later, shaking 1.4 px left and right. It never tells again.
- How often: 21 of 144 such jumps (x 12–56, jump tick 20–42). In random play, 45 of about 5700 climbs home wedged permanently, several with the Vessel 130 px or more away. Sending the Vessel to x 440 does not free it. Only a Vessel west of it does.
- Why: the straight way and up are both shut by the ledge's underside (y 240). The next choice, `away`, is west whenever the Vessel is east, so it is pushed to the wall. Then `-away` steps back one pixel and `away` undoes it.
- Fix: when tiles alone shut both the straight way and up, take only the step toward home's side, `[Math.sign(dx) || 1, 0]`. If the Vessel blocks that step, wait. Keep the present four choices for every other case. Tried on a temporary copy: 0 of 144 and 0 of 6032 wedge, and the 1973 still-Vessel replays still cost no Ward.
- Proof: the present `homes` check only stands the Vessel on the floor at x 152–222. Add the jump under the ledge above, and assert `hover` within 200 ticks once the Vessel has moved off.

## Should

- **S1 · The lunge's pole is lost in the pews.** In lunge (340–358, 260) the pole measures (87, 64, 37) between rows of (97, 51, 33) and (150, 78, 43). At 1x the blade still looks cut loose from the body. Fix: in the low poses draw a flat pole two rows deep, `GOLD_LIT` at about e 0.45 over an `INK` underside.
- **S2 · The robe is still grey.** In guard (426–434, 256–262) it measures about (105, 93, 95). The lock's robe is cream. The room's indigo light eats the warmth. Fix: give `CLOTH` and `CLOTH_LIT` more red and less blue (about [0.90, 0.76, 0.54]) with a little more emission, aiming for blue at least 20 below red on screen. The Moth's wings share the colour and will gain too.
- **S3 · The rise snaps.** `rise` draws the full lunge bend for all 12 ticks, then jumps from 30 to 49 px in one frame. No capture shows it. Fix: from rise tick 7, if it is not being held down, draw a half-risen pose with the helm near 38 px and the pole tipping up. Keep the 30 px box.
- **S4 · A still Vessel can hold the Moth.** On the ledge at (30, 224) with the Moth at (15, 215), or on the bracket at (74, 256) with the Moth under the ledge, it waits for as long as the Vessel stands there. It hurts nobody and goes when the Vessel moves. Fix, if cheap: after 90 ticks of `rise`, let it tell again from where it is.

## Attacked and held

- **Pogo and hovering.** Staying over the Sentinel holds it in `rise` for as long as the pogo lasts (3901 ticks on an undying one). A real one dies in 5 bounces, at tick 231. This is the pogo chain round 1 accepted. Once the Vessel is clear it always returns to patrol.
- **Stooped box.** In 400 random fights `stooped` lasted at most 252 ticks and always cleared on landing. No tell was ever short. It turns, tells and lunges normally while stooped. The body is drawn upright over a 30 px box, which shows only in a pogo carried past the rise.
- **Beat ends.** It never passes 414 or 566, which is the lunge's 16 px over its patrol and already counted in the proof's reach.
- **Moth round the Vessel.** Away from that pocket it always got home, usually in 84 ticks. A Vessel chasing it delays it but does not trap it.
- **Moth's tell.** In tell (121–160, 162–205) the whole moth is on screen, the camera does not move, and the white lip and lit clapper read from the floor at 1x.
