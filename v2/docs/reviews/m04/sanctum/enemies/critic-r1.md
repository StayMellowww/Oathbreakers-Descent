# 4.9c critic, round 1: the Wax Penitent and the Censer Moth

**Verdict: Pass with fixes.** One Must. Both enemies are fair and look good in their rooms. But the Penitent, whose whole point is "strike, then go quiet", loses every time to a player who never goes quiet.

Method: the round-1 captures, the locks and their notes, the code, and node scripts that step the real `Practice` game and rasterise the real draw functions without lighting. `sanctumEnemies` and `sanctumRoute` both pass as of this review. I did not run the full verifier or a browser. Trial fixes below were made in memory only.

## Must

**M1. Hopping and slashing without pause beats the Penitent in one exchange, with no Ward lost.** `penitentThink` in `src/game/sanctum-actors.js`; the `penitent` kind in `src/game/actors.js`.
- The bot jumps whenever it lands and attacks whenever it can, holding toward the Penitent until 24 px away. It never watches the enemy. From 72 starts (gaps of 16 to 55 px, both facings, in front and behind), it won 72 of 72, with no Ward lost and only one blow faced. Mean time 89 ticks.
- From a gap of 18 px the cuts land at hear 7, tell 16, tell 30 and recover 13. Three of the four hits land before the blow, so the stuck hand hardly matters.
- Three standing cuts, one jump at tell 34, then one more cut also wins 72 of 72 with no Ward lost.
- Standing close and mashing wins in about 70 ticks for one Ward.
- The wax turns only pogos. Sword cuts do full damage through the hearing and the tell, so noise costs nothing. The Clockwork Custodian falls to the same bot (12 of 12, no Ward), but it does not teach silence.
- **Fix:** let the wax turn cuts as well as pogos once it has heard. Give the kind `shield: a => a.state === "tell" || (a.state === "hear" && a.timer > 5)`. The first cut still lands. In memory, the bot then never won in one exchange (0 of 72; mean 206 ticks), and `sanctumEnemies` and `sanctumRoute` still passed.
- That fix alone still costs the bot no Wards. To make noise cost something, also let a turned blow hurry the arm, as the Glass Sentry's riposte does. Skipping the tell to tick 30 made the bot lose a Ward in all 72 fights, but also let it win in one exchange again, so tune this with care. That leaves 10 ticks before the blow, so check it is still fair.
- Show the turned cut on the body. The present `ward` spark sits above the hood. Add the hop-and-slash bot to the proof.

## Should

**S1. The Moth usually dies before it ever sweeps.** `censerMothThink`; placement in `src/game/rooms.js` (feet 122).
- The same bot, started on the platform, killed it before any sweep in 59 of 60 runs (37 with no Ward lost). Started from the gallery below, it did so in 56 of 60 (51 with no Ward lost). The quickest kill took 24 ticks: cuts at hover 6 and hover 23.
- It hovers within reach of any jump from its platform. It waits out 44 ticks, wakes only for a grounded Vessel, then hauls for 46 ticks within reach.
- The owner accepted two jumping strikes on the folded Mirror Moth as a prize for spotting it. Here nothing has to be spotted, and the jump lesson is skipped.
- **Fix:** hover out of reach, and turn blows during the haul. In memory: home 28 px higher, `CENSER_MOTH.below` 102, and a shield in `haul`. Kills before a sweep fell to 0 of 120, and both proofs passed. Raising the home alone does not work (56 of 60 from either start), because it comes down to haul. The shield alone leaves 34 of 60 from the platform. A shield needs a visible reason, such as the raised wings or the swinging chain.

**S2. At the ends of its beat the Penitent turns to a sound, then turns its back on it.** `penitentThink`, `seek`.
- At a limit `go()` fails at once, so `seek` gives way to `patrol`, which turns it round on the next tick.
- Penitent at x 462, cuts heard from x 385 every 40 ticks: 11 turns in 240 ticks. The first four changes are seek at 1, patrol at 4, turn away at 5, turn back at 41. The east end (x 598, sound at 688) does the same.
- This is the clearest place to show a player that it hunts by sound, and it reads as a twitch.
- **Fix:** when it cannot go on, hold it there facing the sound, flames leaning, for 40 to 60 ticks before it patrols again.

**S3. The floor mark shows only the hand's place, but the whole arm hurts.** `drawPenitent`, the `tell` marks; `armBox`.
- The marks bracket about 10 px each side of the place. The hit box runs from the body's front edge to 12 px past it.
- I cut from 44, 50 and 56 px, then walked 10 to 28 px toward the Penitent during the tell. All 12 cases were hit at slam 5, up to 31 px inside the aim and well clear of the brackets.
- **Fix:** add a faint run of wax or light along the floor from its front edge to the near bracket, brightening with the tell. Keep the brackets brightest.

**S4. As the arm comes free, its hand passes under the front of the robe.** `penitentPose`, `rise`, ticks 7 to 10.
- The pose blends straight from the hand in front to the hand behind. The red sleeve hangs down the middle of the robe with pale fingers poking out below the hem. It lasts about four ticks, but it is the one frame that reads as something unintended on the body.
- **Fix:** draw the arm behind the body from about rise 5, or lift the hand in an arc over the hump. Capture rise 6, 8 and 10.

**S5. Some proofs cannot fail, or miss a gap.** `sanctumEnemies` in `tools/sanctum-routes.mjs`.
- "Dragged down it harms nobody" asserts `!censerBox(a)` in `spent` and `rise`, but `censerBox` returns null outside `swing`. The run also keeps the Vessel immune (`invul = 2`). I removed the Moth's `harmless` rule and the proof still passed.
- I set body contact to 0 on each enemy in turn. The proof passed both times.
- I removed the Penitent's low box. The proof passed.
- The only exploit tested is the pogo, so M1 and S1 were not seen.
- **Fix:** overlap a Vessel with no immunity in `spent` and `rise` and assert no Ward is lost; do the same in `hover` and patrol and assert one is. Assert the box is 24 px tall while the arm is down. Add the hop-and-slash and standing-mash bots to both enemies, with a least number of blows or sweeps faced.

## Could

- **C1. The raised hand is thin.** The lock notes ask for a long, thick arm. The sleeve is thick, but the fingers are 1 px lines, and in the lit tell capture the hand looks like a bare, bony human hand. Thicken two fingers to 2 px and join some with wax webs. Keep the colour cold. It does not read as a ball on a handle.
- **C2. The arm crosses the robe early in the tell.** At tell 8 to 14 the hand passes over the body and candles and is hard to read. The raised shape is clear from about tell 17, so 23 ticks remain. Swing the hand up behind the hump instead.
- **C3. The censer passes over the Moth's own body and wings** at haul 11 to 15 and swing 2. Draw it behind the Moth while it is being hauled.
- **C4. The Moth's wings jump in one tick** from hanging (spent 53) to raised (rise 0), and the body's tilt snaps level. Ease both over 8 ticks.

## What holds up

- **Tells.** The proof's full tells hold: 50 ticks for the Penitent, 46 for the Moth. A Vessel standing still on the platform was never hurt before the sweep (310 starts).
- **What is drawn is what hurts.** The arm box spans x 461 to 519; the drawn arm reaches 463. The box is 16 px tall and the drawn arm about 13. The robe extends at most 5 px past the body box at the sides.
- **Answers are generous.** Stepping back works as late as tell 34 to 37. A full jump clears the censer from 24 ticks before the sweep to 4 after; a tapped jump from 4 before to 0. Walking away from the Moth works even when begun at haul 38.
- **The Moth's punish works.** Jump, then strike killed it in one drop from all 11 places tried.
- **Going quiet matters once the player does it.** Backing out to 58 px and then cutting 18 ticks into the tell pulled the blow onto the Vessel in two of three cases.
- **The way through is clear.** Running from the gallery across the platform to the high bracket with the Moth alive cost no Ward in 40 tries. The proof shows the arm clear of the doors, the stair and the wax step.
- **Nothing sticks or spins.** A sound late in the blow or early in the stuck time is forgotten, which is what makes the punish safe.
- **Look.** Walk, tell, blow and stuck are four clear outlines, and the face is blank. The Moth has no lit eye, and its haul, sweep and drop differ at a glance. Neither looks like an earlier wing's enemy. Both stand out from their rooms.

## What I could not judge

I saw stills and stepped simulation, not play or sound. I cannot say whether the wet breath, the creak and the leaning flames make a player think "it heard me", whether the tells feel long or short in the hand, or how the new voices sit in the mix. My bots react perfectly and ignore hit-stop. My rasterised frames have no room lighting, so contrast is judged only from the 12 captures. I tested the Oathblade with no Relics worn, not the other weapons, techniques or Relics.
