# Milestone 4.11 · Ignis's touch-up

**Approved by the owner (2026-12-22).** The [audit](m04-keepers-audit.md) found her robe, candles and poses good, her face rough and her heart censers flat. So only her head and the censers are redrawn.

[Before and after](m04/keepers/ignis/before-after.png) · [every pose in her hall](m04/keepers/ignis/poses.png)

**What changed**
- **Her face** is a proper profile: a hooked nose, a high cheekbone over a sunk cheek, a creased mouth and a set jaw. When she sings or cries out, the jaw drops.
- **Her blindfold** is wound in slanting turns, sunk where her eyes would be.
- **Her censers** are rounded iron hearts, lit from above, with coals glowing orange through a smaller heart cut in the front. They still die down in the Hush and as she falls.
- The pinholes that opened under the candles when her head tilted are closed.

**Unchanged:** her poses, robe, mantle and candles, and `ignis.js`, which holds her moves, timings, HP and hurt boxes. Drawn over 7,280 ticks in 19 of her states, her outline as a whole reaches no further than before. Her nose is 2 px longer, inside the reach of her hands and censers.

**Checks.** Her own checks already draw her on every tick of every move and hold each blow to what is drawn. The full verifier passes, all 96 sections.

**Frame time** (p95; budget CPU 4 ms, GPU 10 ms): CPU 2.4 ms in her fight's profile scene against 2.3 before, and 2.5 against 2.4 as the Heart opens; GPU 3.5 against 3.8, and 3.7 in both. No slow frames.

**Limits.** No independent critic has seen it, and nobody has fought her by hand with the new look.
