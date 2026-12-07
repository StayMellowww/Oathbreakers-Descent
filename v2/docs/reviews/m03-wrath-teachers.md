# Milestone 3.5 · The Wrath wing teachers

Step 3.5 of [M3-BUILD](../design/M3-BUILD.md): the Slag Warden, the slag cart, chain drips and the rest station, each teaching a move Malakor asks for in 3.6 ([BOSSES](../design/BOSSES.md) lead-up table).

## What was built

| Teacher | Where | Teaches | Numbers |
| --- | --- | --- | --- |
| **Slag Warden** (`warden` kind in `src/game/actors.js`) | Furnace Walk quarry floor (patrol x 250–450, feet 288); Offering Floor terrace (patrol 450–560, feet 256) | Jump a low sweep: the Chain-Sweep in miniature | 20×28 px, 4 Oathblade hits, contact costs a Ward. It senses the Vessel on its floor up to 104 px in front, holds its ground, then tells for 30 ticks (rake reared above the hood, teeth going white-hot). The rake head runs along the floor at 6 px a tick, 8 px tall, up to 84 px, stopping at walls and the floor's end. The rake comes back harmlessly, then 48 ticks bent over it (the punish) and a 24-tick cooldown. Turns slowly (24 ticks) when the Vessel is behind it. |
| **Slag cart** (`src/game/hazards.js`) | Furnace Walk rail floor, between the furnace mass and the east terrace | Pogo over a low runner: the Brand Charge in miniature | 40×36 px, 1 px a tick, shuttling between bumpers (body x 588–800). Its heap's crown is a pogo anchor (a hazard, so allowed on the required route). Touching it costs a Ward that no guard blocks. |
| **Chain drips** (`hazards.js`) | Slag Stairs landing (x 236, 284) and foot floor (x 488, 548), half a period apart | Watch the ceiling: the phase-two rain in miniature | Every 150 ticks: a teardrop forms on the hook for 44 ticks while its floor mark pulses (the tell), falls (33–39 ticks) and splashes for 10 ticks, 16 px wide. |
| **Rest station** (`Practice.rest`, `room.rest`) | Offering Floor, the shrine by the west door (x 100, feet 312) | Rest, then breath | Up at the shrine: full Wards, the regular enemies come back (WORLD), a 48-tick kneel while the candle flares, and in the story the station becomes the checkpoint and the record is saved. An Up chevron shows over the shrine when the Vessel stands at it. Arrival in a Narthex room is still a checkpoint until the Narthex rework. |

Hazards live in room data (`hazards` in `rooms.js`) and are rebuilt with the room, so they start over on every entry. Wardens are actors with stable ids and patrol limits.

## Proof

Run by the verifier (`tools/verify-rooms.mjs`):

- **The route, live** (`wrathRoute`): the zero-Relic route both ways now runs with every teacher active and asserts no Ward is lost at any of its 57 checkpoints. On the way it duels the floor Warden (jumping its sweep, striking in the punish), pogoes over the cart, waits out the drips (crossing each column right after a splash), rests at the station, duels the terrace Warden, and on the way back pogoes the cart again and duels the floor Warden, which the rest brought back.
- **Each teacher replayed** (`wrathTeachers`):
  - Placement: each Warden's patrol plus its rake's reach stays clear of door arrivals, the rest station and named climb tops on its floor; the cart's body stays clear of the climb start under the furnace mass and the terrace jump.
  - Warden: the full 30-tick tell comes before the sweep; a Vessel standing in front is hit; a jump as the tell ends clears it; the punish lasts at least 40 ticks.
  - Respawn: a slain Warden stays down through doors for the rest of the life; resting brings it back; dying brings it back.
  - Rest: Wards restored, the station saved as the checkpoint, death returns the Vessel to it.
  - Cart: standing on the rail costs a Ward; the pogo crosses without one.
  - Drips: every drop forms on its hook for 44 ticks first; a Vessel on the mark is hit.

Sounds for the tell, sweep, cart and drips are emitted as cues (`warden-tell`, `warden-sweep`, `cart-bump`, `drip`, `rest`) and get their sounds in 3.9.

## Art

Drawn in `src/game/quarry-art.js` from the locked study: the Warden as a 22×30 pixel sprite (hunched hood, iron cage over a lit slit with two bars, broad riveted pauldrons, indigo iron coat, long rust apron, a pale rim light) with its haft, chain and flat toothed rake head drawn per beat; the cart as a riveted tub on two wheels heaped with glowing slag; drips as a chain, hook, swelling teardrop, falling drop and splash over a scorched mark. Lights: the cart's heap, the forming and falling drops and the splash, the tell's white-hot rake head, and the shrine's flare when resting.

Captures: `docs/reviews/m03/teachers/r1/` (first pass), `r2/`, `r3/`. New capture stages: `wrath-warden-*`, `wrath-terrace-warden`, `wrath-cart`, `wrath-drip-*`, `wrath-foot-drips`, `wrath-rest`, `wrath-rest-zero` in `tools/capture.mjs`.

## Critic rounds

- **Round 1** (builder): the Warden read as a dark block in the dim hall and the drips were too small. Redrawn as a sprite with a rim light; drips, marks and splash enlarged.
- **Round 2** ([critic-r2](m03/teachers/critic-r2.md)): cart and rest station pass. Must-fixes: a bigger tell (rake above the hood) and a distinct recover pose, a real barred slit, rim light for the dark terrace, drip warnings that outshine the decorative cracks, and a stray pixel in the shared Up chevron. All applied in round 3.
- **Round 3** ([critic-r3](m03/teachers/critic-r3.md)): all must-fixes landed, no new ones. **Ready for owner review.** Nice-to-haves left: dim the slit during the punish, centre the drop's body, sink the marks into the floor top, the pauldrons, clearer sweep chain links and a flatter cart heap top.

## Changed after the owner's playtest (2026-12-06)

- **The Warden's weapon** is no longer a rake (owner): it is a short haft with a heavy chain and a spiked slag-iron weight, whirled overhead in the tell and flung rolling along the floor in the sweep. The behaviour and every number above are unchanged.
- **The rest station** is now a shrine with a cross and votive candles. Reaching it kindles it, which makes it the checkpoint and saves without resting; practice keeps its own lit shrine. Resting works as before.

Details and proof: [the 3.6 review](m03-malakor.md#owner-playtest-fixes-2026-12-06).
