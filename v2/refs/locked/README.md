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

## Audio

[`audio/`](audio/) holds the mp3 originals of the shipped sounds: the chosen ElevenLabs Sound Effects v3 takes, and all five ElevenLabs Music v2.5 pieces, two of them unused title candidates. [`assets/audio/`](../../assets/audio/README.md) lists each prompt, setting and processing step. Unlike the images above, these ship after trimming, normalising and loop crossfading (owner exception: effects 2026-12-05, music 2026-12-06).
