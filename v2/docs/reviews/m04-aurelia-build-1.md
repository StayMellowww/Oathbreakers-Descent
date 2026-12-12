# Review: Aurelia's fight, stage 1 (2026-12-12)

Built by GPT-6.2 Astra from [the brief](../design/briefs/aurelia-build-1.md), in a separate worktree (`C:/Users/micha/oathbreaker-astra`, branch `v2/astra-aurelia`). Astra's sandbox allowed writes only inside that copy, with no network; this was tested first. **Not merged.** It waits for the owner to play it.

## What is there

All five moves, both phases, the sealed door, the claim, stagger, the phase beat, the kneel and her line, with stand-in shapes and procedural sounds. `aurelia.js`, `aurelia-art.js`, `tools/aurelia-routes.mjs`, and small changes to share the boss frame with Malakor. The altar and claim are 4.5e: beating her opens the door and she stays down until a reload.

## Checked

- **The full verifier**, run again by the reviewer: exit 0. 1,810 standing positions, 72 claims, 27 threshold cases, 6 clears from the door with no Ward lost, with and without the Wings.
- **The code**, read in full. It matches the design and the four corrections. No existing check was weakened: the Spire route now fights her on the way through and still proves its climbs.
- **On screen:** twelve captures of her beats, and the live page (the door seals, she flies in, no console errors). Astra could not run a browser.

## Found and fixed

**Trading blows won the fight.** Astra's proofs only play it properly, so the reviewer ran eight players that do not. One that stood beside her cutting, and jumped the first gust, won in 19 seconds at zero Relics with 2 of 3 Wards lost, and never climbed. She hung at sword height for the whole Hymn, nearly two seconds. Now her hem is 44 px above the ledge while she sings: out of a grounded blade's reach, and still open to a jumping cut. The same players now lose with her at 480–560 of 840 HP. `mashing()` in her proofs keeps it so, and fails on the old code.

Others tried: hiding in the middle, clinging to the wall, camping on the roof and pogoing all lose their Wards. Refusing every shelf Hymn by dropping off wins in 38 seconds, slower than the 30 of a greedy player who takes them.

## Open

- **Length.** The design aims at 100–115 seconds. One cut per opening takes 108; every possible cut takes 49; the most aggressive scripted clears 30–36. A person will fall between. Judge by playing, then tune her health.
- Frame time on real hardware, and how readable the fight is in motion, are not measured.
- Her detailed art, and critic rounds on it, are stage 2.

## Owner playtest (2026-12-12)

Not accepted. She is a few shapes, her attacks are bare hit boxes, and she glides with no natural flight or hover. The first two are the stand-in art. The third is in the fight code: `approach()` moves her up, then across, then down, at a constant 4 px a tick, with no easing. The stage asked the owner to judge feel before there was anything to feel; the next stage must show her real body, flight and attacks.
