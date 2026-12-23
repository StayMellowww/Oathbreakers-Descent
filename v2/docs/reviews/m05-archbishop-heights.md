# 5.9b: the break, phases 4 to 6, and the last blow

**Approved by the owner; played, and changed after their notes (2026-12-22).** Built from [the approved design](../design/ARCHBISHOP-FIGHT.md). The rooms are still grey; the finale's visual pass is its own step, 5.9c.

## Play it
With the local server running:
- [From the six stones](http://localhost:4173/v2/?room=last-climb): phase 4 to the end.
- [The whole fight](http://localhost:4173/v2/?room=last-stage), from phase 1.

## What is built
- **The break:** four seconds with no attack. The stage cracks, seven hands of light, one for each fallen Keeper, take hold of him and draw him down. Health, Wards and Soul carry on to the six stones.
- **Phase 4, six stones:** every attack but the Brands. The clock-hand walls light one of three heights, each with two stones to stand on. The Table takes the one stone the Vessel stands on.
- **Phase 5, the climb:** he sinks into the void and follows. One ray at a time aims, stops for half a second, then burns.
- **Phase 6, the last two:** he gathers beside one stone, then the other. One coin at a time.
- **The last blow:** nothing kills him outright. The hands hold him, a fall costs nothing, and he waits for one more cut. Then the wings let go.

## Checked, with the real controls and a scripted player that looks ahead
- **Every attack on the six stones can be escaped:** 216 pairs of an attack and a place, no Ward lost.
- **Won** three times from the six stones to the last cut, with 8, 8, 7 Wards of 8 left.
- **Pace:** a practised player takes 130.2-182.2 seconds for this half, 163.4 on average, the climb included. With the first half that is about four and a half minutes.
- **The full verifier** passes on the finished code.
- **Rules:** the way up is hidden until the climb; a fall never returns the Vessel to a stone with teeth; every place he gathers can be cut from two stones; a great blow cannot skip a phase.
- **Frame time** on the RTX 4070 Ti: 420 frames of phase 4, none of 25 ms or longer; CPU 95th percentile 8.3 ms.
- **The live page** from phase 4: attacks, damage and death, with no console errors. It was driven from a timer because the pane was off screen.

## Changed from the design
| | Design | Built | Why |
| --- | --- | --- | --- |
| Walls above the stones | One a second | One every 2.2 s | There was no time to hop between the heights |
| His stay at the summit | 3 s a side | 2.3 s | It dragged for anyone who keeps to one stone |
| The summit's coin | A new one every 2 s | Every 2.3 s, and gone sooner | It was almost always alive, and left no moment to cut him |

## Not done
- **No Ending B:** after the last cut the picture fades and the Vessel wakes at the shrine beside his stage (5.10). The win is not saved.
- Nobody has played it by hand, and no independent critic has seen it.
- Placeholder sounds, no music (5.11). Not measured on the minimum-spec laptop.

## After the owner's playtest (2026-12-22)

The parkour up to his stage is solid. Three things were wrong, and each is changed ([the numbers](../design/ARCHBISHOP-FIGHT.md#changed-after-the-owners-playtest-2026-12-22)):

- **A platform out of reach.** The stone right of the middle one asked for 72 px of a double jump that gives 73, so only the last few pixels of the edge would do. The scripted player jumps perfectly and never complained. It is now 64 px up and nearer: 36 of 48 starting places and timings land, where 18 did. A new check asks that every jump between the six allows for a human's timing.
- **Too fast from the start.** Every attack had one speed for the whole fight. Each now has three, slowest in the first phase, and fewer rays, rows, blades and walls to begin with. The brands, which crossed the screen in 9 ticks, take 26, then 18, then 12.
- **Too hard to cut.** Both of the owner's remedies: a wider body, and he hangs right over a platform.

**Checked:** all 429 pairs of attack and place on the stage and 216 on the stones are escaped without a Ward lost, at their new speeds. A practised player takes 119.5 seconds for the first half and 176.6 for the second (139.8-199.1), about five minutes in all.

## The owner's further notes (2026-12-22)

- **Coins** went through the stage and the platforms. They now break on either and spill their change.
- **Platforms** are 16 px thick, and their ends can be clung to and kicked off. They are still jumped up through from below. This holds in the parkour, on the six platforms and on the climb.
- **The second jump** now shows: a pair of black wings beats once behind the Vessel, with a sound, everywhere in the game. When the Wings of Pride come home in the parkour, larger wings open and beat twice.
- **Every Relic that comes home** in the parkour now says what it does, for about four seconds. My addition.

**Checked with these in:** the full verifier passes (41 sections). A practised player takes 116.2 seconds for the first half and 174.3 for the second. New checks: a coin breaks on stone, a platform's side holds the Vessel and can be kicked off and climbed, and the second jump opens the wings once. The scripted parkour now jumps to a beating stone only once it is there.

### The wings again, and the parkour's spacing (2026-12-22)

- **The second jump's wings** are redrawn from the owner's reference: a black angel's wings, full and layered, with a pale edge. They open over the Vessel's head, beat down once and close at its sides, in 16 ticks (0.27 s). The Wings of Pride coming home use the same wings, larger, with two beats in 1.2 s.
- **Spacing with thicker platforms.** Each of the parkour's 26 hops was tried from up to 49 take-offs and timings, with thin platforms and thick. None is harder for the thickness. Three hops that climb steeply across a short gap brushed the side of the next platform in 38 to 42 of 49 tries; four platforms moved 8-12 px and one was widened so that those gaps are 40-44 px, not 24-32, and it is 27 to 31. The rest are where the owner played them.

### The beam, the platforms and the bounce (2026-12-22)

- **The climb's beam** is rebuilt on the pattern of the Radiance's climb: a warned beam about every second and a half, dangerous only for a moment, at its widest. A thread follows the Vessel, stops and whitens with its full width marked; it swells; at full width, fixed in place, it burns for 14 ticks; then it thins, harmless. It hurts 11 px either side (was 4). He now holds still from the moment it stops.
- **It vanished** when the Vessel was far ahead because the drawing gave up at the first point outside the picture, and the beam starts below it. It still hurt while unseen. Fixed, and pictured from 430 px above him.
- **Platforms** in the parkour and the climb now alternate: narrow, deep pillars and wide, shallow slabs. They are drawn as pieces of the broken cathedral, in code, from their size alone, so one can be moved without repainting. The stages' floors are still plain.
- **Every hop was re-tried** from up to 49 take-offs and timings. The three long ones land 21-25 of 49 (21-22 before) and the first eight 6-7 of 7; the hop into the Aegis's passage lands 16, unchanged in shape: the test double-jumps, and most of those meet its low ceiling.
- **The down-slash bounces off any part of a body**, not the head alone, on every enemy and Keeper. Helms and shields still turn the harm but give the bounce. Syrinx's reflections too. The open Rib Crawler, which gave no footing before, now does: a player who only bounces on it, never watching, beats it unhurt in 26 of 36 tries, 50 px over its bite. Swinging or hopping blindly still never does. Left so, as the plain result of the rule; its health or timing can be raised if it proves too easy.

**Checked:** the full verifier passes (42 sections). A practised player takes 116.2 s for the first half and 179.9 for the second. Frame time in the second half on the RTX 4070 Ti: none of 25 ms or longer, CPU 95th percentile 9.5 ms, as before. The beam draws about as many shapes as his other attacks (32,500 to 31,000-31,800), but was not itself timed. Nobody has played these changes by hand.
