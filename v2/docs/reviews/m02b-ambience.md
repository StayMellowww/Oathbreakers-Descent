# 2b · Hub ambience, recorded sounds and the landing shake

Owner request, 2026-12-05: "do hub ambience and generate any necessary sfx among other things (remake the sword swing sfx). Use fal if you need to. Also … any fall greater than that of a standing full jump should trigger the shake effect, with the greater the fall giving a greater shake effect. Pay attention to the top though, as currently when the shake effect happens there a line of white pixels that briefly appear."

## What was built

- **Shake threshold.** `camera.land()` shakes any fall deeper than `JUMP_RISE` (43.25 px) + 0.5 px: 1 px at the threshold, then +1 px per 40 px, capped at 7 px.
- **The white line.**
  - *Diagnosis.* Probed the presented frame row by row in every lit room at a −7 px shake. The top rows showed the sky layer (lavender, mean luminance ≈ 46 against ≈ 6 for the ceiling). They also showed one near-white row from emissive motes that sit just above each room's ceiling. A sky overscan alone would have left the motes.
  - *Fix.* The art is no longer shifted. The present pass offsets its texel lookup by the shake and clamps it to the frame, so uncovered rows repeat the edge pixel. Water reflections, light and bloom all shift together.
  - *Check.* `shakeMismatch` in `tools/verification.js` draws six scenes still and shaken (±7 px vertical, ±6 px horizontal). It counts pixels that differ from the shifted still frame: 0 of 57,600 in all 24 cases. Another check confirms the shaken frame really differs from the still one, about 10,700 pixels at −7. `tools/capture.mjs` asserts the count stays under 1%.
- **Fades.**
  - Doors fade out over 12 ticks while the Vessel waits, change room at black, then fade in over 18 ticks.
  - Stacked-room edges take a 12-tick dip from 55% dark and never pause play.
  - The veil is a present-pass uniform.
- **Falling ash.** Grey, unlit flakes sway down through the hub (`room.width / 16` flakes) and the Ring (40). A few large flakes sit in front of the Vessel. Under reduced motion they hang still.
- **Anvil.** `hammerLands()` fires on Cassian's hammer impact tick (68 of each 100-tick cycle), only while he works. It is silent while the Vessel stands beside him or talks to him. The clang fades with distance and is silent past 520 px.
- **Recorded sounds and beds.** There are 10 files ([provenance](../../assets/audio/README.md)).
  - Every cue keeps its procedural voice as a fallback.
  - Beds crossfade over about 1.2 s and share one loop across both Walks.
  - The heavy landing replaces the light thud past the shake threshold, louder and lower the deeper the fall.

## Cost

19 ElevenLabs SFX v3 clips, 257 s at $0.002/s, about $0.51. It was estimated and itemized before submission.

## Evidence

- **`node tools/verify-rooms.mjs` passes.** New checks:
  - one clang per hammer cycle on the impact tick, and none while the Vessel stands at the anvil;
  - the door cue fires on reaching the door, the room changes only after the fade-out, the veil reaches black, darkens monotonically and clears;
  - the edge dip clears;
  - a 120 px drop reports its depth and shake to the landing cue;
  - every hub room has a bed, and every file exists.
- **`node tools/capture.mjs` passes,** including the shake-edge check.
- **Browser** (`?verify&room=west-walk`, sound enabled):
  - all 10 files decode and the Walk bed plays at about −39 dBFS peak;
  - swing, door and heavy landing peak at −8 to −9 dBFS;
  - the light landing is −32;
  - the anvil peaks at −14 near and −27 at 400 px.
- **Bed seams:** decoded length is exactly 28.9 s, and the last-to-first sample step is smaller than steps inside the files.

## Critic round

One independent reviewer read the diff and ran its own checks. It found no must-fix issues.

| Finding | Severity | Action |
| --- | --- | --- |
| A second door press during the fade-in flashes the frame clear and doubles the door cue | should-fix | Doors are ignored during the fade-in |
| The fallback anvil clang ignores distance | should-fix | The fallback plays only when the Vessel is close |
| STATUS.md still said "starts above 96 px" and "doors cut with no fade" | should-fix | Corrected |
| Ash moves under reduced motion | should-fix | The flakes hang still |
| The Vessel freezes mid-stride during the door fade-out | nit | Left. It reads as pausing at the door. |
| At 7 px the shake repeats the edge row, which can streak where it is bright | nit | Accepted. It is far better than the white line. |
| Ordinary moves (a fall after a jump or a pogo back onto the floor) may now shake 1 px | nit | This matches the owner's wording. Raise it at the next playtest. |
| Room labels and the talk box stay bright through the door fade | nit | Left. They are page elements. |

## Roland's quill (2026-12-06)

The owner approved the effects ("SFX sounds good") and asked for a writing sound for Roland.

- Three ElevenLabs SFX v3 candidates (2 s each, about $0.01). quill-a (continuous strokes, 1.8 s) and quill-b (strokes with word breaks) ship as `quill-1` and `quill-2`.
- `quillStarts()` in `npc-rig.js` fires on the first tick of Roland's 160-tick writing cycle, whose first 110 ticks move his hand across the roll. It is silent while he faces the Vessel or talks.
- `audio.js` plays one take per stroke, fading out beyond `QUILL_REACH` (260 px). It has no procedural fallback.
- The verifier checks one stroke per cycle on the cycle's first tick, and silence beside him. In the browser, both takes decode; a stroke peaks at about −25 dBFS beside the desk and −31 at 200 px, over a Choir bed at about −41.

## Music trial (2026-12-06)

I recommended sparse music: a title theme, occasional hub swells, and later boss pieces built on a recurring hymn. The owner said "Yes, try music".

- **Pieces.** ElevenLabs Music v2.5 produced three 90 s title candidates and two 60 s hub layers, about $3.90, estimated before submission. See the [provenance](../../assets/audio/README.md#music).
- **Title pick.** The pick was made by measurement. Candidates a and b hold steady at about −14 dB RMS. Candidate c (wordless choir) rises from −21 to −12 but was allowed vocals, so words could slip in. Candidate a ships as an 85 s loop with its crossfade baked into the seam; head and tail RMS match (0.0093 / 0.0102).
- **Behaviour.** The `setScene()` method in `audio.js` runs every frame.
  - The title theme starts on the first click or key press of the prologue. It carries on into the title screen and fades out over 3 s on New Game.
  - In hub rooms, the organ and choir layers take turns at a low level. The first comes in 15 s after the Vessel reaches the hub (the owner's change; it was 25–45 s), and each is followed by 70–140 s of silence. Leaving the hub fades the layer out.
- **Checks.**
  - The verifier's `musicCheck` drives `setScene` against a stand-in audio context.
  - In the browser (`?verify&room=west-walk`), all 15 files decode. The organ layer started on schedule and measured about −29 dBFS during its fade-in, over the Walk bed at −37.
  - In `?prologue`, the 85 s looping source started on the first click, kept playing through the skip to the title screen, and stopped on New Game.

### Critic round

An independent reviewer read the diff, decoded the files and reran the verifier. The title seam is continuous and the layers fade to silence. The title cannot double-start, the schedule does not drift while the tab is hidden, and nodes are released when they end.

| Finding | Severity | Action |
| --- | --- | --- |
| If one hub layer fails to decode, the rotation stalls and the other never plays | must-fix | Missing layers are skipped |
| The room bed waited for about 200 s of music to decode | should-fix | Effects and beds load first, then the music |
| Stepping out of the hub and back reset the gap to 25–45 s | should-fix | The schedule is kept, and the wait is at least the first gap on return |
| `musicCheck` missed the risky cases | should-fix | Added: suspended context, repeated title call, return to the hub, a missing layer |
| Title buttons did not unlock audio | nit | They do now |
| Music plays on silently while muted | nit | Accepted |
| `stopTrack` may jump in level in older Firefox | nit | Left |

## Open

- The picks were made by measurement, not by ear, so the owner should audition them: the swing, anvil, door, heavy landing and four beds. Alternates were rejected unheard and only the picks were kept. A re-roll costs a few cents.
- The bed levels in `BEDS` are first guesses.
- Music: the owner kept title candidate A and approved the hub layers on 2026-12-06, with the first layer 15 s after reaching the hub. Levels (`MUSIC_TITLE.level` 0.6, `HUB_LAYER_LEVEL` 0.3) and gaps are first guesses.
