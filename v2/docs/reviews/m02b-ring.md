# Milestone 2b · Reliquary Ring crossing

> **Pruned 2026-12-05:** superseded capture rounds and rig sheets linked below were removed from the working tree after owner approval. Only the final round of each pass is kept. The earlier ones are in git history at commit `64d7c00` (`git show 64d7c00:v2/docs/reviews/<path>`).

The owner approved the round 6 Vessel and said "Start the Ring" on 2026-12-03. This document covers the first lit room: the single-screen Reliquary Ring crossing, built against the [cathedral anchor](../../../main-ref/Gothic%20Cathedral%20of%20Mist%20and%20Light.png) and the locked [`ring-crossing.png`](../../refs/locked/ring-crossing.png). Everything on screen is drawn in code. No image files are added and there were no FAL charges.

Play it at `v2/?room=ring`. `G` cycles the debug views.

## Renderer: G-buffer and lighting

[`src/engine/renderer.js`](../../src/engine/renderer.js) now runs these passes at 640×360:

| Pass | Draws | What it does |
| --- | --- | --- |
| geometry | 1 | Draws coded rectangles into two targets. The first holds albedo plus emissive. The second holds a 2D normal, layer depth (0 near, 1 sky) and an occluder flag. Each rectangle carries its own material. |
| lighting | 1 | Up to 32 point lights, with Lambert shading on the normals and a quadratic falloff. Lights cast shadows by marching the occluder mask, but only onto background layers (depth > 0.3), so play-layer faces stay lit by lamps in front of them. It also adds ambient light that dims with depth, depth fog (a gradient with a pale centre), haze in-scatter around each light, enveloped light shafts, bottom mist, and a 4×4 ordered dither so gradients step by pixel instead of banding. A "personal" flag keeps the Vessel's own Lantern from lighting the Vessel. |
| bloom | 3 | Extracts at half resolution: emissive pixels, plus bright pixels on layers nearer than depth 0.5. Haze, shafts and distant glass never bloom. Then a separable 9-tap blur. |
| present | 1 | Composites lit colour and bloom per native pixel, so bloom stays pixel-stepped, then upscales nearest. It also shows the debug views. |

Rooms without a lighting record skip lighting and bloom and present their albedo. The grey-box chamber, shaft and rig captures come out byte-identical to the previous renderer. Simulation never reads lighting.

## Materials

[`src/game/materials.js`](../../src/game/materials.js) holds separate drawing modules:
- **Stone:** coursed masonry with mortar and hashed brick faces, pale lavender lips, and heavy corbelled tiers with drips.
- **Iron:** chains and lanterns.
- **Banner cloth:** sways from the top with a travelling wave and has a swallowtail and sigil.
- **Wax:** candles whose flames flicker on the tick.
- **Pale flora.**
- **Gothic arch and spire helpers.**

Cloth, chains, flames, flora, the veil and the font sparks all advance on the simulation tick.

## The room

The collision grid is [`ringGrid`](../../src/game/greybox-grids.js) and the art is [`src/game/ring-art.js`](../../src/game/ring-art.js). The room is one fixed 640×360 screen.

**Layout**
- A bridge deck crosses the whole screen.
- West side: a terrace, a balcony, then a hanging walk on two chains that ends at a sealed door to Vespera's perch.
- East side: an eight-step stair, the tier with the statue, the gallery, then the loft, which ends at a sealed iron door to Roland's muster.
- The two doors at the ends of the walks are sealed until the Narthex is built.
- Every rise between standing surfaces is 56 px, against a 64 px jump. The verifier checks that every raised surface has a standing place within 56 px below it. This is a static check, not a played route.

**Ring**
- The Ring has seven sockets on an iron band with radial normals.
- Each sacrificed Relic glows in its own socket with a saturated rim, and also lights the room.
- A violet veil shimmers inside the Ring, denser for each Relic it holds.
- With every Relic worn, the sockets are black with one cold catchlight each, and the Vessel's Lantern lights the floor around it.
- Assumption to confirm: sacrificed Relics rest in the Ring.

**Layers, back to front**
1. Sky
2. Far spires
3. Clerestory and rose window
4. Arcade bridge, at depth 0.8 so it never reads as a ledge
5. Near tower walls with pierced, traceried windows
6. Undercroft water
7. Play masonry
8. Props
9. Vessel
10. Near-black framing: edge pillars, a jagged ceiling, undercroft pillars and chains

**Lights:** six lanterns (four hanging and swaying, two on posts), the teal font, the east window and door glow, statue candles, the socket glows and the Vessel's Lantern.

## Builder and critic rounds

| Round | Critic finding | Change |
| --- | --- | --- |
| 1 (no captures kept, [manifest](m02b/ring/captures-r1/manifest.json)) | **One more round.** Layout and palette were right. The lanterns were not focal points: depth falloff and fog swamped their pools. Full and zero Relic states were weak, with socket colours blowing out. Platforms were thin strips. The background bridge rail looked walkable. Two upper platforms were dead ends, the centre was empty, the shafts repeated and also bloomed, and the Vessel was untested on dark brick. | All eight fixed: haze in-scatter and a weaker depth falloff for lights; socket rims, the veil and catchlights; corbelled tiers; the bridge pushed back; sealed upper doors from the world plan; a clerestory and rose window; enveloped shafts and near-only bloom; terrace and stair captures. |
| 2 (no captures kept, [manifest](m02b/ring/captures-r2/manifest.json)) | **Ready for owner review.** The anchor match, focal points, full and zero states, routes and framing all work. Notes: the clerestory sill read as a bridge, distant glass still bloomed, a zero-Relic terrace capture was missing, three socket colours were too close to yellow, and the lantern glass leaned lime. | All five applied: sill broken into pieces, bloom gated by depth, a `ring-terrace-zero` capture, censer moved toward red and lantern toward amber, warmer glass. |

The final captures are in [`m02b/ring/captures-r3/`](m02b/ring/captures-r3/). Each scene comes at 1x, 2x and 960×540:
- `ring-full`, `ring-zero`, `ring-tier`, `ring-terrace`, `ring-terrace-zero`, `ring-stair`
- the debug views: `ring-albedo`, `ring-normal`, `ring-depth`, `ring-occluder`, `ring-light`, `ring-bloom`
- the rig stages
- the Milestone 1 scenes

## Pass timings

[Profile](m02b/ring/captures-r3/manifest.json): 600 frames walking the deck past the Ring and font, with every Relic worn, on an RTX 4070 Ti through ANGLE D3D11.

| | p50 | p95 | p99 |
| --- | --- | --- | --- |
| Frame interval | 6.1 ms | 6.2 ms | 6.2 ms |
| CPU per frame | 1.8 ms | 2.2 ms | 2.7 ms |
| GPU per frame | 0.22 ms | 0.27 ms | 0.69 ms |

| Pass | GPU p95 |
| --- | --- |
| geometry | 0.075 ms |
| lighting | 0.096 ms |
| bloom | 0.069 ms |
| present | 0.073 ms |

There are 6 draw calls and no frames at or above 25 ms.

As a worst-case stand-in, I ran the same profile on SwiftShader, which renders on the CPU ([software profile](m02b/ring/software-profile.json)). The lit Ring took 36 ms per frame (p50), with 20 ms of that in the lighting pass. The unlit shaft took 18 ms on the same software renderer. So lighting roughly doubles the cost of a frame, and the lighting pass is the main cost. This is not an Iris Xe sample; the hardware-floor run is still open from Milestone 1.

## Open for owner review

- Does the crossing match the anchor closely enough to build the rest of the Narthex in this style?
- Is it right that sacrificed Relics glow in the Ring sockets?
- The stripped Vessel reads on the dark terrace mainly because of the nearby lantern. A rim term or back-haze behind the tier tops is the fallback if the owner finds it too dark.
- The lantern glass still reads yellow rather than deep amber at full brightness.
- The Iris Xe hardware run is still pending.
