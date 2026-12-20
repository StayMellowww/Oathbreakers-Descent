# Review: the Ruby Sanctum's sounds and Ignis's theme (4.9f, 2026-12-19)

**The owner approved 4.9f (2026-12-19).** Step 4.9f of [M4-BUILD](../design/M4-BUILD.md), built like the Gardens' 4.8f ([review](m04-gardens-cues.md)). The owner approved the FAL batch on 2026-12-19 ("Approved"). At the listed rates it comes to about $1.18, as estimated. The prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-49f-the-ruby-sanctum-and-ignis).

## What was built

- **Her theme, in two parts** (`MUSIC_BOSS.ignis`):
  - A slow, severe vigil: low solo cello, bowed bells, a distant wordless alto and a heartbeat drum. It fades in from her reveal and loops (52 s).
  - The lift: from the tick the great heart opens at half health. It loops (20 s), and fades over 4 s when she falls.
- **Silence in the Hush,** as her [design](../design/IGNIS.md) asks. The music fades in half a second as the candles go out, before she begins to listen. It returns, from the lift's first beat, when the dark ends: at her outcry if the Hush is broken, or as she rises from her weeping if it is kept.
- **Twelve recorded effects:**
  - Hers: the Heart Swing, the Long Light, Votive Hands, the outcry, a hanging bell rung, the candles going out, the stagger, the great heart opening, her fall, and the Heart-Forge's seal.
  - The Wax Penitent's slam and the Censer Moth's swing.
  - Each keeps its procedural voice as the fallback.
- **A Sanctum bed:** guttering candles, dripping wax, far falling water and a faint hum in the stone, in all six rooms, lower in the Heart-Forge. Before this step the Sanctum had no ambience.

## Builder's choices for the owner

- **The silence lasts through her weeping,** not only while she listens, because the hall is still dark. The player's longest opening is therefore played without music.
- **The lift grows brighter more than louder.** The take rose by only about 2 dB where it was asked to lift, though its high band rises by 15 to 25 dB. It is played 2.5 dB above the first part.
- **The lift is short** (20 s), so it comes round often in a slow fight. It is cut on the music's own bars.
- **The great heart's sound is edited.** The take put its double heartbeat 3.5 s after the roar, which would have sounded like a blow in the middle of the fight. The beat is laid over the roar's start instead.
- **The room's bed plays on through the Hush,** very quietly, although it has candles in it.
- **Four effects were recorded faintly** and are raised by 18 to 25 dB: the candles going out, the stagger, her fall and the Moth's swing. If one sounds grainy, the fix is its procedural voice.
- **Picks by measurement, not by ear.**
- The claim keeps the shared claim sound, and the Scythe the shared blade cue.

## Proof

**The full verifier passes (exit 0).** It now runs `tools/sanctum-cue-routes.mjs`. The 3.9 checks (`cue-routes.mjs`) cover the new files too.

- **Rooms:** all six Sanctum rooms have the bed, and its file ships.
- **Her theme:** nothing starts before it decodes; the vigil loops; until the lift decodes the vigil plays on; no music plays once she begins to listen, and none starts while she does; the lift returns once; everything stops when she falls; a new fight begins with the vigil.
- **A whole fight,** and a run in each phase where the bot only avoids her (351 cues):
  - The seal, the reveal, the heart and the fall sound once each, in that order.
  - The theme lifts on the same tick as the great heart opens.
  - Every Hush silences it on its first tick, and nothing else does; in five Hushes it was silent past the tell and came back lifted.
  - Every swing, light and hands comes after its tell's sound, at least 30 ticks later. The second beam of phase two follows the first by its fixed 44 ticks.
- **The Penitent and the Moth:** every slam and swing comes after its tell, at least 40 ticks later.
- **Replayed into audio** with every file decoded, nothing is left looping.
- **Broken on purpose,** four ways (music late to stop, music restarting in the Hush, too slow a fade, an early lift), the check fails each time.
- **In the browser (local server):** all 15 new files decode at their expected lengths and channels. In the live engine the music plays, lifts, falls to digital silence in the Hush, returns and stops. No errors were logged.

## Not verified

- **No one has listened.** The audible check is the owner's: above all the lift's seam, the return after a Hush, her outcry (a sung voice), and the four faint effects.
- No visual change was made in this step, so there were no critic rounds, as in the other audio steps.
