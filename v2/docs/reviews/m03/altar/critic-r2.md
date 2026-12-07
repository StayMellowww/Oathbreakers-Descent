# Step 3.7 visual critique, round 2

Captures: `r2/` (15 scenes, 1x and 2x), compared with `r1/`. All coordinates are game pixels (640×360). The camera is (0,0) except in altar-practice.

## Round 1 must-fixes

| # | Item | Verdict | Notes |
|---|---|---|---|
| 1 | Barred arch reads as locked | **Landed** | The chains now have a pale edge and read as an X. The padlock is larger (about 405–418, 256–274) with a lit shackle and an ember keyhole. The bars are still dark brown on near-black, but the lock carries the beat. |
| 2 | Altar tied to the arch | **Partly** | The flame on the keystone (412,229) matches the altar's sigil, and both are lit in altar-paid. That works once paid. The floor chain from the hasp to a staple at the altar's foot cannot be seen at 1x or 2x. It runs behind the Vessel (x 418–435) and the floor candles (x 437–450) and has the same value as the floor. At most 2–3 grey pixels show near (449,290). |
| 3 | Altar fire window lit while cold | **Landed** | The sigil is a dark brown triangle in altar-barred and altar-practice. It is lit in rite and paid. |
| 4 | Confirm screen: wrong Relic, no choice | **Landed** | It names the Wings of Pride and states the cost (second jump, Wards 8 to 7, Soul 100 to 90). Three options: Choose another / Impale the Wings of Pride / Leave. The cursor starts on the safe choice. No quotation marks. |
| 5 | Relic gem too small and pale | **Landed** | It is now a faceted diamond with a dark outline, about 6 px in rise (440,270) and 8 px in hang (465,234). It pops off the Vessel and the brick. There is no coloured halo yet (nice-to-have). |
| 6 | Column of light is a 1 px line | **Landed** | A wide column (about x 460–472) with a white core, soft sides and a bloom at the spike. The altar top and steps light white. See the nice-to-have about its top end. |
| 7 | No burst, bars do not rise | **Landed** | The bars are lifted, ending near y 262, with a gap of about 28 px of ember light below. Iron chips are scattered around the arch. The beat reads in a still. |
| 8 | Fifth Link reads as a lamp | **Partly** | It is now an upright oval ring with a hole (about 431–438, 218–229), glowing, with drips. It reads as a ring. It is pale gold, not dark iron with an ember rim, so under the banner it can read as the digit 0. The banner names it, so this is no longer confusing. Moved to nice-to-haves. |
| 9 | Stray vertical line over the Vessel | **Landed** | The faint line at x 400 is still in the backdrop, but the Vessel now stands at x 420, clear of it. It no longer reads as part of the claim. |
| 10 | Anvil-altar whole in the claim | **Landed** | Both claim scenes and malakor-spent show the two broken halves (x 302–340, y 280–295). |
| 11 | Spent Malakor same as live | **Landed** | The visor slit is dark. The haft ember at (482,284) is gone (no warm pixels on his body). No ash tint, but it reads as cold. |
| 12 | No open shackle after the lock breaks | **Landed** | lock-broken shows an open shackle standing on the rim over the empty socket (about 296–305, 164–176). A broken lock now differs from a never-locked socket. |

## New must-fixes

1. **Make the floor chain visible** (altar-barred, from the padlock hasp near (412,274) to the altar foot near (452,291)).
   - Right now the player cannot see it, so it does not do its job.
   - Give it a 1 px light iron edge, like the X chains, so it reads against the floor.
   - Run it in front of the floor candles, or move those candles so the chain is not hidden.
   - Recapture altar-barred with the Vessel standing left of the arch (x below 385) or beyond the altar, so the chain is not covered.
   - Show the staple as a clear 3–4 px iron loop at the altar's foot.
   - In rite-chains, a few links of this chain should snap with the rest.

No other new problems would confuse a player or look broken.

## Nice-to-haves

- **Column top** (altar-rite-drive): the column ends in a flat, hard edge at y≈146 across a window (x 462–470). Fade it out over 15–20 px, or run it to the ceiling, so it does not read as a stub.
- **Fifth Link colour** (claim-link): dark iron body with an ember-orange rim, matching his chain, so it reads as a chain link rather than a glowing 0.
- **Gem halo**: a 2–3 px soft glow in the Relic's colour around the gem in rise and hang.
- **Altar sigil lights at rite-rise**, before the gem is driven. This works as the altar waking, so keep it if that is the intent.
- **Bars**: still dark brown with no light edge. A 1 px highlight on one side of each bar would firm up the barred look.
- **Sin stream** (claim-sin): it still starts at the hood edge (455,243). Starting it at mid-chest (about 470,258) would read better. The Vessel's full red tint can still read as a damage flash.
- **Vessel over the altar** in altar-menu and altar-confirm (x≈466): it still hides the altar's face during the choice.
- **Menu wording**: *The Relic stays in the altar* could say *stays on the spike*.
- **lock-fall chips** at (289,183) and (316,183) still hang in place. A frame of them falling past the rim would help.
- **lock-broken** also lights the Wings socket (337,193) in the same still. Staggering the two events would make each clear.
- **Spent Malakor**: an ash tint or one value step down would sell "spent" even more.

## Verdict

**One more round, small.** Eleven of twelve items landed or are no longer a problem. Only the floor chain (part of #2) still needs work, and it only needs an altar-barred recapture plus a glance at rite-chains. If the owner accepts the keystone and altar flames as the tie, this is ready for owner review now.
