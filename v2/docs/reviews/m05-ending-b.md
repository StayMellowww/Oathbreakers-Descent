# 5.10: Ending B, Oathbreaker

**Approved by the owner (2026-12-22), unpushed at their request.** Built from [the story](../design/STORY.md) and the locked picture `refs/locked/outside-rain.png`. Nothing was bought.

![Every scene](m05/ending-b/sheet.png)

## Play it
With the local server running:
- [The ending by itself](http://localhost:4173/v2/?room=outside).
- [From the six platforms](http://localhost:4173/v2/?room=last-climb): the second half of Nehushtar's fight, then the ending.

## What is built
- **The Ring:** on the Great Door the Ring cracks, goes to pieces and lies where it fell. The seven Sins' lights go out one after another. Eight seconds; a press shortens it.
- **The road:** the player walks the Vessel out of the Church into the rain. Cassian, Maelis, Roland and Vespera wait along the road; each says one thing and falls in behind. The rain thins and the light opens on the way. Vespera has no wings and no collar.
- **The end:** the Vessel walks on by itself under the last words, then the penance summary, titled Oathbreaker, then the title screen.
- **Seven stones** stand by the road with a candle each, for the seven who went before. They were my addition.

## Saving
- The ending is saved at the last cut on Nehushtar, not after the scenes. Closed at any later moment, the game opens again on the Ring.
- If that save fails, the ending still plays and is saved when the summary has been read.
- Continue wakes the Vessel at the shrine before Vespera's fight, as after Ending A. The Relics that came home are gone again and Vespera is chained, so either ending can be reached.

## Checked
- **One story run on a single save**, by scripted players: from the shrine with seven signed Confessions, through Vespera freed, the Ascent, both halves of Nehushtar and the road, to Continue. No death. It starts from a prepared save, not from New Game.
- **Reopening** at 13 moments, a failed save, pressing through, walking back, and practice, which saves nothing.
- **The walk:** 24.8 s held right, about 4.7 s a voice. The player can stop, and the words stay.
- **Frame time** on the RTX 4070 Ti, over 300 frames of the road: 95th percentile 8.6 ms, CPU 1.3 ms.
- **The full verifier** passes on the finished code (39 sections).
- **The live page** from the Ring to the summary, with key presses and no console errors. It was driven from a timer because the pane was off screen.

## Not done
- Nobody has played it by hand, and no independent critic has seen it.
- Sound: borrowed effects, and the Gardens' falling water stands in for rain until 5.11. No music yet.

## After the owner's playtest (2026-12-22)

- **Time to read.** The Ring's breaking lasts 18 seconds, not 8, and a press cannot pass it for the first 7.
- **The valley is repainted** against the locked picture (`src/game/valley-art.js`): ridge behind ridge in haze, a torn break in the cloud with soft light, a river from the far end of the valley, a broken aqueduct footed in both hillsides, and two villages. The old houses had a fixed height and hung above the hill. Every house, pier and tree now asks the hill where its ground is.
- **The companions walk.** They used to rise and fall by one pixel. Each now plants and swings their feet by the ground covered, with their own stride, arms, robes and cape, and starts and stops smoothly. Cassian carries his hammer over his shoulder.

**Checked:** the full verifier passes. On the RTX 4070 Ti, 300 frames of the road had none of 25 ms or longer; CPU 95th percentile 1.9 ms, GPU 3.5 ms. The walks have been seen as still frames, not judged in motion.
