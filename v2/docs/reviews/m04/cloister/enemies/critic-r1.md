# 4.7c Cloister enemies: critic round 1

**Verdict: pass with fixes.** One Must: the weight's hurt box does not match the weight you see.

## Findings

1. **Must: the hurt box is three times wider than the drawn weight.** (cloister-custodian-land / -slack, 2x around x 700–900, y 520–580.)
   - `weightBox` is live from `inner` 28 to `lands` 76 past the front edge, a 48 px strip, for all 8 live ticks.
   - `weightAt` puts the weight at `S.w/2 + lands - 6` from the centre, so the 14 px bell covers only about 63–77 px past the front edge.
   - A Vessel standing 30–60 px out gets hit by empty floor. The player reads "the bell lands over there" and loses a Ward a body-length short of it. Since `landing()` always returns full reach on open floor, the bell always lands in one spot, so what the eye learns is the opposite of the real rule.
   - Fix: either
     - (a) make the hurt box what you see: `rect(front + face*(lands-14) .. lands, height 14)`, and keep 28–62 safe. The "back out" answer becomes a short step and "under" grows to 4–62, which is too lenient, so pair it with Should 4. Or
     - (b) keep the 28–76 box and draw it. During the 8 live ticks, drag the bell from 28 out to `lands` (a 6-tick skid), with a 2 px BRONZE_LIT spark line along the floor across the whole strip. In the tell's last 16 ticks, put a faint landing mark on the floor at 28–76 (BRONZE_DARK at 0.3 emissive, 1 px tall at feet-1).
   - I prefer (b): it keeps the designed bands and makes the landing zone legible before it hurts.

2. **Should: the impact doesn't read.** (cloister-custodian-land-2x, x 230–340, y 540–580.)
   - An iron-black bell lands on a black Vessel. The live lip at 0.6 emissive and six 1 px grit flecks disappear.
   - Fix:
     - On `arc` + 0–3, flash the whole bell FLASH.
     - Widen the grit to 2×2 flecks and add 4 more at heights 10–14.
     - Add a 2-tick floor flash light (radius 28, [1.0, 0.86, 0.56], intensity 1.4) at the landing.

3. **Should: the weight and body stray from the lock.**
   - The study has a **bronze** bell on the chain and a **bronze clock-case** body with a gear face. In game they are a near-black iron bell and a narrow dark-iron case, which merge into the balustrade (walk-2x, x 750–800, y 500–570). Only the head reads.
   - Fix:
     - Recolour the weight's base to BRONZE, its edge to BRONZE_LIT and its shadow to BRONZE_DARK. This also lifts it off the dark wall in the tell.
     - Make the case 12–13 px wide in BRONZE_DARK with BRONZE bands and a 5 px IRON_DARK gear disc on the side.
   - The drum, the faceless head, the strict side view and front landing all match the lock. Keep them.

4. **Should: "under" is a safe camp spot, and the punish is generous.**
   - The Custodian never winds at a Vessel closer than 24 px, so a player tucked in at 4–24 px is threatened only by its slow walk (4 px per gait cycle).
   - After a swing the free window is 54 slack + 18 rewind + 34 cooldown = 106 ticks. The Bailiff gives 52. The bot fells it in one cycle.
   - Fix:
     - Make the rewind's dragged weight live: a box 14 wide and 8 tall that follows `weightAt` along the floor for rewind ticks 4–16. It crosses the under zone on its way home, so you jump it. That is a second beat no other wing has.
     - Cut `slack` 54→40 and `cooldown` 34→24.

5. **Could: the chain reads as a dotted guide line.** (slack-2x, a 1 px dash run from x 330 to 760.) Alternate 2×1 and 1×1 links, and sag 6 px rather than 4 while slack, so it reads as a heavy chain lying spent.

6. **Could: the head's flat rim reads as a pith helmet at 1x.** Taper the bottom two rows (12→13→14), drop the lit lip to 0.2 and add a 1 px clapper nub under the rim at the back.

7. **Bell Moth: no change needed.**
   - At x 8–226 it is clear of the tower climb (x 480) and of the rope walk's gate (door 3, around x 520, y 88).
   - From the alcove ledge the dive comes from the side with a 34-tick tell (moth-tell-2x, around x 260, y 380), the same fair beat as the Spire's.

## What works

- **Distinct beats.** Walk, a tall wind-up behind the body, and the spent chain lying forward are three different silhouettes at a glance. The tell is the only tall shape it makes, exactly as the lock asks.
- **The tell's warm light** on the raised weight is a strong, wordless cue. At 48 ticks it is fair.
- **A new lesson.** "Step in, not away" inverts the Bailiff's front-guard lesson. Once Must 1 is fixed it teaches something new.
- **Clockwork gait.** The 8-on/14-off gait feels mechanical and in theme.
- **The lock's hard notes are honoured:** front landing, no eye, no lavender crackle, about 32 px tall.
