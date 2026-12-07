# Milestone 3.8 critic review, round 2

Captures: `v2/docs/reviews/m03/forge/r2/` (21 scenes), compared with `r1/`. Each scene was judged at 1x, with 2x views and nearest-neighbour crops (4x to 8x) for detail.
Reviewer: independent visual and UX critic. No code was edited. One source string was checked (the records note in `inventory.js`) to confirm an apostrophe.

## Round-1 items

### Must fix (round 1)

1. **whip-lash reads as a rake: fixed.** The shared top bar and hanging ticks are gone. The lash now uses alternating open and edge-on links, has a gentle sag, is lighter against the floor, and ends in a cream hooked barb. It reads as a chain and does not look like a rake. It meets the owner's ruling.
2. **roland-present hides the speakers: fixed.** The camera now frames Roland at his desk, lower right, with the Vessel beside him. Both are fully clear of the box, and the red-plumed knight is plainly the speaker.
3. **The forging does not read at 1x: mostly fixed.**
   - forge-lay: the anvil is empty during the forging. Cassian has turned to the anvil with his hammer raised. The Fifth Link is a 9x13 ember-rimmed ring in flight. The beat now sits near the middle of the screen rather than in the corner.
   - forge-blow: the link stands white-hot on the anvil with a white star and a halo of sparks, and Cassian's hammer arm reaches the anvil. This reads as a blow. The shake cannot be judged from a still (the snapshot reports shake 0 at this frame), so the builder should confirm it in play.
   - forge-rise-weapon: the rising whip is a glowing orange coil with a grip, held across. It no longer reads as one of the room's hanging chains. The Vessel's rim-glow on receipt still works.
   - Still open: Cassian's gold bar is on the anvil in forge-menu, both confirms and forge-done. See Should fix 1.
4. **forge-done / saint-read captured mid-type: fixed.** Both lines are complete. Cassian's line is plain and points the player to the Armory. Yseld's Tally reads in full, with no quotation marks.

### Should fix (round 1)

1. **Leave hidden below a scroll: fixed.** The forge menu has three rows and both confirms have two, and nothing scrolls. The safe answer is still selected first.
2. **Stale dialogue box behind the inventory: fixed** in armory-equip, armory-equipped and records-tally. No plate or bracket shows through.
3. **Soul gain row cut through its text: fixed.** The slot buttons sit in one row and all four stat bars fit above the lore line. The lore line is cut at the pane edge but has a scroll cue, so that is acceptable.
4. **saint-open / saint-empty face does not read as hinged: partly fixed.** There is now an edge-on face with two pins at the left of the frame. At 1x, though, it is a dim strip 1 to 2 px wide, close in value to the niche shadow. The carved side is barely lighter. The statue still reads as headless, with an empty frame, rather than as a face swung open. See Should fix 2.
5. **Ember mote lost among the forge sparks: fixed.** The Ember is a violet flame about 5x7 px with a halo and a violet trail, and the Vessel takes a violet tint. It cannot be mistaken for a forge spark.
6. **records-tally wrapping and hints: fixed.** The list entry is now The Fifth Link with its Consumed tag on one line. The Unpresented Confession tells the player to show it to Sir Roland at his desk in the Choir Gallery. The note's layout is a new issue: see Should fix 3.
7. **Mixed apostrophes: fixed.** The menu text, Armory, banners and Tally title all use straight apostrophes. The soldier's in the records note looks curly, but the source string is straight. It is only the italic face's glyph, so it needs no change.
8. **whip-swing too faint at 1x: fixed.** The links are a step lighter and read clearly against the floor at 1x. The violet smear shows as a row of separate dots below the chain, not as an arc. It works as motion, but see Nice to have 6.

### Nice to have (round 1)

1. saint-shut dotted seam looks like a UI marquee: not changed.
2. saint-shut statue reads as a totem (no shoulders or hands): not changed.
3. saint-at Up cue floats high above the Vessel: not changed.
4. armory 5 Soul cost-or-gain ambiguity: not changed.
5. roland-present: for the smith is still ambiguous (Cassian or Malakor).
6. forge-done: the name plate still drops the Penitent Smith subtitle that the menu and confirms show.
7. Framing the forge beat: resolved by the new camera, which puts the anvil near centre.

## Findings

### Must fix

None.

### Should fix

1. **forge-menu / forge-confirm-* / forge-done: the gold bar on the anvil reads as the Remembrance.** While Cassian says Malakor's Remembrance, the Fifth Link, a gold lump sits on his anvil. It vanishes during the forging, then the same lump is back in forge-done, after the Remembrance is spent. A player can read that as the Remembrance never being used, or as the forging leaving it behind. Fix: draw the resting bar as plain dark iron (grey with a dull orange edge), so it cannot be confused with the gold or ember link. Or leave the anvil empty after a forging.
2. **saint-open / saint-empty: the open face still reads as missing.** Widen the edge-on face to 3 to 4 px and give its carved side the face's own lit stone value, not the shadow value. Better, foreshorten it about 60 degrees, about 5 to 6 px wide, so half the carved features (brow, nose) show beside the hollow. Push it slightly outside the frame line so it reads as swung forward. Keep the two pins.
3. **records-tally: the next-step note looks like part of Yseld's text.** The note sits directly under the quote with no gap, in the same grey italic. Only the quote bar sets the two apart. Add a line of space and set the note in upright text in the UI's gold or plain colour, so the instruction reads as the game talking, not the Confession.

### Nice to have

1. forge-lay: the ember trail behind the flying link is a few specks at 1x. Lengthen it to 4 to 6 fading pixels so the still reads as motion rather than a ring hung on the wall.
2. forge-rise-weapon: the coil is drawn as broken dashes. Closing the links into small solid ovals would read more as forged chain and less as a ring of embers.
3. armory-equip: Slot I · Inquisitor's Oathblade wraps to two lines while Slot II is one line. Shorten it to Slot I · Oathblade in the picker, or widen the button.
4. The round-1 nice-to-haves still open: seam crack (saint-shut), saint shoulders and hands, a lower Up cue, gains 5 Soul a hit, name the smith in Roland's line, and the Penitent Smith subtitle in forge-done.
5. Ember path: only the weapon path's forge-done line was captured. Capture Cassian's closing line after the Ember too, so both endings can be checked.
6. whip-swing: join the violet smear dots into a thin, 1 px fading arc so it reads as a sweep rather than particles.

## Verdict

**Pass after fixes.** Every round-1 Must fix is resolved. The lash is a chain, not a rake. Roland and the Vessel are visible. The forging now reads at game scale: the link flies in, heats, takes a blow and rises as a coil, and the Ember is plainly Soul violet. Both mid-type scenes have been recaptured. Three Should fix items remain, all small. They are the gold bar on the anvil, which blurs whether the Remembrance was spent; the hinged saint face, still too thin at 1x; and the records note's styling. None needs a design change.
