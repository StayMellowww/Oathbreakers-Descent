# Milestone 4.9d · Ignis, the Blind Pyre-Cantor

Built from the approved design ([IGNIS](../design/IGNIS.md)) and her lock (`refs/locked/ignis-turn.png`), drawn in code. V1 numbers: [baseline](baselines/ignis-v1.md).

Her behaviour is in `src/game/ignis.js` and her art in `src/game/ignis-art.js`. The hall's share of the fight (the great heart, the dark of the Hush) is in `sanctum-art.js`. Her proof is `tools/ignis-routes.mjs`, run by `tools/verify-rooms.mjs`.

## Changed from the design

| What | Design | Built | Why |
| --- | --- | --- | --- |
| HP | 940 | **1260** (63 hits) | Retuned with the outcry and an even choice of moves |
| **The outcry** (new) | Not in the design | After three blows heard at arm's length inside two seconds, she cries out at her next pause and throws the Vessel about 120 px back. It harms nothing and puts out fires | Critic round 1: standing beside her and cutting won in 26 s. She stays hittable, as the design asks |
| Choosing a move | By distance; the Long Light only from 90 px | The move she has left longest, from any distance | Up close the Long Light never came, and the opener could stall |
| Stagger | 5 hits in 2 seconds | The same, at most once in 15 seconds | Critic round 2: dashing back in staggered her five times and won in 36 s |
| Blows as the Hush falls and breaks | Not stated | Turned, for 40 and 12 ticks, with a shield's ring and sparks | They were free, and made breaking the Hush pay best |
| A broken Hush | The light, then the hands | The outcry, then the light and the hands | The same reason |
| The weeping | 80 ticks | 110 ticks | Keeping the Hush should pay best |
| Votive Hands | Her hands come down on the place | She slams the floor in front of her, and the wax erupts at the place she heard | It reaches a sound on a ledge, so a ledge is not a place to hide |
| Her bent body | 28 × 26 px | 24 × 26 px | As wide as she stands, so bending never touches a Vessel beside her |
| Hearing a broken Hush | She answers at once | Her head snaps round for 12 ticks first | A blow at a bell is heard before the bell rings. The pause lets the bell draw her, as the design asks |
| The east bell | Hangs in the hall | Hangs from the great heart-censer | It is under it |

Her claim and the Wick End belong to 4.9e. Her recorded sounds and theme belong to 4.9f; her cues are procedural until then.

## Proof

`tools/verify-rooms.mjs` runs all of it with the real controller, zero Relics and the Oathblade.

- **Avoidance:** a minute in each phase with no Ward lost. Every attack is answered from 456 combinations of move, her place and the sound's, backs to the wall and both ledges included.
- **Both ways to win, no Ward lost:** one rings the bells five times, one never touches them.
- **What she hears:** blows, dashes and landings from end to end of the hall; never a step. Each attack goes to a place she heard, and its aim does not move once its tell begins.
- **Hiding does not work:** 42 silent places, ledges included. Each is found and struck within 4.3 seconds.
- **Noise does not work:** 48 mindless fights (hop, cut, pogo). 32 are won, none without losing a Ward. The proof refills Wards in these.
- **Staying beside her and cutting**, with or without dashing back in, takes 46–53 s. The floor is 42.
- **The outcry** harms nothing from 16 places, walls included, and always throws the Vessel clear.
- **The bells:** 24 jumping cuts ring one and none from the floor does. Each draws her next move and deafens her for its whole ring.
- **The Hush:** kept from 16 cases, standing or walking, and broken in 54 without a Ward lost. After 420 ticks keeping it has dealt 180 damage, and breaking it 40.
- **What hurts is drawn:** every hazard is compared with its picture on every tick it is out.
- **She always acts:** never more than 310 ticks without a move.
- **The Sanctum route** fights her to her fall with no Ward lost (80.3 s), climbs both ledges and leaves.

| Move | Tell | Punish |
| --- | --- | --- |
| Heart Swing | 30 | 34, then 27 in phase two |
| The Long Light | 36 | 40, then 32 |
| Votive Hands | 34 | 50, then 40 |
| The Hush, kept | 40 | 110 |

**Length.** A practised clear averages **106.1 s** over eight seeds (94.4–129.3), against a target of 95–115. Three of the eight fall outside it. Without the bells it averages **135.1 s** over five seeds (108.2–162.1).

## Performance

600 frames each, nothing else of the builder's running, on the owner's machine.

| Scene | CPU p50 / p99 | GPU p50 / p99 | Frames of 25 ms or more |
| --- | --- | --- | --- |
| Phase two, live (`ignis`) | 2.0 / 2.4 ms | 2.7 / 4.1 ms | 0 |
| The Heart Opens (`ignis-open`) | 2.0 / 3.6 ms | 2.7 / 4.3 ms | 0 |

## Critic rounds

**Round 1: Not ready** ([review](m04/sanctum/ignis/critic-r1.md)). Three Musts, five Shoulds, three Coulds.

| Finding | Answer |
| --- | --- |
| Standing beside her and cutting wins in 26 s | The outcry, and more HP. The same player is now in the proof |
| Breaking the Hush pays more than keeping it | Blows turned as it falls and breaks, the outcry, a longer weeping; the proof compares the two |
| A still Vessel set outside her is struck 3 ticks later | Set 12 px clear, and she holds her feet for 20 ticks |
| Too tall to look vaultable when bent | Head down, candles swept back along her spine |
| Fire drawn lower than it hurts | Drawn at full height; floor fire stops hurting when it turns to smoke |
| The proof misses 11 of 17 broken rules | New checks for tells, rests, crown, Hush timing, fire and her openings |
| An even candle crown | Tallest at the back, stepping down to the brow |
| Lost in the dark of the Hush | A thin red rim from the great heart |
| The hall barely changes | Dark before the fight, red in phase two |
| Low poses look alike | Own poses for the stagger and the weeping |
| The opener can stall | The Long Light comes from any distance |

**Round 2: Pass with fixes, no open Must** ([review](m04/sanctum/ignis/critic-r2.md)). It asked for the outcry to be put to the owner, and accepted a 42 s floor for the close player instead of 60.

| Finding | Answer |
| --- | --- |
| Dashing back in wins in 36 s through five staggers | One stagger in 15 seconds; the dashing player is in the proof |
| She cries out about 20 times a fight, and is never staggered | Three close blows inside two seconds, not two ever |
| The proof misses the fire's length, deafness, the stagger and the beam's return | Plain figures, and checks that try each |
| A turned blow in the Hush gives no answer | The shield's ring, sound and sparks |
| Phase two's floor is still indigo | More red light along the floor |
| Weeping looks like the cooling lid | Upright on her knees, face in her hands |

**Round 3: Pass, no Must and no Should** ([review](m04/sanctum/ignis/critic-r3.md)). With true Wards the dashing player now needs 48–52 s and the plain one 45–46 s, and blind hopping wins none of 60 fights. Three of its four Coulds are fixed since, and no critic has seen those fixes:
- her fires go out as the Hush falls, so a turned blow can't push the Vessel into one;
- the proof now fails if fewer than five cuts stagger her;
- it also fails if close blows are never forgotten.

**Left as they are:**
- A cut begun in the last four ticks of the Hush's tell lands unheard, for 20 damage.
- The Chain-Whip pierces shields everywhere, so it should still harm her as the Hush falls and breaks. This was read from the code, not tested.
- The last wick stays in her hands; 4.9e uses it.

## Not judged

Her sound, which is procedural until 4.9f; the feel of the outcry's throw in the hand; weapons other than the Oathblade; and slower hardware.

## Captures

[Round 1](m04/sanctum/ignis/round-1/sheet.png) ([close](m04/sanctum/ignis/round-1/close.png)) · [Round 2](m04/sanctum/ignis/round-2/sheet.png) ([close](m04/sanctum/ignis/round-2/close.png)) · [Round 3](m04/sanctum/ignis/round-3/sheet.png) ([close](m04/sanctum/ignis/round-3/close.png))

## Owner's decision

**The owner approved 4.9d (2026-12-19)**, the outcry and HP 1260 included.
