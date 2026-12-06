# Malakor, critic pass r2

Captures: docs/reviews/m03/boss/r2, compared against r1. All coordinates are native 640x360 screen pixels. I judged each scene at 1x and 2x, and checked single pixels in crops enlarged 5-8x with nearest-neighbour scaling. References: refs/locked/malakor-turn.png, refs/locked/malakor-tells.png and the two clip sheets. I read src/game/malakor-art.js, src/game/malakor.js and the staging in tools/verification.js for context.

## Round-1 must-fixes

1. Landing mark. **Landed.** In slam-tell, leap and zero there is a solid 2 px band at 214-286, y 294-295, with 2x6 brackets at 214-215 and 285-286, y 289-294. It stays at full brightness through the leap. The Vessel standing on it no longer hides it.
2. Visor in leaning poses. **Landed.** The slit is a level 8x2 bar in every pose: leap 351-359, 106-107; pull 296-304, 243-245; Brand Leap 286-294, 243-245; charge 423-431, 275-277. In defeated it dims in place at 448-456, 237-239. The stray marks on his chest in defeated now come from the ember cracks instead (new must-fix 4).
3. Hood's black mouth. **Landed.** In reveal-glare the slit at 460-468, 218-219 sits inside a black mouth, with a lit lip on its top and front. It reads as a slit inside a void, as locked.
4. Pauldron swallowing the torso. **Landed.** In idle the cuirass shows under the hood with two lit lames (about y 239 and 245) and rivets. The cracks are connected lines. When he leans, though, the two Y cracks turn into a pair of chevrons (new must-fix 4).
5. Tabard and legs. **Landed.** The hem is ragged near y 277-281 with gaps between the strips. Dark greaves, knee cops and iron sabatons show below it (idle 452-490, 280-296).
6. Branding iron. **Partly.** At the hip the head is now a ring with a bar through it (idle 453-458, 265-268), but the haft is brown on oxblood and cannot be seen, so the head reads as a belt ring. In the hand the hot head turns into a solid 4x4 blob (charge-tell 432-436, 273-276; charge 420-426, 292-296), which reads as a torch again. See new must-fix 8.
7. Sweep tell. **Partly.** The loop is above the hood and the right size (487-511, 179-201), and the hammer is off the floor (head 418-445, 264-291). But the raised chain hand sits right on top of the hood (481-491, 188-201) and reads as a knob on a flat-topped helmet. The hood point is gone. See new must-fix 1.
8. Sweep, hurting part against still part. **Landed.** In boss-sweep the still chain lies flat and dark at 361-430, y 294-295. The whipping end lifts to y 286, goes white towards the tip, and has a hook at 309-314, 291-293 and a smear behind it. In sweep-return the same split reads at 560-608.
9. Slam-tell fists on the hood. **Partly.** The gauntlets are now about 16 px above the hood (476-490, 188-197), but the forearms fill that gap in one dark column from 188 down to the hood at about y 213. The result is one tall rounded slab with no hood point. See new must-fix 1.
10. Chain as a rod in the leap. **Landed.** It hangs from the back hand and sags to 372-383, 172-192, below and behind his feet.
11. Landing inside the anvil-altar. **Landed (option one, recorded).** The code breaks the altar on any slam whose landing overlaps it, when the charge runs through it, and on his first phase-two slam (malakor.js lines 154 and 241). In boss-pull he kneels in rubble at 302-338 and no struts show through his legs.
12. Charge pose. **Landed.** Nothing is drawn below the floor line. The art top is at about y 255, inside about 41 px. The hood is turned forward like a ram, and the slit shows.
13. Back-Hack. **Partly.** The hammer now angles down. The head at 409-430, 259-279 passes through the hit box and the Vessel. The arc smear exists, but it is a few sparse, pale 2x1 dashes at 413-443, 207-227, above the blow, and reads as dust. See new must-fix 3.
14. Wall stun. **Landed, with one clip.** The hammer hangs straight down from the fist (head 554-578, 275-297), clear of the wall. The hood is bowed, the slit flickers, and white and amber 2x2 stars circle above the hood, with impact sparks at 590-605, 255-300. One star is drawn on the wall face (new must-fix 6).
15. Dormant beat. **Partly.** The iron block with the glowing brand is there (block 484-508, 283-296, brand 495-503, 286). The staged frame (t 30) is not a strike frame, so I could not see the sparks. In this frame his fist is hidden behind the hood, so the haft seems to come out of the visor. See new must-fix 2.
16. Phase-two drops. **Not shown, though the code looks right.** ARENA.chains hooks (150/110, 240/70, 400/90, 490/120) match the chains the room draws (x 150 ends at y 112). But the staged capture still uses the old tips (tools/verification.js line 88: tip 136, 96, 146). So boss-p2-rain still shows a bead forming at 149-151, 139-142 and a drop at 158-165, about 27 px below the end of the chain. See new must-fix 7.

Round-1 nice-to-haves that landed: the health bar's loss trail is now a dull rose and no longer reads as health. The portcullis bars have a lit edge, with the violet doorway glow showing between them (18-53, 240-296). The last line sits on a dark band (about 170-470, 320-338). The idle chain has a brighter link every third. Not done yet: the defeated hammer, the kneel as a punish window, and the rim on his back (see Nice-to-haves).

## Verdicts per beat

- **Scale and lock checks: pass.** He stands about 99 px tall, about six times the Vessel. Every pose has a pointed hood (except the overhead poses, see must-fix 1), a wide level slit, an oxblood tabard, one square hammer in one fist, a chain, and a brand at the hip. There are no halo spikes and no chevrons on the haft.
- **Body fidelity: pass with notes.** The cuirass lames, the ragged hem, the greaves and sabatons, and the hood's black mouth are now in. Next to the turnaround the shoulder still reads small, and the brand at the hip reads as a ring.
- **Dormant and reveal: needs work.** The block and the brand say "at his work". The haft coming out of the visor needs fixing (2). The rise and the glare read well.
- **Name card: pass.** MALAKOR and The Iron Executioner sit high and centred at about 270-370, 115-150.
- **Chain-Sweep tell: needs work (1).** The loop and the lifted hammer work. The hood point is lost under the raised hand.
- **Chain-Sweep and the return: pass, with one clip (5).** The bright, lifted whip against the flat, dark chain is now clear in both directions.
- **Anvil Slam tell: needs work (1).** The mark is now excellent, but the silhouette is a slab with no hood.
- **Leap: pass with note.** The chain hangs and the slit holds. It has the same hood-point loss as the tell (1).
- **Pull: pass.** The rubble, the shockwaves and the slit read.
- **Brand Charge tell and charge: pass with note (8).** The lean, the hammer slung behind him and the ram hood are distinct. The brand head is a blob.
- **Wall stun: pass (6).** This is now clearly a different state from idle.
- **Back-Hack tell: needs work (2).** The hammer is held level at head height (head 427-445, 225-244). It is not raised over his shoulder as the capture label says, and no gauntlet shows: the haft runs into his chest at about 445-460, y 235.
- **Back-Hack: needs work (3).** The blow is now aimed right, but the smear does not read.
- **Stagger kneel: pass with note.** The slit is dimmed and the hood bowed. The silhouette is still nearly the same as dormant and defeated.
- **Roar and phase two: pass.** The burst chest, the sparks and the warm light read. The hood stays pointed, thrown back.
- **Brand Leap sigil and column: pass with note.** The sigil before the column shows at 191-209, y 294-295, and the column at 418-442 is strong. The sigil reads as a flat dash rather than a brand.
- **Defeated and last line: needs work (4).** The kneel, the dimmed slit, the flat haft and the banded line all read. The brightest thing on him is now a yellow chevron on his chest.
- **Zero Relics: pass.** The mark and the silhouette read the same under the hero light only.

## Must-fixes

1. **The hood point disappears whenever his arms are overhead.** In slam-tell the forearm column (476-490, 188-213) runs straight into the back of the hood, so the outline is one tall slab. The leap does the same at about 348-360, 77-90. In sweep-tell the chain gauntlet sits on the hood at 481-491, 188-201 and reads as a knob on a flat-topped helmet. The pointed hood is a lock. Fix: move the overhead hands back, to about x -22 local for the slam tell and leap and about [-26, -100] for the sweep-tell chain hand, so the forearms angle back behind the hood with at least 3 px of background between the hood tip and the arm. Whenever litArm is set, also run a 1 px HOOD.lit rim along the hood's top and back edge, so the point holds against the arms if they still overlap.

2. **His fist is hidden behind the hood or torso, so the haft grows out of his face or chest.** Dormant: the haft at 496-518, 242-248 starts at the end of the slit (491-499, 239-240), as if it came out of the visor. Hack tell: the haft at 445-460, y 235 runs into his chest with no gauntlet. The hack tell is also held level at head height (head 427-445, 225-244), so it does not read as a wind-up. Fix: when the front hand lies inside the hood or cuirass outline, draw the near forearm and gauntlet after drawHead, with a lit edge. For dormant, keep the fist below the mouth: hand no higher than about local y -40 at the top of the raise, with the haft angled up from there. For hackTell, raise the hammer over the back shoulder: hand at about [-8, -66], head behind and above him near y 200-212, so the fall to 259-279 in the hack reads as a big swing.

3. **The Back-Hack smear does not read and sits above the blow.** At hack t 2 the arc is a few pale 2x1 dashes at 413-443, 207-227. It is dim, sparse, and above the hit box (y 256-296). Fix: draw a solid crescent 2-3 px thick from the tell angle down to the end angle, concentrated over x 400-432, y 250-292, where the blow lands. Use HOT along the body and WHITE on the leading edge, at full emission on frames 0-1, fading over frames 2-4.

4. **The ember cracks read as chevrons, and in defeated they outshine the dying slit.** Defeated: a bright yellow chevron at 465-470, 255-260, with dots at 460, 258 and 466, 245, is the brightest mark on him, brighter than the dimmed slit at 448-456, 237-239. That is the "stray yellow marks on the chest" problem from r1 again. In every leaning pose the two Y cracks rotate into a matched pair of chevrons that read as a second set of eyes or brows under the hood: kneel 453-468, 256-260; dormant 474-488, 256-260; charge-tell 451-463, 253-259. Fix: when defeated, fade crackE on the same curve as slitE and keep it below the slit. Break the pair: make each stem longer than its fork (stem 4 px, arms 2 px), set the two cracks 3-4 px apart in height, and turn one fork the other way, so they read as cracks at any lean.

5. **The returning sweep's hook goes into the right wall, and its smear leads.** Sweep-return: the hook is at 612-616, 290-296 and the white links at 604-611, past the wall face at 608. The hit stops at the wall, but the art does not, because whip() measures from a.x ± M.w/2 and not from the clamped body edge. The smear (599-608) is drawn on the boss side of the tip, which on the way back is in front of the tip. Fix: measure the drawn edge from a.b.x / a.b.x + M.w and clamp the hook so its far edge is no further out than ARENA.right - 1 (or ARENA.left + 1). Throw 3-4 sparks off the wall on the frame the chain turns. Put the smear on the trailing side using c.dir (behind the tip going out, on the wall side coming back).

6. **A stun star is drawn on the wall.** Boss-stun: the amber star at 608-609, 197-198 sits on the wall face. Fix: clamp each star's x to ARENA.left + 2 … ARENA.right - 3, or move the orbit centre 4 px away from the wall during the stun.

7. **The phase-two rain capture is stale, so must-fix 16 cannot be checked.** tools/verification.js line 88 stages drops with tip 136, 96 and 146, so the bead draws at 149-151, 139-142, about 27 px below the end of the chain (y 112). Fix: stage the drops from ARENA.chains ([x, tip] as rain() does) and recapture boss-p2-rain with one drop below its mark time, so the bead shows swelling from the last link at about y 113-118.

8. **The brand head becomes a blob when hot, and its haft does not show at the hip.** Charge-tell: a solid amber 4x4 at 432-436, 273-276. Charge: 420-426, 292-296. The filled square (`if (hot && glow > 1) px(x, y, 4, 4, AMBER…)`) covers the ring and bar, so it reads as a torch. At the hip only the ring shows (453-458, 265-268); the 2 px HAFT segment is invisible on the oxblood tabard. Fix: drop the filled square. Keep the ring HOT and the bar WHITE, and put the glow in a 1 px halo outside the ring, so the sigil shape survives at full heat. At the hip, draw the haft in IRONHEAD.base with a 1 px lit edge and a brighter band, so the iron reads as a tool hanging from the belt.

## Nice-to-haves

- **Defeated hammer:** the head still stands as an upright square crate at 411-433, 278-296. Draw it lying on its side, wider than tall (about 24x14), with the haft flat.
- **Stagger kneel:** at t 20 the sparks have nearly faded, and the kneel matches dormant and defeated closely. Hold a few sparks for the whole window, or add a dim pulse on the cracks, so it reads as a punish window.
- **Brand Leap sigil:** at 191-209, y 294-295 the ring collapses into a dotted line on one row, so it looks like a short slam mark. Spread it over 3 rows (an ellipse at F-3 to F-1) and add 1-2 px of rising flicker, so it reads as a brand burned into the stone.
- **Phase-one sweep over the altar:** in boss-sweep the whip and hook pass in front of the intact altar at 309-338, 286-293. Arc the whip over the altar top (y 270), or let the altar take a spark.
- **Pull:** the far tabard behind him is lit bright red by the rubble at 314-334, 266-290 and reads as a hollow red cavity in his body. Cap the rubble light on the cloth, or darken the far tabard a step.
- **Charge hood:** the ram hood is a 34 px wide wedge (413-447, 255-289) and reads as a shovel blade. Narrow it by 4-6 px.
- **Shoulder:** next to the turnaround the pauldron now reads small. One more lit rim on its top would bring back the big rounded shoulder without covering the chest.
- **Back rim:** carry the lavender rim down his back edge at around x 484-486, where he meets the dark right tower.
- **Room (not boss art):** in leap-sigil and reveal-rise the left tower's seam and plinth flare red over the Vessel's head at 125-158, 270-280. The same flare is in r1. It competes with the sigil when the Vessel stands there.

## Overall

This is a strong revision. Twelve of the sixteen round-1 must-fixes landed or landed with only a small clip, and the figure now carries the turnaround's mouth, lames, ragged hem and iron legs. The landing mark, the two-part sweep chain and the wall stun now do their jobs. What remains is mostly small drawing bugs: overhead arms erasing the locked hood point, fists hidden behind the hood, a faint hack smear, the cracks pairing up as chevrons, the hook and a star drawn on the wall, a blob for the brand, and one stale staged capture. **Not yet ready for owner review: 8 new must-fixes.** Items 5, 6 and 7 are a few lines each. Items 1, 2 and 4 matter most to the silhouette and the locks.
