# Review: Aurelia's attacks (2026-12-12)

Built by Claude on `v2/astra-aurelia` (`68d5b5f`). **Not merged**; it waits for the owner to play it. Pictures are on that branch in `docs/reviews/m04/spire/aurelia/stage3/`. The effects are in `aurelia-fx.js`.

## The two colours

Calm white is the ledge she invites the Vessel to climb. Copper is stone about to hurt, or hurting. Dust and cream are harmless aftermath.

| Attack | Warning | Strike | After |
|---|---|---|---|
| Wingbeat | Wings gather, dust creeps in along the lane | The downbeat rolls a low gust out | Dust spreads, loose feathers fall |
| Hymn | White rings leave the bell and light the named ledge; the old stone trembles in steps | The stone rings: sound swells out of it | Grit and dust. If answered, the rings break and fall |
| Dive | Her shadow narrows on the stone, dust pressed outward | A fold and a fall, the bell's mouth hot | The bell plants, with a shock, dust and chips |
| Bell Reply | Half the ledge trembles, staff raised | The bell comes down on that half and jets fan out | Dust on the struck half |
| Descent | The vault and both top ledges shake out dust | The roof sounds while she flies under it | Grit falls from the roof |

Struck ledges and the roof beam move, and the great bell swings. At half health she folds over, then opens as her ring of light bursts.

## Checked

- Full verifier: exit 0.
- **New proof:** through whole fights, and for every attack, danger colours appear only while something can hurt, never leave the damage box, and reach all four of its sides. In the Dive and Descent the drawn bell stays within 7 px of its damage. Before this step it was drawn well ahead of it.
- Drawing her and her effects takes about 1 ms a frame on this machine's CPU, measured outside the browser. Frame time in the browser is not measured.

## Critics

**Round 1** found five Musts: the sounding stone was still a box of lines, two attacks vanished in one frame, a stray hot square, no staff strike on the top ledge, and a Dive warning like a targeting reticle. **Round 2** (a fresh critic) passed three, found the box and the square only partly fixed, and added two: ruled lines at the Descent's end, and a dark blot from a light that dimmed the Vessel's own. All are fixed, with most of the lesser findings. The last fixes were checked on film by the builder; no critic has seen them.

## Open

- Her sounds are still simple stand-ins (4.5f).

## Length, tuned after approval (2026-12-12)

The owner approved the fight. Her health went from 840 to **1080** (`6c553d1`); attacks, timings and openings are unchanged. Seconds, from waking her to her fall, with no Ward lost:

| Scripted player | 840 | 1080 |
|---|---|---|
| Practised: reacts late, two cuts an opening at most, misses about one in seven | 82 | **107** (98 to 116) |
| Cautious: one cut an opening | 111 | 142 |
| Perfect recovery cuts | 50 | 62 |
| Perfect and greedy: cuts through her warnings too | 29 | 37 |

The design asks for 100 to 115 seconds. The verifier now holds the practised player to that. These are scripts, not people: the owner's own time is the real check. Trading blows still loses, with her at 660 or more.
