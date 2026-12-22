# 5.9b: the break, phases 4 to 6, and the last blow

**Awaiting the owner's approval.** Built from [the approved design](../design/ARCHBISHOP-FIGHT.md). The rooms are still grey; the finale's visual pass is its own step, 5.9c.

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
