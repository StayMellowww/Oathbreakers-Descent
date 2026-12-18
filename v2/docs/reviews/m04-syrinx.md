# Milestone 4.8d · Syrinx, the Silver Shadow

**Approved by the owner (2026-12-18)**, with the slip, HP 940 and the slower never-breaking fight.

Built from the approved design ([SYRINX](../design/SYRINX.md)) and her lock (`refs/locked/syrinx-turn.png`), drawn in code. V1 numbers: [baseline](baselines/syrinx-v1.md).

Her behaviour is in `src/game/syrinx.js`, her art in `src/game/syrinx-art.js`, and the hall's share of the fight in `gardens-art.js`. Her proof is `tools/syrinx-routes.mjs`, run by `tools/verify-rooms.mjs`.

## Changed from the design

| What | Design | Built | Why |
| --- | --- | --- | --- |
| HP | 1000 | **940** (47 hits) | A practised clear averaged 112 s at 1000 |
| Silver Thrust's range | 50–170 px | 34–190 px | Overlaps Turning Blades and the vault, so some move fits at every distance |
| **The slip** (new) | none | With a Vessel over her head for 6 ticks she slides out from under it, unhurt and harmless (16 ticks) | The critic beat her in about 31 s by pogoing on her head without pause. Nothing she had reached up there |
| The echo near a wall | always | None when the lunge is too short to leave it any ground | It ran forward of its own drawn line |
| The last glass | one of the hall's mirrors | A pane her own shards stand up in front of her, wherever she falls | By then the great mirror has burst |
| Half HP | strikes the mirror | Crosses to its foot first, then strikes | She could be at the far wall |

The theme and the phase-two lift wait for 4.8f with the other recorded sound. Her cues are procedural until then.

## Proof

`tools/verify-rooms.mjs` runs all of it with the real controller, zero Relics and the Oathblade.

- **Avoidance:** a minute in each phase with no Ward lost. Every move is answered from 571 combinations of move, her place and the Vessel's, backs to the wall and both ledges included.
- **Both ways to win, no Ward lost:** one breaks 21 reflections; one breaks none, through a full crowd of three and 27 strikes.
- **Reflections:**
  - Each retraces 120 ticks of the Vessel's path to the pixel. Its body is harmless, a blade rings off it, and a pogo breaks it.
  - Reflections of six different paths, ledges included, are broken unhurt. Two of them wait on a ledge and are answered from that ledge.
  - Every swing shows its whole 20-tick glint. The later cuts of a copied combo are warned of by the first.
  - Her blade and theirs are never out within 17 ticks of each other. The design says 20; a swing already out is finished first.
- **Echo:** 158 runs, every 10 px of floor both ways, all inside the drawn line and short of her.
- **Riding her head** is worth one hit. Without the slip it was worth 24.
- **She always acts:** never more than 251 ticks without a move.
- **Her fall:** killed in eight states and places, she comes down whole to the floor, never through a ledge.
- **The Gardens route** fights her to her fall with no Ward lost (86.8 s), climbs both ledges and leaves. On the way back she is spent.

| Move | Tell | Punish |
| --- | --- | --- |
| Silver Thrust | 28 | 40, then 32 in phase two |
| Crescent Vault | 36 | 48 |
| Turning Blades | 22 | 25, then 20 in phase two |
| Through the Glass | 20 + 44 | 60 |

**Length.** A practised clear averages **102.3 s** over eight seeds (86.0–123.1), against a target of 95–115. Three of the eight fall outside it. These runs break reflections, as the fight teaches.

Breaking none averages **147 s** over five seeds. Both kinds of run need the same 47 hits and land about as many per opening. With a crowd standing, about half of her openings can't be taken safely, against about 40% when they are broken. That is the cost the design asks for; the proof fails if it passes 165 s.

**Speed.** 600 frames of phase two with three reflections: no frame of 25 ms or more, CPU p99 4.6 ms, GPU p99 9.7 ms. The hall: none, 4.0 and 9.8 ms.

## Critic rounds

**Round 1: not ready.** Five blockers, all real and all fixed:
1. Riding her head beat the fight. She now slips; one ride is worth one hit.
2. The burst ended with an unannounced body hit. A Vessel inside her is now set outside.
3. The echo ran the wrong way near a wall, outside its drawn line.
4. A reflection held during its glint could strike as little as 3 ticks after it was let go. It now owes the whole 20 ticks again.
5. The end scene was missing.

My proof had passed with all five in it. The first four now have checks that were seen to fail with the fix taken out. The end scene is judged from its captures. The art was redrawn in the same pass: cape, braid, shards, mask, both blades of the spear, the flinch, the blades' tell and spin, and the reflections' hood and eye. The reveal now shows the Vessel's own reflection first.

**Round 2: pass, no open Must.** All five are closed, checked with the critic's own simulations. Fixed since:
- The never-breaking pace is explained above, measured on more seeds and given a limit.
- The crowd capture shows all three reflections, and a swinging one keeps a dark body inside a single rim.
- Killed on a ledge, she slides off its lip before she falls. Her ordinary drop from a ledge clipped the stone too, and is fixed the same way.
- The last glass rises with a ragged head.

No critic has seen these last fixes.

**Left as they are:**
- The reflections stand still for more than half of the fight, because the design holds them around her own blade.
- A Vessel camped on a ledge in phase one sees only vaults.
- On a return visit she kneels in the middle of the hall, wherever she fell.

[Round 1 notes](m04/gardens/syrinx/critic-r1.md) · [Round 2 notes](m04/gardens/syrinx/critic-r2.md)

## Captures

[Round 1](m04/gardens/syrinx/round-1/sheet.png) ([close](m04/gardens/syrinx/round-1/close.png)) · [Round 2](m04/gardens/syrinx/round-2/sheet.png) ([close](m04/gardens/syrinx/round-2/close.png)) · [Final](m04/gardens/syrinx/round-3/sheet.png) ([close](m04/gardens/syrinx/round-3/close.png))

## Not in this step

Her claim, Envy's altar, the C6 page and the Mirage Twin-Spear are 4.8e. The broken spear lies on the floor for it.
