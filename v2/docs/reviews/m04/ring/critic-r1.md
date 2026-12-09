# Milestone 4.3, Moving the Ring: critic r1

Captures: docs/reviews/m04/ring/r1/. Compared with m03/package/captures (old crossing break), m04/door/r4 and refs/locked/README.md (door-ring, door-lit). Regions are 1x pixels (x0,y0 to x1,y1).

## Verdict: Pass after fixes

At 1x the heat, crack, snap and sprung shackle read at least as well as on the old Ring. The white-hot body with its red crack (lock-crack) and the cross flare (lock-snap) are clearer than the old amber dot. The Door is framed, both statues bracket it, and the medallion arc and top socket read. The end state matches door-one from 4.2 and the locked rule that a sprung shackle stays on the rim. The weak beat is the chain landing: the heap is nearly invisible at 1x. The Narthex reads as complete without the Ring.

## Must

1. **The chain heap does not read at 1x.** Captures: lock-fall, lock-broken, door-one. Region about 412,229 to 432,237.
   - The heap is a 3 px tall lump of dark iron at almost the same value as the dais and its grass tufts. At 1x it looks like more tufts, so the beat where the chain drops to the dais and lies in a heap is lost.
   - No capture shows the chain in the air; by tick 80 it has already landed. That is fine only if the landing itself is visible.
   - Fix:
     - Draw the heap as 2 to 3 stacked rows of links about 14×4 px, with a lavender top-edge highlight on each link, as the locks have.
     - Give it a 1 px darker contact shadow on the dais.
     - Add a 4 to 6 tick dust puff of mauve pixels when it lands.
     - Keep it directly under the lock column (x 414 to 418) so the eye drops straight from the socket to the heap.

## Should

1. **The Vessel crosses the Door's lower-left chain.** Captures: lock-crack, lock-snap, lock-fall, lock-broken. Region about 352,210 to 368,240.
   - The Vessel stands inside the left leaf, and the lower-left lock chain runs through its head and halo, which muddies its silhouette.
   - The brief says west of the Door, and door-pending and door-one already place it at about x 336, clear of the jamb.
   - Fix: stage the break at the door-pending spot, x 334 to 340, so the Vessel sits between the statue plinth and the jamb, looking up at the Ring.
2. **The socket stays hot after the break.** Captures: lock-broken, door-one. Region about 410,110 to 422,126.
   - The rim boss keeps a red-orange glow and a pink-white shackle after the break.
   - refs/locked/README.md says amber only while a lock heats and breaks. Once the heat is gone, the glow has no source.
   - Fix: over about 40 ticks after the pieces fall, cool the boss to dark iron with a faint ember pixel, and the shackle to indigo with lavender edges.
   - If the lit boss is meant as the claimed-socket marker, record that in the README so that it is locked rather than accidental.
3. **The falling lock pieces read as two extra locks.** Capture: lock-fall. Regions about 399,147 to 404,153 and 435,147 to 440,153.
   - They are the same grey squares as the Ring's static locks, so in a still they look like new locks floating on the leaves.
   - Fix: give them amber edge pixels and a 1 to 2 px vertical smear, or tilt them, so they read as debris in motion.
4. **The Narthex centre is a little bare.** Capture: narthex. Region about 262,262 to 340,284.
   - Where the Ring stood there is now only railing.
   - It is not broken: the window, arcade and font carry the room, and nothing is left unsupported.
   - Fix (optional): a low worn plinth or scorched floor ring at the old footprint, to tie the room to the Ring's history.

## Checked, no issue

- Dialogue in claim-link has no quotation marks.
- The keystone chain stub is anchored, and no pieces are left floating after the break.
- The amber wash on the lower left of the Door has a source: the dais candles at about 296,234.
- The fire medallion is lit, the other medallions are unlit, and the medallions match door-lit.
