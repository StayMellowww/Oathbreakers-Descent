# 4.9c critic, round 3: the Wax Penitent and the Censer Moth

**Verdict: Pass. No open Must or Should.** The round-2 points are fixed, apart from two odd pogo patterns that can still win free (C2). What remains is optional.

Method: the round-3 captures, the code, and my own node scripts that step the real `Practice` game and rasterise the real draw functions without room lighting. `sanctumEnemies` and `sanctumRoute` both pass. I did not run the full verifier or a browser.

## Round-2 findings

| Finding | Result |
| --- | --- |
| S1 the hurried tell was too short | **Fixed.** Stepping back or jumping up to 18 ticks (300 ms) after the ring was safe in all 32 cases, and at 19 ticks in 31 of 32 |
| S2 pogos alone won for free | **Fixed for ordinary play.** The round-2 bot now always loses one Ward (28 of 28 fights). Two unusual patterns remain: C2 |
| C1 the arm snapped when hurried | **Fixed.** It moves 2 to 6 px a tick over 4 ticks instead of 21 px in one, and reads as a quick heave |
| C2 the Moth's chain read as specks | **Fixed.** Two slanted iron bands with a dark edge, still clear at true size |
| C3 the Moth's turned pogo was unproved | **Proved** in `sanctumEnemies`. I read the check but did not break the rule again to test it |

## Must

None.

## Should

None.

## Could

**C1. A late pogo is grabbed with no time to react, and nothing in the art shows the grab.** `handBox` in `src/game/sanctum-actors.js`; `penitentPose` in `src/game/sanctum-actors-art.js`.
- I rang the hood at every tick of the tell and steered away at once, or after 4 or 8 ticks. Rings up to tell 29 were never grabbed. From tell 30 on, 178 of 180 were, between 0 and 6 ticks after the ring.
- I do not count this as unfair. The shell and the raised arm have been in view for most of the tell, and the hand is drawn where it hurts. The player has jumped onto a raised hand.
- The rule itself cannot be read, though. A quiet vault passes the same hand unharmed, and the picture is the same either way.
- **Fix:** when `a.felt` is set, close the fingers into a clutch for those 4 ticks. Keep the rule: counting only rings up to tell 28 made pogos free again in 40 of 56 fights and failed the proof.

**C2. Two odd pogo patterns still win free.**
- Pogoing 12 px behind its centre was free in 26 of 28 fights, because the grab is 3 px ahead of centre and misses the back edge.
- Starting the pogo later in the fall was free in 14 of 28.
- Both take two blows and about 280 ticks, no faster than the careful duel. Holding a spot 12 px behind a moving enemy is close to skill, so I would leave them.

## Questions asked

- **Is the conditional grab fair?** Yes, with the note in C1. An early ring always leaves time to get clear of the grab. After an early ring, steering behind it was always safe. Drifting forward puts the Vessel under the falling arm, as it should.
- **Do other rhythms or mixtures win free?** Rarely. Waiting between jumps, standing 8 px behind or 8 to 12 px ahead, pogo then side cuts, and cutting on the rise with a pogo on the fall were never free. A random mix of pogo, hop-cut and mashing was free in 1 of 112 fights. No pattern won in one exchange without losing a Ward.
- **Does the 4-tick catch-up match what hurts?** Yes. Nothing hurts while the arm catches up; it is fully raised at tell 24, and the grab starts at 36. In all four grab ticks the box is centred on the drawn hand to within 1 px, at both facings.

## What I could not judge

I saw stills and stepped simulation, not play or sound. I tested the Oathblade with no Relics worn, and did not measure frame time.
