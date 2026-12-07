# Milestone 3.8 critic review, round 3 (final check)

Captures: `v2/docs/reviews/m03/forge/r3/` (22 scenes), compared with `r2/`. Each scene was judged at 1x, with 2x views and nearest-neighbour crops (6x to 20x) for detail.
Reviewer: independent visual and UX critic. No code was edited.

A byte compare with `r2/` shows that ten scenes did not change: forge-lay, forge-blow, forge-rise-weapon, forge-rise-ember, whip-swing, whip-swing-early, whip-lash, saint-shut, saint-at and roland-present. Round 2 passed all of them, so their findings stand. The changed scenes are forge-menu, both forge confirms, forge-done, armory-equip, armory-equipped, records-tally, saint-open, saint-draw, saint-read and saint-empty. forge-done-ember is new.

## Round-2 Should fix items

1. **Gold bar on the anvil reads as the Remembrance: fixed.** In forge-menu, both confirms, forge-done and forge-done-ember, the bar is now a thin dark-iron slug with a faint grey top edge. It is close to the anvil's own value and has no gold or ember glow. At 1x it reads as stock iron lying on the anvil, not as the Fifth Link. It no longer suggests that the Remembrance survived the forging. The bar sits on the anvil face, so nothing floats.
2. **saint-open / saint-empty face reads as missing: fixed.** The open face is now a 4 to 5 px slab in pale lilac stone, about 100 to 133 in value against a niche of about 20. A dark column separates it from the hollow's frame. Its outer edge has three lighter bumps at brow, nose and chin, and two light pin dots sit at top and bottom between the slab and the hollow. At 1x it reads as a stone face swung outward on a hinge, and the empty frame now reads as the hollow it covered rather than as a missing head. saint-draw and saint-read draw the same slab in the same place, so the sequence is consistent from opening to empty. The slab joins the frame through the pins, so it is supported.
3. **records-tally note looks like Yseld's text: fixed.** The note now sits a full line below the quote bar, in upright gold type, separate from the grey italic Confession. It plainly reads as the game speaking: Sir Roland asked for any papers in a soldier's hand. Show it to him at his desk in the Choir Gallery.

## New scene: forge-done-ember

Cassian's closing line on the Ember path is plain and complete (not captured mid-type), with no quotation marks. It confirms the outcome (the Fifth Link burns low in the Vessel, and the Vessel carries a little more Soul) and gives him a dry note of character. It matches the confirm (maximum Soul rises from 90 to 92) and the +2 maximum Soul banner in forge-rise-ember. Both endings now check out.

## Owner rulings

- **Warden weapons must not look like a rake:** whip-lash and both whip-swing captures are unchanged from round 2. The lash still reads as a sagging chain of alternating links ending in a barb. It meets the ruling.
- **No quotation marks in dialogue:** none in any box or note: forge-menu, both confirms, both forge-done lines, saint-read, roland-present or the records note.
- **No floating, unsupported pieces:** the iron bar rests on the anvil, and the saint's face slab is joined to the frame by its pins. Nothing new floats.

## Findings

### Must fix

None.

### Should fix

None.

### Nice to have

These carry over from earlier rounds. None blocks the milestone.

1. **forge-done / forge-done-ember:** the name plate shows Brother Cassian without the Penitent Smith subtitle that the menu and confirms carry. Show the subtitle on every Cassian plate, or on none.
2. **armory-equip:** Slot I · Inquisitor's Oathblade still wraps to two lines while Slot II · Empty is one. Shorten it to Slot I · Oathblade in the picker, or widen the slot buttons.
3. **roland-present:** for the smith is still ambiguous (Cassian or Malakor). Name him, for example for Malakor the smith, if the plot allows it at this point.
4. **saint-shut:** the dotted seam still looks like a UI selection marquee. A 1 px broken crack in a lighter stone value would read as carved. The statue also still has no shoulders or hands.
5. **saint-at:** the Up cue floats well above the Vessel. Drop it to just above the head.
6. **Armory:** 5 Soul on the lore line and in the Soul gain bar can be read as a cost. Write gains 5 Soul a hit.
7. **forge-lay / forge-rise-weapon / whip-swing:** the motion polish from round 2 is not done: a longer ember trail behind the flying link, solid oval links in the rising coil, and a joined 1 px arc for the violet smear.
8. **Capture staging (not player-facing):** records-tally shows Soul 0/92 (Ember path) while the Armory captures show 0/90 (weapon path), yet both show The Fifth Link as Consumed. That is right for each path. If these captures go to the owner, label which path each comes from so the two Soul totals do not look like a bug.

## Verdict

**Pass (cleared for owner review).** The three round-2 Should fix items are resolved. The anvil bar is plain iron and no longer competes with the Remembrance. The saint's face reads as a carved slab swung out on two pins. The records note is clearly the game's instruction, set apart from Yseld's words. The new Ember ending is complete and agrees with the confirm and the banner. No Must or Should items remain. The open items are carried-over polish only.
