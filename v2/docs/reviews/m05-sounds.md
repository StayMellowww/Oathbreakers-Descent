# 5.11: the finale's sounds and music

**Approved by the owner (2026-12-22) with their own choice of takes. Unpushed at their request.** The owner approved the batch the same day: 4 pieces of music and 78 clips on FAL, about $4.04 at the listed rates. All 82 jobs completed; none was repeated.

## Listen
[Take by take](m05/sounds/index.html), through the local server: [open it](http://localhost:4173/v2/docs/reviews/m05/sounds/index.html). Both takes of every effect and background, the music, and the points where the themes repeat. The owner also has it as a private page on claude.ai. Every prompt, request id and cut is in [record.json](m05/sounds/record.json) and [the audio README](../../assets/audio/README.md).

## What is built
- **Vespera's theme** opens once, then repeats 30 seconds. It lifts as the gate lifts her off her feet, and stops when the pages are shown.
- **Nehushtar's theme** opens once, then repeats 60 seconds. It lifts as the seven hands take hold of him, runs on through the six stones and the climb, and stops when he is held, so the last cut is made in quiet.
- **The endings' music** plays once each: A's from the first step into the seal, B's from the first step outside. The Ring falls without music.
- **36 recorded effects.** Every tell stays computer-made.
- **Three backgrounds:** the passage and Vespera's hall; the Ascent and his stages, which had none; the rain.
- **New or changed cues:** stones are heard taking shape, never two at once; a Relic, the Ring and the gate have their own sounds; the seven Sins in both endings now sound as they did when he took them, not as chains.

## The builder's choices
- **The takes are the owner's choice.** They listened to both of each and changed 15 of the builder's picks. The originals not used are kept in `m05/sounds/takes/`.
- **Four of their picks are cut closer than on the page, so they land with the action.** The wing sweep keeps only its main gust, which came 1.1 seconds in. The stagger starts just before the fall. The wings torn off end as the six wings open. His gathering is 0.9 seconds.
- **His gathering lies almost wholly under 200 Hz,** so small speakers will hardly play it. The owner chose it over the computer-made sound.
- **The chain's two sounds are cut short,** to 0.5 and 0.8 seconds: in play it tightens for 0.4 and hauls for about 0.5.
- **Faint recordings, raised most:** the wings torn off, the wings letting go, her death, the aimed ray, the chain burning, the curtain of fire (17 to 30 dB). The owner heard them all on the page.

## Proof
- `tools/finale-cue-routes.mjs`, in the full verifier: scripted fights, the tearing-out, the Ascent and both endings are listened to. All 36 recorded cues are heard in play, and each of the seven blows it times comes after its tell. Both themes loop, lift and stop where they should. Broken on purpose six ways, it failed each time.
- **In the browser:** all 44 files decode. At the four points where the themes repeat, there is no click and no drop in level.
- **Levels, the whole game:** measured as played, the finale's effects run from −26 to −19 LUFS and the earlier ones from −31 to −19. Stones forming are quieter on purpose (−34). Its themes match the earlier two-part themes, and its backgrounds sit at −42 to −38 beside −45 to −40.
- **The full verifier passes** on the final code (exit 0).

## Not verified
- Nobody has played the finale by hand with the sound on.
