# Milestone 4.2 · The Great Door level

Step 4.2 of [M4-BUILD](../design/M4-BUILD.md): the Abyssal lift working from a New Game, the Door hall, and the Great Door drawn from the save. Everything here is drawn in code; the locked references in `refs/locked/` (door-ring, door-leaves, door-lit, door-hall) only guided it ([4.1 review](m04-references.md)).

## What was built

- **The Abyssal lift** (`src/game/lift.js`, `lift-art.js`). Up at the Undercroft's cage starts a ride. The gate drops, the cage sinks into an iron-rimmed well in the quay, and the frame fades to black (60 ticks). The Vessel arrives in the Door hall, where the cage comes down the shaft onto the landing, the frame clears and the gate lifts (84 ticks). The Vessel is held still in the cage for the whole ride. Up at the hall's cage rides back. Each arrival is a checkpoint and is saved. The cage has a domed roof with a lamp, a pulley wheel turns at the Undercroft headframe, and two cues sound: `lift` as it starts and `lift-stop` as the cage lands.
- **The Door hall** (`door-hall`, 160×45, two screens wide, `door-grids.js`):
  - the lift landing under the shaft at the west end;
  - a bridge over the chasm, with arches and a pier;
  - a ruined, pierced arcade behind it;
  - a terrace and a walkable stair up to the dais;
  - the Door on the dais, with candles, candle stands, a blind arcade on the dais face, banners and swagged chains;
  - a backdrop with ghost spires and a tower city in haze, cliffs with crypt fronts, and a broken aqueduct whose fall pours from the channel's broken lip down to the river below a ruined chapel.
- **The Great Door** (`door.js`, `door-art.js`):
  - The door has two strapped plank leaves under a pointed archivolt, between hooded guardians on plinths.
  - The Reliquary Ring is centred on the seam with its seven sockets and seven locks.
  - Each intact lock is chained taut to an iron staple on the jamb (the top lock to the archivolt). A broken lock leaves its sprung shackle, and its chain lies fallen on the dais.
  - The seven Sin medallions arch over the door in lock order, clockwise from the top. A dark medallion is a cold iron disc with a dim mauve glyph; once its Keeper has fallen, it burns amber and casts light.
  - Everything is drawn from the save: sockets from the Relics given, locks from `locksBroken`, medallions from `keepersDown`. Practice reads the session's wins.
- **Up at the Door** reads it plainly: what holds it shut, how many locks are broken and whose, which medallions burn, and how many sockets hold a Relic. There are no quotation marks.

## Proof (verifier)

`node tools/verify-rooms.mjs` runs `tools/door-routes.mjs` and the extended hub route:

- **The lift from a New Game.** It rides down and back up with the timings above. The Vessel cannot move in the cage. The veil fades and clears in order. The gate drops and lifts. The Vessel arrives at the hall landing facing the bridge, and back on the quay facing west. Each cue sounds once. The arrival is saved and a reload starts there. Practice rides too, and Up away from the cage does nothing.
- **The zero-Relic hub route.** It now rides down, crosses the bridge, climbs the stair to the Door, reads it, dashes back and rides up (54 checkpoints, 10 doors). The paired lifts ride opposite ways.
- **Seven save states:** none; one Keeper; one fallen with his lock not yet broken; four; six; three Relics with no kills; all seven. For each state the verifier checks every medallion's glyph colour, every lock body (present only while whole), every chain (taut to its staple while whole, fallen with a stub at the staple once broken), and every socket's glow. It also checks the light budget (at most 32), with one light per lit medallion, and the Door's text, including the counts.

## Critic rounds

- **Round 1** ([critic-r1](m04/door/critic-r1.md), captures [r1](m04/door/r1/)): Pass after fixes. Must:
  - the chains didn't bind the leaves;
  - unlit medallions were unreadable;
  - the guardians read as steles;
  - the cage sank through brick;
  - the fall was a pale pillar from nowhere.
  
  All were fixed, along with these Should items:
  - medallions in lock order;
  - framed medallions;
  - the cage dome;
  - the dais face and candle stands.
- **Round 2** ([critic-r2](m04/door/critic-r2.md), captures [r2](m04/door/r2/)): Pass after fixes. The chains, medallions and cage were fixed. Two Musts were left:
  - the fall still read as a pillar;
  - the guardian heads read as box helms.

  Fixed after it: pointed hoods with an arched face shadow, a lavender rim toward the Door, closed medallion rings, heaped fallen chains, and swag chains hung in view.
- **Round 3** ([critic-r3](m04/door/critic-r3.md), captures [r3](m04/door/r3/)): Pass after fixes. The guardians and medallions are fixed. One Must was left: the fall still read as a fluted column. It is now its own sheet (`sheetFall` in `hub-backdrop.js`):
  - it leaves a notched channel lip with a curl;
  - it widens about 1 px every 30 px;
  - its edges wobble row by row;
  - its four streak columns are staggered;
  - mist breaks over the deck.

  Two Shoulds were also fixed:
  - The stray note-shaped mark over the facade was a foreground hanging strand. The Door hall now has none.
  - The fallen-chain heaps are four courses (8 px) high.

  Final captures: [r4](m04/door/r4/), checked by the builder.

## Left as they are

- **The tree** in the far backdrop is a dark mass. It is one of the shared backdrop trees.
- **The door-read panel** covers the top medallions while the Door is read. It is the standard talk panel.
- **door-pending** shows Wrath's medallion lit while his lock still holds. This is by design, because the lock breaks at the Door in 4.3.

## Builder's choices for the owner

- **The hall is two screens wide** (approved with 4.1): the cage and the bridge on the first screen, the stair and the Door on the second.
- **The Ring is on the Door alone.** The owner asked for it to be taken out of the crossing (see Owner fixes). Breaking each lock at the Door after a claim is 4.3. Until then, a claim's lock break plays in the crossing with no Ring to show it: the lock still breaks in the save, and the Door shows it broken.
- **The Door is read with Up** at its seam, like the stations, rather than by a prompt on approach.
- **The hall shares the Undercroft's ambient bed** (quieter, at 0.75) until the Door gets its own music.
- **The hall is a checkpoint room:** arriving by lift saves there, so a reload never strands the Vessel in the shaft.
- **Lift timings:** 60 ticks to leave and 84 to arrive (2.4 s in all). The gate takes 12 ticks and the veil 24. Up starts it, and nothing else does.
- **The stair** is walked as a slope (house rule), so at 1× it reads close to a ramp.

## Owner fixes (2026-12-07)

- **The Door hall's far layer was floating.** The chapel, the tree and the rubble stood behind the bridge with only mist under them down to the river. They now stand on a rock bank that runs into the river. The bank's ends step down in small ledges, and a broken lighter lip marks the waterline.
- **The Ring is gone from the crossing.** The Narthex crossing keeps its font, statue, fence and great window, and casts no socket lights. The verifier now checks that the crossing's lights do not change with the Relics.
- **Critic check:** Pass ([critic-fix1](m04/door/critic-fix1.md), captures [fix1](m04/door/fix1/)). Two of its Shoulds were applied: the bank's ledges and its waterline lip. The third, the fence posts, was checked against the code: they were already evenly spaced every 37 px, so nothing was changed.

## Owner approval (2026-12-07)

The owner approved 4.2 as reviewed, with the owner fixes and the builder's choices. 4.3 waits for the owner.
