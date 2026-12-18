# Review: the Mirror-Spire Gardens' sounds and Syrinx's theme (4.8f, 2026-12-18)

**The owner approved 4.8f (2026-12-18).** Step 4.8f of [M4-BUILD](../design/M4-BUILD.md), built like the Cloister's 4.7f ([review](m04-cloister-cues.md)). The owner approved the FAL batch on 2026-12-18 ("Approved"). It came to about $1.18, as estimated. The prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-48f-the-mirror-spire-gardens-and-syrinx).

## What was built

- **Her theme, in two parts** (`MUSIC_BOSS.syrinx`):
  - A swift, cold duel: solo violin answered by its own echo, glass harmonica and a light, quick pulse. It fades in from her reveal and loops (56 s).
  - The lift: from the blow that bursts the great mirror at half health, as her [design](../design/SYRINX.md) asks. It takes over in 0.4 s, loops (25 s), and fades over 4 s when she falls.
  - She is the first Keeper whose music changes with the fight. A retry starts again from the duel.
- **Twelve recorded effects:**
  - Hers: the Silver Thrust, the vault's landing, the twin blades, a reflection splitting off and one breaking, her step into the glass, her stagger, the great mirror's burst, her fall, and the Shattered Hall's seal.
  - The Glass Sentry's thrust and the Mirror Moth's sweep.
  - Each keeps its procedural voice as the fallback.
- **A Gardens bed:** thin wind over glass, far falling water and a faint crystal ringing, in all seven rooms, lower in the Shattered Hall under her theme. Before this step the Gardens had no ambience.

## Builder's choices for the owner

- **One theme take,** as with the other Keepers, cut in two where it rises.
- **The lift is short.** It is 25 s long, so it comes round about twice in the second half of a practised fight, and more often in a slower one. Its seam matches the music less closely than the first part's.
- **The lift is eased** from about 6 dB above the duel to 2.5 dB, so the fight's own sounds stay clear.
- **Picks by measurement, not by ear.**
- **The Sentry's thrust was recorded very faintly** in both takes, so it is raised by 26 dB. If it sounds grainy, the fix is to go back to its procedural voice.
- **Not recorded:** every tell, the glint before a reflection strikes, the ring of a blade on a reflection, and her vault's leap, slip, mask and flinch. They keep exact timing or sound very often.
- The claim keeps the shared claim sound, and the Twin-Spear the shared blade cue.

## Proof

**The full verifier passes (exit 0).** It now runs `tools/gardens-cue-routes.mjs`. The 3.9 checks (`cue-routes.mjs`) cover the new files too.

- **Rooms:** all seven Gardens rooms have the bed, and its file ships.
- **Her theme:** nothing starts before it decodes; the duel loops; until the lift decodes the duel plays on; the lift takes over once, with the duel gone beneath it; everything stops when she falls; a new fight begins with the duel.
- **A whole fight,** and a run in each phase where the bot only avoids her (477 cues):
  - The seal, the reveal, the burst and the fall sound once each, in that order.
  - The theme lifts on the same tick as the mirror's burst.
  - Every thrust, vault, pair of blades and burst comes after its tell's sound, at least 22 ticks later.
- **The Sentry and the Moth:** every thrust and sweep comes after its tell, at least 38 ticks later.
- **Replayed into audio** with every file decoded, nothing is left looping.
- **In the browser (local server):** all 15 new files decode at their expected lengths and channels, the theme changes from the duel to the lift and stops, and turning sound on logs no errors.

## Not verified

- **No one has listened.** The audible check is the owner's: above all the lift's seam, and the Sentry's thrust.
- No visual change was made in this step, so there were no critic rounds, as in the other audio steps.
