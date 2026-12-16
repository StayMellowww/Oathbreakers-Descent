# Milestone 4.6d · Midas-Vane, the Blood-Auditor

Step 4.6d of [M4-BUILD](../design/M4-BUILD.md) builds the Vault's wing boss to the design the owner approved on 2026-12-16 ([MIDAS](../design/MIDAS.md)). He is drawn from his lock, `refs/locked/midas-turn.png`. His altar, claim and Remembrance belong to 4.6e, and his recordings and theme to 4.6f.

## What was built

He waits at his scales with his back to the door. When the Vessel steps down into the Hoard Chamber, the seal drops, he turns, and four coins scatter. Every blow that lands knocks a coin from his robe (two in phase two). Those coins lie harmless on the floor until his Collection calls them home along it.

| Move | Tell (ticks) | Answer | Punish (ticks) |
| --- | --- | --- | --- |
| Ledger Slam | Ledger raised overhead, chain rattle (32) | Step back out of its 56 px reach | 29–44, ledger stuck in the floor |
| Weighing | Leans back and grips the beam; near pan lifted to the shoulder (30) | Jump the pan of heaped coin as it sweeps the floor | 20–30 |
| Audit | Writes; a gold mark at the Vessel's feet (36) | Leave the mark; run under his hem (40 px up) as he glides | 48, kneeling on the stamp |
| Collection | Book opened high; every coin rattles and rises (36) | Jump the coins as they roll home, or stand on a ledge | 46–78, the count kneel: 30 + 4 a coin |
| Back Tally | Glint behind him (18) | Don't stand behind him | 16–24 |
| Dividend (phase two) | Book at the chest, other arm flung wide, yoke raised; the three shafts brighten, edged (42) | Leave the shafts | 20 |

- **Phase two, "Insolvent"**, begins at half HP. The placket bursts (eight coins), the chain drops, Dividend joins, the Audit comes twice, and the pause between moves shortens to 20 ticks.
- **The stagger.** Five hits within two seconds make him kneel for 70 ticks.
- **The rise.** From every kneel he rises over 12 ticks, and his body is harmless while he does. A Vessel still inside him when he stands is pushed out onto the open walk, unhurt.
- **When he falls**, he kneels with the ledger held out and the door unseals.
- **Health.** 800 HP and a 30-tick pause between moves, against the design's 720. The reason is under [Builder's changes](../design/MIDAS.md#builders-changes-46d).

**Where things live.**
- Behaviour: `src/game/midas.js`.
- Art: `src/game/midas-art.js`, which draws him, the Audit mark, the stamp, the tally, the Dividend, and the coins in flight, rattling, rolling and at rest.
- Wiring: the `midas` kind in `actors.js`, in `rooms.js` (Hoard Chamber), and in `quarry-art.js`.
- Sounds: 17 procedural cues in `audio.js` (`midas-*`).
- Capture stages: `midas:` in `tools/verification.js`, with 19 scenes in `tools/capture.mjs`.

## Proof

`tools/midas-routes.mjs` (`midasChecks`) runs inside `tools/verify-rooms.mjs`. Every check uses the base kit at zero Relics. "Bot" below means a lookahead bot: before each move it simulates the options ahead and picks one that is safe.

- **Avoidance.** The bot gets through 30 moves of phase one and 20 of phase two, Dividend included, without losing a Ward. The Back Tally was staged in both phases.
- **Win.** The bot wins in 40 hits, with 1 stagger and no Ward lost.
- **Pace.** A practised clear takes a mean of 95.5 s (range 72.1–113.5 s over eight seeds; the target is 95–110). The practised script reacts late, makes at most two cuts an opening, and lets about one opening in seven go.
- **Coins.** A full Collection of 16 coins is cleared from 75 floor spots and from both ledges. All 864 knocked coins come to rest on the open walk, clear of the Vessel and the shafts.
- **The rise.** It is checked in 9 cases: from the count, the stamp and the stagger, with the Vessel 1, 14 and 30 px over him. No case strikes the Vessel. He rises over at least 12 ticks, never more than 4 px a tick.
- **The push-out.** At both edges of the walk and in the middle, a Vessel inside him as he stands is pushed onto the open floor and walks away unhurt.
- **The burst.** It waits until the count is done.
- **Tells and windows.** Every move's tell, active and punish windows are traced (`traceMoves`).
- **Route.** The Vault route now fights him to his kneel with the bot (2,804 ticks, 22 moves, 1 stagger, no Ward lost). It then walks the chamber past him.
- **Sound.** Every cue he emits has a voice.

## Critic rounds

| Round | Verdict | Fixed |
| --- | --- | --- |
| [1](m04/vault/midas/critic-1.md) | Pass with fixes. **Must:** he stood up from a kneel in one tick and struck a pogoing Vessel with no tell. | A 12-tick rise. The burst waits for the kneel to end. The pan is drawn heaped to its 12 px box. A weigh tell of its own. The mask's glow is gone and the eye cuts are 2 px. The hem is flared, the capelet tiered, and the robe has fold columns. The crown is sunk into the hood with splayed tines. Coins are bigger with dark outlines. The Dividend's hurting width is edged. The coin-rest search now keeps every rule. The stagger kneel has its own pose. The phase-two Back Tally sweeps the book. The design's slam text is corrected. |
| [2](m04/vault/midas/critic-2.md) | Pass with fixes; round 1's Must confirmed fixed. | The Dividend tell is no longer overhead. The rise no longer holds while the Vessel is over him (pogoing could keep him kneeling, and the practised clear fell to 63 s); it is harmless instead. The stale comment is fixed. |
| [3](m04/vault/midas/critic-3.md) | Pass with fixes. **Must:** at the edge of the walk, the push-out wedged the Vessel into a coin mound. | Push only to a side that stays on the open walk, moving only the body's x. Proved at both edges. Round 3 did not see this fix. |

**Left for later.**
- The rise has no pose of its own (hands pushing on the knees).
- His mantle could carry more coin studs and shoulder roundness (round 2, N5).
- For his 12-tick rise he can be struck while he is harmless to touch, about two swings. This is accepted.

## Captures

All are in [`m04/vault/midas/`](m04/vault/midas/):
- `sheet.png`: all 19 scenes at 1×, in this order: dormant, reveal, idle, slam tell, slam, weigh tell, weigh, audit tell, glide, stamp, collect tell, collect, count, tally, burst, dividend tell, dividend, kneel, defeated.
- `tells-zoom.png`: idle and five tells or kneels at 3×.
- 2× frames of ten scenes.
