# Milestone 4.8b Mirror-Spire Gardens rooms: critic review, round 3

Reviewer: independent critic, 2026-12-18. I did not build this work.

**Verdict: Pass with fixes.** No Musts. Round 2's Must is fixed. Four Shoulds remain, all small.

**What I judged.** All 20 `gardens-*-1x.png` captures in `round-3/` (the request said 21; the folder holds 20 and the sheet), each at 2x with a pixel ruler, with 3x to 6x crops of the changed pieces, most beside round 2. I read `gardensMirrors`, `reflections`, `veilFall` and the petal code, and ran the mirror check with a measurement of my own outside the repo. I judged stills, not motion or play. Points from code or measurement are marked.

Coordinates are screen pixels in the named 640x360 capture, read by eye to within 2-3 px.

## Round 2's points

| Round 2 | State | What round 3 shows |
|---|---|---|
| Must 1, reflection lost in a mirror's right part | **Fixed** | `gardens-court-true-east`: the whole likeness stands on his left (x 387-400). Measured, some of it is always in view. |
| Should 1, breach willow hard to read | **Partly** | The trunk is lit, the loose squares are gone and the bough is clear of the crown. The crown is still separate tufts: Could 1. |
| Should 2, black slots by the creeper | **Fixed** | Short dark edges against the frame, where the stems come out. |
| Should 3, fallen glass only bright lines | **Fixed** | Filled, banded faces, all leaning one way. |
| Should 4, fall's ragged outline, loose spout | **Partly** | The dark edge is gone and the water joins the spout. The body and the mist now have their own faults: Should 1. |
| Should 5, catch pool like a step | **Fixed** | Level with the floor. |
| Should 6, fountain not a fountain | **Partly** | Bowl, fluted stem, masks, stains and blossom are there and it stays plainly solid. They are faint at 1x: Could 2. |
| Should 7, the cell's exit like a cabinet | **Fixed**, one new doubt | The false mirror's pointed shape, with a creeper. The crossed battens: Should 2. |

Round 2's Coulds also moved: the court's east arch now has a spire and an aqueduct, the breach's hanging spire is gone, the east piers are dimmer, the corridor's mirrors have plinths, and the gate's eye is joined to its arch.

## Musts

None.

## Shoulds

1. **The falls' mist is a dark solid shape, and their bodies are flat.** In `gardens-head` (x 262-296, y 298-311) the mist is a hard-edged cap with a peak, darker than the sky beside it: about (52, 52, 93) against (80, 77, 132). It looks like a stone canopy or an anvil across the water. The same shape shows in `gardens-head-bridge`, `gardens-court-bowl` (x 332-365, y 225-237), `gardens-cell` (x 368-394, y 198-208) and `gardens-corridor` (x 64-93, y 213-219). Above it the water is one flat blue band with few streaks, so it reads as a pillar or a pane of glass (`gardens-court`, x 355-368, y 142-235; `gardens-stair`, x 272-286, y 60-240). **Fix:** in `veilFall`, make the mist lighter than the sky behind it, never darker. Break it into separate 2-4 px puffs with gaps and an uneven top, with no peak in the middle. In the body, use two or three tones in uneven columns, more and longer pale streaks, and one or two gaps where the sky shows.

2. **The secret cell's exit now wears the sign for "locked".** `gardens-cell` (x 203-237, y 210-278). Two crossed bars over a pointed glass door is how `gardens-gate-barred` says shut, and this is the room's only way out. My round-2 note offered crossed battens as one choice; beside the barred gate it was the wrong one. The light helps, but the two should not share a sign. **Fix:** take the cross off the glass. Run one thin batten down each side and one across the foot, as a mirror's back is framed, and leave the lit middle clear.

3. **A vertical line still crosses the Moth's alcove.** `gardens-court` (x 570-571, y 105-150), `gardens-court-petal` (x 299-300), `gardens-court-fountain` (x 409-410), `gardens-court-true` (x 249-250). It is the light edge of the column behind, about (36, 37, 65) on (27, 27, 43). I raise this from a Could because the Mirror Moth's only sign is a thin vertical line there, so a fixed one is a false sign. **Fix:** end the column at world x 576 above the alcove's arch, or move it clear of x 522-582. Do it before 4.8c.

4. **The mirror check measures less than it claims.** See the next section. **Fix:** subtract the Vessel's own pixels from the likeness before comparing with the limit, run it at walking speed as well as 1 px a frame, and include the terrace's and the corridor's mirrors.

## Does `gardensMirrors` prove its claim?

**Mostly, for Mirror Court only.** It steps the Vessel 1 px a frame both ways across every mirror in the court. It shows that the likeness never leaves the frame's box, that at least 60 px are drawn in each true mirror, and that the false mirror and the empty frame draw nothing. It passed when I ran it, with a least of 125 px.

It does not prove three things:

- **That the likeness can be seen.** It counts every pixel drawn, including those behind the Vessel. While the likeness slides across, it passes right behind him.
- **That it holds at other speeds.** It tests only 1 px a frame.
- **That it holds in "every mirror".** The Pale Terrace's mirror and the corridor's seven are not tested.

I measured the visible part, with the Vessel's own pixels taken away:

| Mirrors | 1 px a frame | 2 px a frame |
|---|---|---|
| The court's true mirrors | at least 67 px | at least 41 px |
| Corridor, x 126 (34 px wide) | at least 71 px | at least 41 px |
| Corridor, x 458 (28 px wide) | at least 58 px | at least 27 px |

When he is clear of it, about 180 px show. So there is always something to see, mostly the halo and the head's edge during the crossing, for a few frames. The clue no longer lies. I did not measure the terrace mirror or the corridor's other five, and I placed the Vessel at each mirror's foot level, as the check does, not on the slope.

## Is the false mirror a fair secret now?

**Yes.** Fair and not obvious. The true glass beside it shows him wherever he stands, the false one shows nothing, and the black slots are gone. In `gardens-court-petal` two small pale petals (x 351-354, y 245; x 363-366, y 256) drift from the true mirror towards the false one. They are quiet and easy to miss, which suits a helping clue. From the code they pass behind the false mirror's frame at its west edge, which is right. The stills do not show that moment or the movement, so watch it once in play.

## Coulds

1. **`gardens-terrace-mirror` (x 365-415, y 108-160):** the breach willow's two upper tufts stand apart and the trunk ends in a square stump (x 396-403, y 155-160). Draw the boughs from the trunk's top into each tuft.
2. **`gardens-court` (x 352-448, y 240-262):** the fountain's four blossoms are evenly spaced and look like rivets. Cluster them at one end. Light the spout masks and their stains a step so they show at 1x.
3. **The likeness is now a little washed out.** `gardens-court` (x 187-198, y 238-260) and `gardens-corridor`: his warm light turns its edge pinkish grey. Keep it as dim, but bluer.
4. **`gardens-cell` (x 229-250, y 212-288):** the creeper starts on the glass and hangs down outside the frame. Start it behind the frame's edge.
5. **`gardens-head` (x 262-283, y 310-318):** the spray leaves dark scraps over the stair's last steps. Keep it off the treads.
6. **`gardens-hall` (x 512-513, y 280-294):** a dark upright slit crosses the largest pane. Remove it or slant it with the bands.
7. **Still open from round 2:** the ceiling's drips over the great mirror's frame (`gardens-hall`, x 315-345, y 25-50), and the covered glass that cannot be made out (`gardens-cell`, x 300-335, y 222-285).

## Owner's rules

Held in what I saw: every walkable ledge is supported, stairs are side-on slopes, the stone and haze are indigo, cracks are dim, and there is no text. The backdrop is now deep in every open arch of the court. Flowing water is present in the wing, but it needs Should 1 to read as water.

## Next

I do not need a full round 4. Captures of the Head, the cell and the court after Shoulds 1-3 would be enough, with one look at the petals and the likeness's crossing in play.

## Last fixes

Checked 2026-12-18 on `round-4/` (20 captures and the sheet). I looked at the sheet, the Head at 2x, and 3x to 4x crops of the changed pieces beside round 3. I did not go over every capture again at full size. These are stills: I did not judge the water or the likeness in motion. I ran `gardensMirrors` by itself (under 2 seconds), not the full verifier.

**Verdict: Pass.** All four Shoulds are fixed. No new Musts and no new Shoulds.

| Round 3 | State | What I saw |
|---|---|---|
| Should 1, falls' mist a dark shape, bodies flat | **Fixed** | Uneven columns, long pale streaks and small breaks: it reads as falling water in the Terrace, Stair, Head, court and corridor. The peaked cap is gone. At the Head's foot (`gardens-head`, x 262-296, y 300-310) the sampled mist is now as light as the haze beside it or lighter. The Head's fall is bright but keeps its streaks, with no white patch. |
| Should 2, cell's exit signed "locked" | **Fixed** | The cross is gone. Two side battens and one at the foot leave the lit middle clear (`gardens-cell`, x 203-237, y 187-288). It no longer resembles the barred gate. |
| Should 3, vertical line in the Moth's alcove | **Fixed** | The alcove's back is plain (`gardens-court`, x 522-582, y 78-152). The wall beside it does not look bare without the column. |
| Should 4, mirror check measured too little | **Fixed** | It now takes away the Vessel's own pixels, runs at 1, 2 and 3 px a tick and standing still, and covers the terrace, court and corridor mirrors on their real floors. It passes. |

**The mirror check's results**, as the fewest visible pixels at any step:

| Mirrors | Moving (limit 30) | Standing still (limit 60) |
|---|---|---|
| Pale Terrace | 73 | 171 |
| Mirror Court, true mirrors | 50 | 157 |
| Silvered Corridor | 34 | 80 |

The false mirror and the empty frame show 0 in both. This now proves the claim for walking and standing at those speeds. It does not test a dash, a jump or turning back part-way, and I do not think it needs to. The corridor passes by a small margin when moving (34 at x 264, 35 at x 196). That is enough for a clue that matters in the court.

### Musts

None.

### Shoulds

None.

### Coulds

1. **`gardens-cell` (x 368-390, y 194-212):** through the bright window the fall's mist puffs are still a little darker than the pale sky behind them, so they look like scattered chips. Lighten them there or use fewer.
2. Round 3's other Coulds stand where they were not touched. None blocks the step.

**Still to see in play, once:** the falls moving, the petals slipping behind the false mirror's frame, and the likeness crossing behind the Vessel.
