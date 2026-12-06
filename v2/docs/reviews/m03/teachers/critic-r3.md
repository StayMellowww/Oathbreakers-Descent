# Wrath teachers, critic pass r3

Captures: docs/reviews/m03/teachers/r3, compared with r2. All coordinates are native 640x360 screen pixels, checked at 1x with nearest-neighbour crops and pixel reads.

## Verdicts on the r2 must-fixes

1. Warden tell: landed. In wrath-warden-tell the rake bar sits at 367-377, 251-252 with white teeth at 254-256 and a spark at about 371, 248, all above the hood top at 258. The haft runs visibly from the hands. The hood sits 1-2 px back over the apron (the Warden faces left), and the soft halo around the teeth lifts them off the pale fog. Measured, the head is about 3-7 px above the hood, not 12, but it lands inside the y 248-252 band I asked for and the silhouette now clearly differs from patrol.
2. Warden recover: landed. The hood top drops from 258 to 261 and the hood shifts about 3 px toward the rake over the apron. The haft reaches the floor and the head lies flat at 334-344, 282-287, further out than in patrol, with warm cream teeth instead of dark iron. Read as a still, the Warden looks slumped and spent. The face slit is still at full brightness (see nice-to-haves).
3. Terrace Warden: landed. In wrath-terrace-warden the lavender rim now runs down the front of the apron (about 428, 242-251) and the back, so the body reads against the dark masonry at 427-451, 226-256. I did not ask for anything more here before playtest. The optional slag glow behind its patrol line was not added.
4. Face slit: landed. At 330-334, 263 (patrol) the pattern is lit, bar, lit, bar, lit, and the bars carry on as indigo pixels over the dark plate at y 264. At 1x it reads as a caged slit, not two eyes, and no longer echoes the Vessel's single eye.
5. Forming drip: landed. In wrath-drip-form there is a 1 px neck at 236, 170-173 under the last link, a body at 235-236, 174-176 and a white-hot tip at 235-236, 177. It no longer reads as a lantern. The body is only 2 px wide and widens to the left only, so it has a slight kink (see nice-to-haves).
6. Floor marks: landed. On Slag Stairs the marks are 17 px scorched patches at about 228-245 and 276-292, rows 302-305, with a dark ring and a core near 180,109,54. They are now the only hot pixels in the floor strip from x 180 to 360; the old crack at 302-306, 305-310 is gone. In wrath-foot-drips the marks at 481-497 and 541-557, rows 310-313, clearly outshine the T-crack at 582-585, which is now 25 px from the nearest mark. The splash flare at the first mark reads well.
7. Up chevron: landed. Above the rest station the glyph is now a clean symmetric caret, apex at 99, 231, arms to 97 and 101 at y 233, with no stray pixel. The hub door chevron in under-door (apex 35, 151) matches.

## New must-fixes

None. I found no new readability or palette-rule problems. Amber still appears only on light, slag, molten iron and the hot teeth; the Warden's armour stays indigo with a rust apron.

## Nice-to-haves

- Recover: dim the face slit during recover and drop the hood 1-2 px more, so the opening reads even before the teeth cool.
- Forming drip: centre the body under the neck at 235-237 (3 px wide) so the drop is symmetric rather than hooked to the left.
- Floor marks: rows 302-303 sit above the floor top line at y 304, so each mark looks like a small raised disc, a little like a pressure plate. Sinking it into the floor's top rows, or flattening the top edge, would make it read as a scorch.
- Chevron: the caret is centred at x 99 inside a box that spans 95-105, so it is 1 px left of centre.
- Carried over from r2: pauldron steps on the Warden's shoulders, brighter chain links on the sweep, a lit edge on the foot-drip chain, a heap top on the cart that reads as safe to pogo, and a rest-station approach capture from about 150 px away.

## Overall

All seven r2 must-fixes landed. The Warden's tell and recover now read as distinct beats, the face is caged, and the drip warning outshines the decoration. Ready for owner review.
