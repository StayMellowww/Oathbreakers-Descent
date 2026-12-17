# Milestone 4.6 · The Vault of Gilded Sorrow, wing review

This is the last step of the Vault of Gilded Sorrow in [M4-BUILD](../design/M4-BUILD.md#46--vault-of-gilded-sorrow-owner-2026-12-14). It reviews the whole wing before the next one starts, against [PLAN](../PLAN.md)'s Milestone 4 evidence list, as the [Gilded Spire's review](m04-spire-package.md) did. There is no FAL spend in this step.

## How to play it

Run `node v2/tools/serve.mjs` and open `http://localhost:4173/v2/`.

1. From the Ring, walk down to the deck and up the east stair into the East Walk.
2. Go down the rubble stair to the bridge, then wall-jump up the two faces to the statue tier.
3. Greed's altar stands beside the arch at the top step. Press Up, then give a Relic. Greed's altar takes any Relic, whichever wings are already open.

Practice rooms (stripped Vessel, nothing saved): `?room=counting-hall`, `?room=balance-bridge`, `?room=ledger-room`, `?room=hoard-descent`, `?room=hoard-descent-foot`, `?room=hoard-chamber`.

## PLAN's evidence list

| PLAN asks | Evidence | Where |
| --- | --- | --- |
| **Trials and returns, both ways** | The wing both ways at zero Relics, with the production controller: 6 rooms, 50 checkpoints and 32 wall kicks. All 7 named climbs are used, 8 times in all, since the strongbox stack's east face is climbed both ways. (The 4.6b review said 8 named climbs; there are 7.) The Bailiff is felled twice and the Scarab once, no Ward is lost, and Midas-Vane is fought to his kneel. After the claim fades to the Great Door, the return starts with a `travel()` back into the Hoard Chamber; every step after that is walked. | `tools/vault-routes.mjs` ([4.6b](m04-vault-rooms.md), [4.6c](m04-vault-teachers.md), [4.6d](m04-midas.md)) |
| **Play the wing in the story, from the title** | **New in this review.** One story run through all three bosses: New Game and Malakor (the 3.10 run), Continue and Aurelia (the Spire's run), then Continue again, the Crown at Greed's altar, the Vault, Midas-Vane, the claim, his lock at the Great Door and the lift home. Continue a third time reads it all back. | `tools/vault-campaign.mjs`, below |
| Shortcuts | The Vault has no locked shortcut. Its loops: the Balance Bridge's chasm (down through the deck's break and out up either pier), and the Hoard Descent foot's strongbox stack, both in the route both ways. The way home after Midas-Vane is the claim's fade to the Great Door and the lift, in the story run. | `vaultRoute`, `vaultCampaign` |
| **Paired passages, both ways** | **The first one built.** The assay flue joins the Counting Hall's dais to the Iron Cinder-Quarry's Assayer's Loft. It is walked both ways at zero Relics in the route. In the story the Loft's hatch stays barred until the Vessel comes through from the Vault; that is saved at once and kept across a reload. | `vaultRoute`, `vaultLatch`, `vaultRooms` ([4.6b](m04-vault-rooms.md)) |
| Enemy references | The Brass Bailiff and the Coin Scarab, from the locked 4.6a sheets | [4.6a](m04-vault-references.md), [4.6c](m04-vault-teachers.md) |
| Encounter placement and safe arrivals | The Bailiff's whole reach (x 403–737) stays clear of the doors and the dais climb. The Scarab never leaves its side landing (x 40–200, from 45 starting cases), west of the way from the shaft to the chamber door. | `vaultEnemies` ([4.6c](m04-vault-teachers.md)) |
| **Respawn** | **New in this review**, replayed as the Spire's is. On a story game, a felled Bailiff and a felled Scarab stay down through the doors. Resting at the Balance Bridge's shrine (Up) restores every Ward and brings both back; the shrine is the saved checkpoint, which reaching it already writes, so the check proves the save but not that Up wrote it (the Spire's check is the same). A death returns the Vessel to the shrine, is saved as a death, and brings both back. Shortcuts: the check moves between rooms with `travel()`, sets the Vessel on the shrine with `place()`, drops it to one Ward and later to none by setting its health, and fells each foe by setting its health to 0. The fights themselves are proved in `vaultRoute` and `vaultEnemies`. | `vaultRespawn` in `tools/vault-campaign.mjs` |
| **Compare the Keeper with his V1 trace** | V1 Midas-Vane was traced **before the port**, in 4.6d. **New in this review:** the V2 fight traced across four whole fights. | [Against V1](#midas-vane-against-the-v1-trace), [midas-v1.json](baselines/midas-v1.json), [traces.json](m04/vault/package/traces.json) |
| Review the region before the next | This package, the captures and the critic round below | — |

Every proof row runs in the verifier (`node tools/verify-rooms.mjs`), which passes. The trace tool runs on its own and writes the file linked above.

## The story run (new)

`vaultCampaign()` continues from `spireCampaign({ keep: true })` on the same save. `spireCampaign` now hands back its disk and title screen when asked; its own checks are unchanged.

1. **The first two bosses.** New Game from the title, the Censer, Malakor and home (207 s); then Continue, the Wings, Aurelia and home (162 s).
2. **Continue.** The Spire run ends by walking home from the Great Door into the Ring, which saved there. Continue resumes at the Ring with both Keepers down. Unlike the Spire's start, this one is a walked save, not one a `travel()` wrote. (The Spire run's last check does `travel()` into the belfry on a second game afterwards, which saves no checkpoint.)
3. **To Greed's altar.** The Ring's east stair into the East Walk, down to the bridge, two wall climbs to the statue tier and the top step: the hub route's own climbs.
4. **The paid gate.** The Gilded Crown, saved before the ritual. After it the Vessel wears four Relics.
5. **The wing, on that Vessel.** The 4.6b route out on the story save, with the Bailiff and the Scarab, the flue walked both ways, the shrine, the Ledger Room and the chasm.
6. **Midas-Vane,** fought to his knees by the proof's bot in 42.6 s from stepping down off the door's mound (about 0.9 s before the reveal; 18 moves, one stagger). No Ward may be lost on any tick of the fight; this is checked tick by tick, because the claim refills the Wards. Then the claim, the fade to the Great Door, his lock breaking, and the lift home.
7. **What the save holds:** all three kills, all three broken locks, all three paid gates, a Ring checkpoint and no deaths. The seal, the reveal, the fall, the claim, the lock and the impale all sounded.
8. **Continue again** finds all three Keepers down, all three locks broken, the Censer, the Wings and the Crown still given, and three Remembrances unspent. In the Hoard Chamber Midas-Vane kneels spent. As before, this last check moves the Vessel with `travel()`; the walk itself is proved above.

The third part passes 38 checkpoints and 13 doors, makes 21 wall jumps and takes 9,862 ticks (164 s of play). No Ward is lost.

**What the story run does not do.** It does not climb to Odile's Ledger on the loft or present it, and it does not forge the Bent Penny; those are proved on their own in 4.6e (`greedChecks`). The story run's return through the Vault is the claim's fade, not the walk back, which `vaultRoute` proves on a practice Vessel.

## Midas-Vane against the V1 trace

[The V1 baseline](baselines/midas-v1.json) (`node v2/tools/trace-v1-midas.mjs`, from the repository root) was taken before the port ([notes](baselines/midas-v1.md)). V1 Midas-Vane:

- had 150 HP and could be hit only in recovery or stagger;
- stood still and moved only by Foreclose's lunge;
- ran Balance (a ricocheting coin), Foreclose (a marked lunge that stole Soul) and, in phase two, Dividend (coin poured from ceiling slots);
- followed every move with Greed's rite (four floor lanes), and recovered 48 ticks after every move.

V2 Midas-Vane is the redesign the owner approved in 4.6d ([MIDAS](../design/MIDAS.md)):

- Struck coins fall from his robe and lie harmless until his Collection calls them back along the floor.
- His counting kneel grows with every coin he takes back.
- Six moves: the Ledger Slam, the Weighing, the Audit, the Collection and the Back Tally, with Dividend added in phase two.
- He can be cut at any time after the reveal.
- 800 HP, 40 Oathblade cuts.

Foreclose's marked footprint became the Audit, and Dividend's falling coin became phase two's Dividend down the chamber's three light shafts. The ricochet, the rite and the Soul theft are cut.

Traced over four whole fights (`node tools/midas-traces.mjs`; ticks). Only moves that ran to their end with something live are counted. Nine cut short by his kneel, his burst or his fall are left out.

| Move | Count | Phases | Tell | Can hurt | Punish | Coins at the start |
| --- | --- | --- | --- | --- | --- | --- |
| Collection | 37 | 1, 2 | 36 | 15–53 | 42–78 | 3–16 |
| Audit | 28 | 1, 2 | 36 | 30–60 (the glide) | 48 | 0–8 |
| Ledger Slam | 16 | 1, 2 | 32 | 6 | 29–44 | 0–10 |
| Dividend | 13 | 2 | 42 | 40 | 20 | 2–13 |
| Back Tally | 11 | 1, 2 | 18 | 7 | 16–24 | 2–12 |
| Weighing | 7 | 1, 2 | 30 | 33 | 20–30 | 0–10 |

- **The four fights:**
  - the proof's eager bot: 42.6 s from stepping down (the others count from the reveal), one stagger;
  - three practised clears (seeds 11, 3333 and 555555 of the verifier's eight): 91.0 s, 98.4 s and 72.1 s, with no stagger.
  
  Each lands 40 cuts and loses no Ward. The verifier's practised clear over all eight seeds is 95.5 s on average (72.1–113.5).
- **The Collection's punish** is his count, and it grows with the coins it brought home: from 42 ticks for a few up to its cap of 78, which twelve coins already reach. (The 4.6d review gave 46–78; these fights show 42.)
- **The Back Tally** is the shortest tell (18 ticks). It answers only a Vessel behind him, and in these fights the bots strayed there 11 times. Its windows are also proved in 4.6d's own replays.
- **The Weighing** is the rarest. He uses it only at a Vessel in a middle band of distance, and his picker prefers the Collection once enough coins lie on the floor, which the bots' cuts keep there.
- **No stagger in the practised clears:** that player makes at most two cuts an opening, so the five quick hits a stagger needs rarely come.

## Profile

Two sequences were profiled (`node tools/capture.mjs --profile-scene midas|midas-collect --frames 600`). Both start live from the tell with sixteen coins on the floor and the Vessel pacing the walk:

- phase two's Dividend pouring down the shafts;
- a Collection rolling all sixteen coins home.

Dividend is the heavier, so it is the one reported. Unlike the Spire's profile, the heaviest sequence was measured against another candidate rather than chosen by eye. It was not measured against all six moves. The profiler had no Midas-Vane scene; it now has these two.

On an RTX 4070 Ti (ANGLE D3D11):

| Sequence | CPU p95 (budget 4 ms) | GPU p95 (budget 10 ms) | Frames of 25 ms or more | Draw calls |
| --- | --- | --- | --- | --- |
| Dividend | 1.7 ms | 4.7 ms | 0 | 6 |
| Collection | 1.7 ms | 3.9 ms | 0 | 6 |

For comparison, Malakor measured 1.8 ms CPU and 3.9 ms GPU, and Aurelia 2.9 ms and 3.7 ms. Neither run logged a console or GL error.

This is not the hardware floor PLAN names (an i5-1135G7 with Iris Xe). That is still unmeasured, as for Malakor and Aurelia. [Profile](m04/vault/package/profile.json).

## Captures

[`m04/vault/package/captures/`](m04/vault/package/captures/) holds 46 scenes at 1×, 2× and 960×540 (dpr 2), with no console or GL errors. They are staged one by one with the capture tool, not taken from the run, and they differ from it:

- The rooms, the enemies and the fight use the stripped practice Vessel.
- The altar's ritual and paid-arch scenes put the Censer on Greed's spike; the run gives the Crown.
- The Roland scene and the two Ledger scenes (`greed-saint-draw`, `greed-saint-read`) stage a Vessel still wearing all seven Relics, which the story cannot reach. The claim, lock, forge and chakram scenes stage six Relics; the run has four by then.
- The fight's stages hold the Vessel still and set his coins on the floor evenly, rather than where a real fight leaves them. The Vessel is meant to be kept whole, but in three scenes it has just been struck: in `midas-tally` it is down to two Wards, in `vault-bailiff-open` it is blinking and not drawn, and `vault-chamber`, a room scene, stands it inside Midas-Vane's waiting spot.

The 46 scenes:

- **The rooms (11):** Greed's arch; the Counting Hall, its floor and the dais with the flue's hatch; the Balance Bridge, its great balance and the chasm under it; the Ledger Room; the Hoard Descent and its foot; the Hoard Chamber; the Assayer's Loft end of the flue.
- **The enemies (4):** the Bailiff's tell and its punish; the Scarab's tell and roll.
- **The fight (14):**
  - waiting at the scale and the reveal;
  - the Slam's tell and blow, the Weighing, the Audit's tell and glide;
  - the Collection and his count, the Back Tally, the burst;
  - Dividend's tell and pour, and the stagger.
- **After (17):**
  - the altar barred, its choice, the ritual and the paid arch;
  - the claim's kneel, his Greed as coin, the penny and his gold to ash;
  - the lock snapping and broken;
  - the forge's menu and the chakram rising;
  - the chakram thrown and coming back;
  - Odile's Ledger drawn and read, and Roland.

Each step's own captures stay in `m04/vault/refs/`, `rooms/`, `enemies/`, `midas/` and `rewards/`. Not all were seen by a critic after their last fixes (below).

## Steps and their approvals

| Step | Review | Owner |
| --- | --- | --- |
| 4.6a References | [m04-vault-references](m04-vault-references.md) | approved 2026-12-14 ($0.64 of $0.80) |
| 4.6b The wing rooms and the assay flue | [m04-vault-rooms](m04-vault-rooms.md) | approved 2026-12-14 |
| 4.6c Teachers and regular enemies | [m04-vault-teachers](m04-vault-teachers.md) | approved 2026-12-15 |
| 4.6d Midas-Vane | [design](../design/MIDAS.md), [build](m04-midas.md) | design approved 2026-12-16; build approved 2026-12-16, 800 HP included |
| 4.6e Altar, Confession, forge | [m04-vault-rewards](m04-vault-rewards.md) | approved 2026-12-16 |
| 4.6f Cues and music | [m04-vault-cues](m04-vault-cues.md) | approved 2026-12-16 ($1.19) |

FAL spend in the Vault: about $0.64 for references and about $1.19 for sounds and the theme, about $1.83 in all. Midas-Vane's four tell poses, held in 4.6a for 4.6d, were never made.

## Open items carried forward

- **The flue's far end** is the Wrath wing's Assayer's Loft, already built. The Vault's other paired passages wait for their wings.
- **Hardware floor:** frame time on PLAN's laptop is unmeasured for all three bosses.
- **Left open in the steps** (each is listed in its review):
  - 4.6b, Could: water in the hall's west vista; crag feet under the tree and tower seen through the bridge's under-arches; the two lit hall slits look alike;
  - 4.6c, Could: the Scarab's flip has no mid-flip frame; on guard, the Bailiff's helm is small at 1×; the Bailiff loses to walking away, as the Spire's Sentinel does;
  - 4.6d: the rise has no pose of its own; more coin studs on his mantle; he can be struck while he rises, which is accepted;
  - 4.6e: a cool rim on the spent Midas; the Vessel lit orange against the mound during the claim; a long-range chakram hit.
- **Fixes no critic has seen.** The builder checked each on captures, and the owner approved each step after seeing them:
  - 4.6b's round 3 fixes (captures `rooms/r4/`);
  - 4.6c's round 3 fix (the Scarab on its back);
  - 4.6d's round 3 fix (the push-out at the walk's edge);
  - 4.6e's round 2 fixes (the thrown chakram's colour, the penny's crease).
- **No one has listened to the Vault's sounds** besides the owner's approval of 4.6f.
- **Reload in the claim's first two seconds:** closing the page between his kneel and the claim still means fighting him again (no softlock). The same holds for Malakor and Aurelia.

## Critic check

**Round 1** ([critic-r1](m04/vault/package/critic-r1.md)): **Pass after fixes.** The critic reran both new checks and the trace tool, and the trace came out byte-identical. The profile, the V1 baseline (traced before `midas.js` existed), the trace table, every approval date and the FAL figures match their files. The Continue start is a walked save. No quotation marks appear in game text, and Midas-Vane stands over 3.5 times the Vessel's height. Every Must and Should is fixed:

- **Must:** "all 8 named climbs" was wrong. There are 7, and one is used twice.
- **Must:** the captures disclosure missed the two Ledger scenes staged with seven Relics and the after scenes staged with six. Both are now listed.
- **Should:** nothing guarded lost Wards in the story run's fight, and the claim refills them. `vaultRoute` now checks every tick of the fight.
- **Should:** the respawn check's shortcuts (`travel()`, `place()`, health set directly) are now disclosed.
- **Should:** the shrine saves the checkpoint on arrival, so that assert does not prove Up wrote it. This is now said.
- **Should:** three captures show a Vessel just struck or misplaced. They are now listed. They are not recaptured; they are the step stages the owner already approved.
- **Could, taken:** the eager fight's timing starts at the door; the Collection's cap is reached at twelve coins; the Weighing's distance band; the nine moves left out; the missing 4.6c item; the V1 command's working directory.
- **Could, left:** `midas-traces.mjs` copies the practised player instead of reusing `midasPace`; the verifier replays the earlier story runs again, which costs about 13 s.

The fixes after round 1 were not seen by a critic.

## Owner's decision

The owner approved the Vault of Gilded Sorrow on 2026-12-16.
