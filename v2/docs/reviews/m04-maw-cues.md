# Review: the Osseous Maw's sounds and Vorag's theme (4.10f, 2026-12-21)

**The owner approved 4.10f (2026-12-21).** Step 4.10f of [M4-BUILD](../design/M4-BUILD.md), built like the Sanctum's 4.9f ([review](m04-sanctum-cues.md)). The owner approved the FAL batch on 2026-12-21 ("Approved"). At the listed rates it comes to about $1.24, as estimated. The prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-410f-the-osseous-maw-and-vorag).

## What was built

- **Vorag's theme, in two parts** (`MUSIC_BOSS.vorag`):
  - The first part fades in from his reveal and loops (44 s). It was asked for as low bowed basses, a slow skin drum with bone clacks, and a far low choir.
  - The lift starts on the tick the tide comes in, at half health. It loops (15 s), and fades over 4 s when he falls.
- **Silence in the Great Draught,** as his [design](../design/VORAG.md) asks. The music and the room's bed both fade in half a second as he opens his mouth, before he breathes in. They return when he has drunk his fill or spat the Vessel out, the music from the lift's first beat.
- **Sixteen recorded effects:**
  - His: the Long Bite, the Tail Lash, the Retch, the breach, his fall on the bank, the Draught, the swallow, the stagger, the tide, his end, and the Gullet-Vault's seal.
  - The Rib Crawler's snap and the Cistern Leech's lunge.
  - The cistern running out when its lever is pulled, which had no sound before.
  - The Lamprey Greatsword's own heavy swing (it used the shared blade sound), and the draught as its bite gives back a Ward, which had no sound before.
  - Each keeps a procedural voice as the fallback.
- **One new procedural sound:** the Greatsword's groove filling on the ninth blow that lands.
- **A Maw bed:** slow water in stone channels, far drips and hollow wind, in all six rooms, lower in the Gullet-Vault. Before this step the Maw had no ambience.

## Builder's choices for the owner

- **The room's bed goes silent in the Draught too.** Ignis's Hush leaves hers playing. His design asks for every sound to drop but the one breath.
- **The lift is short** (15 s, four bars), so it comes round often in a slow second phase. The take holds its lift for only about 20 s before it ends.
- **The lift is louder as well as brighter:** the take itself rises by about 2.5 dB at one minute, and that step is kept.
- **Seven effects were recorded faintly** and are raised by 18 to 26 dB: the Lash, the Retch, the Draught, the swallow, the stagger, his end and the bite's draught. If one sounds grainy, the fix is its procedural voice.
- **The Crawler's snap is one very short click.** It measures quieter than the others and plays at full level.
- **Picks were made by measurement, not by ear.** Both takes of the Crawler's snap hold two clacks; the louder one of the first take is cut out alone.
- The claim keeps the shared claim sound.

## Proof

**Every section of the full verifier passes on the final source** (94 sections, run in parallel on a frozen copy whose code, tools and sounds match what is committed). It now runs `tools/maw-cue-routes.mjs`. The 3.9 checks (`cue-routes.mjs`) cover the new files too.

- **Rooms:** all six Maw rooms have the bed, and its file ships.
- **His theme:** nothing starts before it decodes; the first part loops; until the lift decodes the first part plays on; no music or bed plays once he breathes in; the lift and the bed return after it; the bed also returns if the fight ends inside a Draught; everything stops when he falls; a new fight begins with the first part. No other Keeper's silence touches the bed.
- **A whole fight,** a run in each phase where the bot only avoids him, and a Vessel standing to be swallowed (669 cues with the runs together):
  - The seal, the reveal, the tide and the fall sound once each in the whole fight, in that order.
  - The theme lifts on the same tick as the tide comes in.
  - Every Draught silences the hall on its tell's first tick, and nothing else does; in four Draughts it came back lifted. While the Vessel is in his mouth the silence holds, and it ends as he spits it out.
  - Every blow comes after its tell's sound, at least 34 ticks later. The second Lash of phase two follows the first by its fixed 50 ticks.
- **The Crawler and the Leech:** all 11 snaps and 7 lunges come after their tells, at least 38 ticks later.
- **The cistern** is heard once, on the tick of the pull, and never again.
- **The Greatsword:** each swing sounds once with its own sound; the groove is heard on blow nine alone; the draught is heard on the tick the Ward comes back, and not for a bite that gives nothing.
- **Replayed into audio** with every file decoded, nothing is left looping.
- **Broken on purpose,** eight ways (a late lift, no silence, silence ending too soon, the bed left playing, the old swing, no groove sound, no cistern sound, a room without its bed), the check fails each time.
- **In the browser (local server):** all 19 new files decode at their expected lengths and channels. In the live engine the music plays, lifts, falls to digital silence with the bed in the Draught, returns and stops, and the bed comes back. No errors were logged.

## Not verified

- **No one has listened.** The audible check is the owner's: above all the lift's seam, the silence and return around the Draught, the seven faint effects, and the Greatsword's swing, which is heard more than any other.
- The browser check drove the audio engine through a fight's steps; it did not play a whole fight.
- No visual change was made in this step, so there were no critic rounds, as in the other audio steps.
