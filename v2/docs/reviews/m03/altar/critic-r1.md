# Step 3.7 visual critique, round 1

Captures: `r1/` (15 scenes, 1x and 2x). All coordinates are game pixels (640×360). Camera is (0,0) in every scene except altar-practice (camera x 110, so subtract 110 from world x there).

## Verdicts per beat

| Beat | Scene(s) | Verdict |
|---|---|---|
| Arch is locked, altar opens it | altar-barred, altar-practice | **Fails at 1x.** The bars and the chain-and-padlock X are too low in contrast to read as a lock. Nothing ties the altar to the arch. |
| Menu | altar-menu, altar-confirm | **Passes with a fix.** The text is plain and has no quotation marks. The confirm screen shows the wrong Relic and gives no confirm or back choice. |
| Something precious given | altar-rite-rise, -hang | **Weak.** The Relic gem is a 4 px pale dot that is lost against the grey wall. |
| Driven down, column of light | altar-rite-drive | **Fails.** The column is a 1 px dashed line, not a column. |
| Chains burst, bars rise | altar-rite-chains | **Fails.** The chains are simply gone, with no burst or falling links, and the bars have not moved. |
| Arch open because of it | altar-paid | **Passes.** Steps, ember veil and the lit gem on the spike read clearly against the barred state. |
| Sin into the Vessel | claim-sin | **Mostly passes.** The ember stream curves toward the Vessel, but it starts at his shoulder, and a stray vertical line sits over the Vessel. |
| Fifth Link to the Vessel | claim-link | **Fails as a link.** The object reads as a small lamp or bell. The banner carries the beat by itself. |
| Ring lock breaks | lock-crack, lock-fall, lock-broken | **Mostly passes.** Crack and burst read well. No open shackle is left behind. |
| Malakor spent, altar broken | malakor-spent | **Fails.** He looks the same as when alive (visor slit still amber). The claim scenes show the anvil-altar whole. |

## Must-fixes

1. **The barred arch does not read as locked at 1x** (altar-barred, arch x≈387–437, y≈228–292).
   - The bars are dark brown on near-black.
   - The X of chains and the padlock (padlock about (412,266), ~6 px) are muted mauve with almost no value contrast.
   - Fix: give the bars and chains a light iron highlight on one edge (1 px, at least 2 steps lighter). Make the padlock bigger (~8×9) with a clear shackle arc and a lit edge, so it reads as a padlock first.
2. **Nothing links the altar to the arch** (altar at x 452–480, y 244–292; arch at x≈412).
   - A first-time player sees a forge pedestal and a gate 40 px apart, with no causal tie.
   - Fix: add a physical link, for example:
     - a chain running from the arch's padlock along the floor or wall into the altar base, which then bursts in the chains beat;
     - or a matching sigil on the altar face and the arch keystone (the orange keystone at (412,231) is a ready anchor).
3. **The altar shows a lit fire window while "cold"** (red-orange triangle at (466,282), in every state).
   - The pedestal reads as a small stove beside the forge, and it looks the same before and after the sacrifice.
   - Fix: dark or ash in the barred state. Kindle it (or light it with the Relic's colour) once paid. That also helps beat 3.
4. **The confirm screen shows the wrong Relic and no choice** (altar-confirm).
   - It names the Censer of Wrath, but the capture label and the rite that follows are the Wings of Pride.
   - It also lists no options. Add a two-line choice, plain, no quotes, for example **Drive it onto the spike** / **Keep it**, with the cursor, as on the menu screen.
   - Re-capture with the Relic that is actually sacrificed.
5. **The Relic gem is too small and too pale during the rite** (rise: (440,271); hang: (465,234)).
   - At 1x it is a 4 px off-white dot. In hang it has a diagonal tail toward the lower left and reads as a match head or dust mote against the grey brick.
   - Fix: make it ~7 px with a 1 px dark outline and a soft glow halo (3–4 px) in the Relic's colour, so it pops off both the Vessel and the wall. The gem should face-shape (a diamond or facet), not a round blob.
6. **The column of light is a 1 px dashed line** (altar-rite-drive, x 465, y≈165–250).
   - It reads as rain, a guide line or a glitch.
   - Fix: a column at least 6–10 px wide, with a bright 2 px core and soft alpha falloff to the sides. Run it from the spike to the top of the screen or the ceiling, and give it a bloom where it meets the spike. The altar top and steps lighting white is good; keep that.
7. **The chains beat shows no burst and no rising bars** (altar-rite-chains, arch x 387–437).
   - The chains have vanished and the bars still reach the sill at y≈291, exactly as in the barred state.
   - Fix:
     - In this frame show links flying or falling (4–8 iron fragments plus sparks around (412,266)).
     - Show the bars visibly lifted, with a gap of 10–20 px of ember light below their lower ends, so the motion reads in a still.
8. **The Fifth Link reads as a lamp, not a chain link** (claim-link, (421,222), ~5×4 px, pale white, with ember drips below).
   - Fix: draw it as a chain link, an upright oval ring about 8×12 px with a visible hole. Use dark iron with an ember-orange rim, matching Malakor's chain, and a glow behind it. Keep the drips.
9. **A stray vertical light line sits over the Vessel in both claim scenes** (x 400, y≈195–280).
   - It is a 1 px pale line that reads as a render artifact or fishing line.
   - Either remove it, or make it a deliberate soft beam (same treatment as must-fix 6) that is clearly the Vessel receiving.
10. **The anvil-altar is whole in the claim scenes** (claim-sin and claim-link, pedestal at x 304–336, y 272–295).
    - The owner decision is that it breaks under the first slam or charge, and malakor-spent shows it broken.
    - The claim happens after the fight, so it must show the broken altar too.
11. **Spent Malakor is the same as live Malakor** (malakor-spent compared with claim-sin).
    - The visor slit is still amber at about (486–492,237), and the ember glint at his hand or haft at (482,284) is still lit.
    - Fix:
      - visor slit dark (no warm pixels);
      - all ember cracks on the body grey;
      - optionally lower the whole figure one value step or add an ash tint.
    - The kneeling pose itself reads.
12. **No open shackle is left after the lock breaks** (lock-broken, socket 0 at (301,176)).
    - The socket is bare. The design calls for the open shackle hanging from the rim. Without it, a returning player cannot tell a broken lock from a socket that never had one.
    - Draw the opened, bent shackle (a 1 px arc, ~5×5) hanging off the rim beside socket 0.

## Nice-to-haves

- **Padlocks on the Ring are small dim boxes** (each ~6 px, for example (259,194) and (342,194)). Their shackle arcs are 1 px dark on dark, and at 1x they read as little lanterns. A lighter rim highlight on each shackle would help.
- **lock-broken also lights the Wings socket** ((337,193), bright white) while its padlock still hangs next to it. In one still, a player may not know which event happened. Consider staggering it (lock break first, then the socket lights) or a short caption.
- **lock-fall shows the burst** ((300,176)) plus two brown chips at (289,184) and (316,184) hanging inside the ring. Add a frame or two where the lock body visibly drops past the rim, so "falls away" reads.
- **Sin stream** (claim-sin): it starts at about (455,241), his left shoulder or hood edge. Start it at mid-chest (~470,255), and make it denser with a brighter head near the Vessel so the direction reads in a still. The Vessel's full red-brown tint can read as a damage flash; a rim glow may be clearer.
- **Spike** (x 466, y 244–270, 1 px wide, with a small crossguard at y≈269): it reads as an antenna or inverted sword. Taper it from 3 px at the base to a point and add a collar, so it reads as an iron spike.
- **Paid gem** (Wings of Pride, (466,259)): a round white glow reads as a lightbulb or candle. A faceted shape, or two tiny wing flicks, would identify it.
- **Show the cost on screen.** No HUD shows in any altar capture. Showing a Ward pip going dark or cracking in altar-paid would sell "something was given" visually, not only in the menu text.
- **Menu wording:**
  - The subtitle *A Relic opens the arch* is very small at 1x; consider a size up.
  - *The Relic stays in the altar* could say *stays on the spike* to match what the player sees.
  - *Wards* is only clear if the HUD uses the same word.
- **Vessel position in altar-menu and altar-confirm:** the Vessel stands at x 466, right on top of the altar, hiding its face. Standing beside it (x≈450) would keep the altar visible during the choice.

## Setting fit

- The stone pedestal with an iron spike suits the forge hall. Its proportions match the forge furniture, and it is grounded on the floor with no floating parts.
- The main risk is that it reads as a stove because of the fire window (must-fix 3).
- The open arch (red steps, ember veil) matches the practice build exactly and fits the forge palette.
- No clipping or unsupported pieces were found apart from the stray line (must-fix 9) and the floating Ring chips (nice-to-have).
