# Brief: build Aurelia's fight (4.5d, stage 1: how it plays)

The owner approved your design. Build it. You are working in a separate copy of the project, on its own branch. Another builder reviews your work, tries to break the fight and merges it only after the owner has played it.

## Read first

1. `AGENTS.md`, then `v2/STATUS.md`. Skip AGENTS steps meant for the whole project team: do not edit `STATUS.md`, `CHANGELOG.md`, `AURELIA.md` or anything in `docs/reviews/`. The reviewer does that.
2. `v2/docs/design/AURELIA.md`. **The "Approved corrections" at the top override the text below them.** Read `v2/docs/reviews/m04-aurelia-design-2.md` for why.
3. `v2/src/game/malakor.js`, `v2/src/game/actors.js`, `v2/src/game/practice.js`, `v2/tools/malakor-routes.mjs`: how the first boss is built, wired and proved. Follow that pattern.
4. `v2/src/game/spire-actors.js` and `v2/tools/spire-routes.mjs`: the Spire's enemies, the wing's route and its proofs.
5. `v2/src/engine/physics.js`, `v2/src/game/player.js`, `v2/src/game/rooms.js` (`spire-trial`), `v2/src/main.js` (`bossFrame`, the scene music line).

## Build

- **The fight**, in a new `v2/src/game/aurelia.js`, as an actor kind like Malakor: reveal, sealing the door, both phases, every move in the design, the claim on a named corbel, stagger, the phase beat, HP, the defeat kneel and her line. All numbers in one exported table, so they can be tuned.
- **The room:** place her in `spire-trial`, and add the four missing climb records. No grid change.
- **A stand-in drawing**, in `v2/src/game/aurelia-art.js`: plain flat shapes, no detail. It must show exactly what matters for play: her real body, which way she faces, each tell as a different pose, the corbel she names, which half of a ledge Bell Reply will hit, and every damaging area while it is live and only where it is live. Her detailed art is a later stage. Keep all drawing in this file so it can be replaced whole.
- **The boss frame** (name card, bar, last line) for her. Make the existing code serve both Keepers instead of copying it.
- **Sound cues:** emit a named cue for every tell, strike, claim, silence, phase beat, stagger, seal and defeat, each with a short procedural voice in `audio.js` like the existing ones. The Hymn's held voice must stop the instant she is interrupted. No recordings, no music file.
- **The proofs:** a new `v2/tools/aurelia-routes.mjs`, run by `verify-rooms.mjs`, covering the traces in the design. At least: the seal by each way in; the standing-place sweep in both phases; every claim on both walls with and without Wings; each move hurting a Vessel that stands in it, and its answer and punish costing nothing; the Descent from the worst corner; a full clear from the door with recovery cuts only and one by pursuit, each with zero Relics and zero Wards lost, then with Wings worn; thresholds during every state; defeat clearing every hazard on that tick; retry from the shrine.
- **The existing route:** `spireRoute` walks through the belfry. Make it fight her, or cross the room both with her alive and with her fallen. Do not weaken or delete any existing check to make it pass. If one has to change, say which and why in your final message.

## Rules

- Change only files under `v2/src`, `v2/tools`. Keep the change as small as the job allows; do not refactor what you do not need to touch. Match the style of the files around you.
- No new dependencies. No network. Do not commit, switch branches or change git configuration: leave your work uncommitted.
- Out of scope: the altar, the claim and her Remembrance (4.5e), recorded sound and music (4.5f), detailed art. Beating her must leave the story in a safe state without them: the door opens, nothing is half-claimed, and the room can be left and entered again.
- The stripped player must always be able to win, and can never be trapped.
- If the design cannot work as written, make the smallest change that keeps its intent and report it. Do not quietly drop a requirement.
- The fight must be deterministic.
- Run `node v2/tools/verify-rooms.mjs` until it exits 0. A test that cannot fail is worthless: for your main proofs, break the behaviour briefly, see the proof fail, and put it back.

## Final message

Plain and short: what you built, by file; every number or rule that differs from the design and why; every existing check you changed; what you did not finish or could not prove; the measured length of the clears in seconds, hits per move, and how often each move was used; and the last line of the verifier's output with its exit code.
