# Recorded sounds

Generated with **ElevenLabs Sound Effects v3** (`elevenlabs/sound-effects/v3` on FAL) at the owner's request on 2026-12-05 ("generate any necessary sfx … remake the sword swing sfx. Use fal if you need to"). They ship by owner exception (AGENTS.md). 19 candidates were generated, 257 s in all, for about $0.51. Roland's quill was added on 2026-12-06 (3 candidates, 6 s, about $0.01). The chosen originals (mp3, 44.1 kHz) are in [`refs/locked/audio/`](../../refs/locked/audio/); the rejected ones were not kept.

[`audio.js`](../../src/engine/audio.js) loads these files when sound is first enabled. Every cue except the quill keeps its procedural voice as the fallback until its file is decoded, or if it fails to load; the quill is simply silent.

| File | Cue | Source candidate | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `swing-1.ogg` | `blade` (alternates) | swing-a | Single fast sword swing whoosh, light steel blade, dry, no impact | 1 s, influence 0.6 | from 0.24 s, 0.5 s, 0.25 s fade-out, −16 LUFS |
| `swing-2.ogg` | `blade` (alternates) | swing-d | Snappy weapon swing, blade whipped through air, no reverb | 1 s, influence 0.5 | from 0.27 s, 0.5 s, 0.25 s fade-out, −16 LUFS |
| `anvil-1.ogg` | `anvil` (random) | anvil-b | One heavy hammer blow on a forge anvil, ringing iron clang | 2 s, influence 0.6 | 1.4 s, 0.6 s fade-out, −16 LUFS |
| `anvil-2.ogg` | `anvil` (random) | anvil-c | Smith's hammer tapping an anvil once, clear high clink, cathedral echo | 2 s, influence 0.5 | 1.4 s, 0.6 s fade-out, −16 LUFS |
| `door.ogg` | `door` | door-b | Massive iron-banded church door pushed open, deep creak and low boom | 2.5 s, influence 0.5 | from 0.06 s, 2.2 s, 0.8 s fade-out, −16 LUFS |
| `land-heavy.ogg` | `land` past the shake threshold | land-a | Heavy body landing hard on stone from a great height, cloth and armour | 1 s, influence 0.6 | from 0.14 s, 0.7 s, 0.3 s fade-out, −16 LUFS |
| `quill-1.ogg` | `quill` (random) | quill-a | A quill pen scratching quickly across rough parchment, writing a few words | 2 s, influence 0.6 | from 0.10 s, 1.85 s, 0.2 s fade-out, −16 LUFS |
| `quill-2.ogg` | `quill` (random) | quill-b | Feather quill writing on old paper, scratchy strokes, a tap as the line ends | 2 s, influence 0.6 | from 0.26 s, 1.6 s, 0.2 s fade-out, −16 LUFS |
| `bed-narthex.ogg` | Ring bed | narthex-a | Vast ruined cathedral crossing: room tone, wind through broken windows, far waterfall, drips | 30 s, loop, influence 0.4 | 1 s equal-power crossfade baked into the seam (28.9 s loop) |
| `bed-walk.ogg` | West and East Walk bed | walk-a | Crumbling cloister open to a hazy valley: wind, distant waterfall, ivy | 30 s, loop, influence 0.4 | as above |
| `bed-choir.ogg` | Choir Gallery bed | choir-b | High in a ruined cathedral: hollow wind, distant waterfall, low hum of the hall | 30 s, loop, influence 0.4 | as above |
| `bed-undercroft.ogg` | Undercroft bed | under-a | Deep stone undercroft: low rumble, drips into still pools, underground stream | 30 s, loop, influence 0.4 | as above |

All are Opus in Ogg, 48 kHz: one-shots are mono at 64 kb/s, beds stereo at 48 kb/s. The picks were made by measurement, not by ear: tight attack and short tail for the swings, a clear onset for the anvil, door and landing, and steady level for the beds. The owner approved the effects on 2026-12-06 ("SFX sounds good"); the quill was added after that and is not yet auditioned.

## Music

Generated with **ElevenLabs Music v2.5** (`elevenlabs/music/v2.5` on FAL) after the owner said "Yes, try music" on 2026-12-06. Five pieces, 390 s at $0.60 a minute, about $3.90. All five originals are kept in [`refs/locked/audio/`](../../refs/locked/audio/) for reference. The owner kept candidate A as the title theme on 2026-12-06.

| File | Use | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `music-title.ogg` | Prologue and title, looped | music-title-a | Slow solemn sacred hymn on a cathedral pipe organ with low cellos and soft brass, minor key, vast reverb, a restrained swell, no drums | 90 s, instrumental | 85 s seamless loop (crossfade baked into the seam), fixed −4 dB, stereo |
| (candidate) | | music-title-b | Lonely slow hymn on a distant church organ, low strings, a solo cello carrying the melody, no percussion | 90 s, instrumental | not shipped |
| (candidate) | | music-title-c | Wordless choir ("ah" and "oh" only) over pipe organ and low strings, a gentle swell, ends quiet | 90 s, vocals allowed | not shipped; the most dynamic, but words may slip in |
| `music-hub-organ.ogg` | Hub layer | music-hub-organ | Very quiet distant pipe organ playing a hymn far away in a vast ruined cathedral, sparse chords | 60 s, instrumental | 3 s fade-in, 5 s fade-out, −20 LUFS |
| `music-hub-choir.ogg` | Hub layer | music-hub-choir | Faint wordless choir hum with low string drones in an enormous ruined cathedral, ghostly, very sparse | 60 s | as above |

Music plays on its own bus. The title theme loops at `MUSIC_TITLE.level`; hub layers play once at `HUB_LAYER_LEVEL`, first after `HUB_FIRST_GAP` seconds in the hub, then alternating with `HUB_GAP` seconds of silence. Music has no procedural fallback.

Levels and rules live in `audio.js`: `BEDS` (per-room bed and level, crossfaded over `BED_FADE`), `ANVIL_REACH` (the clang fades with distance from the anvil), and the heavy landing, which plays louder and lower the deeper the fall past `SHAKE_FALL_START`.

## Milestone 3.9: the Wrath wing, Malakor and the rewards

Generated on 2026-12-07 after the owner approved the batch ("Let's just go with 1 malakor theme (along with everything else listed) for the time being"). One theme on **ElevenLabs Music v2.5** (90 s, $0.90). Two candidates of each effect and bed came from **ElevenLabs Sound Effects v3**: 17 effects at 69 s and 2 beds at 120 s, so 189 s for about $0.38. The batch came to about $1.28. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/); the rejected candidates were not kept.

The picks were made by measurement, not by ear. For effects that meant a clear onset and a short tail; the louder take where the other was near silent (the Warden's sweep); and a build-up kept for tells and swells. For beds it meant the steadier level. Every recorded cue keeps its procedural voice (`FOLEY` in `audio.js`) as the fallback until its file is decoded. `RECORDED` gives each cue's level and its rate jitter. None of these sounds has been heard by the owner yet.

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `malakor-slam.ogg` | `malakor-slam` | slam-b | Colossal armoured giant slams a huge iron weight into a stone floor, earth-shaking boom | 2 s, influence 0.5 | from 0.03 s, 1.47 s |
| `malakor-sweep.ogg` | `malakor-sweep` | sweep-a | Heavy iron chain swung in a wide arc, fast whoosh with rattling links | 1.5 s | from 0.45 s, 0.75 s |
| `malakor-charge.ogg` | `malakor-charge` | charge-a | Armoured giant charging, iron boots pounding stone, chain dragging | 2 s | from 0.5 s, 1.0 s |
| `malakor-wall.ogg` | `malakor-wall` | wall-a | Huge armoured body crashing into a stone wall, stones cracking | 2 s | from 0.15 s, 1.29 s |
| `malakor-roar.ogg` | `malakor-roar` | roar-a | Monstrous deep roar from inside an iron helmet, metallic echo | 3 s | from 0.15 s, 1.9 s |
| `malakor-hack.ogg` | `malakor-hack` | hack-b | Heavy executioner's axe chopping hard into stone | 1 s | 0.45 s |
| `malakor-stagger.ogg` | `malakor-stagger` | stagger-a | Armoured giant collapsing to one knee, plate clatter, heavy thud | 2 s | from 0.45 s, 0.85 s |
| `warden-tell.ogg` | `warden-tell` | wtell-a | Iron chain wound up and rattled before a swing | 1.5 s | from 0.2 s, 1.15 s |
| `warden-sweep.ogg` | `warden-sweep` | wsweep-a | Spiked iron weight on a chain swinging past | 1 s | from 0.2 s, 0.7 s |
| `impale.ogg` | `impale` | impale-a | A jewel driven onto an iron spike, metallic thunk, long ringing chime | 2 s | from 0.1 s, 1.2 s |
| `chains.ogg` | `chains` | chains-a | Heavy iron chains bursting apart and falling | 2.5 s | from 0.4 s, 1.2 s |
| `lock-break.ogg` | `lock-break` | lock-b | Heavy iron padlock cracking and snapping open | 2 s | from 0.55 s, 1.15 s (creak, then the crack at 0.69 s) |
| `boss-seal.ogg` | `boss-seal` | seal-a | Massive iron portcullis slamming shut, booming in a stone hall | 2.5 s | from 0.09 s, 1.46 s |
| `anvil-break.ogg` | `anvil-break` | anvilbreak-a | Huge iron anvil cracking and splitting under a blow | 2 s | from 0.08 s, 1.02 s |
| `claim.ogg` | `claim` | claim-a | Glowing spirit energy drawn out of a body, rising shimmer, resonant hum | 3 s | from 0.4 s, 2.2 s |
| `saint.ogg` | `saint` | saint-a | Carved stone face on a statue swinging open on a hinge, grinding stone | 2.5 s | from 0.3 s, 2.1 s |
| `kindle.ogg` | `kindle` | kindle-a | Shrine brazier flame igniting, soft whoosh, gentle crackle | 2 s | from 0.15 s, 1.55 s |
| `bed-quarry.ogg` | Slag Stairs (both), Assayer's Loft | quarry-a | Deep underground iron quarry: wind through tunnels, distant hammering, falling gravel | 30 s, loop, influence 0.4 | 1 s equal-power seam crossfade (29 s loop) |
| `bed-furnace.ogg` | Furnace Walk, Offering Floor, Cinder-Anvil | furnace-b | Vast furnace hall: low roaring fire, crackling embers, distant clanks, deep rumble | 30 s, loop, influence 0.4 | as above |
| `music-malakor.ogg` | Malakor's theme, from his reveal until he falls | music-malakor-a | Dark heavy boss theme for a ruined-cathedral game: a slow relentless march, low brass and war drums, anvil strikes on the beat, organ in a minor key, low string drones, no ending so it can loop; no vocals | 90 s, instrumental | 83.2 s loop: seam at 85.17 s, 2 s equal-power crossfade into the start, fixed −4 dB, stereo 96 kb/s |

Every effect has a 5 ms fade-in and a fade-out over the last 35% of its length (at most 0.3 s). It is set to −16 LUFS, measured over the cut with 0.5 s of silence padded on, with a limiter at 0.95, then encoded as mono Opus at 64 kb/s. The beds are stereo Opus at 48 kb/s and play at 0.75 (0.6 under the theme in the Cinder-Anvil). The theme plays at `MUSIC_BOSS.malakor.level` (0.55), fades in over 1.5 s and fades out over 4 s when he falls.

The lock-break cue is new in 3.9. It fires `LOCK_CUE` (11) ticks into the lock break on the Ring, so the recording's crack lands on the lock's snap at tick 52 (`LOCK.shake`).

## Milestone 4.5f: the Gilded Spire and Aurelia

Generated on 2026-12-14 after the owner approved the batch ("Approve the batch"). One theme on **ElevenLabs Music v2.5** (90 s, $0.90). Two candidates of each effect and the bed came from **ElevenLabs Sound Effects v3**: 11 effects at 81 s and one bed at 60 s, so 141 s for about $0.28. The batch came to about $1.18, against an estimate of $1.20. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/) (`spire-*.mp3`, `music-aurelia-a.mp3`); the rejected candidates were not kept.

Picks were made by measurement, as in 3.9: a clear onset and a short tail for blows, the louder take where the other was faint (the Sentinel's sweep, the Moth's ring), and the steadier take for the held note and the bed (the other bed was silent for its first 3 s). Every recorded cue keeps its procedural voice as the fallback. Tells stay procedural. None of these has been heard by the owner yet.

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `aurelia-wing-strike.ogg` | `aurelia-wing-strike` | wing-a | Huge feathered wings beating down once, a low gust across stone | 3 s | from 0.6 s, 0.9 s |
| `aurelia-dive-strike.ogg` | `aurelia-dive-strike` | dive-a | Heavy bronze bell slamming down onto stone from above | 3 s | from 0 s, 1.4 s |
| `aurelia-reply-strike.ogg` | `aurelia-reply-strike` | reply-a | Bronze bell struck hard against a stone ledge, ringing out, chips scattering | 3.5 s | from 0.32 s, 0.9 s |
| `aurelia-descent-strike.ogg` | `aurelia-descent-strike` | descent-b | A bell tower's stone vault resonating, a huge low hum, grit falling | 5 s | from 0.3 s, 3.0 s |
| `aurelia-phase.ogg` | `aurelia-phase` | phase-a | A ring of holy light shattering, crystalline burst, rising choral shimmer | 4 s | from 0.2 s, 1.9 s |
| `aurelia-stagger.ogg` | `aurelia-stagger` | stagger-b | Feathered wings ruffling as a winged figure staggers, a bell clanks on stone | 2 s | from 0.7 s, 0.85 s |
| `aurelia-defeat.ogg` | `aurelia-defeat` | defeat-b | A winged figure collapsing onto stone, a cracked bell's last dull ring | 5 s | from 0.28 s, 1.2 s |
| `aurelia-seal.ogg` | `aurelia-seal` | seal-a | Stone and iron gate slamming shut in a bell tower, bells shudder | 4 s | from 0 s, 2.2 s |
| `aurelia-hymn.ogg` | `aurelia-hymn-tell` (looped until the strike, the claim's silence or her fall) | hymn-a | A single soprano voice holding one pure ah, cathedral reverb | 6 s, loop | 5.5 s loop, 0.5 s equal-power seam |
| `sentinel-sweep.ogg` | `sentinel-sweep` | sentinel-b | Bronze halberd sweeping through the air, ending in a small bell chime | 2 s | from 0.45 s, 0.75 s |
| `moth-ring.ogg` | `moth-ring` | moth-b | A small bronze hand bell ringing once, decaying in a stone hall | 3 s | from 0.05 s, 0.95 s |
| `bed-spire.ogg` | Pilgrim Landing, both Bell Shaft rooms, the belfry | bed-a | High in a stone bell tower: wind through louvres, slats creaking, a far bell now and then | 30 s, loop | 1 s equal-power seam (29 s loop), −35 LUFS like the quarry bed |
| `music-aurelia.ogg` | Aurelia's theme, from her reveal until she falls | music-aurelia-a | Dark gothic boss theme for a fallen seraph in a gilded bell tower: organ, low strings, tolling bells, wordless choir, a soprano line that breaks off into silence before the choir returns | 90 s | 86 s loop with a 2 s equal-power seam into the start, set to Malakor's loudness (−19.6 LUFS), stereo 96 kb/s |

Effects are processed as in 3.9 (5 ms fade-in, fade-out over the last 35% to 0.3 s, −16 LUFS, limiter at 0.95, mono Opus 64 kb/s). The Choir Landing and the Choir Archive reuse the Choir Gallery's bed at 0.75; the belfry plays the Spire bed at 0.6 under her theme. Her theme's soprano breaks off about 58 s in and the choir returns at 66 s, as asked for. Her two-note drone now plays only until the theme has decoded.

## Milestone 4.6f: the Vault of Gilded Sorrow and Midas-Vane

Generated on 2026-12-16 after the owner approved the batch ("Approve the batch"). One theme on **ElevenLabs Music** (90 s, $0.90). Two candidates of each effect and the bed came from **ElevenLabs Sound Effects v3** (the estimate named v2, which FAL is retiring; v3 is the same price and is what 4.5f used): 13 effects at 86 s and one bed at 60 s, so 146 s for about $0.29. The batch came to about $1.19, against an estimate of $1.21. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/) (`vault-*.mp3`, `music-midas-a.mp3`); the rejected candidates were not kept.

Picks were made by measurement, as before: the earlier and cleaner onset for blows, and the louder take where the other was faint (the Dividend, the coin, the seal, the Scarab). The steadier of the two beds was kept: its loudest moment stands 17 dB over its average, against 22 dB for the other. Blows are trimmed so that the impact lands within 0.05 s of the cue, because their procedural voices strike at once. Every recorded cue keeps its procedural voice as the fallback. Tells stay procedural, and so do the Count, the Back Tally, the rise and the Scarab's tell and skid. None of these has been heard by the owner yet.

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `midas-slam.ogg` | `midas-slam` | slam-a | A huge iron-bound ledger slammed down onto stone, coins jumping | 3 s | from 0.74 s, 0.75 s; plays at full level (one short thud, quieter by measure) |
| `midas-weigh.ogg` | `midas-weigh` | weigh-b | A great brass balance beam swung hard, a low whoosh, chains and pans | 3 s | from 0.08 s, 1.75 s |
| `midas-stamp.ogg` | `midas-stamp` | stamp-b | A huge brass seal stamp pounded onto stone, a clack and a ring | 3 s | from 0.92 s, 1.1 s |
| `midas-collect.ogg` | `midas-collect` | collect-a | Hundreds of gold coins rolling across stone into one heap | 4 s | from 0.40 s, 3.4 s |
| `midas-dividend.ogg` | `midas-dividend` | dividend-b | A heavy pour of gold coins falling from high above onto stone | 4 s | from 0.27 s, 3.2 s |
| `midas-burst.ogg` | `midas-burst` | burst-a | A gilded breastplate bursting open, coins scattering | 4 s | from 0.98 s, 2.3 s |
| `midas-stagger.ogg` | `midas-stagger` | stagger-b | A giant armoured figure staggering, gold plates clanking, coins spilling | 3 s | from 0.36 s, 2.0 s |
| `midas-defeat.ogg` | `midas-defeat` (new: his fall, in place of the shared `boss-defeated`) | defeat-a | A giant in gilded armour collapsing to its knees, coins trickling out, then quiet | 5 s | from 0.44 s, 3.1 s |
| `midas-coin.ogg` | `midas-coin` | coin-b | A single gold coin knocked loose, bouncing and settling on stone | 2 s | from 0.08 s, 0.9 s; level 0.4, the widest jitter (his most frequent sound) |
| `midas-seal.ogg` | `midas-seal` (new: his chamber's seal, in place of the shared `boss-seal`) | seal-a | A heavy brass and iron vault door slamming shut, bolts locking | 4 s | from 0.60 s, 2.3 s |
| `bailiff-slam.ogg` | `bailiff-slam` | flail-b | A heavy brass flail ball smashing onto stone, a boom and a chain rattle | 3 s | from 0.04 s, 1.5 s |
| `shield.ogg` | `shield` (a strike turned by a shield; only the Bailiff has one) | shield-b | A sword glancing off a thick brass shield, a short bright ring | 2 s | from 0.04 s, 0.7 s |
| `scarab-roll.ogg` | `scarab-roll` | scarab-b | A small metal beetle covered in coins rolling fast across stone | 3 s | from 0.22 s, 2.6 s |
| `bed-vault.ogg` | Counting Hall, Balance Bridge, Ledger Room, both Hoard Descent rooms, the Hoard Chamber | bed-a | A vast treasure vault: a deep hush, far coins trickling, a balance beam creaking, a slow drip | 30 s, loop | 1 s equal-power seam (29 s loop), −35 LUFS like the other beds |
| `music-midas.ogg` | Midas-Vane's theme, from his reveal until he falls | music-midas-a | A slow counting-house dirge for a gilded tax-collector in a vault: harpsichord, low strings, muted brass, a ticking ledger pulse, coins in the percussion, a wordless choir that falters and returns | 90 s | 86 s loop with a 2 s equal-power seam into the start, set to the other themes' loudness (−19.6 LUFS), stereo 96 kb/s |

Effects are processed as in 3.9. The Hoard Chamber plays the Vault bed at 0.6 under his theme. Measured by loudness, the theme builds from about 45 s to the end rather than thinning in the middle as asked; whether its choir falters can only be told by ear.

## Milestone 4.7f: the Clockwork Cloister and Obediah

Generated on 2026-12-17 after the owner approved the batch ("Approved"). One theme on **ElevenLabs Music v2.5** (90 s, $0.90). Two candidates of each effect and the bed came from **ElevenLabs Sound Effects v3** (the estimate named v2, as in 4.6f; v3 is the same price): 13 effects at 90 s and one bed at 60 s, so 150 s for about $0.30. The batch came to about $1.20, against an estimate of $1.22. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/) (`cloister-*.mp3`, `music-obediah-a.mp3`); the rejected candidates were not kept.

Picks were made by measurement, as before:
- **For blows,** the earlier and cleaner onset, and the louder take where the other was faint.
- **For the counterweight and the Custodian's chain,** the take whose loudest moment falls closest to the cue's own timing. The counterweight lands 12 ticks (0.2 s) after it drops, and the Custodian's weight 10 ticks after its swing, so each drop is cut so that it peaks at the landing.
- **Lengths** follow the states they sound under: his kneel is 70 ticks, his sleep 80, the pendulum's lowering 90.
- **The bed:** the two takes were equally steady (each about 7 dB from peak to average), so the narrower loudness range was kept: 2.4 LU against 3.3.

Every recorded cue keeps its procedural voice as the fallback. Some cues stay procedural so the clock and the tells keep exact timing: his tick and tock (which follow his tempo), his four tells, the counterweight's warning, and the Custodian's tell and rewind. None of these has been heard by the owner yet.

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `obediah-sweep.ogg` | `obediah-sweep` (Key Sweep) | sweep-a | A heavy iron clock key swung low in one fast arc, a deep whoosh ending in a ratcheting click | 3 s, influence 0.6 | from 0.33 s, 0.65 s |
| `obediah-weight.ogg` | `obediah-weight` (the counterweight's drop) | weight-a | A massive bronze clock counterweight released and dropping fast on its chain | 3 s, influence 0.6 | from 1.58 s, 0.45 s; peaks at the landing; level 0.6 |
| `obediah-weight-land.ogg` | `obediah-weight-land` | land-a | A huge bronze clock counterweight slamming into a stone floor, a deep boom and a chain jangle | 3 s, influence 0.6 | from 0.38 s, 1.05 s |
| `obediah-hand.ogg` | `obediah-hand` (the Hour Hand) | hand-b | A giant iron clock hand sweeping across in one heavy stroke, a sharp metallic whoosh and a hard clunk | 3 s, influence 0.4 | from 0.40 s, 1.2 s |
| `obediah-stopped.ogg` | `obediah-stopped` (the Stopped Hour's release) | stopped-b | A great clock mechanism released all at once, gears whirring fast, a heavy bronze pendulum swinging past | 4 s, influence 0.4 | from 1.85 s, 1.6 s |
| `obediah-lower.ogg` | `obediah-lower` (the pendulum lowered) | lower-a | A huge clock pendulum lowered on groaning chains, ratchets clicking, a deep metal creak | 4 s, influence 0.6 | from 0.65 s, 1.6 s |
| `obediah-stagger.ogg` | `obediah-stagger` | stagger-a | An old clockmaker in heavy robes collapsing to one knee, brass tools clattering, a spring twanging | 3 s, influence 0.6 | from 0.03 s, 1.3 s |
| `obediah-sleep.ogg` | `obediah-sleep` | sleep-b | A large clockwork mechanism winding down and slowing to a stop, the ticks spacing out | 4 s, influence 0.4 | from 0.11 s, 1.4 s |
| `obediah-wake.ogg` | `obediah-wake` | wake-b | A clock spring wound tight with a ratchet, then a gear catching and the ticking starting again | 3 s, influence 0.4 | 1.2 s |
| `obediah-defeat.ogg` | `obediah-defeat` | defeat-b | A giant cathedral clock stopping for good: the pendulum's last tick, gears grinding to rest, a bronze bell's fading hum | 5 s, influence 0.4 | from 0.06 s, 3.8 s |
| `obediah-seal.ogg` | `obediah-seal` | seal-b | A heavy iron gate with clockwork bolts slamming shut and locking, echoing in a stone hall | 4 s, influence 0.4 | from 0.33 s, 1.3 s |
| `custodian-swing.ogg` | `custodian-swing` | cswing-b | A heavy iron weight on a chain swung around by a clockwork machine, a whoosh and clanking links | 3 s, influence 0.4 | from 1.05 s, 0.6 s; peaks at the landing |
| `custodian-land.ogg` | `custodian-land` | cland-a | A heavy iron weight on a chain crashing down onto stone, a thud and rattling links | 3 s, influence 0.6 | from 1.60 s, 0.5 s |
| `bed-cloister.ogg` | Sundial Court, both Counterweight Stair rooms, the Sleeping Gallery, the Keeper's Workshop, the Dormitory | bed-b | A vast still stone cloister: slow clockwork ticking deep inside the walls, a distant bronze bell, faint wind, dust settling | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS like the other beds |
| `music-obediah.ogg` | Obediah's theme, from his reveal until he falls | music-obediah-a | A slow clockwork requiem for an old clockmaker: pipe organ and low strings over a heavy steady escapement tick, a tolling bronze bell on the downbeat, a weary wordless voice, one steady tempo, no drum kit | 90 s | 78 s loop with a 2 s equal-power seam into the start, cut before the fade that closes the take at 80 s; set to the other themes' loudness (−19.6 LUFS), stereo 96 kb/s |

Effects are processed as in 3.9. The Dormitory plays the Cloister bed at 0.6 under his theme. Measured by loudness, the theme holds steady from 15 s to 80 s; whether its tick sits well against his own procedural tick, which follows his tempo, can only be told by ear.

## Milestone 4.8f: the Mirror-Spire Gardens and Syrinx

Generated on 2026-12-18 after the owner approved the batch ("Approved"). One theme on **ElevenLabs Music v2.5** (90 s, $0.90). Two candidates of each effect and the bed came from **ElevenLabs Sound Effects v3**: 12 effects at 82 s and one bed at 60 s, so 142 s for about $0.28. The batch came to about $1.18, as estimated. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/) (`gardens-*.mp3`, `music-syrinx-a.mp3`).

Picks were made by measurement, as before: the cleaner, steeper onset for blows, and the louder take where the two were alike. Every recorded cue keeps its procedural voice as the fallback. Every tell stays procedural, with the reflections' glint and ring, and her vault's leap, slip, mask and flinch.

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `syrinx-thrust.ogg` | `syrinx-thrust` | thrust-a | A slender silver spear thrust forward very fast, one sharp airy whoosh with a thin steel ring | 3 s, influence 0.6 | from 0.24 s, 0.5 s |
| `syrinx-land.ogg` | `syrinx-land` (the vault's landing) | land-b | A tall armoured duelist landing spear-first on marble, one hard impact, cracking stone, a bright ring | 3 s, influence 0.4 | from 0.50 s, 0.6 s |
| `syrinx-blades.ogg` | `syrinx-blades` | blades-a | Two thin silver blades slashed outward at once, a quick double metallic swish | 3 s, influence 0.6 | from 0.26 s, 0.55 s |
| `syrinx-split.ogg` | `syrinx-split` (a reflection splitting off) | split-b | A pane of glass splitting cleanly in two, a crystalline crack and a short high shimmer | 3 s, influence 0.4 | from 0.10 s, 0.8 s; level 0.5, under the Vessel's own hit |
| `syrinx-break.ogg` | `syrinx-break` (a reflection broken) | break-b | A tall thin mirror smashed by one blow from above, shards tinkling onto stone | 3 s, influence 0.4 | from 0.20 s, 0.8 s |
| `syrinx-glass.ogg` | `syrinx-glass` (her step into the glass) | glass-a | A ghostly figure slipping into a mirror, a soft descending glassy shimmer, then hush | 3 s, influence 0.6 | from 0.42 s, 1.2 s |
| `syrinx-stagger.ogg` | `syrinx-stagger` | stagger-a | A fencer in light silver armour dropping to one knee on marble, plates clattering | 3 s, influence 0.6 | from 0.69 s, 0.7 s |
| `syrinx-burst.ogg` | `syrinx-burst` (the great mirror) | burst-b | A gigantic cathedral mirror bursting, a huge crash, then a long rain of glass | 5 s, influence 0.4 | from 0.11 s, 3.2 s |
| `syrinx-defeat.ogg` | `syrinx-defeat` | defeat-a | A silver-armoured duelist sinking to her knees, a spear ringing on marble, the last shards settling | 5 s, influence 0.6 | from 0.18 s, 2.2 s |
| `syrinx-seal.ogg` | `syrinx-seal` | seal-a | A heavy iron gate set with mirrored glass slamming shut and locking, glass rattling | 4 s, influence 0.6 | from 0.32 s, 1.3 s |
| `sentry-thrust.ogg` | `sentry-thrust` (Glass Sentry) | sentry-a | A narrow blade of glass thrust forward fast, a brittle whoosh with a thin glassy scrape | 3 s, influence 0.6 | from 0.81 s, 0.4 s; both takes were very faint, so it is raised 26 dB |
| `mirror-moth-sweep.ogg` | `mirror-moth-sweep` | moth-a | A large pale moth with mirrored wings swooping past, a soft fluttering whoosh, a faint glass shimmer | 3 s, influence 0.6 | from 1.26 s, 0.75 s |
| `bed-gardens.ogg` | all seven Gardens rooms | bed-b | A vast ruined garden of mirrors at night: thin wind over glass, far falling water, a very faint crystalline ringing | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS like the other beds |
| `music-syrinx.ogg` | Syrinx's theme, from her reveal | music-syrinx-a | A swift, cold duel in a ruined hall of mirrors: solo violin answered by its own softer echo, glass harmonica, pizzicato and harpsichord on a light quick pulse, a distant wordless voice; in the second half the music lifts | 90 s | 0 to 58 s of the take: a 56 s loop with a 2 s equal-power seam, −20.5 LUFS, stereo 96 kb/s |
| `music-syrinx-lift.ogg` | her theme from the blow that bursts the great mirror | music-syrinx-a | (the same take) | 90 s | 60 to 86 s of the take: a 25 s loop with a 1 s seam, −18 LUFS, stereo 96 kb/s |

Effects are processed as in 3.9. The take runs level for 60 s and then rises by about 6 dB, as asked for, so it is cut there into two loops. The rise is eased to 2.5 dB so the fight's effects stay clear over it. The first loop's length was chosen where the take's own pulse (about 0.89 s) lines up best with itself; the lift is freer and matches itself only weakly, so its seam is the one to listen for.

## Milestone 4.9f: the Ruby Sanctum and Ignis

Generated on 2026-12-19 after the owner approved the batch ("Approved"). One theme on **ElevenLabs Music v2.5** (90 s, $0.90). Two candidates of each effect and the bed came from **ElevenLabs Sound Effects v3**: 12 effects at 82 s and one bed at 60 s, so 142 s for about $0.28. The batch comes to about $1.18 at the listed rates, as estimated. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/) (`sanctum-*.mp3`, `music-ignis-a.mp3`).

Picks were made by measurement, as before: the cleaner, steeper onset for blows, and the louder take where the two were alike. Every recorded cue keeps its procedural voice as the fallback. Every tell stays procedural, with her call, the ring where she has heard something, her weeping and the snap of her head, the Penitent's hearing and pulling free, and the Moth's spent censer.

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `ignis-swing.ogg` | `ignis-swing` (Heart Swing) | swing-b | A heavy iron censer of burning coals swung low and fast on a chain, one deep whoosh with a short rattle | 3 s, influence 0.4 | from 0.88 s, 0.45 s |
| `ignis-light.ogg` | `ignis-light` (the Long Light, both beams) | light-b | A blade of holy light bursting from an opened censer, a searing roar with a bright glassy ring | 3 s, influence 0.4 | from 0.33 s, 1.0 s |
| `ignis-hands.ogg` | `ignis-hands` (Votive Hands) | hands-b | Two huge hands slammed into molten wax on stone, one deep wet thud and a burst of flame | 3 s, influence 0.4 | from 0.65 s, 0.6 s |
| `ignis-cry.ogg` | `ignis-cry` (her outcry) | cry-a | A single short sung cry from a solemn woman singer, one loud wordless note in a stone cathedral | 3 s, influence 0.6 | from 0 s, 1.8 s |
| `ignis-bell.ogg` | `ignis-bell` (a hanging bell rung) | bell-b | A small iron bell on a long chain struck once by a sword, a clear ring that slowly fades | 3 s, influence 0.4 | from 0 s, 1.8 s |
| `ignis-hush.ogg` | `ignis-hush` (the candles going out) | hush-a | Hundreds of candles blown out at once in a great stone hall, one long soft rush dying into silence | 3 s, influence 0.6 | from 0.58 s, 1.4 s; raised 25 dB |
| `ignis-stagger.ogg` | `ignis-stagger` | stagger-a | A tall robed figure with iron censers stumbling to one knee on stone, cloth, chains, a dull thud | 3 s, influence 0.6 | from 1.14 s, 0.8 s; raised 20 dB |
| `ignis-open.ogg` | `ignis-open` (the great heart) | open-a | A gigantic iron furnace shaped like a heart cracking open, a huge roar of fire and a deep double heartbeat | 5 s, influence 0.6 | 0.04 to 2.9 s, with the double beat from 3.45 s laid over its start; 2.8 s |
| `ignis-defeat.ogg` | `ignis-defeat` | defeat-a | A tall robed candle-bearer sinking to her knees, censers set down, candles guttering out, a last long sigh | 5 s, influence 0.6 | from 0.14 s, 3.8 s; raised 24 dB |
| `ignis-seal.ogg` | `ignis-seal` | seal-b | A massive black iron furnace door slamming shut and bolting, a hot hiss of steam after it | 4 s, influence 0.4 | from 0 s, 1.4 s |
| `penitent-slam.ogg` | `penitent-slam` (Wax Penitent) | slam-a | A heavy arm of half-hard candle wax slapping onto stone, one thick wet thud with a sticky spatter | 3 s, influence 0.6 | from 0.42 s, 0.6 s |
| `censer-swing.ogg` | `censer-swing` (Censer Moth) | censer-a | A small smoking censer swung past on a thin chain by a large moth, a soft whoosh with a light jingle | 3 s, influence 0.6 | from 1.34 s, 0.55 s; raised 18 dB |
| `bed-sanctum.ogg` | all six Sanctum rooms | bed-a | A vast ruined sanctum at night: hundreds of candles guttering, slow drips of wax, water falling far away, a faint low hum in the stone | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS like the other beds; raised 15 dB |
| `music-ignis.ogg` | Ignis's theme, from her reveal | music-ignis-a | A slow, severe vigil in a minor key: low solo cello, bowed bells, a distant wordless alto and a heartbeat drum at about 60 beats a minute; at one minute the music lifts | 90 s, instrumental | 0 to 54 s of the take: a 52 s loop with a 2 s equal-power seam, −20.5 LUFS, stereo 96 kb/s |
| `music-ignis-lift.ogg` | her theme from the tick the great heart opens | music-ignis-a | (the same take) | 90 s, instrumental | 60 to 81 s of the take: a 20 s loop with a 1 s seam, −18 LUFS, stereo 96 kb/s |

Effects are processed as in 3.9. The take keeps a strict four-second bar, so both loops are cut on its bars. At one minute it grows brighter more than louder: the high band rises by 15 to 25 dB and the whole by about 2 dB. The music stops for each Hush, in code.

## Milestone 4.10f: the Osseous Maw and Vorag

Generated on 2026-12-21 after the owner approved the batch ("Approved"). One theme on **ElevenLabs Music v2.5** (90 s, $0.90). Two candidates of each effect and the bed came from **ElevenLabs Sound Effects v3**: 16 effects at 110 s and one bed at 60 s, so 170 s for about $0.34. The batch comes to about $1.24 at the listed rates, as estimated. The chosen originals are in [`refs/locked/audio/`](../../refs/locked/audio/) (`maw-*.mp3`, `music-vorag-a.mp3`).

| File | Cue | Source | Prompt (abridged) | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `vorag-bite.ogg` | `vorag-bite` (the Long Bite) | bite-a | A gigantic beast's jaws of worn stone teeth slam shut on a wet stone floor, one huge deep crunching impact, short, dry tail | 3 s, influence 0.6 | from 0.24 s, 0.9 s |
| `vorag-lash.ogg` | `vorag-lash` (the Tail Lash, both blows) | lash-a | A massive wet tail whips low across a stone floor, one heavy fast whoosh with a slap of spraying water | 3 s, influence 0.6 | from 0.26 s, 0.75 s; raised 25 dB, −17 LUFS |
| `vorag-retch.ogg` | `vorag-retch` | retch-a | A huge old beast heaves once from deep in its throat and throws up a load of water and dry bones | 3 s, influence 0.6 | from 0.28 s, 1.1 s; raised 21 dB |
| `vorag-breach.ogg` | `vorag-breach` (the Rising) | breach-a | A whale-sized beast bursts straight up out of shallow water, one sudden explosive rush of water and a deep boom | 3 s, influence 0.6 | from 0 s, 0.95 s |
| `vorag-fall.ogg` | `vorag-fall` (down on the bank) | fall-b | An enormous heavy beast carrying stone slabs crashes down onto a flooded stone floor, one deep ground-shaking thud and a splash | 3 s, influence 0.4 | from 0.08 s, 1.0 s |
| `vorag-draught.ogg` | `vorag-draught` (the Great Draught) | draught-b | One long immense inward breath of a giant beast drinking a flooded hall dry, roaring suction of water and air | 3 s, influence 0.4 | from 0.3 s, 1.5 s; raised 25 dB |
| `vorag-swallow.ogg` | `vorag-swallow` | swallow-a | A gigantic throat swallows something whole, one deep wet gulp, close and hollow | 3 s, influence 0.6 | from 1.36 s, 0.6 s; raised 18 dB |
| `vorag-stagger.ogg` | `vorag-stagger` | stagger-b | A huge weary beast groans and slumps onto wet stone, stone slabs on its back grinding, a dull heavy thud | 3 s, influence 0.4 | from 0.72 s, 1.3 s; raised 19 dB |
| `vorag-tide.ogg` | `vorag-tide` (the tide comes in) | tide-a | The stone bed of a pool breaks open with a deep crack and a great flood of water wells up and spreads across a stone hall | 5 s, influence 0.6 | from 0.17 s, 2.2 s |
| `vorag-defeat.ogg` | `vorag-defeat` | defeat-a | An enormous old beast lays its head down on wet stone, one last long tired sigh, water trickling away into silence | 5 s, influence 0.6 | from 0.25 s, 4.5 s; raised 25 dB, −19 LUFS |
| `vorag-seal.ogg` | `vorag-seal` (the Gullet-Vault) | seal-a | A massive slab of stone and bone grinds down and slams shut in a flooded stone vault, deep boom, water dripping after | 4 s, influence 0.6 | from 0.02 s, 1.8 s |
| `crawler-snap.ogg` | `crawler-snap` (Rib Crawler) | snap-a | A cage of dry ribs claps shut on a stone floor, one hard hollow bone clack, short | 3 s, influence 0.6 | from 1.88 s, 0.45 s; its click is too short to reach −16, so −23.5 LUFS, at full level |
| `leech-lunge.ogg` | `leech-lunge` (Cistern Leech) | leech-b | A large leech lunges fast along the surface of shallow water, one quick wet rush and a slap | 3 s, influence 0.4 | from 0.2 s, 0.8 s |
| `cistern-drain.ogg` | `cistern-drain` (the lever pulled) | drain-b | A heavy rusted iron lever is thrown with a clank, a stone sluice opens, and a cistern of water rushes and gurgles away | 5 s, influence 0.4 | from 0.2 s, 3.9 s; −18 LUFS |
| `greatsword.ogg` | `greatsword` (the Lamprey Greatsword's swing) | great-b | A huge heavy two-handed greatsword swung once, one slow deep whoosh of air, dry, no impact | 3 s, influence 0.4 | from 0.74 s, 0.75 s |
| `lamprey-drink.ogg` | `lamprey-drink` (its bite gives back a Ward) | drink-b | A lamprey mouth latches on and drinks once, a short wet draw followed by a soft warm healing chime | 3 s, influence 0.4 | from 1.45 s, 1.1 s; raised 25 dB, −19 LUFS |
| `bed-maw.ogg` | all six Maw rooms | bed-a | A vast flooded ossuary at night: slow water moving in stone channels, far echoing drips, low hollow wind through giant ribs | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS like the other beds; raised 5 dB |
| `music-vorag.ogg` | Vorag's theme, from his reveal | music-vorag-a | Dark gothic boss battle music for an ancient, enormous, sorrowful beast: low bowed double basses and contrabassoon, a deep skin drum and dry bone clacks at about 66 beats a minute, a far low male choir on open vowels; at one minute the music rises like a flood | 90 s, instrumental | 9.94 to 56.25 s of the take: a 44.3 s loop with a 2 s equal-power seam, −20.5 LUFS, stereo 96 kb/s |
| `music-vorag-lift.ogg` | his theme from the tick the tide comes in | music-vorag-a | (the same take) | 90 s, instrumental | 63.66 to 79.43 s of the take: a 14.8 s loop with a 1 s seam, −18 LUFS, stereo 96 kb/s |

Effects are processed as in 3.9, to −16 LUFS where the table names no other level. The take keeps a strict 3.69-second bar, so both loops are cut to whole bars (twelve and four). The music and the room's bed stop for each Great Draught, in code (`MUSIC_BOSS.vorag.still`).

## Milestone 5.11: the finale

Generated on 2026-12-22 after the owner approved the batch ("Approved"). Four pieces on **ElevenLabs Music v2.5** ($3.15) and two candidates each of 36 effects and three beds on **ElevenLabs Sound Effects v3** (444 s, about $0.89): about $4.04 at the listed rates, as estimated. The originals in use are in [`refs/locked/audio/`](../../refs/locked/audio/) as `finale-*.mp3`; the other takes, every full prompt and request id are in [`docs/reviews/m05/sounds/`](../../docs/reviews/m05/sounds/record.json). **The takes were chosen by the owner (2026-12-22).**

| File | Cue | Source | Prompt | Settings | Processing |
| --- | --- | --- | --- | --- | --- |
| `relic-home.ogg` | `relic-home` (a Relic comes home) | finale-relic-home-b | A sacred relic flies home and settles into its bearer: a quick rush of air, a warm golden chime and a soft deep bell, magical, short tail | 3 s, influence 0.4 | from 0 s, 1.8 s; lowered 1.3 dB |
| `stone-form.ogg` | `stone-form` (a stone takes shape) | finale-stone-form-b | A stone platform takes shape out of light in the open air: a short airy shimmer, then small stones clicking together into one solid slab, quiet, no boom | 3 s, influence 0.4 | from 0.33 s, 0.9 s; raised 10.4 dB |
| `armor-heavy.ogg` | `armor-heavy` (a blow of two Wards) | finale-hurt-heavy-b | A crushing blow lands on a small hooded figure: one deep heavy impact with thick glass cracking, sudden, dry, very short tail, no voice | 3 s, influence 0.4 | from 0.13 s, 1.2 s; raised 3.8 dB |
| `ring-break.ogg` | `ring-break` (the Ring shatters (Ending B)) | finale-ring-break-b | A huge ancient ring of carved stone on a cathedral door cracks, then shatters, heavy pieces falling and rolling to rest on a stone floor, vast hall echo | 5 s, influence 0.4 | from 0.42 s, 3.8 s; raised 9.5 dB |
| `gate-shut.ogg` | `gate-shut` (the gate shuts for good (Ending A)) | finale-gate-shut-a | A colossal iron gate grinds slowly closed deep underground and shuts for the last time, one final low boom, the echo dying away to nothing | 5 s, influence 0.6 | from 0.22 s, 4.2 s; raised 7.3 dB |
| `vespera-lance.ogg` | `vespera-lance` | finale-vespera-lance-b | A long steel lance is hurled with great force, one sharp fast whoosh through air with a bright metallic ring, no impact | 3 s, influence 0.4 | from 0.5 s, 1 s; raised 12.7 dB |
| `vespera-stick.ogg` | `vespera-stick` | finale-vespera-stick-b | A steel lance strikes a stone wall and sticks fast, one hard crack, then the shaft quivering, short | 3 s, influence 0.4 | from 0.06 s, 0.7 s; raised 8.4 dB |
| `vespera-cut.ogg` | `vespera-cut` | finale-vespera-cut-a | One swift slash of a long shining sword, clean bright steel whoosh with a faint singing edge, dry, no impact | 3 s, influence 0.6 | from 0.32 s, 0.8 s; lowered 0.7 dB |
| `vespera-land.ogg` | `vespera-land` | finale-vespera-land-b | An armoured angel drops from the air and lands sword first on a stone floor, heavy impact, steel plate clatter and a rush of feathers | 3 s, influence 0.4 | from 0.06 s, 0.62 s; lowered 0.2 dB |
| `vespera-bar.ogg` | `vespera-bar` | finale-vespera-bar-a | Two huge feathered wings sweep open and beat once with great force, one deep powerful gust of air | 3 s, influence 0.6 | from 1.97 s, 0.45 s; raised 12.5 dB |
| `vespera-burn.ogg` | `vespera-burn` | finale-vespera-burn-b | A line of white holy light runs along a stone floor and bursts upward, one searing flash of sound, crackle and a low thump, short | 3 s, influence 0.4 | from 0.54 s, 1.3 s; raised 17.3 dB |
| `vespera-tight.ogg` | `vespera-tight` | finale-vespera-tight-a | A thick heavy iron chain is suddenly pulled tight, links snapping straight with one hard metallic jolt, short | 3 s, influence 0.6 | from 1.96 s, 0.5 s; lowered 3 dB |
| `vespera-haul.ogg` | `vespera-haul` | finale-vespera-haul-a | A heavy iron chain is reeled in fast, links rattling through an iron ring while an armoured body is dragged across stone | 3 s, influence 0.6 | from 0.42 s, 0.8 s; raised 1.9 dB |
| `vespera-thrown.ogg` | `vespera-thrown` | finale-vespera-thrown-a | An armoured body is flung on a chain and slams into a stone floor, one heavy crash of steel plate and rattling links, no voice | 3 s, influence 0.6 | from 0 s, 0.95 s; raised 2.9 dB |
| `vespera-stagger.ogg` | `vespera-stagger` | finale-vespera-stagger-a | An armoured knight loses their footing and drops to one knee on stone, plate armour clanks, a sword point scrapes the floor, wings rustle, no voice | 3 s, influence 0.6 | from 1.16 s, 1.2 s; raised 1.5 dB |
| `vespera-snap.ogg` | `vespera-snap` | finale-vespera-snap-b | A thick iron collar cracks and bursts open, broken chain links scatter and ring across a stone floor, then a soft clear bell tone hangs in the air | 5 s, influence 0.4 | from 0.68 s, 2 s; raised 15.1 dB |
| `vespera-defeat.ogg` | `vespera-defeat` | finale-vespera-defeat-a | Great feathered wings crumble slowly into falling ash, a chain goes slack link by link, and one small golden ring drops onto stone and rings away to silence | 5 s, influence 0.6 | from 1 s, 2.4 s; raised 21.8 dB |
| `nehushtar-ray.ogg` | `nehushtar-ray` | finale-nehushtar-ray-b | A narrow beam of blinding holy light fires once, a sudden searing hiss with a hard bright attack, dry, short, not electronic | 3 s, influence 0.4 | from 0.34 s, 0.95 s; raised 19.1 dB |
| `nehushtar-host.ogg` | `nehushtar-host` | finale-nehushtar-host-b | A ring of many thin blades flies outward at once, one quick spreading whoosh of light singing steel, no impact | 3 s, influence 0.4 | from 1.02 s, 0.9 s; raised 7.5 dB |
| `nehushtar-brand.ogg` | `nehushtar-brand` | finale-nehushtar-brand-b | A huge burning iron brand falls from the sky and stamps into a stone floor, one heavy thud with a sizzle of hot metal, short | 3 s, influence 0.4 | from 0.1 s, 1 s; raised 7.8 dB |
| `nehushtar-wall.ogg` | `nehushtar-wall` | finale-nehushtar-wall-b | A row of giant bronze clock hands sweeps past, heavy ticking gears and one long low metal swish, no bell | 3 s, influence 0.4 | from 0.66 s, 1.5 s; raised 8.9 dB |
| `nehushtar-veil.ogg` | `nehushtar-veil` | finale-nehushtar-veil-a | A tall curtain of fire sweeps across a stage, one broad rushing roar of flame that passes by, like heavy burning silk | 3 s, influence 0.6 | from 0.38 s, 1.7 s; raised 17 dB |
| `nehushtar-coin.ogg` | `nehushtar-coin` | finale-nehushtar-coin-b | A great gold coin is flung spinning through the air, one clear ringing flick and a fluttering metallic hum, short | 3 s, influence 0.4 | from 0.02 s, 1.1 s; raised 15.4 dB |
| `nehushtar-teeth.ogg` | `nehushtar-teeth` | finale-nehushtar-teeth-a | Rows of huge stone teeth burst up out of a stone floor and snap shut, one hard crunching crack, short, dry | 3 s, influence 0.6 | from 0.52 s, 0.4 s; raised 6.7 dB |
| `nehushtar-stagger.ogg` | `nehushtar-stagger` | finale-nehushtar-stagger-b | A giant winged being falters in the air, wings beating out of time, a cracked golden halo rings off key and drops in pitch, no voice | 3 s, influence 0.4 | from 0.88 s, 1.5 s; raised 12.7 dB |
| `nehushtar-beat.ogg` | `nehushtar-beat` | finale-nehushtar-beat-b | One vast dark pulse of power: a deep cathedral bell struck once together with a huge beat of wings, low and solemn | 3 s, influence 0.4 | from 0 s, 2.4 s; raised 9.5 dB |
| `nehushtar-last.ogg` | `nehushtar-last` | finale-nehushtar-last-b | One final decisive sword cut, a clean fast slash and a deep soft impact, then sudden stillness | 3 s, influence 0.4 | from 0.46 s, 0.6 s; raised 6.8 dB |
| `nehushtar-gate.ogg` | `nehushtar-gate` | finale-nehushtar-gate-a | Giant hands bend the iron bars of a colossal gate apart, slow tortured metal groaning and bolts bursting, in a vast stone hall | 5 s, influence 0.6 | from 0.32 s, 3.8 s; raised 10.2 dB |
| `nehushtar-wings.ogg` | `nehushtar-wings` | finale-nehushtar-wings-a | Wings of light are pulled away from an angel: a long rush of feathers and air, a high glassy note stretching and breaking, no voice, sorrowful | 5 s, influence 0.6 | from 0.88 s, 2.4 s; raised 27.8 dB |
| `nehushtar-open.ogg` | `nehushtar-open` | finale-nehushtar-open-a | Six enormous wings unfold one pair after another, three great beats of air, with a swelling deep pipe organ chord | 5 s, influence 0.6 | from 0.42 s, 3.1 s; raised 10.6 dB |
| `nehushtar-floor.ogg` | `nehushtar-floor` | finale-nehushtar-floor-b | The stone floor of a great hall gives way all at once, a deep crack, slabs collapsing and falling away into a bottomless void, wind rising | 5 s, influence 0.4 | from 0.3 s, 2.7 s; raised 11.9 dB |
| `nehushtar-break.ogg` | `nehushtar-break` | finale-nehushtar-break-b | A broad stone stage high in the open sky cracks across the middle and breaks apart, huge rumble, big pieces splitting away one after another | 5 s, influence 0.4 | from 0 s, 3.3 s; lowered 1.4 dB |
| `nehushtar-hands.ogg` | `nehushtar-hands` | finale-nehushtar-hands-b | Seven spirits of light rise one after another, seven soft rising bell tones joining into one warm chord with a breath of air, solemn and kind | 5 s, influence 0.4 | from 0.7 s, 1.9 s; raised 8.9 dB |
| `nehushtar-void.ogg` | `nehushtar-void` | finale-nehushtar-void-a | A bottomless black void begins to rise from below, a very deep swelling rumble and a slow cold wind pulling upward | 5 s, influence 0.6 | from 0.86 s, 3.2 s; raised 6.6 dB |
| `nehushtar-let.ogg` | `nehushtar-let` | finale-nehushtar-let-b | Great wings let go and drift apart into thousands of feathers of light, a long gentle release of air, faint high chimes fading into open sky | 5 s, influence 0.4 | from 0.34 s, 4.5 s; raised 25.7 dB |
| `nehushtar-gather.ogg` | `nehushtar-gather` | finale-nehushtar-gather-a | A towering winged being gathers itself out of light in the open sky: a fast inward rush of air and feathers, ending in a soft deep organ-like hum, short | 3 s, influence 0.6 | from 0.02 s, 0.9 s; raised 16 dB |
| `bed-beyond.ogg` | the passage and Vespera's hall | finale-bed-beyond-b | A vast empty stone hall far underground before a sealed iron gate: deep still air, water falling very far below, a heavy chain creaking now and then, a faint low hum behind the gate | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS |
| `bed-sky.ogg` | the Ascent, his stage, the climb | finale-bed-sky-a | High open sky above the clouds over a drowned ruined city: steady soft wind, thin waterfalls pouring away into nothing far below, vast and lonely, no birds, no music | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS |
| `bed-rain.ogg` | outside (Ending B) | finale-bed-rain-b | Gentle steady rain falling on grass, puddles and an old stone road in a wide green valley, a river far away, calm open air, no thunder, no birds | 30 s, loop, influence 0.3 | 1 s equal-power seam (29 s loop), −35 LUFS |
| `music-vespera.ogg` | see `MUSIC_BOSS` and `MUSIC_ENDING` | finale-music-vespera-a | Gothic boss battle music for a chained angel who does not want to fight: grief and duty. A solo wordless female voice, no lyrics, over driving low strings and solo cello in a minor key, a steady marching pulse at about 96 beats a minute, dry struck iron chain on the downbeat, soft pipe organ underneath. At one minute the music lifts: the full string section and a wordless choir rise, brighter, faster figures, desperate and beautiful. Steady tempo throughout, no drum kit, no guitars, no synths, no fade-out, suitable for looping. | 90 s, instrumental | 0 to 51.8 s; repeats 21.8 to 51.8 (twelve bars), 2 s seam, −20.5 LUFS, stereo 96 kb/s |
| `music-vespera-lift.ogg` | see `MUSIC_BOSS` and `MUSIC_ENDING` | finale-music-vespera-a | Gothic boss battle music for a chained angel who does not want to fight: grief and duty. A solo wordless female voice, no lyrics, over driving low strings and solo cello in a minor key, a steady marching pulse at about 96 beats a minute, dry struck iron chain on the downbeat, soft pipe organ underneath. At one minute the music lifts: the full string section and a wordless choir rise, brighter, faster figures, desperate and beautiful. Steady tempo throughout, no drum kit, no guitars, no synths, no fade-out, suitable for looping. | 90 s, instrumental | 60.2 to 82.7 s; repeats the last 20 s (eight bars), 1 s seam, −18 LUFS, stereo 96 kb/s |
| `music-nehushtar.ogg` | see `MUSIC_BOSS` and `MUSIC_ENDING` | finale-music-nehushtar-a | Final boss music for a false god wearing stolen angel wings: a grand hymn that is slightly wrong. Huge pipe organ, solemn brass and a wordless choir, no lyrics, in a minor key with a cold bright major chord that never settles, tolling cathedral bell, deep timpani, driving low strings at about 112 beats a minute. Majestic, terrible, blinding. At seventy seconds the music lifts: the choir and brass double, the strings race, soaring and urgent, high above the clouds. Steady tempo throughout, no drum kit, no guitars, no synths, no fade-out, suitable for looping. | 120 s, instrumental | 1.15 to 66.75 s; repeats the last 60 s (28 bars), 2 s seam, −20.5 LUFS, stereo 96 kb/s |
| `music-nehushtar-lift.ogg` | see `MUSIC_BOSS` and `MUSIC_ENDING` | finale-music-nehushtar-a | Final boss music for a false god wearing stolen angel wings: a grand hymn that is slightly wrong. Huge pipe organ, solemn brass and a wordless choir, no lyrics, in a minor key with a cold bright major chord that never settles, tolling cathedral bell, deep timpani, driving low strings at about 112 beats a minute. Majestic, terrible, blinding. At seventy seconds the music lifts: the choir and brass double, the strings race, soaring and urgent, high above the clouds. Steady tempo throughout, no drum kit, no guitars, no synths, no fade-out, suitable for looping. | 120 s, instrumental | 71 to 100.7 s; repeats the last 25.7 s (twelve bars), 1 s seam, −18 LUFS, stereo 96 kb/s |
| `music-ending-a.ogg` | see `MUSIC_BOSS` and `MUSIC_ENDING` | finale-music-ending-a | A very quiet, sorrowful ending for a gothic game: two wordless female voices, no lyrics, far away in a vast empty cathedral, answering each other slowly over one held low organ note. No rhythm, no percussion. The voices grow more distant, one stops, then the other, and the last fifteen seconds fade away to silence. | 45 s, instrumental | 0.8 to 38 s, once through, −18 LUFS, stereo 96 kb/s |
| `music-ending-b.ogg` | see `MUSIC_BOSS` and `MUSIC_ENDING` | finale-music-ending-b | A gentle, hopeful ending for a gothic game, as rain gives way to light over a green valley: warm soft strings, a solo viola melody, a small clear handbell, a little harp like raindrops, walking pace at about 72 beats a minute, in a major key that remembers sadness. It opens slowly, grows warmer and wider, and closes on a long peaceful chord. No percussion kit, no vocals, no synths. | 60 s, instrumental | whole, once through, −18 LUFS, stereo 96 kb/s |

Effects are processed as in 3.9, aimed at −16 LUFS; short clicks (the stick, the coin, the teeth) end up 4 to 6 dB under it because the limiter holds their peaks. `nehushtar-gather` lies almost wholly under 200 Hz, so small speakers will hardly play it; the owner chose it over the computer-made voice.
