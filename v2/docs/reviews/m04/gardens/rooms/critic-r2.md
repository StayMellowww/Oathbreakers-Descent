# Milestone 4.8b Mirror-Spire Gardens rooms: critic review, round 2

Reviewer: independent critic, 2026-12-18. I did not build this work.

**Verdict: Pass with fixes.** One Must, small and new. Round 1's four Musts are three fixed and one partly fixed.

**What I judged.** All 18 `gardens-*-1x.png` captures in `round-2/` and the sheet, each at 2x with a pixel ruler, with 3x to 6x crops of the changed pieces beside round 1. I compared them with the four locked room studies, the lock notes and the Cloister's round 3 sheet, and read the grids, `rooms.js` and the parts of `gardens-art.js` behind the changed pieces. I judged stills, not motion, play or timing. Points taken from the code are marked.

Coordinates are screen pixels in the named 640x360 capture, read by eye to within 2-3 px.

## Round 1's points

| Round 1 | State | What round 2 shows |
|---|---|---|
| Must 1, reflection on his head | **Fixed**, new fault | A whole cold-blue figure beside him, with its eye. But it is always on his right: see Must 1. |
| Must 2, fountain base looks like decoration | **Fixed** | Coursed blocks, kerb, lit top and sides. Plainly solid. |
| Must 3, fountain top lower than it looks | **Fixed** | Nothing rises above the solid top. `gardens-court-bowl` shows him standing on it at y 216. |
| Must 4, willows like curtains | **Partly** | The striped slab is gone; boughs, strands and sky show. The terrace tree reads. The breach tree does not yet: Should 1. |
| Should 1, gate's robot eyes | **Fixed** | One almond with a slit pupil. |
| Should 2, barred gate like a cupboard | **Fixed** | Crossed bars, lock plate, chain, glint. Reads as locked at once. |
| Should 3, empty frame a false door | **Fixed** | Wall stone shows through it in the court and the cell. |
| Should 4, frame runs into the bracket | **Fixed** | About 8 px of wall between them. |
| Should 5, crest on the terrace mirror | **Fixed** | Gone. The crest is now the false mirror's alone. |
| Should 6, false glass a blank panel | **Fixed** | Same cold hue as its neighbours (about 46, 47, 74 against 44, 46, 71), a bevel and a soft fall of tone. |
| Should 7, creeper not from behind the frame | **Partly** | Two joined stems with leaves. The shadow gaps read as loose black slots: Should 2. |
| Should 8, fallen glass like spikes | **Partly** | Lower, cut off at the corner, and the wall's foot is clear. Only their edges show: Should 3. |
| Should 9, fall with no source, jagged outline | **Partly** | It has a spout and a pool. The outline is unchanged, and both additions have faults: Shoulds 4 and 5. |
| Should 10, bridge piers as solid as walls | **Fixed** | Lighter, no courses, and the stair passes in front. |
| Should 11, slate haze | **Fixed** | Terrace sky was (118, 123, 146), now (115, 115, 153). Court was (96, 101, 125), now (94, 94, 130). |
| Should 12, ruler-straight breach edge | **Fixed** | The right side steps down in blocks. |

## Musts

1. **A true mirror loses the reflection when the Vessel stands in its right part.** The likeness is always drawn 12 px to his right and clipped to the glass (`reflections()`, `dx = 12`). In `gardens-court-east` (x 572-584, y 187-212) and `gardens-court` (x 187-198, y 235-260) he stands near the middle, and the halo is already cut by the frame. From the code, in the 34-40 px mirrors the body starts to clip a few pixels right of centre and is nearly gone about 10 px right of it. A true mirror then shows no reflection, which is the false mirror's main cue. He does see it as he walks through the left half, so the secret still works, but the clue should never lie. **Fix:** put the likeness on the side nearer the glass's middle: `dx = player.x <= m.x ? 12 : -12`, with 3-4 px of hysteresis so it does not flicker at the centre. Capture him 10 px right of a true mirror's centre.

## Shoulds

1. **The breach willow is still hard to read as a tree.** `gardens-terrace-mirror` (x 352-445, y 112-225), `gardens-terrace-wall` (x 344-437). Its trunk (x 395-402, y 170-235) is almost the wall's own colour, so the strands look like loose netting on the wall. A few leaf squares float free in the sky (x 396-401, y 115-145). The broken bough from the wall (x 390-457, y 100-135) runs into the crown and looks like its branch. **Fix:** light the trunk's west edge a step above the wall, remove the detached squares, move or shorten the wall's bough, and pull in the strands east of x 430.

2. **The creeper's shadow gaps are two loose black slots.** `gardens-court-false` (x 314-317, y 220-236; x 362-365, y 196-204), also in `gardens-court-true` and `gardens-court-east`. They are hard, straight and darker than anything near them. They sit 1-3 px off the frame and the stems do not come out of them. They look like door hinges or a drawing fault, which points at the secret for the wrong reason. **Fix:** delete them. Put a 1-2 px dark edge directly against the frame, only where each stem crosses it, about 5 px tall. Draw the west stem (x 314-319, y 200-238) a step lighter so it can be followed to the frame.

3. **The fallen glass shows only as bright diagonal lines.** `gardens-hall` (x 495-513, y 276-312; x 531-553, y 282-312; and x 178-187, y 286-303). The panes' faces are almost the wall's colour. The two big edges lean towards each other, so they read as a tent or two dropped poles. **Fix:** fill the faces one to two steps lighter, with the great mirror's slanting bands, and add a dim second edge. Lean both east panes the same way at different angles. Keep them dimmer than the great mirror.

4. **The fall still has its ragged dark outline.** `gardens-stair` (x 270-287, y 55-240) and `gardens-head` (x 270-290, y 50-312). It is now wider, so it looks more like a crystal column or a furry rope. The new spout shows as one pale square afloat in dark wall (`gardens-stair`, x 274-284, y 42-52), not joined to the water under it. **Fix:** drop the dark side pixels and let the edges fade in two lighter tones, with a few gaps. Join the spout to the water with a lit lip, and run the water unbroken from it. Widen the foot into mist.

5. **The catch pool looks like a step you can stand on.** `gardens-head` and `gardens-head-bridge` (x 258-300, y 313-320). Its kerb has the same lit lip as the floor, 7 px above it, and runs across the foot of the stair. The grid has no solid there. The water in it is barely visible. **Fix:** take the floor's lip colour off it. Use a dim broken rim at most 3 px high, or sink the pool flush with the floor, and show a 1-2 px line of pale water with the spray.

6. **The fountain no longer looks like a fountain.** `gardens-court` (x 352-448, y 216-264), `gardens-court-bowl` (x 272-368). It plays correctly, but two plain brick boxes read as a plinth or an altar. This was the court's landmark, and the locked study has a carved one. **Fix:** keep both solids and their lit edges. Inside those outlines, carve the pedestal as a fluted stem under a 32 px bowl rim. Put two dry spout masks with pale water stains on the basin's face, round the kerb's ends, and trail more blossom over it. Add nothing wide above y 216.

7. **The way back out of the secret cell reads as a lit cabinet.** `gardens-cell` (x 203-237, y 187-287). This was a Could; I raise it because it is the room's only exit. It is a square-headed blue panel with two shelves, while the mirror he came in by is a pointed arch. The bricked frame beside it now looks more like that mirror's back. **Fix:** give it the false mirror's pointed outline and size, with thin wooden battens crossed or at the edges, and the creeper's stem coming in round its side.

## Coulds

1. **The reflection is a little strong.** In all five views it is brighter than the Vessel, and its halo matches his. Dim the halo by about a third and the body slightly, so it stays in the glass.
2. **`gardens-terrace` (x 307-311, y 152-170):** a thin vertical spike tops the willow between its two crowns. Trim it or bow it over.
3. **`gardens-court` (x 240-260, y 55-110):** a distant spire exactly fills the breach's lowest notch and looks like a hanging lantern. Widen the notch or shift the steps.
4. **`gardens-court-true` (x 424-505, y 148-166):** the bough across the east arch is still a stray line with no leaves, and that view still shows only cloud and mist. One ruined spire would help.
5. **`gardens-court` (x 569-571, y 105-150):** the column behind shows as a vertical line inside the Moth's alcove. Keep the alcove's back plain, since the Moth will be a vertical line there.
6. **`gardens-head` (x 384-396 and 444-456, y 260-350):** the east piers now glow pale against the dark wall. Take them down a step.
7. **`gardens-corridor` (x 172-180, y 266; x 243-252, y 236; x 375-384, y 172):** the mirrors' level feet hang a few pixels clear of the slope on their left. Add a small wedge block under each.
8. **`gardens-hall` (x 315-345, y 25-50):** the ceiling's drips still cross the great mirror's frame.
9. **`gardens-cell` (x 300-335, y 222-285):** the covered glass is still almost invisible, with a dark block through it.
10. **The gate's eye** (`gardens-court`, x 226-246, y 196-204) hovers just above the arch. A small silver boss would join it to the head.

## Is the false mirror a fair secret now?

**Yes, not obvious and nearly fully fair.** Compare `gardens-court-true` with `gardens-court-false`. One step apart, the true glass shows a clear blue figure beside him and the false one shows nothing. The cues agree: it is the only whole glass, the only one with no bands, the only one with a crest, and the only one with a creeper. None of them shouts. Its hue matches the others, it has no glow, and no prompt shows. It is door-sized, so trying Up is a reasonable guess.

Two things hold it back: the reflection that can vanish in a true mirror (Must 1) and the black slots beside it (Should 2). **No capture shows the petal**, so I cannot judge that cue. From the code it crosses in 150 of every 420 ticks and ends near the middle of the glass's foot. Check in motion that it seems to slip under the glass and does not simply go out in front of it.

## Owner's rules

- **Nothing floats:** every walkable ledge I saw has a bracket, corbel, pier or wall.
- **Stairs** read as side-on slopes with a clear edge in all the stair views.
- **Side-on only, no text:** held everywhere I looked.
- **Indigo, not slate:** now held.
- **Cracks dim:** held.
- **Vast backdrop:** held on the Terrace, the Stair and behind the fountain, weakest in the court's east arch (Could 4).

## For round 3

Please add: the Vessel 10 px right of a true mirror's centre; the false mirror with the petal in view; and a short film of him walking past the three mirrors in both directions.
