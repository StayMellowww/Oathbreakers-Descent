# Milestone 3.8 · Forge, Armory and the first Confession

Step 3.8 of [M3-BUILD](../design/M3-BUILD.md): Cassian's forge (the weapon or the Ember), the Armory equip, and Yseld's Tally found behind a saint's face, read in the inventory and presented to Roland. No FAL spend; everything is drawn in code.

## What was built

**Cassian's forge** (`src/game/forge.js`, `src/game/forge-art.js`, `Practice.forge`): in the story, once a Keeper has fallen, Cassian offers Open the forge. With one unspent Remembrance he names it and both uses: forge its paired weapon (Malakor's Fifth Link forges the Flayer's Chain-Whip) or burn it for an Ember (+2 maximum Soul). The menu starts on Keep it for now. The confirmation names what is lost: the Remembrance is spent for good, and the Ember's confirmation gives the exact Soul (from 90 to 92). It starts on Keep the Remembrance. The menus have three rows and no Leave, because keeping already walks away and Esc still closes the talk. The choice is saved before anything is seen; a failed save spends nothing and Cassian says so. With every Remembrance spent he says there is nothing on his anvil.

**The forging** (170 ticks, input held): the Remembrance, as an iron link with an ember rim, arcs from the Vessel to the anvil with an ember trail, and Cassian's bar is set aside. Cassian turns to the anvil, and his hammer falls on each of three blows (ticks 34, 62, 90). Each blow brings a white star, 26 sparks, the anvil sound and a small camera shake. The link heats red, then orange, then white. Then it rises: as the chain-whip, a glowing coil with a grip and a hook, or as the Ember, a Soul-violet flame with a halo. It ends in a ring of light closing on the Vessel. The banner names the weapon or +2 maximum Soul, and then Cassian has his word.

**The Armory** (`inventory.js`, `main.js`): on an owned weapon, Enter (or a click) opens the slot choice: Slot I, Slot II or Cancel. It starts on the empty slot II. Close or Esc cancels without closing the inventory, and unforged weapons cannot be equipped. Equipping is saved, and a failed save reverts it. The swap key then takes the Chain-Whip up in play.

**The Chain-Whip in play** (`vessel-rig.js`, `greybox-art.js`): the whip swing draws a chain (alternate open and edge-on links, with a hot hook) along the strike's reach, and a violet arc smear under the live sweep. The technique lash runs a sagging chain out to a barbed hook and draws it back. Technique effects were not drawn before; the Oathblade's seal splinter is drawn now too.

**Yseld's Tally** (`src/game/confessions.js`, `src/game/confession-art.js`, `rooms.js`): a carved saint stands robed in a pointed niche in the Assayer's Loft (x 416). It has a sword, folded hands and a halo, and a hairline of pale light breathes round its face. Up at the face swings it aside on a hinge, and the page is saved at that moment. The page is drawn out to the Vessel and read in the dialogue box, followed by a line saying it is kept and that Sir Roland asked for papers in a soldier's hand. Revisited, the face stands open on its pins and the niche says the page is gone.

**The inventory** reads the Tally in full under Confessions & Remembrances, with its status (Unpresented, then Presented to Roland). An unpresented page carries an upright gold note saying to show it to Sir Roland at his desk in the Choir Gallery. The Remembrance is listed as The Fifth Link (Malakor's Remembrance) with Unspent, Forged or Consumed.

**Presenting to Roland:** Present Yseld's Tally is his first topic once the page is found. It is saved before his reply (ROLAND_CONFESSION_RESPONSES, keyed by page) and is not offered again. One page does not redeem him; the countersignature at seven waits for Milestone 4.

**Text:** the quotation marks left in three of Roland's lines were removed. Weapon names now use straight apostrophes like the rest of the text.

## Builder's choices for the owner

- The forge is story only; practice has no Remembrances to spend.
- The forge menus offer three choices and no Leave row.
- The saint stands in the Assayer's Loft at x 416, and its page is saved as the face swings, before it is read.
- Roland's present topics come first in his list, one per page found.
- The Ember is drawn Soul-violet, apart from the forge's orange.
- Cassian's hammer during the forging uses his own rig, timed to the blows.

## Proof

Run by the verifier (`tools/verify-rooms.mjs`, from `tools/forge-routes.mjs`), with story Vessels saved to a memory store so each reload reads what was written:

- **No Remembrance, no forge** before a Keeper falls.
- **The weapon:** the safe answers come first; nothing is spent until the second confirmation; the spend is saved before the forging; 168 ticks of held input move nothing; the forging lasts 170 ticks and Cassian names the weapon; a spent Remembrance cannot be spent again.
- **Armory:** after a reload the Chain-Whip is owned; an unforged weapon cannot be equipped; the slot choice offers the empty slot II; Close and Cancel equip nothing; equipping saves `slots [0, 1]`; a reload keeps it; the swap key takes it up and it strikes.
- **The Ember:** saved before the forging; after a reload the Soul cap is 92, no weapon was forged, and the records show the Remembrance consumed.
- **A failed save spends nothing**, and the forge says so.
- **The saint:** the loft's saint holds the first Confession; Up swings it; the page is saved at once and a reload mid-swing finds it kept; the page is then read; the empty niche says so and nothing is kept twice; the inventory reads the page in full. A failed save keeps the face shut.
- **Roland:** presenting is saved before his reply, which is the page's response; the page is not offered again; a reload keeps it presented and does not redeem him; with no page found he is offered nothing to present.
- Every new line is free of quotation marks.

## Critic rounds

Captures `docs/reviews/m03/forge/r1/`–`r3/`. The scenes are the forge menu and both confirmations, the forging (lay, blow, both rises, Cassian's word after each), the Armory equip, the records, the whip swing and lash, the saint (shut, at, open, draw, read, empty), and Roland.

- **Round 1** ([critic-r1](m03/forge/critic-r1.md), Pass after fixes):
  - The lash read as a rake. It was redrawn as oval links with a sag and a barbed hook.
  - The forging didn't read at 1x. Fixes: the bar set aside; a bigger link that flies and heats; Cassian's hammer on the blows; star bursts and shake; a glowing coiled whip; a violet Ember.
  - forge-done and saint-read were captured mid-typing. They were recaptured.
  - The box over Roland was a capture-tool bug: the stage reset the camera to the player from before `begin()`. Fixed in `tools/verification.js`; the figure covered had been Vespera.
  - Fixed as well: the hidden Leave row, the stale dialogue box behind the inventory, the clipped measures, the headless saint, the records wrap and the Roland hint, the apostrophes, and the faint swing.
- **Round 2** ([critic-r2](m03/forge/critic-r2.md), Pass after fixes, no Must items). Three Should items, all fixed:
  - Cassian's bar is now dull iron, so it doesn't read as the Remembrance.
  - The open face is a 5 px lit slab with an outline and a profile.
  - The note is set apart from the quote.
  - A capture of the Ember path's closing line was added.
- **Round 3** ([critic-r3](m03/forge/critic-r3.md)): **Pass, cleared for owner review.** All three round-2 items are fixed. The whip reads as a chain, not a rake, there are no quotation marks, and nothing floats.

### Left open (Nice to have, not blocking)

- Cassian's subtitle is missing from his name plate after the forging, and the Slot I button text wraps to two lines.
- In Roland's reply to the Tally, "for the smith" could mean Cassian or Malakor.
- The shut saint's dotted seam can read as a selection box, and the Up cue sits high.
- The Armory's 5 Soul could read as a cost rather than a gain.
- The critic suggested more motion polish on the link's flight, the whip's rise and the swing smear.
- The captures come from two paths: records-tally shows Soul 0/92 because it was staged after the Ember, and the Armory captures show 0/90 because they were staged after the weapon. Both totals are correct.

## Owner approval (2026-12-06)

The owner approved 3.8 as reviewed, with the builder's choices above. The Nice to have items stay open for later polish. 3.9 waits for the owner.
