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

Locked 2026-12-03 with owner approval. The full hashes are in the source records and in `sha256sum v2/refs/locked/*`.

## Lock notes (owner-approved)

- **Sprite fittings:** the sprite carries the wings (2–3 px), the buckler (a 3–4 px disc) and one warm glow (lantern or censer). Each is a separate code layer that disappears when its Relic is sacrificed. The chalice, gold band and veil appear only in portraits and on the pause screen.
- **Accent:** the pale thorned halo and a thin lavender rim light. When stripped, the halo dims to grey-violet with gaps; the crack pattern is defined in code.
- **Lore:** V1's stitched linen body sits under the hood.
- **Poses:** idle in the sheet is 3/4, so take the side profile from run. Jump and fall are authored in code from run and checked against the motion clips. The stripped front view has no sword; add it in code.
- **Ring:** the still shows ten sockets. The game has seven, authored in code.
- **Superseded for the sprite (2026-12-04):** the owner's simplified concept [`refs/owner-concepts/vessel-simplified.png`](../owner-concepts/vessel-simplified.png) (`15ce2c98…483c`) is now the in-game sprite authority. The sprite carries no wings, buckler or lantern, and shows no sword; the slash is a crescent. Relic loss shows on the halo. `vessel-poses.png` and the fitting notes above still apply to portraits.
- **Superseded:** the porcelain-mask `vessel-turn-a` from 2a round 2 is not locked.
