# 4.5c Spire enemies · critic round 1

**Verdict: Pass after fixes.** Both fights are fair at zero Relics apart from one Sentinel contact bug (M2). The Moth could be dodged from all 12 spots tried. The rest of the Musts are drawing faults.

Captures: `r1/`, coordinates in the 1x frame. Replays: `Practice`, zero Relics, zero Soul, Oathblade.

## Must

**M1 · The halberd's blade floats off its pole.**
- Where: guard (412–427, 213–232), lunge (321–346, 258–270), recover (337–354, 263–271), and the tell.
- Wrong: 2–3 px of empty room show between the crescent and the pole. At 1x the lunge reads as a white fish on the floor with a stick above it. In the lock the blade joins the shaft through a socket.
- Fix: in `halberd()`, draw a solid gold neck (about 5 px along the pole) from k = 0 to the crescent's back edge, and lift the pole from `GOLD_DARK`/`GOLD` enough to show against the pews in the low poses.

**M2 · Standing up hurts a Vessel above it, with no tell.**
- Numbers: `sentinelBox` grows from 30 to 44 px in one tick when recover ends. Vaults started at recover tick 4, 10, 16 or 20 are clean. Started at 24, 28 or 32, they cost a Ward on patrol tick 0 with the Vessel's feet 41–43 px up, in clear air above the bent body. A pogo landed at recover tick 46 is punished the same way (hurt on patrol tick 0, feet 44 px up).
- Fix: add a `rise` beat of about 12 ticks after recover, drawn straightening up. Keep the 30 px box through it, and do not let the taller box deal contact until the Vessel is clear of it. Prove it with a vault at every recover tick: no Ward lost on the tick the box grows.

**M3 · The punish looks like the attack.**
- Where: lunge (321–388, 241–272) against recover (337–391, 244–272).
- Wrong: same body, same level pole, same blade. The only changes are a 3 px sink, a 14 px draw-back and a dimmer slit. From silhouette alone, the live blade and the safe window are the same shape.
- Fix: give recover its own pose. Bite the blade into the floor with the pole slanting up to the hands, drop the helm below the shoulder line, and put one knee down. Keep the streaks for the live blade only.

**M4 · The blade is a lavender crescent.**
- Where: guard (412–416, 213–232), edge pixels measure (187, 184, 225).
- Wrong: the lock notes forbid a lavender crescent because that is the Vessel's sign. The round lilac-white light behind the blade in the tell (350–420, 180–240) also reads as a halo.
- Fix: warm `STEEL` to cream-white (about [1.0, 0.96, 0.86]), warm the tell light, and cut its radius from 46 to about 20 so the edge lights up, not a disc.

**M5 · The Moth shows one white dot for eyes in the tell and the dive.**
- Where: tell (139–141, 203–206), dive (161–163, 247–250).
- Wrong: the turned sampling leaves one white blob, and the other eye is lost in a yellow smear. The lock says two cold-gold eyes or none, never one white dot.
- Fix: transform the two eye centres and plot each as one pixel after the bell, with lower emission so they stay gold.

## Should

- **S1 · First turn never comes.** `a.turning` starts undefined, so `++` gives NaN. If the Vessel is behind it and in range on tick 0, the Sentinel never turns: 5 free hits, dead at tick 77. Door arrivals are out of range, so this only bites practice starts, captures and proofs. Fix: `a.turning ??= 0`. Approached from behind in normal play, it turns and tells correctly.
- **S2 · Swings at nothing at the west patrol end.** A Vessel left standing at x 360 is hit once and knocked back, then the Sentinel lunges 22 more times in 3000 ticks without reaching it. Pinned at 360 it is hit 23 of 23; at 358 it is ignored. Fix: sense from the reach it really has at its patrol limit, not a flat 70 px. The proof's `sense <= reach + 4` does not cover the ends.
- **S3 · The blade's hit box is taller than the blade.** The box is 18 px high; the pole is drawn at 12–13 px. A Vessel with its feet 17 px up is hit over visible air (replay: lunge tick 1). Fix: `height` 14.
- **S4 · Backing away beats the lunge without a jump.** Walking back from tell tick 20 is safe at every gap from 32 to 68 px, and from tick 25 at 48 px and beyond. The jump is the lesson. Fix: lengthen the drive or the reach a little, and recheck the shrine and ladder clearances.
- **S5 · The Moth's climb home can hit a still Vessel.** In 309 dodge-then-stand replays, 6 lost a Ward to `rise` (for example floor x 200, stepping 20 px left). Fix: a short flutter before it lifts, or no contact during `rise`.
- **S6 · On the bay ledge, walking does not clear the line.** At x 12–36 the dive is nearly level: every walk of 20–32 px toward the Moth is hit, and at x 12 the wall blocks the other way. A jump toward it works, so it is fair, but it is a second answer. Fix: steepen the line there by raising the home 16–24 px.
- **S7 · Tell pose is muddled up close.** In the tell (370–392, 204–225) the front sleeve crosses the visor, and the glint sits on the pole's tip and joins the back spike into an antler. Fix: route the sleeve beside the helm and centre the glint on the blade's edge.
- **S8 · Robe and helm drift from the lock.** The robe measures about (84, 77, 94), slate rather than cream, and the helm is a pointed hood rather than a bell dome with a knob. Fix: warm and lift `CLOTH`; widen the helm's rows 44–47 and leave a 1 px knob.
- **S9 · Moth on the floor.** In ring (174–222, 312–323) the wings run 2–3 px over the floor's lip and the note is a few dim specks. Fix: raise the ring `lift` when grounded and brighten the first 12 ticks of the note.
- **S10 · Moth tell glow.** The lock asks for a rim, not a soft glow. The white rim already does the work; cut the tell light from radius 44 to about 24.

## Passed

- **Sentinel fairness.** Standing in front is always told for the full 34 ticks. Jumping back is safe from any tell tick up to 3 before the lunge, at every gap from 24 to 68 px. A jump in place is safe from 23 to 3 ticks before, from 32 px out. At 24 px a jump in place always lands on the body, so the Vessel must move back.
- **Trading.** Mashing from the front costs one Ward and kills in 84–107 ticks. A clean pogo chain kills in 143–172 ticks at no cost; as a base verb, that is acceptable.
- **Moth fairness.** Every spot tried (floor, both brackets, ledge, corners) has a safe move from a reaction of 18 ticks. The ring gives two hits, which is the kill, in about 125 ticks. It never embedded in a wall, and the drawn clapper matches its sting box.
- **Reads at 1x.** Sentinel guard and tell are distinct shapes. Moth hover, tell, dive and ring all read; the ring, flat on the floor with wings spread, is a clear punish.
- **Gold in the room.** Both sit right: brass against indigo, below the windows in brightness, matching the bells and the organ.
