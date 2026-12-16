# Milestone 4.6c · The Vault of Gilded Sorrow's enemies

Step 4.6c of [M4-BUILD](../design/M4-BUILD.md) covers the wing's two regular enemies. Both are drawn from their locks, `refs/locked/vault-bailiff.png` and `vault-scarab.png`.

## What was built

| Enemy | Where | Tell | Answer | Numbers |
| --- | --- | --- | --- | --- |
| **Brass Bailiff** (`bailiff`) | Counting Hall floor, patrol x 480–660 | Heaves its flail overhead for 44 ticks, with a glint and a gold flare near the end | Strike its back, or back off, then strike while the flail is in the floor | 5 hits. Lurches 12 px, then the flail lands up to 56 px past the shield, 26 px high. The flail stays in the floor 52 ticks, then the Bailiff rises for 14. |
| **Coin Scarab** (`scarab`) | Hoard Descent foot, side landing, x 40–200 | Rears on its back legs with its shell parted, 30 ticks | Jump the roll, then strike while it lies on its back | 2 hits. Rolls 80 px at 4.5 px a tick and stops at the landing's edge. Lies on its back 60 ticks; while there it is harmless to touch. |

**The shield.** While the Bailiff is on guard or in its tell, the shield faces the Vessel and turns weapon slashes and techniques. A blocked blow rings, pushes the Vessel back and plays the `shield` cue. Three things get past it:
- the Bailiff's back, which is always open;
- the Chain-Whip, which pierces the shield;
- Soul arts and miracles, which pass by design (`strikeTarget` in `weapons.js`).

**Where things live.**
- Behaviour: `src/game/vault-actors.js`.
- Art: `src/game/vault-actors-art.js`, including the small lights that keep both enemies readable in the dark rooms.
- Placement: `rooms.js`.
- Sounds: `bailiff-tell`, `bailiff-slam`, `shield`, `scarab-tell`, `scarab-roll` and `scarab-skid` have procedural voices. Recordings belong to 4.6f.

To fit the larger Scarab, the coin heap on the landing was made smaller.

## Proof

`tools/verify-rooms.mjs` runs all of these.

**The route** (`vaultRoute`). At zero Relics, the route fells the Bailiff on the way in, the Scarab on the landing, and the Bailiff again on the way out after a rest. No Ward is lost (49 checkpoints).

**Bailiff** (`vaultEnemies`):
- Its reach (x 403–737) stays clear of the doors and the dais climb.
- The whole tell comes before the slam.
- Standing still costs a Ward. Wherever it raises the flail at a Vessel standing still (31 starts), the flail lands.
- A Vessel that backs away 8 ticks into the tell is clear from every gap between 14 and 74 px.
- A strike from the front rings off the shield, a strike from behind lands, and the Chain-Whip pierces it.
- Its duel costs no Ward.

**Scarab** (`vaultEnemies`):
- The whole tell comes before the roll.
- Standing in its path costs a Ward. Wherever it rears at a Vessel standing still (33 starts), the roll reaches it.
- It never leaves its landing, from 45 starting cases.
- It is harmless on its back. A Vessel standing on it through the rest of the skid and the righting takes nothing, because it stays on its back until the Vessel steps off.
- Its duel costs no Ward.

Respawning on a rest or a death is the shared rule for regular enemies, already proved on the Warden and the Spire's pair. On the route, the Bailiff walks its beat again after the shrine rest and is felled a second time.

## Critic rounds

- **Round 1** ([critic-r1](m04/vault/enemies/critic-r1.md)): pass with fixes. Fixed:
  - Must: the Scarab's shell floated during its tell.
  - Must: on its back, the shell was not drawn upside down.
  - A hit with no tell when the Scarab righted itself under the Vessel.
  - The flail could hurt before the ball reached the floor.
  - No proof that a Vessel could back out of the flail. The tell went from 36 to 44 ticks.
  - A silent block for techniques.
  - The helm read as an anvil.
  - The roll looked the same as the walk.
- **Round 2** ([critic-r2](m04/vault/enemies/critic-r2.md)): pass with fixes. Fixed:
  - Must: a Scarab held on its back was drawn climbing into the air.
  - The shell's split was too small to read.
  - The helm was all brass; it is now an iron bucket with a brass rim and slot lip.
  - One tick where the shield was drawn but did not block.
  - The skid capture was re-shot.
- **Round 3** ([critic-r3](m04/vault/enemies/critic-r3.md)): pass with fixes and no Must. Its Should is fixed: a Scarab pinned on its back hung 6 px above the floor. It now rocks on the floor until the Vessel steps off, then flips over 12 ticks. No critic has seen this last fix; the builder and the verifier checked it.

Captures: [sheet](m04/vault/enemies/sheet.png) and `m04/vault/enemies/captures/` (eight scenes at 1× and 2×).

## Left as is

- The Scarab's flip onto its feet is a 6 px rise and then a pop, with no mid-flip frame (round 2 and round 3, Could).
- On guard, the Bailiff's helm is small at 1×, and the table behind it busies the frame (round 3, Could).
- Like the Spire's Sentinel, the Bailiff also loses to walking away. Its tell is long enough to back out from point-blank, which is proved.
