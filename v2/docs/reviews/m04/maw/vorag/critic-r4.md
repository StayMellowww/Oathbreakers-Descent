# Vorag · critic round 4 (the new look)

**Verdict: Not ready, but close.** This is a large step up from round 3. The head, fangs, ribs and wax are strong, and lying down he looks like the picked design. Two things need fixing first. The marks on the stones slide as he moves. The crosses also fall apart in the breach and on the raised tail.

## Must

**1. The marks on the stones stay still while the stones move.**
- I sculpted the same pose twice, the second time shifted by 3 whole pixels. Every material should be identical. Bone and wax were. Stone was not: 24% of its pixels changed in the Bite tell, 29% stranded and 24% in the breach. A shift of 1 px changes 11–17%.
- Cause: in `stone()`, the noise is read at `px * 0.45, ph * 0.45`, which are grid positions. The stone moves over a fixed pattern.
- The skull and jaw do the same, more faintly (`noise(px * 0.38, …)` and `noise(px * 0.4, …)` in `head()`).
- Fix: read the noise at the part's own `u, v`. In `stone()` use `u * 0.45 + i * 9, v * 0.45`. In `head()` use its `u, v`.
- Add a proof: a pose shifted by whole pixels gives the same picture.

**2. Crosses do not read in the breach or on the raised tail.**
- **Breach:** the crest is squeezed into about 35 px. The crosses overlap the lids and become a bundle of bars, like a crate. One beam sticks out to the left like a pipe. See `vorag-breach-1x.png`.
- **Raised tail:** in the Lash tell the stones are round knobs and the cross looks like a small hand. The last stone sits against the bent tip, so the tail seems to end in a fork. The round 3 tip was a clean hook, and this is a main tell. See `vorag-lash-tell-1x.png`.
- Fix for the breach: when the spine is short, draw fewer stones, about five, with one cross clear of the rest. Choose them by a fixed list for the pose, not by a length that changes mid-move.
- Fix for the tail: drop the last two stones so the tip is bare. Make the cross 11 px tall or more with a beam of at least 7 px, or use lids only on the tail.

## Should

**1. He shimmers when he moves slowly.**
- Share of his pixels that change tone each tick, compared with the old look:

| State | Old | New |
|---|---|---|
| `stranded` | 18% | 33% |
| `biteTell` | 15% | 29% |
| `draught` | 5% | 10% |
| `cough` | 6% | 12% |

- The average change in brightness also doubles, from 8.2 to 18.1 when stranded.
- Some of this is honest motion on a more detailed body. Much of it is half-pixel movement: shifting a pose by half a pixel changes 35–82% of the pixels in every material.
- Fix Must 1 first, then measure again. Next, round the head, hands and stone roots to whole pixels before sculpting. In the slow heave, sculpt every second or third tick.

**2. The mouth has a hard switch, and the cache can show the wrong one.**
- `head()` changes from shut to open at a gape of 0.04. The cache key rounds gape to steps of 1/40, so 0.04 and 0.05 share a key but are different pictures.
- I drew gape 0.05 fresh, then again straight after 0.04. The two differ by 255 px, because the second is the old shut mouth. So what you see depends on the tick before.
- The switch itself shows. Going from 0 to 0.05 adds a whole row of teeth at once. The cough crosses the line several times, so the row blinks. The breach goes from 0.25 to 0 between ticks 8 and 9.
- Fix: add `open` to the key, or round the gape before drawing. Start the extra fangs at zero length instead of `0.3 + gape * 1.9`. Close the breach over the last 4 or 5 ticks.

**3. Ribs double and halve in one tick.**
- `back > 78 ? 1 : 2` switches between 16 and 8 ribs. In the dry turn they thin out at `lashTell` 2 and return at 9. In the breach they fill in at tick 16.
- Fix: keep all the ribs, and shorten every second one to nothing as `back` goes from 90 to 66.

**4. The breach is drawn wider than its warning ring.**
- With the ring centred on x110, it marks x82 to 138. He is drawn from x65 to 147; it was x77 to 145. The hurt box is still x88 to 132.
- This is fair, because the extra part does no harm. But the cross beam hangs 17 px outside the mark and looks dangerous.
- The breach fix in Must 2 should bring it in. Aim for no more than about 6 px outside the ring.

## Could

1. **Shut mouth.** Lying down, the fangs are brown on brown and the lower jaw merges into the shadow. One lighter tone on the near fangs, and a cleaner lip line, would help.
2. **Upper arm when lying.** It is a round patch of fine stripes with no clear elbow. Fewer folds and one clear lit edge would make it an arm.
3. **Hide on the big belly.** In the dry hall the streaks and warts are busy. About 8–10% of all his pixels have no neighbour of the same tone. Halving the fine `grain` would calm it.
4. **The maimed cross** stands in front of a lid, so its missing arm is hard to see. Give it open air, as the tall cross has.
5. **The dry turn** still squashes him to a ball at `lashTell` 4 to 6. It did so before, but the new detail makes it plainer.

## What holds up

- **The look matches the pick.** Volume, blunt skull, empty eye, rib row and wax band all carry over. The warmer hide separates well from the blue wall.
- **Crosses when he lies or crawls:** three among thirteen is the right number. The tall one reads at once at native size, against the wall and in both facings.
- **Tells:** Bite, Retch and Draught read better than in round 3, because the teeth and open jaw are clearer. The Lash tell is as visible as before, but its shape is worse (Must 2).
- **Bright arch:** the ink outline holds the lids and ribs against it.
- **What hurts:** the boxes still sit inside the drawn body. A slash lands from x68 on the stranded head (drawn from x81), and from x162 in the cough (drawn from x175).
- **Stagger and the reared death:** both are smooth in shape, with no jump in the outline.
- **Tail and body do not share a picture.** Each keeps its own grid and key, and each is laid down before the next is sculpted. Nothing touched the edge of the grid in a whole fight.
- **Cost:** drawing takes 0.7 ms in the middle case and 2.2 ms at the 95th percentile, without the GPU. It was 0.6 and 1.0. Rectangles peak at about 5,400, up from 2,300. The renderer starts with room for 16,384 and grows if needed.
- **Proofs:** `voragDrawn` and `voragRules` pass on their own.

## Not checked

- The game running in a browser, real frame rate, and slower machines.
- The full proof suite.
- Shimmer by eye at full speed. I measured it and looked at single ticks.
- The tail kill and the breach kill in my own films this time.
- The fight itself, since you said it did not change. `vorag.js` shows no changes in git.
