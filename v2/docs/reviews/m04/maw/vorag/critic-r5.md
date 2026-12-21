# Vorag · critic round 5 (the new look)

**Verdict: Ready.** Both Musts are fixed, and I checked each with my own scripts and films. Nothing newly broken needs fixing before the owner sees him. A few small art points are left as Coulds.

## Round 4 findings

| Finding | Now | Evidence |
|---|---|---|
| Must 1: marks slide over the stones | **Fixed** | The same pose shifted by 1 or 3 whole pixels now changes 0% of stone, in the Bite tell, stranded and the breach. It was up to 29%. Skull and hide are 0% too. |
| Must 2: crosses in the breach | **Fixed** | One clear cross stands out from his back, with small lids beside it. The crate shape is gone. |
| Must 2: crosses on the raised tail | **Mostly fixed** | The tip is a clean hook again, so the tell reads well. The cross is clear once the tail lies flat. Upright it is still small (Could 1). |
| Should 1: shimmer when he moves slowly | **Better** | See the table below. |
| Should 2: mouth switch and cache | **Fixed** | Gape 0.05 gives the same picture whatever came before; it differed by 255 px. The breach now closes over five ticks. |
| Should 3: ribs double and halve | **Fixed in the breach, partly in the dry turn** | They shorten smoothly in the breach. In the dry turn the change still takes one tick (Could 2). |
| Should 4: breach wider than its ring | **Fixed** | He is drawn from x76 to 148 around a ring of x82 to 138. The left side was x65. The right side is his arm, about as before. |
| Could 1: shut mouth | **Better** | The near fangs stand out from the lip. |
| Could 2: upper arm when lying | **Better** | It now has one lit edge and reads as an arm. |
| Could 3: busy hide | **Slightly better** | The dry belly is calmer. Pixels with no matching neighbour are still 7–10%. |
| Could 4: maimed cross | **Better** | It stands more clear of the lids, and the missing arm shows in the dry hall. |
| Could 5: dry turn squash | **Not changed**, as you said | |

Share of his pixels that change tone each tick:

| State | Old look | Round 4 | Round 5 |
|---|---|---|---|
| `stranded` | 18% | 33% | 23% |
| `biteTell` | 15% | 29% | 20% |
| `draught` | 5% | 10% | 9% |
| `cough` | 6% | 12% | 8% |

This is close to the old look, on a much more detailed body.

## New findings

**Must:** none. **Should:** none.

**Could**

1. **The cross on the raised tail is still small.** In the lit Lash tell it lies on its side and reads as a knobbed branch. A slightly longer beam, or one more pixel between it and the lid below, would help. It does not hurt the tell.
2. **Most of the crest vanishes in one tick in the dry turn.** At `lashTell` 1 he carries the full crest. At tick 2 only a cross and a few low lids are left. The rest come back between ticks 8 and 9. The turn squashes him faster than `room` can blend. Fix: ease `room` over 4 or 5 ticks, or keep it at 1 during the dry turn. The turn lasts 10 ticks, so few will notice.
3. **The first cough opens in one step.** From `cough` 0 to 2 a row of teeth appears at once, because the gape jumps from 0 to about 0.1 or more. A slower first cough would soften it.

## What holds up

- **The look:** he matches the owner's pick, with three crosses among the lids. The tall one reads at native size when he lies, crawls or lies dead.
- **Tells:** Bite, Retch and Lash all read clearly in the captures and films. Drawing them on every second tick does not make them look late.
- **What hurts:** the boxes have not changed and still fit the drawing. Slashes land from the same places as in round 4.
- **Tail kill and breach kill:** I filmed both this time. Each runs without a jump in his body. In the tail kill the wake covers the gap before he rises.
- **Cost:** drawing takes 0.5 ms in the middle case and about 3.3 ms at the 95th percentile, without the GPU. The peak is about 5,400 rectangles. The high end was 2.2 ms in round 4, but several scripts were running at once this time, so I would not read much into that.
- **Edges:** nothing touched the edge of the drawing grid in a whole fight.
- **Proofs:** `voragDrawn`, with your new shift check, and `voragRules` both pass when run on their own.

## Not checked

- The game running in a browser, real frame rate, and slower machines.
- The full proof suite.
- Shimmer by eye at full speed. I measured it and looked at single ticks.
- East-facing films this round. Only the west side was filmed again.
- The fight itself, which has not changed. `vorag.js` shows no changes in git.
