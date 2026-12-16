# Critic round 2: 4.6e, the Vault's rewards

**Verdict: pass with fixes.** No Musts. One Should is left: the thrown chakram's colour.

## Round-1 items

1. **Penny in the shaft: fixed.** In greed-claim-penny it peaks about 64 px up, clear of the left pour, inside a dark halo. At 1x it reads as a coin.
2. **Penny shape: fixed.** In both the claim and forge-lay, the upper lens is narrower and darker and the outline steps in at the crease. The fold now shows in the silhouette.
3. **Chakram-high ring and labels: fixed.** The high frame shows the ring raised. In chakram-low the ring sits just over the floor and the smear ends there. The labels now match.
4. **Thrown chakram: half fixed.** The size now matches the ring in the hand. The colour still doesn't: in flight it reads cream or bone-white (#ffffd4) with a heavy black outline and a brown centre. The ring in the hand is a solid warm gold with a small dark hole. See S1.
5. **Arm and hand: fixed.** The 2×2 pale hand shows where the ring meets the sleeve, in both frames.
6. **Filed mark: fixed.** The dark gouge in the middle of the face agrees with the Chakram card and the forge.
7. **Midas's rim when spent: open (Could, carried from 4.6d).**
8. **Vessel against the coin mound: open (Could).** Acceptable as it is.
9. **Proofs: partly answered.** `chakram()` now proves a point-blank throw at a wall: it turns early (age < 12) and comes home. There is still no hit at range, since the target is 22 px away. See C2.
10. **forge.js `named`: fixed.** The comment is in place.

## New items

- **S1 (Should), chakram-thrown and chakram-return, the ring in flight.** It is drawn by `chakram()` in greed-art.js with glow 0.5. At r 4 the teeth and rim are almost all `GOLD_LIT` at about 0.8 emission, so it blows out to cream. The `GOLD` body is only a 1 px band. Fix: in flight (r ≤ 4), draw the teeth and the unlit rim in `GOLD`, keep `GOLD_LIT` for the lit arc only, and lower the glow to about 0.3. Or reuse the `DISC` palette from vessel-rig.js, so the held and thrown rings are visibly one object.
- **C1 (Could), the penny's crease highlight (claim, forge-lay).** The bright crease line runs the full width of the lower half and is the brightest thing on the coin, so at 1x it still hints at a stripe. Fix: shorten it to the upper lens's width or dim it one step, so the outline's step carries the fold.
- **C2 (Could), greed-routes.mjs `chakram()`.** Add one throw at a target about 70 px away and assert at least one hit. That proves the flight carries damage at range, not only beside the hand.

## What works

- **The Penny:** it now reads as a bent coin, and the shape matches across the claim, the anvil and the card's lore. The halo lifts it off the dark vault without a light shaft.
- **The chakram strike:** it sweeps high to low with a visible hand. On the ground it stops cleanly over the floor and never vanishes. Its golden ring is the best read of the weapon.
- **Thrown flight:** the gold-and-violet wake and the early turn at a wall (now proved) give the throw a clear out-and-back.
- **Unchanged from round 1 and still good:** the altar beats, the mirrored chains, the coins in the claim, the saint and the Ledger. The text has no quotation marks, the crypticism stays in item text, and the beats match the approved Spire rewards.
