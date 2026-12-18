# Review: the Clockwork Cloister's sounds and Obediah's theme (4.7f, 2026-12-17)

Approved by the owner (2026-12-17). Step 4.7f of [M4-BUILD](../design/M4-BUILD.md), built like the Vault's 4.6f ([review](m04-vault-cues.md)). The owner approved the FAL batch on 2026-12-17 ("Approved"). It came to about $1.20 against an estimate of $1.22. The prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-47f-the-clockwork-cloister-and-obediah).

## What was built

- **His theme** (`MUSIC_BOSS.obediah`):
  - A slow clockwork requiem: pipe organ and low strings over a heavy escapement tick, a tolling bronze bell and a weary wordless voice.
  - It fades in from his reveal, loops (78 s) for the whole fight, and fades over 4 s when he falls, as the other Keepers' themes do.
  - Before this step his fight had no music at all.
- **Thirteen recorded effects:**
  - His blows: the Key Sweep, the counterweight's drop and its landing, the Hour Hand, and the Stopped Hour's release.
  - The pendulum lowering at half health, his stagger, his winding down into sleep, his waking, and his fall as the clock stops.
  - His Dormitory's seal.
  - The Clockwork Custodian's chain swing and its weight's landing.
  - Each keeps its procedural voice as the fallback.
- **A Cloister bed:** a still cloister, clockwork ticking deep in the walls, a far bell and faint wind. It plays in all six Cloister rooms, lower in the Dormitory under his theme. Before this step the Cloister had no ambience.

## Builder's choices for the owner

- **One theme candidate,** as with the other Keepers.
- **Picks by measurement, not by ear.** No take has been heard by a person.
  - The theme closes with a fade at 80 s, so its loop is cut there: 78 s instead of the others' 85 to 86 s.
- **Drops timed to their landings.**
  - The counterweight lands 0.2 s after it drops, and the Custodian's weight 0.17 s after its swing.
  - Each drop is cut so it peaks as the weight lands, and the counterweight's whoosh plays lower than its landing.
- **The clock stays procedural.** His tick and tock follow his tempo, which tightens as the fight goes on, so no recording could keep time with them. Also not recorded:
  - his four tells, so their pitch rises into the blow;
  - the counterweight's warning before its drag;
  - the Custodian's tell and rewind.

  The theme has a tick of its own, at its own tempo. Whether it sits well against his clock can only be heard. If it fights the clock, the fix is to quiet the theme, not to change the clock.
- **Sound Effects v3, not v2,** as in 4.6f (same price).
- The claim keeps the shared claim sound, the Bell-Staff its bell cue, and the Bell Moth the Spire's recorded ring.

## Proof

`tools/cloister-cue-routes.mjs`, run by the verifier. The 3.9 checks (`cue-routes.mjs`) now cover the new files too: for every recorded cue, the file is listed and shipped, a fallback exists, and once decoded the recording plays alone at its level.

- **Rooms:** all six Cloister rooms have a bed, and its file ships.
- **Procedural cues:** the tick, the tock, the tells and the warnings are not recorded.
- **His theme:** nothing starts before it decodes. Once decoded it loops from the reveal, and it stops when he falls.
- **Two whole fights**, in the bot's quick and late styles, plus a run in each phase where the bot only avoids him. The striking bot wins before he reaches for the counterweight, so the avoidance runs cover it.
  - The seal, the reveal and the fall sound once each, in that order, and the pendulum lowers once.
  - Every Key Sweep, counterweight, Hour Hand and Stopped Hour comes after its tell's sound, at least 26 ticks later. Every counterweight lands after it drops.
- **The Custodian:** every swing comes after its tell, and its landing after the swing.
- **Replayed into audio** with every file decoded, nothing is left looping.
- **In the browser (local server):**
  - all 15 new files decode at their expected lengths and channels: theme 78.0 s stereo, bed 29.0 s stereo, effects mono;
  - turning sound on in the Dormitory loads every file and logs no errors.

## Not verified

- **No one has listened.** The audible check is the owner's, above all the theme's tick against his clock.
- No visual change was made in this step, so there were no critic rounds, as in 3.9, 4.5f and 4.6f.
