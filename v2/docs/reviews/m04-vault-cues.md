# Review: the Vault of Gilded Sorrow's sounds and Midas-Vane's theme (4.6f, 2026-12-16)

Approved by the owner (2026-12-16). Step 4.6f of [M4-BUILD](../design/M4-BUILD.md), built like the Spire's 4.5f ([review](m04-spire-cues.md)). The owner approved the FAL batch on 2026-12-16 ("Approve the batch"). It came to about $1.19 against an estimate of $1.21. The prompts, picks and processing are in [assets/audio/README.md](../../assets/audio/README.md#milestone-46f-the-vault-of-gilded-sorrow-and-midas-vane).

## What was built

- **His theme** (`MUSIC_BOSS.midas`):
  - A slow counting-house dirge: harpsichord, low strings, muted brass, a ticking ledger pulse, coins in the percussion and a wordless choir.
  - It fades in from his reveal, loops (86 s) for the whole fight, and fades over 4 s when he falls, as the other Keepers' themes do.
  - Before this step his fight had no music at all.
- **Thirteen recorded effects:**
  - His blows: the Ledger Slam, the Weighing, the Audit's stamp, the Collection and the Dividend.
  - His burst at half health, his stagger and his fall.
  - The coin each blow knocks loose, and his chamber's seal.
  - The Brass Bailiff's flail and the ring of its shield turning a strike, and the Coin Scarab's roll.
  - Each keeps its procedural voice as the fallback.
- **His own seal and fall:** these used Malakor's shared `boss-seal` and `boss-defeated` cues. They are now `midas-seal` and `midas-defeat`, with the shared cues' voices as their fallbacks.
- **A Vault bed:** a vast counting-house hush, far coins, a creaking beam and a slow drip. It plays in all six Vault rooms, lower in the Hoard Chamber under his theme. Before this step the Vault had no ambience.

## Builder's choices for the owner

- **One theme candidate,** as with the other Keepers.
- **Picks by measurement, not by ear.** No take has been heard by a person.
  - Measured, the theme builds toward its end rather than thinning in the middle, as the prompt asked. Whether its choir falters can only be heard.
- **Sound Effects v3, not v2.** The estimate named v2, which FAL is retiring. v3 is the same price and is what the Spire used.
- **Tells stay procedural,** so their pitch rises into the blow. Also not recorded:
  - the Count and the Back Tally;
  - his rise from a kneel;
  - the Scarab's tell and skid.

  The claim keeps the shared claim sound, and the Aureate Chakram the Oathblade's swing.
- **Levels:**
  - The Ledger Slam is one short thud, so it measures quieter than the other blows and plays at full level.
  - His coin is the sound heard most often in the fight, so it plays at 0.4 with the most variation in pitch.

## Proof

`tools/vault-cue-routes.mjs`, run by the verifier. The 3.9 checks now cover the new files too: for every recorded cue, the file is listed and shipped, a fallback exists, and once decoded the recording plays alone at its level.

- **Rooms:** all six Vault rooms have a bed, and its file ships.
- **His theme:** nothing starts before it decodes. Once decoded it loops from the reveal, and it stops when he falls.
- **Two whole fights**, in the bot's quick and late styles (206 cues):
  - the seal, the reveal and the fall sound once each, in that order;
  - every Slam, Weighing, stamp, Collection, Dividend and Back Tally comes after its tell's sound, at least 18 ticks later;
  - replayed into audio with every file decoded, nothing is left looping.
- **In the browser (local server):**
  - all 15 new files decode at their expected lengths and channels: theme 86.0 s stereo, bed 29.0 s stereo, effects mono;
  - turning sound on in the Hoard Chamber loads every file and logs no errors.

## Not verified

- **No one has listened.** The audible check is the owner's.
- No visual change was made in this step, so there were no critic rounds, as in 3.9 and 4.5f.
