# Milestone 3.9 · Cues and music

Step 3.9 of [M3-BUILD](../design/M3-BUILD.md): cues for the Wrath wing, the Keeper, the altar, the rewards and the Warden, and a Malakor theme. The FAL batch was approved by the owner on 2026-12-07: "Let's just go with 1 malakor theme (along with everything else listed) for the time being". It came to about $1.28, against an estimate of $1.27.

## What was built

**A voice for every cue** (`FOLEY` in `src/engine/audio.js`). Every cue the game emits now has a sound of its own, and none falls through to the bare hiss. That is 33 new procedural voices:

- The Warden's tell and sweep, the cart's bump, and the drips (silent beyond 420 px).
- Malakor's four tells, each low and rising, so the wind-up is heard before the blow. The phase-two retell of the sweep is a shorter, higher growl, and it was given its cue in `malakor.js`.
- His blows, roar, stagger, leap, column and rain.
- The anvil-altar breaking, the arena's seal, the reveal chord and the fall.
- The shrine's kindle and the rest, the forge and the forging's hammer, the saint's face, presenting to Roland, the claim, the impale and the chains.
- The lock breaking on the Ring.

**Recordings** (`RECORDED`, `SAMPLES`, `assets/audio/`). 17 cues now play a recorded effect, each at its own level. Cues that repeat in a fight have a small rate jitter. The procedural voice stays as the fallback until the file is decoded, or if it fails to load. Prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-39-the-wrath-wing-malakor-and-the-rewards).

**The lock break has a sound.** It had none before. The `lock-break` cue fires 11 ticks into the break, so the recording's creak runs through the heating and its crack lands on the lock's snap at tick 52. The procedural fallback keeps the same timing.

**Wing beds.** A furnace bed plays in the Furnace Walk, the Offering Floor and the Cinder-Anvil (lower there, under the theme). A quarry bed plays on both Slag Stairs rooms and in the Assayer's Loft. Both loop with a 1 s equal-power crossfade baked into the seam, like the hub's beds. The hub layers stay in the hub.

**Malakor's theme** (`MUSIC_BOSS`, `setScene("boss:malakor")`). It fades in over 1.5 s from his reveal and loops for the whole fight. It ends the hub layer if one is playing, and fades out over 4 s when he falls. It is an 83.2 s loop cut from the 90 s piece, with a 2 s crossfade into the start. It plays at a fixed −4 dB and level 0.55.

## Builder's choices for the owner

- **One theme candidate,** as the owner asked. There is no B or C to compare it with.
- **Picks by measurement, not by ear.** The choices were a clear onset and a short tail for blows; the build-up kept for tells, the claim, the saint and the lock; the louder take where the other was near silent; and the steadier bed.
- **Not recorded:** Malakor's tells, scrape, leap, column and rain, the cart, the drips, the rest, the forge, presenting, and the hub cues, which keep their procedural voices. Tells stay procedural so their pitch can rise into the blow. The forging's hammer uses the anvil recordings already shipped.
- **Bed assignment:** furnace where the fires and the anvil are, quarry on the stairs and in the loft.
- **The lock's sound starts before the snap,** so the creak is heard while the lock glows.
- **The theme's level is 0.55,** a little under the title theme's 0.6, because the fight's effects play over it.

## Proof

Run by the verifier (`tools/cue-routes.mjs`, `tools/verify-rooms.mjs`):

- All 50 cues the game emits are voiced, and each of the 33 new voices sounds against a stand-in audio context. A far drip is silent.
- **Recorded cues:** each of the 17 is listed in SAMPLES, ships as a file and keeps a procedural fallback. Once decoded, each plays its recording alone, at its level and within its jitter.
- **Beds:** every room of the Wrath wing (6) has a bed, and its file ships. The existing check that every SAMPLES name exists as a file now covers 35 sounds.
- **The lock:** its crack lands on the snap (`LOCK_CUE + LOCK_CRACK = LOCK.shake`). On the Ring, the break sounds once, 11 ticks in.
- **The theme:** nothing plays before its file has decoded. Then it loops, ends the hub layer, starts only once, and fades over 4 s when he falls.
- **The fight's schedule:** in a full Malakor fight, the seal, the reveal and the fall each sound once and in that order. Every sweep, charge, hack and slam is preceded by its tell's sound. The shortest leads are sweep 12, hack 18, charge 36 and slam 64 ticks.
- **In Chrome** (the local server): all 20 new files decode with the expected lengths and channels (theme 83.17 s stereo, beds 29 s stereo, effects mono). Enabling sound logs no errors.

The full verifier passes.

## Not verified

- **No one has listened.** The audible check in M3-BUILD's proof column is the owner's, and the picks were made by measurement.
- No visual change was made in this step, so it had no critic rounds.

## Owner approval (2026-12-07)

The owner approved 3.9 after listening, with one fix outside audio: Malakor's hitbox ran past his back all the way to his chain. Behind him, the Vessel was hurt without touching his body, and had to swing at the air to hit him.

**The fix** (`malakorBox` in `malakor.js`, `spec.box` in `actors.js`): the box that hurts on contact and takes the Vessel's blows is now his drawn body, not his 64 px footprint, which still moves and places him. Measured from the art with the hammer and chain left out (`tools/malakor-extent.mjs`), he stands about 19 px behind his centre and 24 px in front. The box now reaches 20 behind and 24 in front, against 32 each way before. Kneeling it reaches 32 behind and 32 in front, and bent in the charge 28 behind and 32 in front, as drawn. The verifier now checks that the box meets his drawn back and front within 3 px. It also checks that a Vessel 2 px behind his back is clear, where the old box would have hurt one 8 px away. The fight routes still pass.

3.10 waits for the owner.
