# Milestone 4.2 · Great Door level, critic round 1

**Verdict: Pass after fixes.** The structure is right. The Ring sits centred on the seam at the game's radius (centre about (416, 166) in the Door captures, outer radius 50). The seven locks are the game's own iron lock, not gold. Sampled in door-sealed, the top lock's lit top edge is (79, 76, 127) and its body is (24, 22, 48). The counts are seven medallions, seven locks and seven sockets. Every save state draws (sealed, pending, one, four, six). A lit medallion is obviously different from an unlit one. The bridge has piers, the shaft rails run off the frame top, and the Door text is plain with no quotation marks. Five things still stop it from reading as the owner's Door and a working lift: the chains don't bind, the unlit medallions vanish at 1x, the statues read as steles, the cage sinks through solid brick, and the fall reads as a column.

All coordinates are 1x screen pixels in the named capture under `r1/`.

## Must

1. **The chains do not visibly bind the leaves.** Capture: door-sealed, and the same in every Door capture. Each lock's chain run is a 1 px dotted stub about 10 to 15 px long, and it ends on the leaf with no anchor. Examples: from the top lock (416, 117) to about (444, 113), the run beside the upper-left lock at about (365, 131), and the lower runs ending near (388, 228) and (444, 228). At 1x they cannot be seen, so the reading "seven locks chain the leaves shut" is lost. The locked note asks for a chain from each lock to a leaf or a jamb, as in door-b's heavy runs.
   *Fix:* draw each run as 2 px iron links (dark indigo with a lavender top light, like the lock) at least 30 to 60 px long. Run the left locks to eye staples on the left jamb (x ≈ 340) or the bottom rail (y ≈ 232), and the right locks to the right jamb (x ≈ 490), mirrored. Draw the staple. When a lock breaks, its run should go slack: it hangs from its remaining staple down to the terrace at y 240, or lies on it. In door-four the dropped runs currently stop in mid-leaf, for example (466, 131–152) and (476, 185–205).

2. **The unlit medallions are not countable at 1x.** Capture: door-sealed-1x. The top five discs sit at (416, 36), (346, 60), (486, 60), (305, 122) and (526, 122), and they disappear into the wall. Only the lower pair at (312, 196) and (520, 196) shows, because the candles light it. The disc (about 0.07) has almost the same value as the wall, and only a thin arc of rim shows. The owner's rule is that unlit versus lit reads at 1x. At the moment the sealed Door looks as if it has two medallions.
   *Fix:* keep "no glow", but give each disc door-a's spiked iron frame: about 8 short spikes, lit lavender on the top and left like the locks. Lift the disc to about 0.12 so it separates from the wall. Make the dim mauve glyph one step brighter. Raise the size from about 20 px to about 28 to 32 px across including the frame; the reference arc has them near 40 game px. The goal is that all seven can be counted in the sealed state at 1x.

3. **The guardian statues read as steles or grave markers, not hooded guardians.** Capture: door-sealed, x 250–290 and 548–588, y 100–235. Each is a narrow tapered column with a square face hole. It has no shoulders, no arms, no cloak folds and no sword. It is the second-largest feature on the Door screen, and its detail is well below the owner's concept, where the statues are at about (295, 290) and (1055, 290) in door-ring.png.
   *Fix:* redraw each as a cloaked figure. Shoulders wider than the hood, a pointed hood with a shadowed face, both hands resting on a sword pommel with the blade running down the centre to the plinth, and 2 or 3 vertical cloak folds with lavender rim light on the side toward the Door. Keep the plinths and the niche.

4. **The lift cage sinks through solid floor.** Capture: lift-sink, x 557–603, y 216–234. As the cage goes down, the quay's bricks are drawn over it. Only a 1 px dark lip at y ≈ 234 marks a well, so the ride reads as the cage clipping into the masonry rather than descending a shaft. In lift-quay there is no well mouth at all under the cage.
   *Fix:* cut a well into the quay under the cage. Make a dark pit opening x 554–606 from y 232 down, with an iron lip or grate edge on its rim and stone jambs to each side. The cage then drops into darkness, with only the front lip in front of it. A short iron safety rail or gate post at each side of the well also helps the "doors at each end" read.

5. **The fall reads as a pale pillar, not water.** Captures: hall-west, x 375–389, y 154–275; also hall-bridge. It has a flat, capital-like cap at y 154 and sparse dashes, it does not come from a visible broken channel, and it stops above the river. The recipe has it end at y 296, while the river is at y 318, and nothing shows in the gap under the bridge deck. The owner wants flowing water in every backdrop, and the locked note asks for the fall to pour from a visible ledge, with teal only in a pool.
   *Fix:* make the aqueduct's broken ends ragged and jut the channel lip over the fall top, so the water leaves a spout. Drop the flat cap. Give the water soft edges, with a brighter core and more frequent moving streaks. Carry the fall below the deck to the river, and end it in a splash and mist band there, with a small teal pool tint only at the foot.

## Should

1. **Medallions and locks do not pair in space.** Captures: door-one and door-four. The locks fall clockwise from the top: (416, 117), (452, 137), (461, 176), (436, 207). The medallions light up the left side from the bottom: Wrath (312, 196), then (305, 122), (346, 60), (416, 36). With four Keepers down, the left arc blazes and the right side of the Ring is broken, so a player cannot tell which medallion matches which lock.
   *Fix:* order the medallions to match `lockPosition` (index 0 at the top centre, then clockwise), or re-index the locks to match the medallions. Then a lit medallion sits on the same side as its broken lock.

2. **The stair reads as a ramp.** Capture: hall-stair, x 310–375, y 240–280. It is a diagonal edge over the same brick fill as the wall, with no treads or risers. The collision should stay a slope, but the art should show steps.
   *Fix:* draw a 4 px riser and tread run along the slope, with lit lavender tread noses, a stepped stringer below and a short newel post at the foot.

3. **The near tree is a black blob.** Capture: hall-west, x 273–330, y 230–270, and the same object in hall-bridge (232–292, 230–270). It is a cluster of near-black round lumps with thin pale rims, it has no trunk, and it floats on the haze behind the balustrade. It is the most confusing silhouette on screen one.
   *Fix:* show a trunk and roots gripping a ruin ledge or pier. Break the crown into ragged, frost-tipped masses with lilac-grey highlights on top, and haze it one step so it sits at its depth.

4. **There is little grown-in foliage where the play sits.** Captures: hall-west and hall-bridge. Frost moss and crystal sprigs appear only at the left edge (x 15–30, y 255–280). The landing (120–190, 278), the bridge deck and piers (320–378, 290–340), and the near ruin arcade (520–640, 65–275) are bare stone. The locked note asks for frosted moss, roots and crystal sprigs on the landing, cliff edges, piers and near ruins.
   *Fix:* add frosted moss caps along the deck edge and the pier tops, roots down the piers, and 2 or 3 crystal sprig clusters on the landing and the Door terrace.

5. **The Door screen's lower third is empty.** Capture: door-sealed, x 230–640, y 245–330. It is a flat brick wall. The concept has a balustraded terrace, candle stands on posts and a stepped plinth course.
   *Fix:* run a balustrade along the terrace edge at y ≈ 236, outside the Door's span. Put candle stands on stone posts flanking the Door (about x 320 and 510). Give the terrace face a plinth course and a couple of buttresses or drains, so the mass has structure.

6. **No chains hang in the Door hall.** Capture: door-sealed, top band y 10–60. The concept swags heavy chains from the vault on both sides. The only chain-like mark is a stray fragment at (487–495, 10–35) that reads like a musical note. It is in every Door capture.
   *Fix:* hang 2 to 4 swagged chains from the vault ribs (for example between x 240–330 and x 500–600, sagging to about y 60). Anchor the stray fragment to a rib or remove it.

7. **Lit medallions are flat coins.** Captures: door-four and door-six, for example (416, 36) and (346, 60). Each is an amber disc with an amber ring, and it has no iron frame. door-c's lit state is a blaze inside a spiked dark-iron frame. This is the same frame as Must 2, and it should stay dark against the blaze.

8. **The Door text hides the medallions.** Capture: door-read. The panel covers y 12–80 at the top, which hides the top three medallions. That is the part the text is about.
   *Fix:* when the Vessel is at the Door, place the panel at the bottom of the screen (below y 250).

9. **The cage is a plain box of bars.** Captures: lift-quay (x 558–602, y 180–232) and lift-descend (x 62–106, y 50–100). The locked Undercroft guide (`descent-undercroft.png`) shows a domed, ornate cage with a crown ring, a finial and a base plate.
   *Fix:* add a domed cap with 3 or 4 ribs meeting at a ring where the chains attach, plus a heavier base plate with corner brackets. In the Undercroft, add a headframe or pulley beam where the chains meet the ceiling (about x 555–605, y 30–40). Today the chains vanish into the roots.

10. **The Door hall's shaft wall is a large empty dark area.** Captures: hall-west and lift-landed, x 10–180, y 10–275. Apart from the rails, a third of screen one is flat dark wall.
    *Fix:* add masonry courses with a faint lavender edge light, a counterweight running in a side channel, a short balustrade at the cage's landing edge (x 110–130), and a wall bracket for the banner. The banner rod at (144–162, 54) has no visible support.

## Nice to have

- **Pride's glyph reads as a down arrow.** Captures: door-sealed (305, 122) and door-six. Its 7×7 wings come out as a chevron. Splay the feather tips.
- **The candles at the stair foot burn white.** Capture: hall-stair, x 298–308, y 256–278. The flames are pale white and spiky, unlike the amber candle cores elsewhere. Give them amber cores with pale tips, or match the terrace candles.
- **The foreground graves sit in a chasm.** Captures: hall-west and hall-bridge, y 330–360. The crosses and headstones are carried over from the Undercroft's foreground, and in front of an open chasm they look odd. Swap them for broken masonry teeth and rock silhouettes.
- **Two socket Relics bloom hard.** Captures: door-four and door-six. The white Relic at (452, 137) and the blue one at (436, 207) blow out to near-white. Tame their emissive value so the Ring band still reads around them.
- **The cage gate.** Capture: lift-landed, x 64–104, y 236–246. The lifting gate reads as three horizontal crossbars over the cage bars. A distinct gate frame (a lit top rail and a bottom rail) would make the "gate lifting" beat clearer.

## Consistent with the hub

The Door hall shares the Undercroft's language: root-hung ceiling, chain-hung amber lanterns, haze layers, foreground silhouette and brick terraces. Lantern chains all run to the ceiling, banners run off the frame top, and the bridge has piers (about x 320–378 and 505–545 in hall-west). The depth stack is present: ghost spires, the aqueduct arcades, then near ruins, each step hazier. The palette stays indigo and mauve, with amber only in lights, the lit medallions and the heating lock.
