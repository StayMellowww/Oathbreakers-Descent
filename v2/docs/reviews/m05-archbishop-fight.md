# 5.9a: the tearing-out, and Nehushtar's first three phases

**Approved by the owner; played, and changed after their notes (2026-12-22).** Built from [the approved design](../design/ARCHBISHOP-FIGHT.md) and [the locked looks](m05-archbishop-references.md). He is drawn in full; his stage is still grey, because the owner has not played those rooms yet.

## Play it
With the local server running:
- [The tearing-out](http://localhost:4173/v2/?room=gate-hall&ending=b): walk right, up to Vespera.
- [His stage](http://localhost:4173/v2/?room=last-stage), at full strength. `&weapon=0` to `7` changes the weapon.

## What is built
- **The tearing-out:** 26 seconds. The gate bends, a hand lifts the Vessel, the seven Sins go one by one, Vespera strikes, he takes her wings, she names him, and the floor falls. It cannot be passed the first time; seen before, any press after the first second passes it.
- **The fight:** all seven attacks, in phases 1 to 3, and the stage cracking under him. Then a dark door leads to the six empty platforms, until 5.9b.
- **Two-Ward blows,** with their own sound, a longer stop and a white crack across the Ward display. The Ascent's blades deal them too, and never take the last Ward.
- **Saving:** at the foot of the Ascent, at each Relic, and at the shrine above. Once that shrine is lit the Ascent is never climbed again. The gates still remember which Relics were given.
- **The way in is open in the story** for a save that frees Vespera. It has no end yet: after phase 3 there is nobody on the six platforms.

## Checked, with the real controls and a scripted player that looks ahead
- **Every attack can be escaped:** 429 pairs of an attack and a place on the stage, no Ward lost. Only the curtain needs the dash.
- **Together:** ninety seconds of phases 1 and 2 outlasted with no Ward lost. No more than two things are alive at once, and never the Table with the Hours or the curtain, nor the Tithe with the curtain.
- **Pace:** a practised player with the Oathblade takes 92 to 124 seconds for these three phases, a little under two minutes. All 2,000 health at that pace is about three and a half minutes.
- **The flawless script** that never stops cutting does it in about 30 seconds.
- **Saves:** closed at seven moments of the tearing-out and opened again; impossible records refused; older saves still load.

- **Frame time** on the RTX 4070 Ti: 420 frames each of phase 2 and of his wings opening. No frame was 25 ms or longer; CPU 95th percentile 8.7 and 9.8 ms.
- **The live page:** the tearing-out from walking up to Vespera to waking on the Ascent; and the fight, where standing still and pressing Attack over and over dies in about 14 seconds. No console errors. The browser pane was off screen, so the page was driven from a timer; this proves that it works, not how smooth it feels.
- **The full verifier** passes on the finished code.

## Pictures
In [m05/archbishop-fight](m05/archbishop-fight/): `tear-*` for the tearing-out, `nehu-*` for the fight.

## Small departures from the design
- When he throws the False Host in phase 2 he goes where the second ring stood, even if the Vessel has moved there. The ring has shown the place for over a second, and his touch does no harm.
- The Hours and the curtain take about five seconds to cross. He moves once or twice meanwhile and casts nothing, so that is time to cut him.
- He speaks between the phases and not during them.

## Not done
- Nobody has played it by hand, and no independent critic has seen it.
- The sounds are placeholders made in code, and there is no music (5.11).
- Not measured on the minimum-spec laptop.
