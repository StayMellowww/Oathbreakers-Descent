# Brief 2: revise Aurelia's fight (4.5d, design only)

You wrote the first design, `v2/docs/design/AURELIA.md`. The owner has read it and wants a second draft. Revise it. Keep what works; change what this brief and the review ask for, and anything else those changes disturb.

This is a read-only job. Do not edit files, install anything, use the network or generate images. Your final message must be the complete second draft in Markdown and nothing else: no preamble and no closing notes. It replaces the first draft, so it must stand alone.

## Read first

1. `v2/docs/design/AURELIA.md` (your draft) and `v2/docs/reviews/m04-aurelia-design.md` (the review).
2. `v2/docs/design/briefs/aurelia-design.md`: the first brief. Its constraints and its list of required contents still hold, except where this brief changes them.
3. The rules and formula it names: `AGENTS.md`, `v2/docs/design/BOSSES.md`, and the attached lock images.
4. The real numbers: `v2/src/engine/physics.js`, `v2/src/game/player.js`, the weapon code, and the double jump as the Wings give it.
5. The arena: `v2/tools/spire-grids.mjs`, and `spire-trial` in `v2/src/game/rooms.js`.
6. New since your draft: the Spire's two enemies are built and approved. `v2/src/game/spire-actors.js`, `v2/docs/reviews/m04-spire-teachers.md`. Map your lead-up table to what they really teach.
7. `v2/src/game/malakor.js` and `v2/tools/malakor-routes.mjs`: how a fight is started, sealed and proved.

## Decided by the owner

- **The highest voice stays** as her one gimmick.
- **The fight must work with or without the Wings of Pride** (the double jump). The player chooses which Relic to give at each arch, and keeps that choice. Do not gate her fight on the Wings, do not switch the double jump off inside the arena, and do not add a progression rule. This overrides the first brief's line that the Vessel never has the double jump here.

## Must solve

1. **No safe spot.** In the first draft, a Vessel 32 px from the wall avoids both the Dive and the Hymn and can still cut her robe, so a patient player never climbs. Every place a player can stand, on the floor and on every ledge, must be threatened by something in both phases. Refusing to climb must cost the player something they can see, without becoming unfair. Show a table of standing places against moves.
2. **The fight must not settle at the top.** Nothing makes a player leave the highest ledge. Give the fight a reason to come back down that lives in her moves and in the gimmick, not in a timer. Show the loop: how a typical minute moves up and down the room.
3. **The start.** The belfry's open door is at the foot of the west wall, which is also where the west climb begins, so a player who walks to that wall leaves the room. Seal the door when the Vessel crosses the floor, as Malakor's arena does. Give the trigger position in pixels, and say what a player who turns back before it sees.
4. **With and without Wings.** For every move and climb, show the answer and the punish work with the base jump and wall jump alone, then what the double jump changes. Check that it does not let a player skip the gimmick, hover out of reach, or break the claim of a higher ledge, and that it does not make the fight trivial. Solve any problem through her moves, not by taking the jump away.

## Should solve

5. **Use the middle of the room.** All her attacks happen within about 100 px of a wall, and about 480 px is only travel. Give her one move that crosses it and uses the height.
6. **A phase two that changes the fight**, not only the timings. One new demand on the player, growing out of the gimmick, is enough.

Keep the move list small: no more than five moves in either phase, each with one tell, one answer and one punish. A player should be able to describe her fight in a sentence.

## Show your changes

Begin the document with a short table: each point above, what you changed, and the section that holds it. Mark every number you could not confirm as a first number for the verifier to prove. If a fix needs a grid change, say exactly which cells and why; none is still preferred.

Write plainly, in short sentences and tables. Where project documents conflict, say so instead of choosing silently.
