# Critic round 1: 4.6e, the Vault's rewards

**Verdict: pass with fixes.** No Musts. The penny and the sweep's last frames need work.

## Items

1. **Should: greed-claim-penny, centre-left (1x about 205,215).** The Penny peaks inside the left coin-fall shaft. At 1x it is a 6 px orange blob in a gold stream: not a coin, and not bent. The apex is the midpoint of Midas and the Vessel, about 100 px up, so any Vessel near x 180 puts it in the shaft. Fix: stop or dim the shafts' pour as `drained` rises. That clears the penny's path and shows his Greed draining away. Or lower `over` to about -70 and give the penny a dark backing glow.

2. **Should: the Penny everywhere (forge-lay, claim, card).** It reads as a disc with a light stripe (a highlight or a burger), not as a folded coin. Its outline is still a full circle. The card's point is the one coin that won't lie flat, so the fold has to show in the outline. Fix: draw the upper half as a narrower, darker ellipse set back by 1 px, with a step in the outline at the crease, so the outline itself breaks.

3. **Should: chakram-high, in front of the Vessel.** No ring shows, only the smear. On the ground, `chakramStrike` drops every dot with `py > -1`. Past about 30° the whole ring (centre about y +6) sinks under the floor and disappears mid-swing. The comment says the low part "stops at the floor", but here the ring vanishes. Fix: clamp the ring's drawn angle so its bottom stays at y -1 on the ground, and let the smear end at the floor. Retake the capture with the ring at the low end. The labels are also the wrong way round: "low" shows the ring high. The comment says "low to high", but the angles (-80 to 70) sweep top to bottom.

4. **Should: chakram-thrown/return against chakram-low.** The thrown ring (r 5, teeth to 7, plus outline, about 17 px) is nearly the Vessel's height. It reads bone-white with a brown hub. The ring in the hand is about 12 px and golden. They don't read as the same object. Fix: draw it in flight at r 4 with the hand's palette (or glow about 0.25), so it stays gilt.

5. **Should: chakram-low, the arm.** The arm is a 1 px dark stick, so the ring reads as a torch or lollipop on a pole. The pale hand pixels are lost under the ring's outline. The Spire's round 2 made a point of visible hands. Fix: end the sleeve 2 px short and put a 2×2 pale hand where the ring meets it.

6. **Could: lore and drawing.** The Chakram's card has a widow filing through the coin's soft centre. The Penny's notch is a 1×2 dark pixel on the rim, invisible even at 2x. Fix: move the filed mark to the centre of the face (a dark 2×2 gouge) so penny, card and the Chakram's hole agree.

7. **Could: greed-claim-kneel / greed-spent, Midas.** Kneeling, he is a black mass on the dark vault door. Ashen, he gets darker still, and at 1x he reads as a lump with a page. Fix: add a faint cool rim on his top and back edges while he is spent (from 4.6d, so this is optional here).

8. **Could: greed-claim-sin, the Vessel.** Lit orange, it merges into the coin mound behind it. Add a dark outline while it receives, or accept it.

9. **Could: proofs (greed-routes.mjs).** `chakram()` proves two hits only with the target 22 px away, so both hits land near the hand. Nothing proves a hit at range, or that a wall turns it back (`e.turn` on embed). Add a target at about 70 px and a throw into a wall. The claim cases are complete (floor, both ledges, running for the door, dying, R in story and practice, spent). The Ledger is proved reachable with zero Relics. The arch move and the mirrored altar are proved through Up and a reload.

10. **Could: forge.js `named`.** It now puts "the" before every name. That is right for all seven current names, but a future name with a possessive would break it. Leave a comment saying so.

## What works

- **Altar beats:** all four read at 1x. The cold carved crown, the Censer hung over the spike, the beam, and the chain falling while the bars draw up all read. The open arch's ember steps read too. The lit crown matches the Great Door's medallion and the arch's keystone crown.
- **Mirrored chains:** they work. `close` is checked after mirroring (36 px), so the chain drops straight to the staple on the altar's east side and ties the lock to the altar as in the Spire. The bars show again now that the arch sits on its door.
- **Coins:** the flipping coins in the claim are the best sin-motes yet, and his gold going to ash at the end reads.
- **Forge:** copper penny, white-hot on the anvil, then a spinning toothed ring rising to the Vessel. It reads at 1x.
- **Saint and Ledger:** they match the approved Hymnal beat. The page is bound with a red cord and the empty niche is shown after.
- **Text:** the text is clean and has no quotation marks. "The Bent Penny is in you now" is right. The Ledger, Roland's reply and the card text are plain, with the crypticism kept to item text.
