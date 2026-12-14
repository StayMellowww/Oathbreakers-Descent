# Critic r1: Gilded Spire windows fix (uncommitted diff, spire-art.js + hub-backdrop.js)

**Verdict: Pass after fixes.** The confusing band is gone in all six rooms, and the belfry's upper arches now show a hazed far view. Two problems remain. The new `roseGlass` is a few multicoloured pixels, the same kind of noise as before, only smaller. And one new tower stands directly behind the bell, where it reads as a white slab hanging under the bell.

Coordinates are in 2x capture pixels unless marked "1x". Crops are in this folder (heads.png, trial-upper*.png, head-win.png, trial-ur.png, before-archive-head.png).

## Per room

| Room | (a) Band gone / no window noise | (b) Remaining glass | (c) Belfry far view | (d) Regressions |
|---|---|---|---|---|
| Pilgrim Landing (spire-pilgrim) | Yes. The two arcade arches are clean open views. | None (no tracery). | n/a | None. |
| Bell shaft (spire-shaft, spire-shaft-top) | Yes. The tall lancet never had panes; the small arch at 1040-1110,240-480 is clean. | None visible. The lancet's head is above the frame. | n/a | None. The two captures use the same camera, so the shaft's top is not actually shown (see Could 3). |
| Bell-shaft head (spire-head) | Yes. The head arch 580-700,95-640 is clean, with no coloured rows under the bells. | `roseGlass` is called but is wholly hidden behind the centre bell (quatrefoil at 1x ~316-324,44-52; bell spans 1x 304-336). | n/a | None. |
| Choir landing (spire-choir) | The band is gone, but each head now carries a tiny coloured ring (see Must 1). | Too small: about 8 coloured pixels. | n/a | None. Stone heads now show with their twin sub-arches, which is an improvement. |
| Archive (spire-archive) | Same as the choir: band gone, tiny coloured ring at ~360,115 / 790,95 / 1160,115. | Too small. | n/a | None. |
| Belfry (spire-trial, aurelia-hymn, aurelia-descent) | Yes. All six arches are clean. | None. | Yes for the left and right upper arches. The middle arch has a problem (see Should 1). | Nothing floats. The far towers' bases are hidden by the string course and continue in the lower arches (tower at x150 reads in both storeys at ~280-330). |

## Findings

### Must

**M1. `roseGlass` reproduces the owner's complaint in miniature. Remove it, or make it one colour.**
Seen in spire-archive-2x at (360,115), (790,95), (1160,115) and spire-choir-2x at (260,145), (850,85); zoomed in heads.png.

Every quatrefoil is the same size whatever the window's width. In windowTracery, R = min(w*0.2, (subTop-o.y)*0.42), and subTop-o.y is always 12 for these windows, so R is about 5.04 for w = 40, 50, 60 and 92. I rasterised the mask from the shipped code (q.py). Each oculus has 38 pixels:

- 26 lead (near-black, the same value as the dark stone head)
- 4 gilt
- 8 coloured, 2 per lobe, in 3-4 different GLASS colours

At game scale this reads as a little four-colour jewel, rune or sparkle on a dark stone patch, not as leaded glass in tracery. The lead merges into the stone, so you see no lobes, just coloured specks. The owner has already been confused by multicoloured specks in the window tops, and these are the same kind of thing.

The gilt "boss" is also off-centre. The centre 2x2 falls on the diagonal-lead rule, so the gilt pixels land top, left and right of the centre but not below it.

Recommendation, from clearest to least clear:
1. Drop `roseGlass` and leave the quatrefoil open to the sky. The stone head with its pierced oculus already reads as tracery, and nothing invites the "is it broken glass?" question.
2. If glass is wanted, make it a single soft tint per window (say the pale blue or the warm gold), with no lead rim or diagonals, so the oculus reads as one lit shape.

Keeping four colours in an 8 px shape will not read clearly.

### Should

**S1. Belfry, upper middle arch: tower(330) is hidden behind the bell and shows only as a pale slab under it.**
Seen in spire-trial-2x, aurelia-hymn-2x and aurelia-descent-2x at ~605-680, 222-280 (1x ~303-340, 111-140); crop trial-upper.png.

The tower's broken top (1x y 86) is behind the bell (bell spans 1x 288-352 down to ~110). What shows below the rim is a flat shaft at RGB (197,189,210), the brightest thing in that arch: the sky beside it is (109,104,114). It reads as a white column or light beam hanging from the bell, not as a far tower.

In the spire-trial capture it also sits right behind "AURELIA" (the letters "REL", ~610-690, 235-270), which lowers the title's contrast.

Fix options:
- Remove tower(330, ...).
- Shorten it so its broken stepped top shows below the bell rim (top at 1x y >= 118, e.g. h ~ 175). This still sits behind the title in the intro card.
- Haze it to the ghost-spire tone so it does not out-brighten the sky.

The middle arch is almost fully covered by the bell anyway, so removing it costs nothing.

**S2. Belfry, upper middle arch sky is grey and darker than its neighbours.**
Seen in spire-trial-1x at (292,125) and (350,125), RGB ~(108,104,114), against the side arches at ~(151,142,184).

The slivers of sky beside the bell read muddy grey rather than lilac haze. It is not black, but it is the weakest of the three upper views and closest to the owner's "empty" note. It is probably the warm bell light over the neutral key. Worth a look while fixing S1, e.g. a ghost-spire tip or cloud tone visible beside the bell.

### Could

**C1. Remove the dead `roseGlass` call in spire-head.**
In spire-art.js line 342 (bell-shaft-head), the quatrefoil (1x ~316-324, 44-52) sits completely behind the 32 px centre bell (1x 304-336), and the bell's swing never uncovers it. This becomes moot if M1 option 1 is taken.

**C2. Ghost spire [112, 30, -30] reads as a flat pale band.**
Seen in spire-trial-2x at ~190-255, 85-280 (upper-left arch). It is wide, flat and runs off the arch top, so it reads a little like a light shaft. It is acceptable as hazed depth. It would improve if moved left so a tapered head shows in the arch, or if made slightly narrower.

**C3. The evidence does not show the bell shaft's top.**
spire-shaft-top-2x uses the same camera as spire-shaft-2x; only the Vessel moved. Not a code issue, but the claim "checked against every room" rests on the captures that do show each window.

## Code check

- Geometry matches windowTracery exactly: the same col, hw, subH, spring, subTop (`kit.archSpans(hw, subH).length` === subH), ocx/ocy, R and lobe test (`d < R*(0.6+0.4|cos 2a|) - 1`). The glass therefore fills only the open oculus and never paints over the stone head. I verified this by rasterising.
- No calls to `glassPanes` remain anywhere in src. GLASS is still used by `roseGlass`.
- `roseGlass` returns early for non-mullion openings, and every call site passes mullion windows.
- Choir's transom window (w 92) does not change the head geometry, since transoms start below spring.
- hub-backdrop.js: the new towers stand on base 300 like the rest of the recipe, behind the string course and mist, so nothing floats. The seeds 4667 and 4668 are not used anywhere else. The change is confined to the spire-trial recipe.
- Minor: the code comment promises "a gilt boss at the middle", but at R about 5 the rule makes the middle lead (see M1).
