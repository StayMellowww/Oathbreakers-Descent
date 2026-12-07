# Milestone 3.8 critic review, round 1

Captures: `v2/docs/reviews/m03/forge/r1/` (21 scenes, judged at 1x with 2x and nearest-neighbour crops for detail).
Reviewer: independent visual and UX critic. No code was edited. One source read (`src/game/forge.js`) was used only to confirm a hidden menu option.

## Scene notes

**forge-menu.** The text is plain, has no quotation marks, and explains the trade well. The option list shows three rows plus a scrollbar. `forge.js` confirms a fourth option, Leave, sits below the fold. A four-row menu should never scroll. Keep it for now and Leave also do the same thing. Apostrophes are mixed: curly in Flayer’s, straight in you'll and it's.

**forge-confirm-weapon / forge-confirm-ember.** Good. Both state the cost plainly, and the Ember confirm gives exact numbers (90 to 92). The safe answer is selected by default, which is right. Keep the Remembrance and Leave are again redundant.

**forge-lay.** The beat is meant to show the Fifth Link flying to the anvil. In the capture, the anvil already holds a gold lump, and that lump looks the same in forge-menu, before anything happened. The flight cannot be seen, and the link cannot be told apart from the anvil's resting prop. The whole beat happens in about a 30x20 px patch in the bottom-right corner. Cassian faces the Vessel with his back to the anvil.

**forge-blow.** The anvil top flashes white like a lamp. Cassian does not move: he raises no hammer and does not turn to the anvil. At 1x only a few sparks show, and they mix with the forge's ambient embers. It does not read as a hammer blow.

**forge-rise-weapon.** The Forged / Flayer's Chain-Whip banner is clear and well set. The rising chain is a thin grey vertical line above Cassian's head. In this room full of hanging chains, it reads as one more hanging chain or hook, not a newly forged weapon coming to the Vessel. The gold lump is still on the anvil, so the item seems never to have left it. The Vessel's white rim-glow on receipt is a nice touch.

**forge-rise-ember.** The banner is clear. The mote is a four-point star with a trail. It is a good shape, but it uses the same orange as the forge's ambient sparks, and at 1x it is about 3 px. The gold lump is still on the anvil here too.

**forge-done.** Captured while the text was still typing ("Ther"), so Cassian's closing line cannot be judged. The name plate drops the Penitent Smith subtitle that the menu shows.

**armory-equip.** The slot picker is clear: an obvious selected slot, a Cancel row, and a key hint. The picker pushes the stat block down, so the Soul gain row is cut through the middle of its text at the panel edge. The stale dialogue box shows behind the inventory: the Brother Cassian / Ther plate and its gold corner brackets show through the translucent panel at the top left, and the left bracket sticks out past the panel frame. Long jointed sweep, 5 Soul is ambiguous: is that a cost or a gain?

**armory-equipped.** The state change reads well (Owned becomes Equipped · Slot II in both the list and the header). The lore line is cut off at the bottom edge, but there is a scroll cue, so this is acceptable.

**records-tally.** The Confession reads plainly and well, and the Unpresented tag is useful. The second list entry, Malakor's Remembrance — The Fifth Link, wraps badly: The ends line one next to the Consumed tag, and Fifth Link drops to line two. Nothing tells the player who to present the Tally to. The same stale dialogue box shows through at the top left.

**whip-swing-early.** The Vessel crouches with a single link above its head. It is not readable at 1x, but it lasts only a frame, so this is fine.

**whip-swing.** It reads as a chain, with open oval links, a sagging taper and a bright tip. It does not look like a rake. It is low-contrast, though: a 1 to 2 px grey line on a dark floor, with no motion arc or smear. At 1x it can be missed.

**whip-lash.** This is the rake problem the owner flagged. The links are drawn as a flat top bar with evenly spaced vertical ticks hanging below it, which reads as a comb or rake head. The cream tip block looks like a rake's end. Unlike the run-out swing, there are no open links.

**saint-shut.** The niche and statue sit at the right scale. The dotted white seam around the face is visible, but the evenly spaced dots read as a UI selection marquee rather than light through a crack. The saint has no shoulders, arms or hands, just a face on a crossbar over a skirt-shaped pillar, so it reads more like a totem than a carved saint.

**saint-at.** The Up cue is clean and readable. It floats well above the niche, about 55 px above the Vessel's head, which is far from the player.

**saint-open.** At 2x the face has swung to a dark sliver on the left, and the page with its red seal shows in the hollow. At 1x the sliver vanishes into the niche shadow, so the face reads as gone rather than hinged aside. There is no visible hinge and no lit inner face.

**saint-draw.** Good. The page floats down to the Vessel with motes and a rim-glow, and the beat reads.

**saint-empty.** The face is fully missing. Only the two frame posts remain, so the statue reads as headless rather than open. It is consistent with saint-open, but it shares the same problem.

**saint-read.** Captured while the text was still typing ("We"), so it cannot be judged in this scene. The same text reads well in records-tally. The title Yseld's uses a straight apostrophe while the Armory uses curly ones.

**roland-present.** The text is plain, carries the plot and has no quotation marks. However, Roland and the Vessel stand on the upper gallery, and the dialogue box's bottom edge cuts across them: Roland's head and the Vessel's halo are hidden behind it. The player cannot see who is speaking. The phrase for the smith is ambiguous: is the smith Cassian or Malakor?

## Findings

### Must fix

1. **whip-lash: the lash reads as a rake.** Draw the lash with the same open oval links as whip-swing: alternating side-on and face-on links, no shared top bar. Give it a slight sag or wave instead of a ruler-straight line, and replace the square cream tip with the hooked flayer barb.
2. **roland-present: the dialogue box hides the speakers.** When the speaker or the player is in the upper third of the screen, put the box at the bottom (or move the camera so the speakers clear the box). Roland's head and the Vessel must be fully visible during his lines.
3. **forge-lay / forge-blow / forge-rise-weapon: the forging beat does not read at 1x.**
   - Remove the anvil's permanent gold lump, or make it plainly a different object, so the Remembrance can be seen arriving and leaving.
   - Draw the Fifth Link as a large single chain-link ring with a bright outline, and show it in flight in forge-lay.
   - Turn Cassian to face the anvil and give him a raised-hammer and strike pose on each blow.
   - Make each blow throw a burst of white-yellow sparks well beyond the ambient ember density, plus a 1 to 2 px screen shake.
   - Heat the link from red to orange to white over the three blows.
   - Give the rising whip a hot-orange glow and a coiled or curved shape, so it does not read as one of the room's hanging chains.
4. **forge-done / saint-read: recapture after the text finishes typing.** Cassian's closing line and the Tally reading cannot be verified from "Ther" and "We". Have the capture wait for the line to complete.

### Should fix

1. **forge-menu: the Leave option is hidden below a scroll.** Size the box to show all four rows. Better, drop either Keep it for now or Leave, since they are the same answer. Do the same in both confirm menus (Keep the Remembrance plus Leave).
2. **armory-equip / armory-equipped / records-tally: the stale dialogue box shows behind the inventory.** Close or hide the talk box when the inventory opens, or make the inventory backdrop opaque over it. Stop the corner bracket from poking outside the panel frame.
3. **armory-equip: the Soul gain row is cut through its text.** Fit the slot picker and the stats in the pane, for example by hiding the stat bars while the picker is open, or scroll so the clip falls on a row boundary.
4. **saint-open / saint-empty: the face does not read as swung on a hinge.** Draw the open face edge-on or foreshortened beside the hollow, with two hinge pins and a lit inner side, so at 1x it reads as open rather than missing.
5. **forge-rise-ember: the Ember mote is lost among the forge sparks.** Make it larger (5 to 7 px) and draw it in the Soul colour instead of forge orange, with a short pulse when it reaches the Vessel.
6. **records-tally: wrapping and hints.** Keep the Remembrance name and its tag from colliding: put the tag on its own line, or shorten the name to The Fifth Link with Malakor's Remembrance as a subtitle. Add a plain next step to Unpresented entries, for example Show it to Sir Roland.
7. **All dialogue and UI: mixed apostrophes.** Use one apostrophe style throughout (Flayer’s vs Yseld's, you'll, it's).
8. **whip-swing: the strike is too faint at 1x.** Lighten the links one or two steps against dark floors, and add a 1-frame pale smear along the arc.

### Nice to have

1. saint-shut: replace the even dotted seam with an irregular thin lit crack, so it does not look like a UI marquee.
2. saint-shut: give the saint shoulders and folded hands or a book, so it reads as a carved figure rather than a totem.
3. saint-at: drop the Up cue closer to the Vessel or to the face itself.
4. armory-equip: rewrite 5 Soul as gains 5 Soul a hit.
5. roland-present: say who the smith is in Roland's line (by name).
6. forge-done: keep the Penitent Smith subtitle on Cassian's name plate for consistency.
7. forge-blow: briefly frame the forge corner (a small camera nudge or vignette) so a 30 px beat at the screen edge gets the player's eye.

## Verdict

**Pass after fixes.** The dialogue flow, confirmations, Armory and Confessions UI, saint draw beat and banners are solid and follow the project's rules on plain text and no quotation marks. The lash still reads as a rake, against the owner's explicit rule. Roland's scene hides its speakers. The forge beat, the milestone's centrepiece, cannot be read at game scale. Two scenes need recapturing before they can be judged.
