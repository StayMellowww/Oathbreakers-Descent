# Milestone 4.3, Moving the Ring: critic r2

Captures: docs/reviews/m04/ring/r2/ (compared with r1/). Regions are 1x pixels (x0,y0 to x1,y1).

## Verdict: Pass (one Should, optional)

The Must is fixed: the heap now reads at 1x as a stacked pile of chain under the socket, not as grass. The Vessel is clear of the chains during the break. No new Must items.

## Round-1 items

| # | Item | Status | Note |
|---|------|--------|------|
| Must 1 | Chain heap does not read at 1x | Fixed | lock-fall, lock-broken, door-one, about 412,232 to 430,239. Three lavender-topped courses, distinct in shape and value from the tufts, straight under the lock column. The dust puff is not in any capture (lock-fall is tick 80, after landing), so it is unverified but not needed for the read. |
| Should 1 | Vessel crosses the lower-left chain | Fixed | lock-crack to lock-broken: the Vessel stands at about 314,214 to 328,238, under the crown medallion, clear of the jamb and every chain. |
| Should 2 | Socket stays hot after the break | Waived | It is the impaled Censer's Relic glow in a filled socket, not lock heat. |
| Should 3 | Falling halves read as extra locks | Partly | They no longer read as locks, but see new Should 1. |
| Should 4 | Narthex centre is bare | Waived | Owner asked for the Ring removed with nothing in its place. The room still reads as complete. |

## New items

### Should

1. **The falling halves read as two lit candles.** Capture: lock-fall. Regions about 403,145 to 408,153 and 439,145 to 444,153.
   - Each half is a dark upright block with a cream edge and a 2 px peach smear on top. At 1x the warm pixels on top of a dark stub read as a flame on a candle, and the dais candles below use the same colours.
   - The two halves sit at the same height and are mirror images, so they read as a matched pair of fixtures rather than debris.
   - Fix:
     - Drop the halves at different heights (2 to 4 px apart) and tilt each one about 30 degrees away from the centre.
     - Keep the hot colour on the torn inner edge only. Make the smear above it a 1 px wide streak, 3 to 4 px long, that fades from dim amber to the door's dark wood, so it reads as motion rather than a flame.

### Note (no action needed)

- door-pending and door-one keep the 4.2 staging at about x 336. There the Vessel's halo touches the lower-left chain's jamb staple (about 334,212 to 346,222). This was approved in 4.2 and is outside this milestone's scope.

## Checked, no issue

- lock-crack and lock-snap: the heat, red crack and white cross flare read at 1x. At the snap, the chain shows its full length from the staple to the Ring.
- No pieces are left floating after the break. The heap is grounded on the dais.
- claim-link dialogue has no quotation marks.
- In narthex, nothing is unsupported where the Ring stood.
