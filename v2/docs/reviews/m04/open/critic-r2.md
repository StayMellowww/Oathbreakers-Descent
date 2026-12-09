# 4.4 The Door opening — art critic, round 2

**Verdict: Pass after one fix.** Must 2 and the Should items that were done all hold up. The opened Ring halves now exist as arcs, but in open-done they are still too dim at 1x to carry the gems.

All regions below are 1x pixels (x0,y0 – x1,y1).

## Round-1 items

| # | Item | Status | Note |
|---|------|--------|------|
| M1 | Ring halves invisible on opened leaves | **Partly** | In open-swing the arcs are now clear and the gems root on them. In open-done the halves are drawn apart and trace a C and a reversed C, but the rim samples only about rgb(36,27,40)–(45,30,55) against leaf at about (14,11,17). At 1x the lower half of each arc almost disappears (left 357–372, 185–215; right 470–482, 185–215). See the new Must below. |
| M2 | Free edges lose light when open | Fixed | Warm strips run at x=380 (about rgb(203,97,66)) and x=459 (about (195,127,109)). The leaves read as two panels. The hinge-to-free-edge darkening is barely visible, but that is acceptable. |
| S1 | Leaves not foreshortened | Not fixed | Accepted as noted. Low priority. |
| S2 | Weak passage depth | Fixed | Three or four nested ribs now read in the vault (395,70 – 445,140). |
| S3 | Opening too narrow | Fixed | The passage between the free edges is now about 79px (380–459), and the gate dominates. |
| S4 | Medallions compete | Fixed | In open-done and open-read the rays are gone and the glow is steady. The cores are still full bright, but now that the rays are gone this is fine. |
| S5 | No fallen chains at threshold | Not fixed | Accepted as noted. The dais heaps carry it. Waive for 4.4. |
| S6 | Split cracks only the top | Fixed | In open-split the bottom of the band now breaks at the seam, a gap of about 7px at (415,208 – 425,214). There is no glow there, which is acceptable. |

## New Must

1. **The open-state Ring rim is too dim at 1x.**
   - Captures: open-done and open-read.
   - Regions: left leaf (355,112 – 380,218); right leaf (458,112 – 485,218).
   - Fix:
     - Use the open-swing rim values for the settled leaves. The inner rim should be at least about rgb(90,72,104), and the band body one step above the leaf, about rgb(32,26,40).
     - Do not fade the rim with the leaf's hinge-to-free-edge gradient. The rim must stay as legible as it is in open-swing (355,110 – 440,225).

## New Should

1. **The free-edge strips stop short of the leaf tops.**
   - Capture: open-done.
   - Regions: x=380 and x=459, y=75–98.
   - What is wrong: the amber strip starts at about y=99. Above that, the top 24px of each free edge is near-black (about rgb(10,8,10)) and merges into the arch head.
   - Fix: carry the strip up to the leaf's top line, dimming it to about half value over the last 8px.
2. **The band ends in blunt stubs.**
   - Captures: open-split and open-swing.
   - Regions: (383,205 – 398,214) and (442,205 – 457,214).
   - What is wrong: below the yellow and blue gems the half-bands end in flat horizontal stubs, not following the ring's curve.
   - Fix: end each half on the circle's path with a 1px lit broken face, instead of flattening it toward the seam.

## Still fine

- The beats read in order.
- The gate reads as iron bars.
- The wall brackets are still mounted.
- The dialogue has no quotation marks.
