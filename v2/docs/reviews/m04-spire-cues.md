# Review: the Gilded Spire's sounds and Aurelia's theme (4.5f, 2026-12-14)

Approved by the owner (2026-12-14). Step 4.5f of [M4-BUILD](../design/M4-BUILD.md), built like Malakor's 3.9 ([review](m03-cues.md)). The FAL batch was approved by the owner on 2026-12-14 ("Approve the batch") and came to about $1.18 against an estimate of $1.20. Prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-45f-the-gilded-spire-and-aurelia).

## What was built

- **Her theme** (`MUSIC_BOSS.aurelia`): organ, low strings, tolling bells and a wordless choir, with a soprano line that breaks off into silence before the choir returns. It fades in from her reveal, loops (86 s) for the whole fight and fades over 4 s when she falls, as Malakor's does. Her old two-note drone plays only until the file has decoded.
- **Ten recorded effects:** her Wingbeat, Dive, Bell Reply and Descent, her ring bursting at half health, her stagger and fall, the arena's seal, the Choir Sentinel's sweep and the Bell Moth's ring. Each keeps its procedural voice as the fallback.
- **The Hymn's held note:** a soprano holding one note loops from the Hymn's tell until the blow lands, the Vessel answers it (the claim's silence) or she falls (`loopSample`, `HYMN_LEVEL`). It fades out in 0.08 s so it does not click.
- **A Spire bed:** wind through the belfry's louvres and a far bell, in Pilgrim Landing, both Bell Shaft rooms and the belfry (lower there, under the theme). The Choir Landing and the Choir Archive reuse the Choir Gallery's bed.

## Builder's choices for the owner

- **One theme candidate,** as with Malakor's.
- **Picks by measurement, not by ear.** Neither take of any sound has been heard by a person.
- **Tells stay procedural,** so their pitch rises into the blow. Not recorded: the Hymn's strike, the claim's chime, the Moth's tell and dive, the Sentinel's tell.
- **The theme is set to Malakor's loudness,** so the two fights sit at the same level.

## Proof

`tools/spire-cue-routes.mjs`, run by the verifier, plus the 3.9 checks that now cover the new files:

- Each of the 10 recorded cues is listed, ships, keeps a fallback and, once decoded, plays its recording alone at its level.
- Every Spire room (6) has a bed and its file ships.
- Her theme does not start before it decodes; then it loops, the drone is silent, and it stops when she falls.
- The held note: procedural before it decodes; then it loops, and the strike, the silence, her fall and a change of scene each stop it.
- **Three whole fights,** one in each of the bot's styles (385 cues): the seal, the reveal and the fall once each and in order; every Wingbeat, Dive, Hymn, Bell Reply and Descent after its tell's sound; and, replayed into audio with every file decoded, no held note left playing.
- **In Chrome** (the local server): all 13 new files decode with the expected lengths and channels (theme 86.0 s stereo, bed 29.0 s stereo, effects mono), and turning sound on in the belfry logs no errors.

## Not verified

- **No one has listened.** The audible check is the owner's.
- No visual change was made in this step, so it had no critic rounds (as in 3.9).
