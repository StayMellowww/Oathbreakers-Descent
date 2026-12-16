# Midas-Vane critic, round 1

**Verdict: pass with fixes.** The fight's logic holds up: the floor clamps (walk 162–478) mean no wall can pin the Vessel, coins always come to rest away from it, the coin rule and the Dividend-once rule are sound, and the count grows with greed. One fairness hole is a Must. The look matches the lock in its parts, but the whole reads as a narrow black pillar with a lit plate for a face.

## Items

1. **Must · count, stamp, stagger kneel and burst · his body at x≈340, y 240–312.** Every rise from a kneel is instant. `place(a, x, F, V.h)` grows the box from 34 or 40 px to 72 px in one tick, at the end of `count`, `stamped` and `kneel`, and when the burst cuts into any kneel. The design invites pogoing the kneeling body. A Vessel still in the air within 72 px above him at that tick takes contact damage with no tell. The worst case is certain: the pogo that takes him past 50% during the count makes him burst to full height under the Vessel's feet, and it also wipes out the count he was owed. **Fix:** add a rise of about 12 ticks with a pose cue (head lifts, hands push on knees) that grows the box gradually, and turn contact off while the Vessel is above his box top. Defer the burst until the kneel ends. Add a pogo-at-stand case to midas-routes.
2. **Should · weigh · floor in front of him, y 300–312.** The pan's hurtbox is 20×12, but the drawn pan is about 15×4 px at the floor. A jump that clears the visible pan is hit by an 8 px band you cannot see. **Fix:** draw the pan heaped with coin up to 12 px, or cut the box to 6 tall.
3. **Should · weigh-tell vs idle · yoke at y≈262.** The tell is only the yoke tilting ±7 px, and at 1× it is almost the idle pose. **Fix:** lean back as well, grip the beam with the front hand, and lift the near pan to shoulder height, so the whole silhouette changes.
4. **Should · dividend-tell vs slam-tell · book overhead, y≈230.** Both tells raise the ledger overhead, and the only difference is open or shut (14 vs 9 px). A player near him who backs off from the slam may back into a shaft. **Fix:** for Dividend, raise both arms wide and lift the yoke with them, leaning back.
5. **Should · face · mask at y≈250.** The mask has emissive 0.3, and the 0.6 warm light sits at feet-50. Together they make the mask read as a lit yellow window, and the 1 px eye slits disappear at 1×. **Fix:** set the mask's emissive to ≤0.1, move the light down to the placket, and make the eye cuts 2 px wide.
6. **Should · all standing scenes · body x 326–354.** The robe flares only ±13 and the capelet ±12, so he reads as a straight chimney. The lock has a broad tiered mantle, fold lines and a flaring hem. Detail is also thin next to malakor-art (286 lines vs 567). **Fix:** use three capelet tiers out to ±17, flare the hem to ±18, and add two-tone fold columns to the robe.
7. **Should · crown · y 230–244.** It is five even vertical tines on a band that sits on top of the hood, which reads as a comb, not a crown grown into the skull. **Fix:** sink the band 3 px into the hood, splay the outer tines, and vary their spacing.
8. **Should · loose coins · floor, x 150–490.** A lying coin is 5×2 px in the same gold as the mounds, and coins near a mound foot vanish at 1×. **Fix:** draw them at 6×3 with a dark 1 px outline, and keep the occasional glint.
9. **Should · dividend · shafts at x 213/300/428.** The pour is 26 scattered 2×3 flecks in a 20 px column, and the phase-one ambient motes are drawn in the same column. The hurting width is hard to see. **Fix:** draw bright 1 px edge lines on each shaft's 20 px hurtbox for the whole pour.
10. **Could · coin rests.** `restAt` applies the shaft clearance before the push away from the Vessel, and clamps to the walk last. Near x 490 or 150 the clamp can put a coin back inside the Vessel's box, and the push can put one on a shaft patch. Coins are harmless while lying, but it breaks the stated rule. Repeat both checks after the clamp.
11. **Could · kneels.** Stamp, count, stagger and defeated are nearly the same heap at 1×. Count has its coin pile, which is good. Give the stagger a distinct slump, for example the yoke dropped askew.
12. **Could · tally in phase two.** He drops the chain at the burst, but the Back Tally still whips a chain. Swap in a ledger swipe or a yoke swing.
13. **Could · slam.** The design's answer of getting behind him and the claim that his back is open while the ledger is stuck do not apply: nothing gets past a standing 72 px body. Fix the text in the design doc or the code comments.
14. **Could · crown above the box.** The kneeling crown is drawn about 12 px above the 34/40 px hurtbox, so the pogo sinks into the tines. Trim the tines while he kneels, or raise the box.

## What works

- The Audit mark: bracketed gilt line, tally strokes, floor light. The stamp flash. The glide with the hem trailing. All read well.
- The Collection is the star. Coins rise and rattle with their own lights, then roll on edge with streaks, so you can tell danger from loose money. The Collection proofs (75 floor spots, both ledges, 16 coins) and the coin rule are solid.
- Scale is right: about 76 px against the Vessel's 16. The yoke and pans, the coin placket that empties at the burst, the gold hands and the chained ledger all trace the lock.
- The slam-tell glint, the ledger stuck in the floor, and the open book raised for the Collection read as poses.
- No pin or softlock found in the code. The opener is fixed and fair. The kneel scales with coins and is not shortened in phase two. The last line is plain and has no quotation marks.
