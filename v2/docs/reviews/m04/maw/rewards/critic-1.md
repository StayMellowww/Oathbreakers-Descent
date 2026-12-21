# Critic round 1: Gluttony's altar, Vorag's claim, Brann's Count and the Lamprey Greatsword (4.10e)

**Verdict: not ready.** Two Musts. I viewed all 43 captures at 1x and enlarged the key ones 3 to 6 times. I also filmed 19 sequences in a scratch copy with the production renderer. The game code and `gluttony-routes.mjs` were broken and changed only in that copy.

## Must

**M1. The proof behind the new bite rule never swings the Greatsword, and the rule does not hold once it does.**
- **Where:** `tools/gluttony-routes.mjs:256`. `careless()` sets `g.player.state.active = 1`, but the player reads its own `active` (`player.js:82`). That is copied from the state only by `sync()`, in the constructor (`player.js:24`).
- **Evidence:** staged exactly as `careless()` does it, `player.active` is 0 and `player.weapon` is 0, the Oathblade. With `LEECH_FULL` set to 0 (V1's rule), the check still reports 0 wins in 42. It cannot fail on this feature. The verifier's line "no careless fight with it won against any of the seven Keepers" is therefore unproved.
- **With `g.player.active = 1` added:** at 420 the bot does lose all 42 fights. At 0 it wins against six Keepers: Malakor, Midas, Obediah, Syrinx and Ignis 6 of 6 each, Vorag 2 of 6. So the reason for the rule is real.
- **But that bot wastes its Soul biting while full.** I made one change: it bites only when hungry, which the lit grooves are there to teach. Everything else is as careless, over 24 fights each:

| Rule | Malakor | Aurelia | Midas | Obediah | Syrinx | Ignis | Vorag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Greatsword, never biting | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 420 (as built) | **8** | 0 | 1 | 1 | 0 | **14** | 0 |
| 480 | 0 | 0 | 1 | 1 | 0 | 9 | 0 |
| 600 | 0 | 0 | 3 | 0 | 0 | 6 | 0 |
| 900 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |

- **Fix:** arm the bot properly, assert `player.weapon === 3`, and add the "bites only when hungry" bot. Then retune. Time alone does not settle Ignis even at 900. A second limit may be needed, such as cuts landed between Wards, or she may need her own look.

**M2. Bite in the air and the sword stays hanging where it was while the Vessel falls away.**
- **Where:** `gluttony-art.js:120-122`. The eel is drawn at `e.y`, fixed when the bite begins. Only its x end follows the player.
- **Evidence:** bite from feet 200 in the Gullet-Vault. The Vessel is 21 px below the eel by the fourth harmful tick and 81 px below by the last drawn one (feet 303, eel at y 222). For about 16 ticks a grey slab floats in mid-air with nobody holding it. From a standing jump the gap is small and closes, but any falling bite shows it.
- **Fix:** carry the `maw` with the Vessel's height once the bite is over, or draw its root at the hand and bend the neck to the tip. Decide whether the four harmful ticks follow as well. The proof (`drawnSword`) tests the bite only on the floor.

## Should

**S1. The bite does not read as a lamprey's mouth.**
- Raised and swung, the sword is excellent: a round mouth with a ring of teeth. On the bite (film ticks 8 to 9) all of that vanishes in one tick: guard, grip, toothed edge and round mouth. What replaces it is a smooth grey plank.
- Its mouth is open for only two ticks (`gluttony-art.js:124`). It then shows three pale bars in a blunt end for about 17 ticks. At 1x it looks like a spanner. No hand holds it.
- **Fix:** keep the guard and hands at the Vessel, keep the tooth ring visible at the end (three-quarter view, or closing round the foe), and hold it open longer.

**S2. The eel vanishes in one tick.** It never draws shorter than about 45% (`gluttony-art.js:122`). About 22 px of it is there at film tick 27 and gone at 28.
- **Fix:** bring it home into the hand, or let it break up as the swing's end does.

**S3. An upward blow from the floor has almost no wind-up.**
- The start angle points into the ground (`vessel-rig.js:556`: a0 − 92°, then turned −90°), and everything under the floor is clipped.
- Sword cells on the first five drawn wind-up ticks after the press: 12, 21, 26, 39, 77 upward, against 61, 146, 223, 268, 341 forward. It is not whole until the blow starts.
- It looks as if the blade grows out of the stone, and half the tell is lost. It is the same facing left and right.
- **Fix:** wind the grounded upward swing from low behind, above the floor.

**S4. The token is not the last thing out of him.**
- `vorag-art.js:118` says last of all. In fact it leaves at about tick 62, and two more gulps come out after it, the biggest one included, until about tick 100.
- It appears in the same tick span as a gulp, small and often edge-on, since its turn runs from the global tick. In `gluttony-claim-run`'s sequence it is a 3 px white sliver among his teeth. The best beat of the claim is missed.
- **Fix:** finish the gulps first, then a short pause, then the jaw opens for the token alone, face-on. If time is short, use four gulps.

**S5. The stream to a Vessel on a ledge goes wrong twice.**
- **It passes through the ledge.** It rises 80 to 95 px up empty air as a thin beaded thread, through the shelf, and stops at the feet from below (film `claimledge` 25, `claimeast` 25).
- **It does not touch the floor.** On the west ledge its lowest run hangs 6 to 12 px over the stone. `near` (`gluttony-art.js:41`) counts only sideways distance. The proof allows both.
- **Fix:** count the height too, and let it climb the wall or bracket and come over the lip.

**S6. Nothing tells the player the sword is hungry again.**
- The Vessel carries no weapon when idle, so the grooves are seen only during a swing or a bite. They are 1 to 2 px dots that merge on a slope (`lamprey-full`, enlarged 6 times). There is no sound or flash when it becomes ready, and none when the Ward comes back.
- The card says "if it is hungry" but never says the lit marks show it.
- **Fix:** a small glint at the Vessel's hand on the tick it is ready, and a card line that names the lit marks.

**S7. The proofs pass with these broken.** Each was broken alone, against `altar`, `claims`, `forge`, `drawnClaim`, `drawnSword` and `greatsword`.

| Broken | What should catch it |
| --- | --- |
| The sword drawn two ticks behind its blow (`vessel-rig.js`) | Compare blade and blow by angle on each tick |
| The arc cut short from 65 to 40 degrees (`armory.js`) | A small foe at 60 degrees |
| The wet trail, the floor chips, the ribs of the guard or the hands never drawn | Count each |
| The mouth never open in the bite (`gape` fixed at 0.06) | Count pit cells on tick 1 |
| The eel not drawn back in (`maw` life 5) | Require it at age 12 |
| The ring when a Ward is made whole never drawn | Count it for ticks 1 to 12 after |
| Only two gulps, or no swelling as they pass | Count gulps; measure him |
| The token spinning 27 times too fast | Limit its turn per tick |
| The Sin's light on the Vessel never lit | Read `claimLights` |
| The balustrade running through the altar again (`hub-art.js:754`) | Nothing between x 550 and 586 |

Caught: grooves always lit, bite damage, bite height, the Ward's delay, feeding at full Wards, a shorter `LEECH_FULL`, and Vorag not going grey.

## Could

- **C1. The Sin's light snaps off.** The Vessel goes from pale grey to black in one tick (film 123 to 124; one pixel goes from 98,94,92 to 39,35,61). `altar-art.js:457` fades in but not out. The code is shared by every claim; a 10-tick fade cures all.
- **C2. The grounded swing stops early.** The blade is on the floor by the fourth of six active ticks and does not move for the last two, while the blow goes on. This is the Scythe's old C3, and the chips partly cover it.
- **C3. Walking back stretches the eel.** Its tip is fixed, so walking away draws it out to nearly half as long again. It passes as an eel, but not as a sword.
- **C4. Any door makes the sword hungry at once.** `place()` clears `leechFull`, and also a Ward still owed (`player.js:51-52`). Drowning calls it too. Resting does not. No Keeper fight can use it, but it should be a decision.
- **C5. In the pool,** the caption's dark band covers his lower jaw and the stream over the water, and the stream steps up abruptly at the bank.
- **C6.** Beside a wall, blade and eel are drawn over the masonry. The blow passes through too, so the picture is honest.

## What holds

- **The claim's idea.** Light swelling up under his hide, the jaw lifting and the glow running over the stone read as this Keeper and nobody else. His grey, shut-mouthed end is right.
- **Every fall I filmed works:** on the bank, under the water, in the pool, beside him, on top of his head, across from him and on both ledges. In code, the claim proof covers every move on both sides, dying with him, running for the door, the dry pool and the swallowed Vessel. It passes, and the win is saved first.
- **The raised and falling sword** is heavy, handsome and legible, and matches its blow at both facings and in the air. The eye is never covered.
- **The altar** stands clean, 38 px from its arch, and cold, rite and paid are distinct. The chalice is clear when lit and faint when cold.
- **The saint** fits its raised bay with room over it, and the tallies clear it.
- **The forge:** the token on the anvil and the sword rising both read at once.
- **Text:** altar, forge, token, Brann's page, Roland's reply and the armory card are plain, agree with each other and have no quotation marks.
- **Nothing else is harmed by the leech rule.** Only the bite uses `player.leech`. Two foes bitten at once give one Ward. A swap in mid-technique is refused. Biting the Brass Bailiff and the Glass Sentry never stops the game, and all 32 shield cases pass.
- **The story run** passes: 49 checkpoints, 144.9 s, no Ward lost.

## What you did not check

- The full verifier, frame time, sound, slower hardware, and how the sword feels in a person's hands.
- The bots are crude. They show what the rule allows a careless player, not how a real one fares.
- On stairs I saw the swing only after the Vessel had dropped to the steps, and I did not film the bite there.
- The breach and swallowed falls were checked in code, not filmed.
