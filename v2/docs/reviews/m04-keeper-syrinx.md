# Milestone 4.11 · Syrinx's touch-up

**Approved by the owner (2026-12-22).** The [audit](m04-keepers-audit.md) found her body one dark tone and her shards faint, with good poses. So this is a touch-up: the same joints and poses, sculpted again.

[Before and after](m04/keepers/syrinx/before-after.png)

Film strips, a frame every four ticks: [reveal](m04/keepers/syrinx/strip-reveal.png) · [turn](m04/keepers/syrinx/strip-turn.png) · [Silver Thrust](m04/keepers/syrinx/strip-thrust.png) · [in phase two](m04/keepers/syrinx/strip-thrust-two.png) · [Crescent Vault](m04/keepers/syrinx/strip-vault.png) · [in phase two](m04/keepers/syrinx/strip-vault-two.png) · [Turning Blades](m04/keepers/syrinx/strip-blades.png) · [flinch](m04/keepers/syrinx/strip-flinch.png) · [staggered](m04/keepers/syrinx/strip-kneel.png) · [slip](m04/keepers/syrinx/strip-slip.png) · [Every Mirror at Once](m04/keepers/syrinx/strip-burst.png) · [Through the Glass](m04/keepers/syrinx/strip-glass-two.png) · [the fall](m04/keepers/syrinx/strip-fall-two.png)

**What changed**
- **Her body** is lit and shaded: thigh bands, cuffed boots, a panelled corselet, a belt with a silver clasp.
- **Her shards** are a cluster of bright spikes on the shoulder and down the upper arm, in place of flat dim panes.
- **Her cape** has folds, and its hem is torn into long teeth.
- **Her spear and braid** are ridged and plaited.
- Her empty outlines and her figure in the glass come from the same sculpture, so they carry the shards too.

**Unchanged:** her poses, and `syrinx.js`, which holds her moves, timings, HP and hurt boxes. Measured in every state, her outline is at most 3 px larger than before, nearly all of it shards and cape behind her.

**Checks.** `syrinxDrawn` (tools/syrinx-drawn.mjs) draws every tick of every move, facing both ways: numbers finite, nothing under the floor, no vanishing between ticks, at least four tones on her body, her silver bright, her height as settled in 4.8d. The full verifier passes, all 96 sections.

**Frame time** (p95; budget CPU 4 ms, GPU 10 ms): CPU 2.8 ms in her fight's profile scene against 2.6 for the old look, and 2.4 against 2.2 in the burst; GPU 3.8 against 3.6, and 3.7 in both. No slow frames.

**Limits.** No independent critic has seen it, and nobody has fought her by hand with the new look.
