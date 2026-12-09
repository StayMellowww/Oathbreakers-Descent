# 4.4 The Door opening — art critic, round 1

**Verdict: Pass after fixes.**

The beats are well chosen and the staging reads in order: blaze, then seam, then swing, then the gate. The finished state fails the brief in one place. The Ring halves are not visible on the leaves, so the shackles and socket gems hang in the air. That breaks the floating-pieces rule. It also contradicts the Door's own text ("the Reliquary Ring is split in two, half on each leaf").

All regions below are 1x pixels (x0,y0 – x1,y1).

## Must

1. **The Ring halves are invisible on the opened leaves, so the gems and shackles float.**
   - Captures: open-done (and open-read, the same frame).
   - Region: left leaf (355,110 – 392,225); right leaf (448,110 – 486,225).
   - What is wrong: the half-band is drawn near-black on a near-black leaf. The band samples about rgb(18,13,22) against the leaf at about rgb(23,14,25). At 1x only the seven gems and their sprung shackles show, and they look like loose hooks pinned to the plank.
   - It is already weak in open-swing (350,110 – 440,225), where the arcs fade out below the middle gems.
   - Fix:
     - Draw each half as a clear C or reversed-C arc, foreshortened in x by the same factor as its leaf.
     - Give it a 1px lit rim on the side facing the opening, about rgb(90,72,104), and a 1px dark outer edge.
     - The band should be at least as legible as the shut Ring in open-six (370,115 – 470,215).
     - The shackles must root visibly on that band, not on bare wood.

2. **In the settled state the leaves lose their lit free edges and dissolve into the passage.**
   - Capture: open-done.
   - Region: the free edges at about x=389–391 and x=448–450, from y=75 to y=230.
   - What is wrong: in open-swing the free edges carry an amber or red rim and read as two rigid panels. In open-done that rim falls to about rgb(39,25,40). The leaves, the passage walls and the vault then become one dark mass, and the only sign that the Door is open is the blue gate.
   - Fix:
     - Keep the swing's lit free-edge strip, 1–2px of warm amber, in the opened state.
     - Add a slight darkening across each leaf from hinge to free edge, so the plank face reads as a plane turned away from the viewer.

## Should

1. **The opened leaves are rectangles, not panels turned in perspective.**
   - Captures: open-done and open-swing.
   - Region: leaf tops at about y=75, x 356–390 and 450–484.
   - What is wrong: the leaves are only narrowed, with flat tops that cut across the pointed arch head.
   - Fix: taper each leaf so the free edge is 4–6px shorter than the hinge edge, top and bottom, and slope its top line toward the vanishing point at the gate. This gives true foreshortening.

2. **The passage depth is weak.**
   - Capture: open-done.
   - Region: vault (395,60 – 445,140).
   - What is wrong: only one faint reddish chevron, at about y=117, shows. The receding ribs are below 1x visibility, so the gate reads as a door painted on the back of the arch rather than one at the end of a corridor.
   - Fix:
     - Give 3–4 ribs a 1px lit underside, stepping darker and narrower toward the gate.
     - Add 1px edge highlights to the side walls converging on the gate.
     - Lighten the step nosings at (400,222 – 445,232) by one value.

3. **The opening is narrow for a payoff.**
   - Capture: open-done.
   - Region: (392,75 – 448,232). Only about 56px of passage shows between the leaves; the leaves take about 70px of the 130px arch.
   - Fix: swing the leaves further, to a final width of about 20–24px each, so the passage and gate dominate the arch as in refs/locked/door-open.png.

4. **The medallions compete with the opening.**
   - Captures: open-done and open-read.
   - Region: the seven medallions with their rays, (290,10 – 560,220).
   - What is wrong: full blaze with rays is held forever. The brightest elements on screen are the seven suns, not the Door.
   - What is fine: the blaze at tick 34 is not blown out, and the glyphs still read.
   - Fix: after tick 200, ease the medallions to a steady lit state. Drop the rays, or make them 1px and dim, and lower the core by one value. Keep the full blaze for the event itself.

5. **There are no fallen chains at the threshold.**
   - Capture: open-done.
   - Region: (355,228 – 490,236).
   - What is wrong: the floor shows the same generic rubble as open-six. The locked reference has the chains and locks heaped at the foot of the Door.
   - Fix: add 2–3 slack chain runs with a few link highlights across the threshold, resting on the floor line.

6. **The split beat cracks the Ring only at the top gem.**
   - Capture: open-split.
   - Region: (412,112 – 428,214).
   - What is wrong: the seam light reads well, but the band shows a gap only at about (420,120). The bottom crossing at about (420,210) is barely broken.
   - Fix: open a matching 2px glowing gap at the bottom crossing of the band, plus 1–2 single-pixel chips off the band edges.

## Checked and fine

- The dialogue has no quotation marks.
- Each beat is distinct at 1x.
- The seam light reads well.
- The gate reads as iron bars under a pointed head with a dim seal, not as a violet portal.
- The wall brackets at (343,120), (497,120), (343,195) and (497,195) stay mounted on the wall.
- The camera rumble cannot be judged from stills.
