# Locked V2 reference record

All files here are references only and never ship. Derive later images from these. Provenance, prompts and seeds for generated files are in the linked `record.json`.

| Reference | Source | SHA-256 | Use |
| --- | --- | --- | --- |
| Gothic Cathedral of Mist and Light | [Owner-supplied original](../../../main-ref/Gothic%20Cathedral%20of%20Mist%20and%20Light.png), 1672×941 | `187b3e3a…8a27` | Primary anchor for depth, framing, lighting and material palette. |
| [vessel-owner-chibi.webp](vessel-owner-chibi.webp) | Owner concept sheet | `2d714b4c…c534` | **Vessel design authority**, in-game chibi proportions. |
| [vessel-owner-standard.webp](vessel-owner-standard.webp) | Owner concept sheet | `9c16d9a3…f6b8` | Portraits, dialogue and pause screen. |
| [vessel-poses.png](vessel-poses.png) | Nano Banana Edit, [owner route r2](../../docs/reviews/m02a/owner-route/round-2/record.json) `poses-a` | `608f73d8…b3a8` | **Canonical sprite base**: idle, run and attack silhouette, cloak mass, sword length. |
| [vessel-stripped.png](vessel-stripped.png) | Nano Banana Edit, owner route r2 `stripped-b` | `221c2d82…9e06` | Body under the cloak, diminished silhouette, broken halo. |
| [ring-crossing.png](ring-crossing.png) | FLUX.2 Flash Edit, [2a round 2](../../docs/reviews/m02a/round-2/record.json) `ring-b` | `20c4bfe4…d504` | Reliquary Ring crossing: tiers, lighting, framing. |

| [descent-ring.png](descent-ring.png) | Nano Banana Edit, [descent round 2](../../docs/reviews/m02b/descent/round-2/record.json) `ring-r2` (from round 1 `ring-nb`, itself from main-ref) | `534c7c19…5e59` | Ring backdrop: composition and value guide. |
| [descent-west-walk.png](descent-west-walk.png) | Nano Banana Edit, descent round 2 `west-walk-r2-b` | `3d7eb158…7b69` | West Walk backdrop: two-tier aqueduct, broken span, fall. |
| [descent-east-walk.png](descent-east-walk.png) | Nano Banana Edit, descent round 2 `east-walk-r2-b` | `caaf9565…b9a1` | East Walk backdrop: receding aqueduct and towers. Heavy lock notes. |
| [descent-choir-gallery.png](descent-choir-gallery.png) | Nano Banana Edit, descent round 2 `choir-gallery-r2-b` | `d91f6be6…828e` | Choir Gallery backdrop: drowned facade and great window. |
| [descent-undercroft.png](descent-undercroft.png) | Nano Banana Edit, descent round 2 `undercroft-r2` | `cfcc5cb9…9273` | Undercroft backdrop: rift, cage and chasm view. |
| [slag-warden.png](slag-warden.png) | Nano Banana Edit, [M3 round 1](../../docs/reviews/m03/refs/round-1/record.json) `warden-c` (from the owner's simplified Vessel for style and scale) | `6b1c9ad1…dc0f8` | Slag Warden: rest, wind-up and floor-sweep beats. |
| [malakor-turn.png](malakor-turn.png) | Nano Banana Edit, M3 round 1 `malakor-turn-b` | `44beafd2…f3a376` | Malakor body, gear and side profile. |
| [malakor-tells.png](malakor-tells.png) | Nano Banana Edit, [M3 round 2](../../docs/reviews/m03/refs/round-2/) `malakor-tells-r2-c` (from `malakor-turn.png`) | `009e9996…07dcaec3` | Malakor pose guide: Chain-Sweep rear-back (frame 1) and slam crouch (frame 2). The kneel comes from round 2 `r2-d` frame 3; the Brand Charge is drawn in code. |
| [wrath-furnace-walk.png](wrath-furnace-walk.png) | FLUX.2 Flash Edit, M3 round 1 `furnace-walk-b` (from `descent-undercroft.png`) | `52b7dee0…58d1ab8` | Furnace Walk: composition and light sources. |
| [wrath-slag-stairs.png](wrath-slag-stairs.png) | FLUX.2 Flash Edit, M3 round 1 `slag-stairs-b` | `5c473015…68bca455` | Slag Stairs: drip chains over marks, the Assayer's Loft. |
| [wrath-offering-floor.png](wrath-offering-floor.png) | FLUX.2 Flash Edit, M3 round 1 `offering-floor-a` | `e12e973c…4b556571` | Offering Floor: rest shrine, chained husks, sealed door. |
| [wrath-cinder-anvil.png](wrath-cinder-anvil.png) | FLUX.2 Flash Edit, M3 round 1 `cinder-anvil-c` | `86cc7604…4b557eb777` | Cinder-Anvil arena: bridge, winch walls, anvil-altar. |

Locked 2026-12-03 with owner approval. The descent backdrop guides were locked 2026-12-04 by critic review, and the owner approved building from them the same day. They guide composition and value only: the backdrops are drawn in code, and no generated pixels ship. The full hashes are in the source records and in `sha256sum v2/refs/locked/*`.

## Lock notes (owner-approved)

- **Sprite fittings:** the sprite carries the wings (2–3 px), the buckler (a 3–4 px disc) and one warm glow (lantern or censer). Each is a separate code layer that disappears when its Relic is sacrificed. The chalice, gold band and veil appear only in portraits and on the pause screen.
- **Accent:** the pale thorned halo and a thin lavender rim light. When stripped, the halo dims to grey-violet with gaps; the crack pattern is defined in code.
- **Lore:** V1's stitched linen body sits under the hood.
- **Poses:** idle in the sheet is 3/4, so take the side profile from run. Jump and fall are authored in code from run and checked against the motion clips. The stripped front view has no sword; add it in code.
- **Ring:** the still shows ten sockets. The game has seven, authored in code.
- **Superseded for the sprite (2026-12-04):** the owner's simplified concept [`refs/owner-concepts/vessel-simplified.png`](../owner-concepts/vessel-simplified.png) (`15ce2c98…483c`) is now the in-game sprite authority. The sprite carries no wings, buckler or lantern, and shows no sword; the slash is a crescent. Relic loss shows on the halo. `vessel-poses.png` and the fitting notes above still apply to portraits.
- **Superseded:** the porcelain-mask `vessel-turn-a` from 2a round 2 is not locked.

## Descent backdrop lock notes (critic, 2026-12-04)

These are defects the code build must not copy:
- **All rooms:**
  - Waterfalls pour only from visible spouts, broken channels or ledges, never from the frame edge.
  - Chains hang from something visible.
  - No green moss: use frosted lilac-grey moss and white crystal sprigs.
  - Amber appears only in lantern and window cores.
  - No statues, people, text, sparkle particles or dotted snow noise.
  - The blobby lilac vignette border in the Ring and Undercroft images is not stone. Use a dark, real stone frame.
- **Ring:** the outer falls (x 220 and 1045 in the image) need cliff spouts.
- **West Walk:**
  - Not the green cone spire, nor the green flecks.
  - Not the orange ember glow at the water's edge, nor the chimney smoke.
- **East Walk:**
  - Empty niches with a lantern, not saint statues.
  - Replace the mirrored right shrine with a broken lower tier or cliff.
  - Keep only the falls off the aqueduct parapet; drop the three that start at the frame top.
  - No green shrine spires.
- **Choir Gallery:**
  - The facade rises past the frame top.
  - Broken flying-buttress spans lie in the water. These are drawn in code.
  - No frost tuft on a thin unsupported bracket.
- **Undercroft:**
  - Not the thin full-height vertical lines.
  - Falls are pale lilac-white; teal appears only in the pool.

### Depth recipe for the code build

1. Five depths behind play: sky, ghost spires (parallax factor 0.05), massif and great window (0.1), tower city and aqueducts (0.22), and near ruins (0.38). The foreground sits in front of play.
2. Sky and ghost spires are flat silhouettes running off the top, with no tracery. The massif carries one simple, whole, backlit window.
3. The tower city and aqueducts get one level of arch and tracery and falls from visible spouts, but no foliage.
4. The near ruins carry the full detail: frosted moss, roots, crystal sprigs, rubble and spout falls. The foreground is a dark stone frame.
5. Each step back gets about 15–20% more mauve haze toward the sky value, with a soft fog band between depths. Amber appears only at the play and near-ruin depths, plus a dimmed core in the great window.

## Wrath lock notes (critic, 2026-12-06)

Picked by an independent critic; the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m03/refs/critic-r1.md). The ones the code build must follow:
- **Slag Warden:** keep the three beats and the low, level sweep. Use a flat toothed rake head (as in round 1's `warden-a`), not the reaper-like pick. **Owner override (2026-12-06, after playtesting 3.6): not a rake at all.** It is a short haft with a heavy chain and a spiked iron weight, whirled overhead in the tell and flung along the floor, so the reach reads as a thrown weight paying out its chain. No amber on the armour: amber only in the slag and behind the cage bars. Indigo iron and a rust-brown apron, so it never reads as a big Vessel; at least two cage bars over a lit slit.
- **Malakor:** pointed hood, wide amber visor slit (never a dot), oxblood tabard, square hammer held in one fist, chain dragging in every view, one short branding iron at the hip. Scale is 1:6 to the Vessel, not the sheet's 1:4.4. No halo-like spikes.
- **Malakor tells:** no sheet has four poses or a low enough charge. Bend the slam crouch's knees about twice as far; build the charge bent double at 36 of 96 px; the kneel has one hammer laid flat in front and a lower bowed head. When he bends, the visor must stay a slit, never a dot. One hammer only; no amber chevrons on the shafts.
- **All four rooms:** they are side-on in the game, not perspective floors; indigo stone and copper haze, not grey stone and white fog; no particle flecks.

## Great Door lock notes (critic, 2026-12-07)

Picked by an independent critic for Milestone 4.1; the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/refs/critic-r1.md), the review in [m04-references](../../docs/reviews/m04-references.md).
- **The Door (`door-ring.png`, door-a):** the Ring centred on the seam of the two leaves, its seven locks spaced round it from the top as `lockPosition` places them, at the game's `RING.outer` of 50, with the seven socket bosses of `ring-crossing.png` (door-a has none). Not door-a's steel-blue padlocks.
- **The leaves (`door-leaves.png`, door-b):** two flat plank leaves with iron straps and a hard seam; a chain runs from each lock to a leaf or jamb, so the locks visibly hold the door shut. Not door-b's six-lock count.
- **The medallions (`door-lit.png`, door-c, glow only):** seven in door-a's arc. Two states only: unlit, a dark iron disc with a dim mauve glyph and no glow; lit, door-c's full amber blaze.
- **The locks:** the game's own lock, squat dark indigo iron about 9×8 px, lit lavender on the top and left edges. Never gold, brass or steel. Amber only while a lock heats and breaks; a broken lock leaves its sprung shackle on the rim.
- **The hall (`door-hall.png`, hall-d):** side-on. The cage lands on a ledge at the left, a bridge crosses the chasm past a fall, a walkable stair climbs to the Door terrace at the right. The Door is drawn at full scale, so the hall is two screens wide. Cyan becomes indigo and mauve haze; falls are pale lilac-white and pour from a visible ledge, teal only in a pool. The bridge needs a pier or an arch under its open span. Add frosted moss, roots and crystal sprigs. The cage rail runs up past the frame top. Follow the depth recipe above.
- **The Door opened (`door-open.png`, open-a, for 4.4):** the Ring split at the seam, one half on each leaf; all seven medallions blaze; the chains lie fallen and the sprung shackles stay on the Ring halves, not a pile of padlocks. Leaves flat and rigid. Beyond them a dark indigo passage ends at a sealed gate, not a violet portal.

## Gilded Spire lock notes (critic, 2026-12-09)

Picked by an independent critic for 4.5a; the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/spire/refs/critic-r1.md), the review in [m04-spire-references](../../docs/reviews/m04-spire-references.md).
- **Choir Sentinel (`spire-sentinel.png`, sentinel-d):** three beats: guard, overhead wind-up, and a low lunge-sweep at hip height. Use sentinel-c's T-shaped visor, not a plain slit (that is Malakor's). No halo and no lavender crescent: those are the Vessel's.
- **Bell Moth (`spire-bell-moth.png`, bell-moth-d):** the tell is the bell tipping mouth-forward and lighting, drawn as a 1 px rim brightening, not a soft glow. Two cold-gold eyes or none, never one white dot. The dive is built in code from bell-moth-b's clapper used as a stinger.
- **Aurelia (`aurelia-turn.png`, turn-c):** her body, gear and palette come from here in every pose: the arched-bell staff, gold cuirass, cream robe with a gold hem, and wings from the shoulders. About 5× the Vessel. Its side view is really 3/4, so the true profile is drawn in code. Her halo is a cracked white ring of light (owner, 2026-12-09), never the Vessel's thorned lavender one; no eye dots in a dark hood.
- **Aurelia tells (`aurelia-tells.png`, tells-b, pose guide only):** dive, hymn and stagger shapes from tells-b; the wing beat from round 1's tells-a frame 1 (wings spread flat). Its palette, staff head, face and dark tendrils drift from the turnaround and are not copied.
- **Pilgrim Landing (`spire-pilgrim-landing.png`, b):** three arches frame the far gilded spire over a cloud sea, with banners hung from the vault and a gold balustrade.
- **Bell Shaft (`spire-bell-shaft.png`, c):** one gilded frame on brackets carries every bell. Bracket ledges zigzag up both walls as the wall-jump ladder, with one lancet as the light shaft. Its right niche, emptied, becomes the Bell Moth's side bay.
- **Choir Landing (`spire-choir-landing.png`, c):** a raised slab over an open tracery undercroft (the base-jump loop), and a gilded Archive door.
- **Spire trial (`spire-trial.png`, a):** the bell hangs by straps from a beam set into the vault. Stack it two or three storeys into a vertical belfry.
- **All four rooms:** side-on, not perspective; no statues, figures, microphones, snow flecks or floating shards. The pale haze is lilac-white over indigo stone, not grey; falls come only from visible spouts; frosted lilac-grey moss and ruins as in the Descent recipe.

## Vault of Gilded Sorrow lock notes (critic, 2026-12-14)

Picked by an independent critic for 4.6a from [round 1](../../docs/reviews/m04/vault/refs/round-1/record.json) (provenance, prompts and hashes); the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/vault/refs/critic-r1.md), the review in [m04-vault-references](../../docs/reviews/m04-vault-references.md).

- **Brass Bailiff (`vault-bailiff.png`, bailiff-d):** three distinct beats: guard behind the coin shield, flail overhead, strike with the shield swung back and the flail low. Keep the strike in side profile. Use an unlit coin-slot visor with a brass lip, not a lit slit (Malakor's); bailiff-b's dull-brass helm is the better helm.
- **Coin Scarab (`vault-scarab.png`, scarab-a):** the split-shell tell is the cycle's only tall shape; pivot it on the back legs so it truly rears. No red mouth or cog shapes; scarab-b's coin-band shell is the better shell.
- **Midas-Vane (`midas-turn.png`, midas-turn-b):** the only true side profile, the three views in agreement: crown grown into the skull, coin-sewn ledger-black robe, scales worn as a yoke, the chained ledger. Give him a dull-gold face mask with dark eye cuts and no glow, not two amber dots. Borrow midas-turn-c's coin-button placket down the robe as the source of the coins he scatters.
- **Counting Hall (`vault-counting-hall.png`, a):** desks, scales, chained ledgers and narrow gold window light; the fall pours from a visible ledge.
- **Balance Bridge (`vault-balance-bridge.png`, b):** a side-on deck with the beam-and-pans balance and the Ledger Room door. Pan chains must hang clear of the deck, and the span needs a visible support. Draw its plaque blank or leave it out.
- **Hoard Descent (`vault-hoard-descent.png`, c):** the only one open at the bottom, with a wide landing for the Scarab. Build it as one storey and stack it two or three screens tall; every ledge supported, chains anchored.
- **Hoard Chamber (`vault-hoard-chamber.png`, a):** a cracked vault leaking narrow gold light over the arena and the hanging scale. No base plate on a hanging scale, no lightning-like cracks; coin dunes read as coins, not sand; the fall needs a visible source.
- **All rooms:** side-on, never perspective or mirrored; indigo stone, not grey; no fog streaks across the frame, no snow; ivy dark, not bright green; obsidian black and glassy, not veined marble.

## Clockwork Cloister lock notes (critic, 2026-12-16)

Picked by an independent critic for 4.7a from [round 1](../../docs/reviews/m04/cloister/refs/round-1/record.json) (provenance, prompts and hashes); the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/cloister/refs/critic-r1.md), the review in [m04-cloister-references](../../docs/reviews/m04-cloister-references.md).

- **Clockwork Custodian (`cloister-custodian.png`, custodian-b):** the only sheet whose patrol, tell and strike differ at a glance; the tell swings the bell-weight up high behind. Draw it in strict side view, with custodian-a's chain drum on its back. The weight must land in front of it, not behind. No lit eye slot and no lavender crackle on the gear: a faceless bell-dome head. About 32 px tall in game (2× the Vessel), not the sheet's 3.6×.
- **Obediah (`obediah-turn.png`, obediah-turn-a):** the only true side profile; the loupe, the clock frame on his back and the key as a staff, the three views in agreement. No lit eyes: use obediah-turn-d's dull brass loupe and its plain dark-iron frame, without the spiked ring on the frame's crest, which reads as the Vessel's halo. About 80–90 px tall in game, 100 px to the top of the frame.
- **Sundial Court (`cloister-sundial-court.png`, c):** a single sundial at one side (a and b mirror two); the fall pours off a visible arcade.
- **Counterweight Stair (`cloister-counterweight-stair.png`, b):** the cleanest tiers and real counterweights; the upper alcove on a bracket suits the Bell Moth. It is not a true shaft: build it as stacked rooms two or three screens tall.
- **Sleeping Gallery (`cloister-sleeping-gallery.png`, b):** the least mirrored; sleeping niches to the left, the workshop door by a bench and tools to the right under a great stopped clock.
- **Dormitory (`cloister-dormitory.png`, b):** the only pendulum drawn as one object, the largest cracked clock face with its gears, and high side ledges. Hang the pendulum from the vault, not from a side wall.
- **All rooms:** side-on, never perspective or mirrored (no elliptical dials or receding floors); indigo stone, not the batch's grey; no fog streaks across the frame, no dust flecks; tick marks on clock faces, never Roman numerals (text); stairs side-on, not 3/4.

## Mirror-Spire Gardens lock notes (critic, 2026-12-17)

Picked by an independent critic for 4.8a from [round 1](../../docs/reviews/m04/gardens/refs/round-1/record.json) (provenance, prompts and hashes); the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/gardens/refs/critic-r1.md), the review in [m04-gardens-references](../../docs/reviews/m04-gardens-references.md).

- **Glass Sentry (`gardens-glass-sentry.png`, glass-sentry-d):** the only thin one, and the only sheet whose guard, tell and thrust differ at a glance. The tell must face the same way as the thrust, with the blade drawn back behind it. A slender rapier, not a longsword; no hood and no cape; the head a flat framed mirror. About 32–34 px tall in game.
- **Mirror Moth (`gardens-mirror-moth.png`, mirror-moth-d; its dive from `gardens-mirror-moth-dive.png`, mirror-moth-a):** the slimmest body and the only vertical silver fold line. Folded, only that line shows. The dive sweeps the wings back. Straight window leading on the wings, not insect veins. About the Vessel's size.
- **Syrinx (`syrinx-turn.png`, syrinx-turn-a):** a true side profile, shards on one shoulder. The side and back views show one blade: draw a blade at both ends in every view. Carry the spear low or on the diagonal: upright, it repeats Aurelia's staff. Faceted shards as in syrinx-turn-d, not coral. A small cracked mask inside the hood. About 64–72 px to the hood, settled in 4.8d.
- **Her reflections:** only Syrinx has the bright mask and the filled silver cape. A reflection is flat black glass with a broken outline and a gap at the waist. Dim the great mirror's cracks behind the fight.
- **Pale Terrace (`gardens-pale-terrace.png`, b):** one mirror at one side, an off-centre break in the balustrade, the fall from a broken aqueduct.
- **Reflecting Stair (`gardens-reflecting-stair.png`, c):** the least mirrored, its ledges on stone arches. Not a true shaft: stack it two or three storeys.
- **Mirror Court (`gardens-mirror-court.png`, a):** the best distance, an alcove on corbels, and the dark opening off to one side.
- **Shattered Hall (`gardens-shattered-hall.png`, c):** the most irregular break, one supported ledge a side, a clear floor. Put the blow off-centre; the fallen pieces are flat mirror glass, not crystals.
- **All rooms:** side-on, never perspective or mirrored; indigo stone, not the batch's blue-grey slate; no fog streaks; cracks in mirrors dim, not bright white.

## Ruby Sanctum lock notes (critic, 2026-12-19)

Picked by an independent critic for 4.9a from [round 1](../../docs/reviews/m04/sanctum/refs/round-1/record.json) (provenance, prompts and hashes); the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/sanctum/refs/critic-r1.md), the review in [m04-sanctum-references](../../docs/reviews/m04-sanctum-references.md).

- **Wax Penitent (`sanctum-wax-penitent.png`, wax-penitent-c):** walk, tell and blow are three outlines at 24 px, and the wax face is blank. Give it wax-penitent-d's long, thick arm, so the blow has reach, and a's upright rear for the tell. A deformed arm, never a ball on a handle: that is the Brass Bailiff. The face and the fist must not be two equal white circles.
- **Censer Moth (`sanctum-censer-moth.png`, censer-moth-b; its tell from `sanctum-censer-moth-tell.png`, censer-moth-d):** the weakest pick. A level, furred body with the censer hung clear on a chain. No lit eye. Tell: wings up, the one censer behind and high. Attack: wings swept back, the censer far ahead on a straight chain. Not d's second censer or its purple slash. About the Vessel's size.
- **Ignis (`ignis-turn.png`, ignis-turn-c):** gaunt, severe, fully clothed and blindfolded. No skull face and no red specks. Candles melted to one side, never an even crown. Head and candles tilted, listening. The beam is thin and level, as in ignis-turn-a; the chains long, as in d. Height and moves are settled in 4.9d.
- **Votive Aisle (`sanctum-votive-aisle.png`, b):** side-on candle tiers, wax over the floor's edge. Break the mirror symmetry; light only some candles; the kneeler is plain wood.
- **Candle Tiers (`sanctum-candle-tiers.png`, b):** stack it two or three storeys. Stone arches under every ledge and a thin fall on the wall, as in a. No candles on the walking line.
- **Pyre Altar (`sanctum-pyre-altar.png`, a):** the altar square-on, floor on both sides of the channel. The row of stalls from b.
- **Heart-Forge (`sanctum-heart-forge.png`, a; its round window from heart-forge-c, not locked):** hang the heart off-centre and above her head. No open fires, and one ledge a side.
- **All rooms:** side-on, never perspective or mirrored; indigo stone, not the batch's slate; no fog streaks. Keep crimson cloth out of the Moth's air, lit candle banks from directly behind the Penitent, and dark wall, not haze, behind Ignis's candles.

## Osseous Maw lock notes (critic, 2026-12-19)

Picked by an independent critic for 4.10a from [round 1](../../docs/reviews/m04/maw/refs/round-1/record.json) (provenance, prompts and hashes); the full notes with image coordinates are in [critic-r1.md](../../docs/reviews/m04/maw/refs/critic-r1.md), the review in [m04-maw-references](../../docs/reviews/m04-maw-references.md). Images named as borrowed are not locked.

- **Rib Crawler (`maw-rib-crawler.png`, rib-crawler-d):** the tell is a rib cage opening at the front like a trap. Take the attack from rib-crawler-c: head down, back legs high. A blunt animal skull plate, never a human skull. It snaps on the spot and does not charge, so it is not the Coin Scarab. 16–18 px tall, 32–36 long, five or six ribs.
- **Cistern Leech (`maw-cistern-leech.png`, cistern-leech-a):** a ringed hump, a tall column, a long low lunge. The round eyeless mouth from b, in profile; the body rooted in the water, from d. Mouth closed in the tell, the head drawn back. No eyes and no snake jaws.
- **Vorag (`vorag-turn.png`, vorag-turn-c):** the long body and tail, and the closed, sad front face. The risen pose and small chain from b, the shallow lid carvings from a. Jaw shut in every quiet pose; worn blocks for teeth; dull ochre wax, not gold; a near-black mouth, not purple. Size and moves are settled in 4.10d.
- **Rib Walk (`maw-rib-walk.png`, b):** ribs that reach the floor as arches, unevenly spaced along the room, with a's broken stumps behind the play line. One dry channel along the floor's edge. Long bones only in the niches, no skulls.
- **Cistern Steps (`maw-cistern-steps.png`, c):** one route crossing the shaft, not two facing stairs. Paired bone brackets under the ledges, the lever's linkage, and b's low arch and side channel. A tide line on the wall above the water.
- **Offering Table (`maw-offering-table.png`, b):** the table spans most of the hall. Chutes and empty hooks; old wax hangs dry. The jaw arch is lower jaw bones only, from c, tall enough to walk under.
- **Gullet-Vault (`maw-gullet-vault.png`, c):** a wide floor and plain dark pool under ribs closing from above, one bank longer; b's parallel ribs from a broken spine. One ledge a side. Keep at least 170 px of dry floor each side.
- **All rooms:** side-on, never perspective or mirrored; indigo stone, not the batch's slate; no fog streaks; bone or lilac-grey foliage. Their layouts must not repeat the Sanctum's.

## Audio

[`audio/`](audio/) holds the mp3 originals of the shipped sounds: the chosen ElevenLabs Sound Effects v3 takes, and all five ElevenLabs Music v2.5 pieces, two of them unused title candidates. [`assets/audio/`](../../assets/audio/README.md) lists each prompt, setting and processing step. Unlike the images above, these ship after trimming, normalising and loop crossfading (owner exception: effects 2026-12-05, music 2026-12-06).

## Vespera lock notes (owner's picks, 2026-12-22)

Nano Banana Edit. Prompts and hashes: [round 2](../../docs/reviews/m05/vespera/refs/round-2/record.json), [round 3](../../docs/reviews/m05/vespera/refs/round-3/record.json).

- **Vespera (`vespera-turn.png`, look E):** body, face, blonde hair, white and gold plate and gown, the black iron collar with a cold light in its seam, the heavy chain. Sword and lance are two weapons, not one.
- **Halo and wing tips (`vespera-halo.png`, look F):** the shattered golden halo with loose shards, gold tips on white wings, sword and lance apart. Nothing else from it.
- **Poses (`vespera-pose-lance.png`, `-sword`, `-wings`, `-hauled`, guides only):** the lance picture is the throw, not the tell; the hauled figure must lie on her back with her head to the gate; the kneel must be a real kneel. Corrections in the [review](../../docs/reviews/m05-vespera-references.md#her-poses-round-3).
- **The chain is always one chain,** iron wrapped in pale light, brighter than in any picture.

## Vespera's hall lock notes (owner's picks, 2026-12-22)

Both are FLUX.2 Flash Edit from `door-open.png`. Prompts, seeds and hashes: [round 1 record](../../docs/reviews/m05/vespera/refs/round-1/record.json).

- **The hall before the gate (`door-gate-hall.png`, gate-hall-c):** the tall barred gate with its pale seal at the right, the low door and candles at the left, broken vault, and drowned towers and falls behind. The build draws a flat side-on floor, one low step at the gate, indigo stone rather than slate, and less mirrored arches.
- **The passage (`door-passage.png`, passage-c):** a stair on solid masonry, the shrine in its niche, water below the arches. The build draws the stair side-on and the arches unequal.

## Nehushtar and the finale's scenes (5.8, owner's picks 2026-12-22)

Nano Banana Edit (him) and FLUX.2 Flash Edit (scenes). Prompts and hashes: [round 1](../../docs/reviews/m05/archbishop/refs/round-1/record.json), [round 2](../../docs/reviews/m05/archbishop/refs/round-2/record.json).

- **Him (`nehushtar-turn.png`, look C):** the solid black body, round empty head, two pale points, stitched mitre, ragged hem, the side view.
- **Wingspan (`nehushtar-wingspan.png`, look D):** the size and sweep of the wings only. Black seams where they are joined on (look A).
- **Poses (`nehushtar-pose-gather.png`, `-cast`, `-hang`, `-held`):** six wings always, as in `-cast`; exactly seven hands. Corrections in the [review](../../docs/reviews/m05-archbishop-references.md#his-poses-round-2).
- **Night (`finale-night.png`):** the ruins stand up out of the cloud, never on floating islands; the moon is a glow.
- **Dawn (`finale-dawn.png`):** no stray figure, no mirror symmetry, pale gold rather than orange.
- **Outside (`outside-rain.png`):** a flat side-on road.
