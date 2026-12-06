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
