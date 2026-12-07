# Milestone 4.1 · reference critique, round 1

Independent critic, 2026-12-07. I judged nine candidates in `round-1/` against the owner's concept (`refs/owner-concepts/great-door.webp`), the owner decisions in [M4-BUILD](../../../design/M4-BUILD.md), the locked Ring and Undercroft guides, and the Ring's existing lock art (`src/game/ring-art.js`, `LOCK` and `lockPosition`). Pixel coordinates refer to each candidate's full-size image: the door images are 1344×768, the hall and open images 1280×736. To get game pixels at 640×360, multiply by about 0.48 (door images) or 0.5 (hall and open images).

## Verdict

| Pick | Lock | Parts taken | Medallions / locks in source |
| --- | --- | --- | --- |
| 1. The Door | **door-a**, with door-b's leaves and chains | door-a: Ring placement, seven locks evenly round the rim, medallion arc, whole Door block framing. door-b: plank leaves with iron straps, a hard seam, chains running from the Ring to the jambs. door-c: the lit medallion state only. | door-a 7 / 7 · door-b 7 / 6 · door-c 7 / 0 |
| 2. Hall layout | **hall-d**, with the Door block from pick 1 at full scale | hall-d: lift on the left, landing ledge, bridge over the chasm, vista with falls, stair up to the Door terrace on the right. Replace hall-d's own Door with pick 1. | hall-d 7 / 5 |
| 3. Door opened | **open-a** | Ring split at the seam with one half on each leaf, the leaves parted, all seven medallions blazing, chains fallen on the stair. | open-a 7 / 7 (fallen) |

Rejected outright: hall-a (5 medallions, 7 gold locks, perspective terrace), hall-b (6 medallions, 10 gold locks, strong perspective floor), hall-c (7 / 5, see hall-d notes; d is the cleaner version of the same idea), open-b (3 medallions visible, 9 locks, leaves bent toward the camera).

### Counts in every candidate

| Image | Medallions | Locks | Lock style |
| --- | --- | --- | --- |
| door-a | 7 | 7, evenly spaced round the Ring | pale steel-blue padlocks |
| door-b | 7 (glyphs changed) | 6 | dark iron padlocks, on palette |
| door-c | 7 (all blazing) | 0 (one chain, no locks) | none |
| hall-a | 5 | 7 in a row under the Ring | gold padlocks |
| hall-b | 6 | 10 in a cluster | gold padlocks |
| hall-c | 7 | 5 | gold padlocks |
| hall-d | 7 | 5 | gold padlocks |
| open-a | 7 (all blazing) | 7 fallen on the stair | gold padlocks |
| open-b | 3 visible (4 hidden behind the leaves) | 9 (2 still on the leaves, 7 fallen) | gold padlocks |

Only door-a has exactly seven of each in the sealed state, and only open-a has exactly seven of each in the open state.

## How the seven locks look in this game

The game already has lock art for the Ring: the `LOCK` code in `ring-art.js`. The Door's locks must be that same object, moved to the Door's Ring, not any of the padlocks in these images.

- **Placement.** There is one lock outside each of the seven sockets, spaced evenly round the rim from the top (`lockPosition`: angle −90° + i × 360°/7). door-a already places its seven locks this way. Measured from the Ring centre (673, 480), they sit near the top, about 51° either side, about 103° either side and about 154° either side. Keep that layout exactly.
- **Body.** Each lock is a squat iron padlock about 9×8 game px, with a hoop shackle over the rim. The body is dark indigo iron (BODY 0.30/0.28/0.40), lit lavender along the top and left edges (RIM) and dark on the right. The keyhole is near black.
- **Never gold, brass or polished steel.** Amber shows only when a lock heats as its Keeper falls: the keyhole glows, then cracks, then it shakes and snaps. A broken lock leaves its open shackle hooked on the rim, with a warm snapped end.
- **Chaining.** At the Door, each lock should also hold a short iron chain run from the Ring to the leaves or jambs, so the locks visibly chain the leaves shut (door-b's chain runs, below). A broken lock drops its chain run, so the chains thin out as Keepers fall.

## Pick 1 · The Door (door-a, with door-b's leaves)

**Why.** door-a is the only candidate with seven medallions and seven locks, and its locks already match the game's evenly spaced lock layout. Its Ring sits centred on the seam and spans both leaves, which is the owner's "Ring binds the leaves" image. Its framing matches the owner's concept almost exactly: statues, banners, candles, the balustraded terrace, the side arches with far spires. door-b has better leaves and real chains, but only six locks.

**Must**
- Centre the Ring on the leaf seam. In door-a the centre is (673, 480) with an outer radius of about 100 px and a thick black-iron band. That is about 48 game px, which matches the existing `RING.outer = 50`, so reuse the Ring at its current size.
- The Ring must carry seven round socket bosses on its band, as in the locked `ring-crossing.png`. door-a's hoop is plain; the sockets come from the existing Ring art. Each Relic impaled fills its socket (4.3).
- Seven locks, one outside each socket, drawn as the game's `LOCK` art (see above). Not door-a's pale steel-blue padlocks at (673, 385), (557, 412), (788, 418) and the four lower ones.
- Use door-b's leaves: two flat plank leaves under the pointed arch, a hard vertical seam, two horizontal iron straps with rivets (door-b x 590–760, seam x ≈ 673, straps at y ≈ 400 and y ≈ 510), and a bottom rail. Keep the faint mauve tracery of door-a's leaves only as a dim engraved glow; it must not become an amber light.
- Use door-b's chains: heavy iron chains run from the Ring down to both jambs (door-b from about (600, 520) to (500, 600) on the left and the mirror on the right) and up toward the arch springers. At least one chain per lock reaches a leaf or a jamb, so the binding reads.
- Seven medallions in door-a's arc: top centre (673, 168), then (557, 235) and (790, 235), (500, 327) and (847, 327), (500, 430) and (847, 430). Each is a round disc in a spiked iron frame, hung from the stonework (no floating discs). Keep the owner's glyphs (cross, bolt, drop, chalice, eye, crown, linked rings); the mapping to the seven Sins comes from WORLD and STORY.
- **Unlit versus lit must read at a glance.** Unlit: a dark iron disc with the glyph engraved in dim mauve, no glow, no light. Lit: door-c's full amber blaze (door-c's top medallion at (673, 168) is the target), with a point light. door-a's in-between state, a dark disc with an amber glyph, is not used. Two states only.
- Side-on: the stair and the terrace face the camera flat, the stair as a walkable slope.

**Should**
- Keep door-a's statue pair (x ≈ 295 and 1055), hung banners, candle stands and balustrade, which come straight from the owner's concept.
- Haze the side arches' far spires (door-a x 40–180 and 1160–1300) by the depth recipe in `refs/locked/README.md`.
- door-a's chains along the ceiling hang from the vault ribs. Keep every chain anchored to something visible.

**Reject from the Door pick**
- door-a's steel-blue padlocks and door-b's squared padlock style, and every gold padlock in the hall and open images.
- door-a's thin, socketless Ring.
- door-b's six-lock count and its altered medallion glyphs (the square knot and the target).
- door-c's single loose chain and its knocker-like Ring with no locks. Take only door-c's lit medallion glow.
- door-a's two chain stubs trailing right from (790, 535) toward nothing. Every chain must end at an anchor.

## Pick 2 · Hall layout (hall-d, with the pick 1 Door at full scale)

**Why.** hall-d is the only hall with a real route: the lift cage lands on a ledge at the left, a bridge crosses the chasm past a waterfall, and a walkable stair climbs to the Door terrace on the right. It is side-on, with no paved perspective floor, and its open cave mouth gives the vast hazed landscape with ruined spires and flowing water that the owner asks for in every backdrop. hall-a and hall-b are the owner's composition with a cage dropped in, but their floors are perspective planes and their counts are wrong. hall-c is the same idea as hall-d with a weaker stair and only five locks.

**Must**
- **The Door at full scale.** hall-d's Door is far too small: the arch is about 60 px wide (x 900–960), about 30 game px, and the Ring is half the size of the game's. The Door block must be drawn at pick 1's scale (the Ring at outer radius 50 game px, the Door arch about 72 game px wide, the medallion arc about 175 game px wide). That does not fit beside the lift on one screen. Build the hall two screens wide: screen one is hall-d's left two thirds (lift, landing, bridge, vista), and screen two is pick 1's Door block, framed as door-a. Settle the room width with the owner if that is a question.
- **The lift.** The cage hangs from a guide rail, and that rail runs up off the frame top, where it continues the Undercroft's shaft (hall-d x 185–215, rail to y 0). The cage lands on a stone ledge (hall-d x 60–260, top at y ≈ 555) with a balustrade. The gantry arm at (130–255, 210–230) is fixed to the shaft column; keep it attached. The cage design follows the locked Undercroft cage.
- **The bridge must be supported.** hall-d's bridge (y ≈ 560–590) rests on the left cliff out to about x 385, and on the right pier from about x 615, but the span between is a bare plank. Give it a stone arch or a central pier footed in the chasm, so no stretch floats.
- **Stair.** The stair rises left to right from the bridge (x ≈ 740, y ≈ 575) to the Door terrace (x ≈ 975, y ≈ 485). Keep it a walkable slope with a solid stepped stringer below, as hall-d has. It must not become separate floating blocks.
- **Palette.** hall-d's vista is cyan and sky-blue (x 270–700, y 50–560). Shift it to the indigo and mauve haze of the locked Ring and Undercroft guides. The falls are pale lilac-white, and teal appears only in a pool at the bottom. Amber is only for candle cores and lit medallions.
- **Water from a source.** The fall (x 420–470) pours from a visible broken ledge or channel at about y 365. Keep the spout visible.
- **Foliage.** hall-d has none. Add grown-in frosted lilac-grey moss, roots and white crystal sprigs on the landing ledge, the cliff edges, the bridge piers and the near ruins, as in the Undercroft guide. No green.
- **Depth.** Follow the five-depth recipe: ghost spires, the massif, the tower city of ruined spires (hall-d x 320–600), and the near ruins, each step back about 15–20% hazier. The cave mouth's ragged rim is real rock, dark and solid. It is not the blobby lilac vignette the earlier notes rejected.
- **Counts.** Seven medallions and seven locks, from pick 1. hall-d's five gold padlocks are rejected.

**Should**
- Keep the stalactites on the cave mouth's rim (x 300–700, y 60–220); they hang from rock, so they are supported.
- Keep the statue pair flanking the Door (hall-d x ≈ 745 and 1125), the banners and the candle stands, but use them at pick 1's scale.
- Fog in the chasm under the bridge (hall-d y 600–736) gives the floor of the scene; keep it soft and mauve, not white.
- The lift should be readable as the way back: a lit lantern or bell pull at the cage landing draws the eye.

**Reject from the hall pick**
- hall-d's tiny Door, its knotted rope-like Ring and its five gold padlocks.
- The cyan and pale-blue palette of the vista.
- The bare bridge span between x 385 and 615.
- From hall-a and hall-b (not picked): the paved perspective terraces, the gold padlock rows, the banners hung under the terrace edge (hall-a x 960–1110, y 590–700), and the cage dropped into a pit (hall-a) or onto a track (hall-b).

## Pick 3 · Door opened (open-a), for 4.4

**Why.** open-a is the only open candidate with all seven medallions lit and seven locks down. It shows the owner's sequence plainly: the Ring has split down the seam, one half riding on each leaf (left half about (555, 435), right half about (725, 435)), the leaves have parted, and the chains lie fallen on the stair. open-b hides four medallions behind outswung leaves, keeps two padlocks on the leaves and adds cracks and sparkle.

**Must**
- The Ring splits exactly on the leaf seam, and each half stays fixed to its own leaf. Its seven sockets stay lit with their Relics. The sprung shackles of the seven broken locks stay hooked on the rim halves (the game's broken-lock state), not a pile of whole padlocks.
- All seven medallions blaze at door-c's full lit state, at their pick 1 positions (open-a: (643, 160), (533, 213), (752, 213), (478, 308), (808, 308), (478, 405), (808, 405)).
- The leaves stay flat, rigid plank leaves (pick 1's design) turning on their hinges. Side-on, they read as narrowing, foreshortened leaves against the jambs. Not open-a's bowed, bent shapes (x 525–610 and 675–760).
- The chains fall and settle on the stair and terrace (open-a y 580–660). This is the "chains fall" beat of 4.4. Any lock pieces on the floor are the game's iron halves, never gold.
- **The threshold.** open-a's saturated violet glow (x 590–700, y 290–580) breaks the palette. Beyond the leaves there must be a dark indigo passage with mauve haze and a faint cool depth. Vespera's arena stays sealed in Milestone 5, so the far end shows a closed gate or a wall of darkness, not an open glowing portal.
- Medallion and lock counts stay at seven.

**Should**
- Light the beat with the medallions and a dim cool rim from the threshold. Amber comes only from the medallion cores and the candles.
- Keep the statues, banners, terrace and side arches identical to pick 1, so the open state is the same room.
- The opening plays as a sequence: the last lock snaps, the Ring splits, the chains drop, the medallions flare, then the leaves part. open-a is the end frame of that sequence, not a guide to its timing.

**Reject from the open pick**
- The gold padlocks on the stair (seven at about (597, 600), (531, 632), (567, 645), (612, 655), (678, 660), (735, 630), (777, 610)).
- The saturated violet portal light.
- The bent leaves and the chunky cuffs on the Ring halves.
- From open-b (not picked): outswung leaves covering four medallions, padlocks still on the leaves (x ≈ 485 and 805, y ≈ 460), lightning cracks across the leaves, sparkle particles in the doorway.

## Notes for round 2, if run

If a second round is needed, it should come from door-a, and it should ask for:
- the game's iron lock style,
- door-b's plank leaves and chain runs,
- a hall-d variant with an indigo vista, a supported bridge and a Door at full scale,
- an open-a variant with a dark threshold.
