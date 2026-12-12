# Brief: design Aurelia, the Keeper of Pride (4.5d, design only)

You are the boss designer for Oathbreaker's Descent V2, an original gothic pixel-art metroidvania in vanilla JavaScript. Design one boss fight. The owner reviews the design before anyone builds it.

This is a read-only job. Do not edit files, install anything, use the network or generate images. Another builder is changing the Spire rooms in this folder while you read, so expect uncommitted work there. Your final message must be the complete design document in Markdown, and nothing else: no preamble and no closing notes.

## Read first

1. `AGENTS.md`: project rules, above all the anti-softlock rule and the fixed camera.
2. `v2/docs/design/BOSSES.md`: sections 1-4 are the formula; section 5 (Malakor, approved) is the format and level of detail to match; section 6 holds Aurelia's two-sentence seed.
3. `v2/docs/design/STORY.md` (Aurelia, Vespera, Ansel, Pride, the dialogue rules) and `WORLD.md` (wing 1).
4. `v2/refs/locked/README.md`, "Gilded Spire lock notes", with the attached images: her turnaround, her tell poses (pose guide only) and the trial room.
5. `src/game/bosses/aurelia.js`, her V1 fight. Use it for who she was; V2 bosses are redesigned, not ported.
6. `v2/src/engine/physics.js` (`MOVE`), and the player's weapon, pogo and wall-jump code, for the real numbers.
7. `v2/src/game/malakor.js` and `v2/tools/malakor-routes.mjs`: how a boss is structured and proved.
8. The arena: the spire trial grid in `v2/tools/spire-grids.mjs` and its room entry in `v2/src/game/rooms.js`.

## Fixed constraints

- An aerial fight in a vertical belfry, reached by wall jumps. This is the owner's direction.
- The room is one screen, 640x360, with a fixed camera. You may propose ledge changes: say exactly which and why.
- The fight must be winnable with zero Relics, zero Soul and the Oathblade: base jump, wall jump, pogo, and a dash with no invulnerability. The Vessel never has the double jump here.
- She is always hittable when a blade reaches her. An airborne boss must not become one the player waits for: every move must say how the Vessel reaches her, and a patient player and an aggressive player must both have something to do.
- Every move has one tell (pose first, then sound), one answer and one punish. Tells are at least 18 ticks close up and 30 or more for big moves. The simulation runs at 60 ticks a second.
- One signature gimmick that only she has. It must not repeat Malakor's wall-stun charge or use up the ideas reserved for the other Keepers in section 6.
- Pride is the Sin. The fight should make the player feel it through play, not only through art.
- Her halo is a cracked white ring of light. Weapon damage is fixed (the Oathblade does 20), and later bosses take longer than Malakor's 26 hits.
- She ends by kneeling, not dying. Her last line is short, plain and written without quotation marks.
- Original work only: no characters, move lists, names or arenas from other games.

## The document must contain

1. Who she is in the fight, and how Pride shows in play.
2. Three candidate gimmicks in two or three sentences each, then the one you choose and why.
3. The arena: layout in pixels, what each ledge and wall is for, and any grid change.
4. Her body: hitbox sizes standing, flying and diving; how she moves through the air; the ways past her.
5. Phase one and phase two move tables in Malakor's format (when, tell, active, answer, punish), with sizes in pixels and times in ticks.
6. The opener, the move-choice rules, and the phase beat.
7. HP, stagger, number of hits and expected length, with the arithmetic shown.
8. A reach check: for every move, the numbers from `MOVE` that show the zero-Relic answer and punish both work. Mark anything you could not confirm as a first number for the verifier to prove.
9. The lead-up: what the Choir Sentinel, the Bell Moth and each Spire room teach, mapped to her moves.
10. The reveal and the end beat.
11. The verifier traces the builder must write.
12. Risks, and the decisions only the owner can make, each with your recommendation.

Write plainly, in short sentences and tables. Where project documents conflict, say so instead of choosing silently.
