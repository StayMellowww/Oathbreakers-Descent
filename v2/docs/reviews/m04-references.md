# Milestone 4.1 · Door references

Step 4.1 of [M4-BUILD](../design/M4-BUILD.md): studies of the Great Door and its hall, made from the owner's concept (`refs/owner-concepts/great-door.webp`), so the code build of 4.2 has a guide at the game's framing. As always, none of these images ship; the Door, the hall and the lift are drawn in code.

## The batch (owner approved ≈ $0.20, 2026-12-07)

| Keys | Model | Input | Count | Cost |
| --- | --- | --- | --- | --- |
| door-a, door-b, door-c | Nano Banana Edit ($0.0398 each) | the owner's concept plus a capture of the current Ring | 3 | $0.12 |
| hall-a to hall-d | FLUX.2 Flash Edit, 1280×720 | the owner's concept | 4 | ≈ $0.05 |
| open-a, open-b | FLUX.2 Flash Edit | the owner's concept | 2 | ≈ $0.03 |
| **Total** | | | **9** | **≈ $0.20** |

The candidates are in [`m04/refs/round-1/`](m04/refs/round-1/) and on one [contact sheet](m04/refs/sheet-round-1.png). No second round was needed.

## Critic picks

An independent critic counted every image and picked the locks ([critic-r1](m04/refs/critic-r1.md), with pixel coordinates). Only two images hold exactly seven medallions and seven locks: door-a sealed, open-a opened.

| Image | Medallions | Locks | Verdict |
| --- | --- | --- | --- |
| door-a | 7 | 7 | **Lock: the Door** (the Ring and its locks, the medallion arc) |
| door-b | 7 | 6 | Lock for its two strapped plank leaves, hard seam and chain runs |
| door-c | 7 | 0 | Lock for the lit medallion glow only |
| hall-a | 5 | 7 | Rejected: perspective floor, gold padlocks |
| hall-b | 6 | 10 | Rejected: perspective floor, wrong counts |
| hall-c | 7 | 5 | Second to hall-d |
| hall-d | 7 | 5 | **Lock: the hall layout** |
| open-a | 7 | 7, fallen | **Lock: the Door opened** (for 4.4) |
| open-b | 3 visible | 9 | Rejected: leaves hide four medallions; cracks and sparkles |

Locked in [`refs/locked/`](../../refs/locked/README.md#great-door-lock-notes-critic-2026-12-07): `door-ring.png` (door-a), `door-leaves.png` (door-b), `door-lit.png` (door-c), `door-hall.png` (hall-d), `door-open.png` (open-a).

## What the code build takes from them

- **The Door:** door-a's Ring centred on the seam, with its seven locks spaced round it from the top, the same layout as `lockPosition` in `ring-art.js`. The Ring keeps the game's size (`RING.outer` 50) and gains its seven socket bosses, as in the crossing. door-b's flat plank leaves with iron straps, and a chain from each lock to a leaf or jamb, so the locks visibly hold the door shut.
- **The locks** are the game's own: squat dark indigo iron, about 9×8 px, lit lavender on the top and left edges. They are never gold, brass or steel. Amber appears only while a lock heats and breaks, and a broken lock leaves its sprung shackle on the rim.
- **The medallions** sit in door-a's arc and have two states only: unlit, a dark iron disc with a dim mauve glyph; lit, door-c's full amber blaze.
- **The hall:** hall-d's route, the only one that plays side-on. The cage lands on a ledge at the left, a bridge crosses the chasm past a falling stream, and a walkable stair climbs to the Door terrace at the right. Its cyan vista becomes indigo and mauve haze, with pale lilac falls poured from a visible ledge; the bridge gets a pier or an arch under its open span; frosted moss, roots and crystal sprigs are added; the cage rail runs on up past the frame top, continuing the Undercroft's shaft; and the room follows the five-depth recipe.
- **The Door opened (4.4):** open-a's split Ring, one half on each leaf, all seven medallions blazing and the chains fallen. Through the leaves goes a dark indigo passage ending at a sealed gate, not a violet portal, since Vespera's arena stays closed until Milestone 5.

## Builder's choice for the owner

- **The hall is two screens wide.** The critic found the Door in hall-d far too small (about 30 game px). At the Ring's real size the Door and the lift landing cannot share one 640 px screen, so the hall is planned at 1280 px: the cage and the bridge on the first screen, the terrace, stair and Door on the second. The camera already scrolls rooms sideways. If the owner prefers one screen, the Ring would shrink below the crossing's size.

## Owner approval (2026-12-07)

The owner approved 4.1 as reviewed, with the Door hall two screens wide. 4.2 waits for the owner.
