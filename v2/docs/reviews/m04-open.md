# Milestone 4.4 · The Door opening

Step 4.4 of [M4-BUILD](../design/M4-BUILD.md). With all seven locks broken, the Great Door opens before the Vessel. It is drawn in code from the locked `door-open` reference (`refs/locked/door-open.png`, open-a); no motion study was bought.

## The opening

It runs for 200 ticks (3.3 s), with the Vessel held still (`OPENING` and `openingPhase` in `door.js`):

| Ticks | Beat |
| --- | --- |
| 0–40 | The seven medallions blaze to full, each with a corona of rays (sound: `door-blaze`). |
| 40–72 | The Ring cracks and splits at the seam, each half moving 4 px apart, with cold light showing through the seam behind it. |
| 72–168 | The leaves swing inward on their hinges at the jambs (sound: `door-open`, and the camera rumbles). |
| 168–200 | The Door stands open, and the opening is saved at its end. |

How the swing is drawn:
- Each leaf is drawn through a hinge transform (`onLeaves`). Its face is foreshortened toward its jamb, its far edge drawn a little shorter, and it darkens as it turns away from the hall's light.
- Its free edge stays lit.
- Each leaf carries its own half of the Ring, gems and sprung shackles included, on a lit iron arc.

**Open, from the save.** Through the leaves, a dark indigo passage recedes in ribbed vault rings and shallow steps to a sealed gate: iron bars under a pointed head, with a dim seal on them, lit faintly from beyond. It is not a portal; Vespera's arena beyond stays sealed until Milestone 5. The medallions settle to a steady glow. Up at the open Door gives this account:

> The Great Door stands open. All seven locks are broken, and the Reliquary Ring is split in two, half on each leaf. Over the door, all seven medallions burn. Beyond the threshold a passage runs down to a sealed gate. It does not open yet.

## When it opens

- It opens only with all seven locks broken, and only under the same conditions as a lock break: the Vessel standing in the hall with the whole Door on screen, not during a fade, inside the cage or while talking.
- A save with seven kills and its seventh lock still whole breaks that lock first, then opens the Door.
- Six broken locks never open it.
- The save gains `opened`. Older records load with it false, and a record cannot hold an open Door with fewer than seven locks.
- A reload finds the Door open, and the opening never plays twice.
- In practice, the session's seven breaks open it too.

## Proof (verifier)

`openingChecks` in `tools/door-routes.mjs` covers:
- a seven-lock save before the Door: the opening starts at once and runs 200 ticks;
- blaze, split and swing each only move forward, and in that order;
- the Vessel cannot move;
- each sound plays once;
- the light budget holds mid-opening, with the passage lit;
- the opening is saved, never repeats, and is drawn open after a reload, with all seven medallions and the passage lit;
- Up at the open Door gives its plain account;
- six locks: shut;
- seven kills and six locks: the seventh lock breaks first, then the Door opens;
- practice opens it too;
- the save rejects an open Door with fewer than seven locks.

The Door's seven save states from 4.2 also include the all-seven state, which now opens before the Door is read.

## Critic rounds

Each round has its own critic file and captures under [m04/open](m04/open/).

| Round | Verdict | What changed |
| --- | --- | --- |
| [r1](m04/open/critic-r1.md) | Pass after fixes | Must: the Ring halves were lost on the dark leaves, leaving the gems floating, and the leaves' lit edges faded once fully open. Both fixed. The leaves now open wider, the passage ribs are brighter, the medallions settle once open, and the bottom of the split shows a gap. |
| [r2](m04/open/critic-r2.md) | Pass after one fix | Must: the rim of the open Ring was still too dim at 1x. It was brightened and kept clear of the leaf shading. The leaves' lit edges now run up to their tops. |
| [r3](m04/open/critic-r3.md) | Pass | No new problems. Waived: the leaf tops still follow the arch; the chains lie on the dais, not at the threshold; the small flat ends of the half-bands mid-swing. |

## Builder's choices for the owner

- **No paid motion study.** The opening is drawn from the locked open-a reference, so nothing was spent.
- **It opens by itself** once the seventh lock has broken and the Door is in view, rather than waiting for Up. The seventh claim therefore ends with the last lock breaking and the Door opening in one scene.
- **The threshold cannot be walked into yet.** The passage and its sealed gate are drawn behind the leaves, and the dais is unchanged. Walking through belongs to Milestone 5, with Vespera.
- **The medallions blaze while it opens** and then settle to a steady glow.
- **The Ring's halves stay on the leaves**, with the sprung shackles, as in the reference. The fallen chains lie in their heaps on the dais from the earlier breaks.
