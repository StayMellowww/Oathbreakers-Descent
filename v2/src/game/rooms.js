import { ASCENT_ROOMS, makeSky } from "./ascent.js";
import { CONFIG } from "../config.js";
import { rect, TileMap } from "../engine/physics.js";
import { makeDecks } from "./decks.js";
import { makeHazards } from "./hazards.js";
import { settleFlood } from "./cistern.js";
import { A as AURELIA } from "./aurelia.js";
import { chamberGrid, ringGrid, shaftFloorGrid, shaftHeadGrid } from "./greybox-grids.js";
import { choirGalleryGrid, eastWalkGrid, undercroftGrid, westWalkGrid } from "./hub-grids.js";
import { ROAD_GRID } from "./ending-road.js";
import { doorHallGrid, doorPassageGrid, gateHallGrid } from "./door-grids.js";
import {
  assayersLoftGrid, cinderAnvilGrid, furnaceWalkGrid, offeringFloorGrid, slagStairsFootGrid, slagStairsHeadGrid,
} from "./wrath-grids.js";
import {
  bellShaftGrid, bellShaftHeadGrid, choirArchiveGrid, choirLandingGrid, pilgrimLandingGrid, spireTrialGrid,
} from "./spire-grids.js";
import {
  balanceBridgeGrid, countingHallGrid, hoardChamberGrid, hoardDescentFootGrid, hoardDescentGrid, ledgerRoomGrid,
} from "./vault-grids.js";
import {
  counterweightStairGrid, counterweightStairHeadGrid, dormitoryGrid, keepersWorkshopGrid, sleepingGalleryGrid, sundialCourtGrid,
} from "./cloister-grids.js";
import {
  behindTheGlassGrid, mirrorCourtGrid, paleTerraceGrid, reflectingStairGrid, reflectingStairHeadGrid, shatteredHallGrid, silveredCorridorGrid,
} from "./gardens-grids.js";
import {
  candleTiersFootGrid, candleTiersGrid, heartForgeGrid, pyreAltarGrid, votiveAisleGrid, votiveNicheGrid,
} from "./sanctum-grids.js";
import {
  cisternStepsFootGrid, cisternStepsGrid, gulletVaultGrid, lowChannelGrid, offeringTableGrid, ribWalkGrid,
} from "./maw-grids.js";

export const ROOM_SEED = 0;
const size = CONFIG.tileSize;
export const MAX_ROOM_ROWS = CONFIG.height / size;
// Stacked rooms share world x. "below" and "above" name the room across the bottom or top edge.
const layouts = {
  chamber: { name: "Practice Chamber", grid: chamberGrid, link: "shaft", direction: 1 },
  shaft: {
    name: "Shaft Head", grid: shaftHeadGrid, link: "chamber", direction: -1, below: "shaft-floor",
  },
  "shaft-floor": {
    name: "Shaft Floor", grid: shaftFloorGrid, above: "shaft",
    returnGuide: { x: 188, feet: 328 },
  },
  // Milestone 2b: the lit Narthex. Doors are grid digits. A "walk" door opens when the body walks
  // through it outward (face is the outward direction); an "enter" door opens on an Up press and
  // the arrival faces `face`. Each door names the room and door it leads to.
  ring: {
    name: "Narthex Crossing", grid: ringGrid, art: "ring",
    keepClear: [[300, 72], [381, 34], [540, 30]], // the Ring, the font, the Keeper statue
    doors: {
      1: { to: "west-walk", door: 1, mode: "walk", face: -1 },
      2: { to: "east-walk", door: 1, mode: "walk", face: 1 },
      3: { to: "choir-gallery", door: 1, mode: "enter", face: 1 },
      4: { to: "choir-gallery", door: 2, mode: "enter", face: -1 },
      5: { to: "undercroft", door: 1, mode: "enter", face: 1 },
    },
  },
  // West walk: Cassian's forge on the hall floor; Maelis's confessional on the tower balcony,
  // 144 px up. A timber landing hangs off the balcony's edge with a ladder down to the hall floor, which is how she
  // comes and goes (owner, 2026-12-22); the pier can still be climbed by wall jumps.
  "west-walk": {
    name: "West Walk", grid: westWalkGrid, art: "hub",
    doors: {
      1: { to: "ring", door: 1, mode: "walk", face: 1 },
      // The Wrath arch: an enter door into the Iron Cinder-Quarry, in the forge hall (owner,
      // 2026-12-06). A paid gate (3.7): in the story it stays barred until a Relic is impaled on
      // its altar (`wing` names the gate in the record's `gates`).
      2: { to: "furnace-walk", door: 1, mode: "enter", face: -1, wing: 0 },
    },
    npcs: [{ id: "cassian", name: "Cassian", station: "forge", x: 600, feet: 296, face: -1 },
      { id: "maelis", name: "Maelis", station: "confessional", x: 96, feet: 152, face: 1 }],
    arches: [{ id: "wrath", x: 412, feet: 296, wing: 0 }],
    ladders: [{ x: 318, top: 152, feet: 296, landing: { x: 296, w: 32 } }],
    // The Wrath arch's Relic altar (3.7), on the hall floor east of the arch, clear of the slab.
    altars: [{ wing: 0, x: 466, feet: 296 }],
  },
  // East walk: Lust's arch on the bridge; Greed's arch on the statue tier's top step, reached up
  // the mid ledge (56 px) and tier (64 px) faces by wall jumps. Two hanging slabs reach west from
  // the tier as an optional loop.
  "east-walk": {
    name: "East Walk", grid: eastWalkGrid, art: "hub",
    doors: {
      1: { to: "ring", door: 2, mode: "walk", face: -1 },
      // Lust's arch (4.9b): an enter door into the Ruby Sanctum, a paid gate.
      2: { to: "votive-aisle", door: 1, mode: "enter", face: 1, wing: 6 },
      // Greed's arch (4.6b): an enter door into the Vault of Gilded Sorrow, a paid gate.
      3: { to: "counting-hall", door: 1, mode: "enter", face: -1, wing: 4 },
    },
    npcs: [],
    arches: [{ id: "lust", x: 476, feet: 288, wing: 6 }, { id: "greed", x: 924, feet: 152, wing: 4 }],
    // Greed's Relic altar (4.6e), on the statue tier beside the arch: west of it, the end wall being east.
    // Lust's (4.9e), on the bridge east of its arch.
    altars: [{ wing: 6, x: 512, feet: 288 }, { wing: 4, x: 888, feet: 152 }],
  },
  // Choir gallery: Pride's tier (west face, wall jumps), then stepping stones over the flooded
  // basin to Vespera's perch on the lone bridge and on to Envy's tier (east face, wall jumps), and
  // Roland's muster desk. Two doors lead down to the Ring's upper walks. A fall into the basin
  // drowns: the Vessel returns to where it last stood, one mask lighter.
  "choir-gallery": {
    name: "Choir Gallery", grid: choirGalleryGrid, art: "hub",
    doors: {
      1: { to: "ring", door: 3, mode: "enter", face: 1 },
      2: { to: "ring", door: 4, mode: "enter", face: -1 },
      // Pride's arch (4.5b): an enter door into the Gilded Spire, a paid gate like the Wrath arch.
      3: { to: "pilgrim-landing", door: 1, mode: "enter", face: 1, wing: 1 },
      // Envy's arch (4.8b): an enter door into the Mirror-Spire Gardens, a paid gate.
      4: { to: "pale-terrace", door: 1, mode: "enter", face: 1, wing: 5 },
    },
    npcs: [{ id: "vespera", name: "Vespera", station: "perch", x: 480, feet: 120, face: -1 },
      { id: "roland", name: "Roland", station: "desk", x: 872, feet: 288, face: -1 }],
    arches: [{ id: "pride", x: 164, feet: 160, wing: 1 }, { id: "envy", x: 748, feet: 184, wing: 5 }],
    // Pride's Relic altar (4.5e), on the tier's east end beside the arch.
    // Envy's (4.8e), on its tier's east end.
    altars: [{ wing: 1, x: 200, feet: 160 }, { wing: 5, x: 784, feet: 184 }],
    pools: [{ x0: 216, x1: 688, line: 300 }],
  },
  // Undercroft: the public stair down from the Ring deck, Gluttony's arch on the water bridge,
  // Sloth's arch on the quay and the Abyssal lift, which runs down to the Great Door from the start
  // (owner, 2026-12-07). A lift door rides (lift.js): ride +1 goes down, -1 up.
  undercroft: {
    name: "Undercroft", grid: undercroftGrid, art: "hub",
    doors: {
      1: { to: "ring", door: 5, mode: "enter", face: 1 },
      2: { to: "door-hall", door: 1, mode: "lift", ride: 1, face: -1 },
      // Sloth's arch (4.7b): an enter door into the Clockwork Cloister, a paid gate.
      3: { to: "sundial-court", door: 1, mode: "enter", face: 1, wing: 3 },
      // Gluttony's arch (4.10b): an enter door into the Osseous Maw, a paid gate.
      4: { to: "rib-walk", door: 1, mode: "enter", face: 1, wing: 2 },
    },
    npcs: [],
    arches: [{ id: "gluttony", x: 524, feet: 288, wing: 2 }, { id: "sloth", x: 756, feet: 232, wing: 3 }],
    // Sloth's Relic altar (4.7e), on the quay east of the arch, short of the lift. Gluttony's (4.10e), on the
    // water bridge east of its arch.
    altars: [{ wing: 2, x: 562, feet: 288 }, { wing: 3, x: 788, feet: 232 }],
    lift: { x: 900, feet: 232, top: 32 },
  },
  // Milestone 4.2: the Great Door hall at the foot of the Abyssal lift (M4-BUILD, refs/locked/door-*.png),
  // two screens wide. The cage lands at the west end, a bridge on one pier crosses the chasm, and a
  // walked stair climbs to the dais where the Great Door stands with the Ring across its seam.
  "door-hall": {
    name: "The Great Door", grid: doorHallGrid, art: "hub",
    doors: {
      1: { to: "undercroft", door: 2, mode: "lift", ride: -1, face: 1 },
      // The threshold (5.4): Up at the Door goes through, once it stands open (altar.js gateBarred).
      2: { to: "door-passage", door: 1, mode: "enter", face: -1, great: true, x: 1056 },
    },
    npcs: [], arches: [],
    lift: { x: 84, feet: 280, top: -8 },
    greatDoor: { x: 1056, feet: 240 },
    keepClear: [[1056, 90], [906, 26], [1206, 26]],
  },
  // Milestone 3.4: the Wrath wing, the Iron Cinder-Quarry (docs/design/WORLD.md, BOSSES.md §5).
  // `climbs` is the route sidecar: every rise taller than a base jump on the zero-Relic route,
  // named by the face it is climbed on (x is the face, from/to the feet before and after).
  "furnace-walk": {
    name: "Furnace Walk", grid: furnaceWalkGrid, art: "quarry", wing: 0,
    doors: {
      1: { to: "west-walk", door: 2, mode: "enter", face: 1 },
      2: { to: "slag-stairs", door: 1, mode: "walk", face: 1 },
    },
    climbs: [
      { name: "Furnace mass, west face", x: 424, side: 1, from: 288, to: 200 },
    ],
    // Two roads (docs/design/QUARRY-REBUILD.md). Low: the first Slag Warden and the wall climb. High: the hoist by the
    // landing, a gantry with two drips and a second Warden, and a ladder. Both end on the furnace mass, where the
    // first ore cart crosses open slag to the east terrace.
    actors: [
      { id: "warden-floor", kind: "warden", x: 370, feet: 288, face: -1, patrol: [270, 380] },
      { id: "warden-gantry", kind: "warden", x: 350, feet: 112, face: -1, patrol: [322, 368] },
    ],
    hazards: [
      { kind: "drip", id: "drip-west", x: 260, tip: 48, feet: 112, phase: 0 },
      { kind: "drip", id: "drip-east", x: 296, tip: 48, feet: 112, phase: 75 },
    ],
    decks: [
      { kind: "hoist", id: "hoist", x: 172, w: 36, from: 228, to: 112 },
      { kind: "cart", id: "cart", y: 232, w: 56, from: 496, to: 696 },
    ],
    pools: [{ x0: 488, x1: 760, line: 270, slag: true }],
    ladders: [{ x: 476, top: 112, feet: 200, landing: { x: -1, w: 0 } }],
  },
  "slag-stairs": {
    name: "Slag Stairs", grid: slagStairsHeadGrid, art: "quarry", wing: 0, below: "slag-stairs-foot", above: "assayers-loft",
    doors: { 1: { to: "furnace-walk", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Assay buttress, west face", x: 544, side: 1, from: 304, to: 176 },
      { name: "Assay tower, west face", x: 592, side: 1, from: 176, to: 56 },
    ],
    // Two drip chains over the landing, half a period apart.
    hazards: [
      { kind: "drip", id: "drip-west", x: 236, tip: 168, feet: 304, phase: 0 },
      { kind: "drip", id: "drip-east", x: 284, tip: 148, feet: 304, phase: 75 },
    ],
    // One hoist climbs out of the pit to a walkway, a second goes on up to the assay tower.
    decks: [
      { kind: "hoist", id: "hoist-pit", x: 368, w: 40, from: 304, to: 144 },
      { kind: "hoist", id: "hoist-tower", x: 550, w: 36, from: 168, to: 64, phase: 90 },
    ],
  },
  "slag-stairs-foot": {
    name: "Slag Stairs, Foot", grid: slagStairsFootGrid, art: "quarry", wing: 0, above: "slag-stairs",
    doors: { 2: { to: "offering-floor", door: 1, mode: "walk", face: 1 } },
    climbs: [{ name: "Slag block, east face", x: 288, side: -1, from: 312, to: 216 }],
    // The slag by the door, clear of the landing from the pit above: a short cart under two drips. A hoist goes home.
    hazards: [
      { kind: "drip", id: "drip-west", x: 490, tip: 130, feet: 322, phase: 30 },
      { kind: "drip", id: "drip-east", x: 536, tip: 150, feet: 322, phase: 105 },
    ],
    decks: [
      { kind: "hoist", id: "hoist", x: 338, w: 36, from: 304, to: 88 },
      { kind: "cart", id: "cart", y: 296, w: 48, from: 446, to: 530, speed: 1 },
    ],
    pools: [{ x0: 440, x1: 584, line: 322, slag: true }],
  },
  "assayers-loft": {
    name: "The Assayer's Loft", grid: assayersLoftGrid, art: "quarry", wing: 0, below: "slag-stairs",
    // The assay flue (passage 0-4, 4.6b): a hatch in the loft's back wall to the Vault's Counting
    // Hall. In the story it stays latched from the far side until the Vessel first comes through.
    doors: { 1: { to: "counting-hall", door: 3, mode: "enter", face: -1, latch: "0-4" } },
    // A carved saint on the loft's back wall, between the second and third windows; Yseld's Tally is
    // hidden behind its face (3.8).
    saints: [{ page: 0, x: 416, feet: 320 }],
  },
  "offering-floor": {
    name: "Offering Floor", grid: offeringFloorGrid, art: "quarry", wing: 0,
    doors: {
      1: { to: "slag-stairs-foot", door: 2, mode: "walk", face: -1 },
      2: { to: "cinder-anvil", door: 1, mode: "walk", face: 1 },
    },
    climbs: [{ name: "Offering ledge, west face", x: 176, side: 1, from: 312, to: 256 }],
    // The rest station by the west door; a Warden on the ledge, clear of the climb's top; a cart over slag; the
    // drop-hammer, whose slam is Malakor's in small; a second Warden; then the quiet before his door.
    rest: { x: 100, feet: 312 },
    actors: [
      { id: "warden-ledge", kind: "warden", x: 330, feet: 256, face: -1, patrol: [286, 350] },
      { id: "warden-terrace", kind: "warden", x: 750, feet: 256, face: -1, patrol: [716, 766] },
    ],
    hazards: [{ kind: "hammer", id: "hammer", x: 620, top: 138, feet: 256 }],
    decks: [{ kind: "cart", id: "cart", y: 248, w: 48, from: 408, to: 488 }],
    pools: [{ x0: 400, x1: 544, line: 270, slag: true }],
  },
  "cinder-anvil": {
    name: "Cinder-Anvil", grid: cinderAnvilGrid, art: "quarry", wing: 0,
    doors: { 1: { to: "offering-floor", door: 2, mode: "walk", face: -1 } },
    climbs: [],
    // Malakor kneels at his work on the east side, his back to the door, until the Vessel comes in.
    actors: [{ id: "malakor", kind: "malakor", x: 470, feet: 296, face: 1 }],
  },
  // Milestone 4.5b: the Pride wing, the Gilded Spire (docs/design/WORLD.md, refs/locked/spire-*.png).
  // Climbed, not descended: the pilgrims' landing, the bell shaft up two storeys, the choir landing
  // with its archive above on a base-jump loop, and the belfry at the top.
  "pilgrim-landing": {
    name: "Pilgrim Landing", grid: pilgrimLandingGrid, art: "spire", wing: 1,
    doors: {
      1: { to: "choir-gallery", door: 3, mode: "enter", face: 1 },
      2: { to: "bell-shaft", door: 1, mode: "walk", face: 1 },
      // The rope walk (passage 1-3, 4.7b): a gate on the buttress top to the Clockwork Cloister.
      // In the story it stays latched from the far side until the Vessel first comes across.
      3: { to: "counterweight-stair-head", door: 3, mode: "enter", face: -1, latch: "1-3" },
    },
    climbs: [
      { name: "Pilgrims' buttress, west face", x: 592, side: 1, from: 256, to: 176 },
      { name: "Pilgrims' buttress, east face", x: 640, side: -1, from: 256, to: 176 },
      { name: "The fallen span, west face", x: 680, side: -1, from: 320, to: 256 },
      { name: "The fallen span, east face", x: 840, side: 1, from: 320, to: 256 },
    ],
    // A Choir Sentinel on the pilgrim floor, clear of the arch door and the steps' foot. No new enemy stands
    // between a shrine and its Keeper: a retry must stay short.
    actors: [{ id: "sentinel-floor", kind: "sentinel", x: 220, feet: 288, face: -1, patrol: [170, 260] }],
    // Two great bells swing over the fallen span: the way across it.
    decks: [
      { kind: "bell", id: "bell-west", x: 730, y: 252, w: 36, swing: 18 },
      { kind: "bell", id: "bell-east", x: 790, y: 252, w: 36, swing: 18, phase: 110 },
    ],
  },
  "bell-shaft": {
    name: "Bell Shaft", grid: bellShaftGrid, art: "spire", wing: 1, above: "bell-shaft-head",
    doors: { 1: { to: "pilgrim-landing", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Bell wall, west face", x: 160, side: 1, from: 312, to: 136 },
      { name: "Bell wall, east face", x: 224, side: -1, from: 312, to: 136 },
    ],
    // The bell ladder: four bells, swinging toward and away from each other, up to the brackets.
    decks: [
      { kind: "bell", id: "bell-1", x: 548, y: 224, w: 36, swing: 14 },
      { kind: "bell", id: "bell-2", x: 470, y: 192, w: 36, swing: 14, phase: 110 },
      { kind: "bell", id: "bell-3", x: 548, y: 160, w: 36, swing: 14 },
      { kind: "bell", id: "bell-4", x: 470, y: 128, w: 36, swing: 14, phase: 110 },
    ],
  },
  "bell-shaft-head": {
    name: "Bell Shaft, Head", grid: bellShaftHeadGrid, art: "spire", wing: 1, below: "bell-shaft",
    doors: { 2: { to: "choir-landing", door: 1, mode: "walk", face: 1 } },
    climbs: [{ name: "Bell frame pier, west face", x: 480, side: 1, from: 320, to: 96 }],
    // The Bell Moth (4.5c) keeps to the west bay (its patrol limits), clear of the main climb.
    actors: [{ id: "moth-bay", kind: "moth", x: 128, feet: 194, face: 1, patrol: [8, 226] }],
  },
  "choir-landing": {
    name: "Choir Landing", grid: choirLandingGrid, art: "spire", wing: 1, above: "choir-archive",
    doors: {
      1: { to: "bell-shaft-head", door: 2, mode: "walk", face: -1 },
      2: { to: "spire-trial", door: 1, mode: "walk", face: 1 },
    },
    climbs: [],
    rest: { x: 100, feet: 272 },
    // The Choir Sentinel (4.5c) guards the middle of the slab, clear of the shrine, the ladder's
    // foot and the archive's drop (x 640-719); the archive loop overhead is the way round it.
    actors: [{ id: "sentinel-slab", kind: "sentinel", x: 490, feet: 272, face: -1, patrol: [430, 550] }],
  },
  "choir-archive": {
    name: "The Choir Archive", grid: choirArchiveGrid, art: "spire", wing: 1, below: "choir-landing",
    // A carved saint in the archive's west corner, across the opening from the way on; Ansel's
    // Hymnal is hidden behind its face (4.5e).
    saints: [{ page: 1, x: 200, feet: 320 }],
    // A Bell Moth over the reading gallery, clear of both openings.
    actors: [{ id: "moth-archive", kind: "moth", x: 496, feet: 170, face: -1, patrol: [400, 600] }],
  },
  "spire-trial": {
    name: "The Gilded Spire", grid: spireTrialGrid, art: "spire", wing: 1,
    doors: { 1: { to: "choir-landing", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Belfry west wall, low corbel", x: 32, side: -1, from: 312, to: 232 },
      { name: "Belfry west wall, middle corbel", x: 32, side: -1, from: 232, to: 152 },
      { name: "Belfry west wall, high corbel", x: 32, side: -1, from: 152, to: 72 },
      { name: "Belfry east wall, low corbel", x: 608, side: 1, from: 312, to: 232 },
      { name: "Belfry east wall, middle corbel", x: 608, side: 1, from: 232, to: 152 },
      { name: "Belfry east wall, high corbel", x: 608, side: 1, from: 152, to: 72 },
    ],
    actors: [{ id: "aurelia", kind: "aurelia", x: AURELIA.bell, feet: AURELIA.listenHem, face: -1 }],
  },
  // Milestone 4.6b: the Greed wing, the Vault of Gilded Sorrow (docs/design/WORLD.md,
  // refs/locked/vault-*.png). Descended: the counting floor, the bridge over the chasm, the hoard
  // shaft down two storeys and the vault at its foot, with the Ledger Room off the bridge and the
  // assay flue from the Counting Hall's dais to the Quarry.
  "counting-hall": {
    name: "Counting Hall", grid: countingHallGrid, art: "vault", wing: 4,
    doors: {
      1: { to: "east-walk", door: 3, mode: "enter", face: 1 },
      2: { to: "balance-bridge", door: 1, mode: "walk", face: 1 },
      // The assay flue's hatch: the latch side. Going through it unbars the Loft's hatch for good.
      3: { to: "assayers-loft", door: 1, mode: "enter", face: -1, latch: "0-4", latchSide: true },
    },
    climbs: [{ name: "Auditors' dais, west face", x: 768, side: 1, from: 288, to: 208 }],
    // The Brass Bailiff walks the counting floor, its reach clear of the arch door and the dais climb.
    actors: [{ id: "bailiff-floor", kind: "bailiff", x: 560, feet: 288, face: -1, patrol: [480, 660] },
      // The high road: over the tally stack, along the clerks' gallery past a Scarab, and across a scale to the dais.
      { id: "scarab-gallery", kind: "scarab", x: 470, feet: 200, face: -1, patrol: [390, 480] }],
    decks: [{ kind: "scale", id: "scale", y: 216, range: 48, w: 56, west: 592, east: 688, beam: 96, post: 288 }],
  },
  "balance-bridge": {
    name: "Balance Bridge", grid: balanceBridgeGrid, art: "vault", wing: 4,
    doors: {
      1: { to: "counting-hall", door: 2, mode: "walk", face: -1 },
      2: { to: "hoard-descent", door: 1, mode: "walk", face: 1 },
      3: { to: "ledger-room", door: 1, mode: "enter", face: 1 },
    },
    climbs: [
      { name: "Chasm, west break pier", x: 384, side: -1, from: 344, to: 208 },
      { name: "Chasm, east break pier", x: 584, side: 1, from: 344, to: 208 },
    ],
    rest: { x: 100, feet: 208 },
    // The great balance: its two pans are the way over the break, and sink under whoever lingers.
    decks: [{ kind: "scale", id: "balance", y: 208, range: 80, w: 56, west: 408, east: 504, beam: 78, post: 344 }],
  },
  "ledger-room": {
    name: "The Ledger Room", grid: ledgerRoomGrid, art: "vault", wing: 4,
    // A carved saint at the west end of the reading loft, where Odile copied the true ledger; her
    // page is hidden behind its face (4.6e). Two jumps from the floor, by the press shelf.
    saints: [{ page: 4, x: 334, feet: 224 }],
    doors: { 1: { to: "balance-bridge", door: 3, mode: "enter", face: 1 } },
    climbs: [],
  },
  "hoard-descent": {
    name: "Hoard Descent", grid: hoardDescentGrid, art: "vault", wing: 4, below: "hoard-descent-foot",
    doors: { 1: { to: "balance-bridge", door: 2, mode: "walk", face: -1 } },
    climbs: [{ name: "West ledge, east face", x: 192, side: -1, from: 264, to: 208 }],
    // A scale over the coin slope to the assessors' walk, which comes down on the shaft's far side, past the hoard.
    decks: [{ kind: "scale", id: "scale", y: 208, range: 40, w: 48, west: 224, east: 320, beam: 88, post: 264 }],
  },
  "hoard-descent-foot": {
    name: "Hoard Descent, Foot", grid: hoardDescentFootGrid, art: "vault", wing: 4, above: "hoard-descent",
    doors: { 2: { to: "hoard-chamber", door: 1, mode: "walk", face: 1 } },
    climbs: [
      { name: "Side landing, east face", x: 232, side: -1, from: 320, to: 264 },
      { name: "Strongbox stack, west face", x: 432, side: 1, from: 320, to: 32 },
      { name: "Strongbox stack, east face", x: 504, side: -1, from: 320, to: 32 },
    ],
    // A gold lift on each side of the hoard, for those who will not climb it.
    decks: [
      { kind: "lift", id: "lift-west", x: 372, y: 312, w: 36, top: 40, sack: { x: 356, y: 298 } },
      { kind: "lift", id: "lift-east", x: 526, y: 312, w: 36, top: 40, sack: { x: 580, y: 298 } },
    ],
    // The Coin Scarab skitters on the side landing; its roll stops at the landing's edge.
    actors: [{ id: "scarab-landing", kind: "scarab", x: 100, feet: 264, face: 1, patrol: [40, 200] }],
  },
  "hoard-chamber": {
    name: "The Hoard Chamber", grid: hoardChamberGrid, art: "vault", wing: 4,
    doors: { 1: { to: "hoard-descent-foot", door: 2, mode: "walk", face: -1 } },
    climbs: [],
    // Midas-Vane (4.6d) weighs at the hanging scale, his back to the door, until the Vessel steps down.
    actors: [{ id: "midas", kind: "midas", x: 260, feet: 312, face: 1 }],
  },  // Milestone 4.7b: the Sloth wing, the Clockwork Cloister (docs/design/WORLD.md,
  // refs/locked/cloister-*.png). Ascended: the sundial court, the counterweight stair up two
  // storeys, the long gallery of sleepers and the dormitory at its end, with the Keeper's Workshop
  // off the gallery and the rope walk from the counterweight tower to the Gilded Spire.
  "sundial-court": {
    name: "Sundial Court", grid: sundialCourtGrid, art: "cloister", wing: 3,
    doors: {
      1: { to: "undercroft", door: 3, mode: "enter", face: 1 },
      2: { to: "counterweight-stair", door: 1, mode: "walk", face: 1 },
    },
    climbs: [{ name: "Cloister wall, west face", x: 768, side: 1, from: 288, to: 208 }],
    // The Clockwork Custodian (4.7c) walks the court floor east of the sundial; its weight never
    // reaches the plinth's step, the climb or the door.
    actors: [{ id: "custodian-court", kind: "custodian", x: 560, feet: 288, face: -1, patrol: [452, 652] }],
    // Clockwork steps over the Custodian's head: they meet in the middle, and rewind.
    decks: [
      { kind: "clock", id: "step-west", x: 352, y: 232, tx: 520, w: 40, beats: 4 },
      { kind: "clock", id: "step-east", x: 712, y: 232, tx: 592, w: 40, beats: 4 },
    ],
  },
  "counterweight-stair": {
    name: "Counterweight Stair", grid: counterweightStairGrid, art: "cloister", wing: 3, above: "counterweight-stair-head",
    doors: { 1: { to: "sundial-court", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "West ledge, east face", x: 96, side: -1, from: 312, to: 208 },
      { name: "Counterweight wall, west face", x: 160, side: 1, from: 312, to: 136 },
      { name: "Counterweight wall, east face", x: 224, side: -1, from: 312, to: 136 },
    ],
    // The clockwork way up from the weights' landing: one step climbs, the next goes over to the brackets.
    decks: [
      { kind: "clock", id: "step-up", x: 584, y: 248, ty: 128, w: 40, beats: 4 },
      { kind: "clock", id: "step-over", x: 536, y: 128, tx: 412, w: 40, beats: 4, phase: 100 },
    ],
  },
  "counterweight-stair-head": {
    name: "Counterweight Stair, Head", grid: counterweightStairHeadGrid, art: "cloister", wing: 3, below: "counterweight-stair",
    doors: {
      2: { to: "sleeping-gallery", door: 1, mode: "walk", face: 1 },
      // The rope walk's gate: the latch side. Going across unbars the Spire's gate for good.
      3: { to: "pilgrim-landing", door: 3, mode: "enter", face: -1, latch: "1-3", latchSide: true },
    },
    climbs: [{ name: "Counterweight tower, west face", x: 480, side: 1, from: 320, to: 96 }],
    // The Bell Moth returns (4.7c) under the alcove, in the west bay clear of the main climb.
    actors: [{ id: "moth-alcove", kind: "moth", x: 128, feet: 194, face: 1, patrol: [8, 226] }],
  },
  "sleeping-gallery": {
    name: "The Sleeping Gallery", grid: sleepingGalleryGrid, art: "cloister", wing: 3,
    doors: {
      1: { to: "counterweight-stair-head", door: 2, mode: "walk", face: -1 },
      2: { to: "dormitory", door: 1, mode: "walk", face: 1 },
      3: { to: "keepers-workshop", door: 1, mode: "enter", face: 1 },
    },
    climbs: [
      { name: "Clock dais, west face", x: 512, side: 1, from: 256, to: 208 },
      { name: "Clock dais, east face", x: 640, side: -1, from: 256, to: 208 },
      { name: "The fallen floor, west face", x: 240, side: -1, from: 328, to: 256 },
      { name: "The fallen floor, east face", x: 440, side: 1, from: 328, to: 256 },
    ],
    decks: [
      { kind: "clock", id: "step-west", x: 248, y: 256, tx: 296, w: 40, beats: 2 },
      { kind: "clock", id: "step-east", x: 392, y: 256, tx: 352, w: 40, beats: 2 },
    ],
    rest: { x: 120, feet: 256 },
  },
  "keepers-workshop": {
    name: "The Keeper's Workshop", grid: keepersWorkshopGrid, art: "cloister", wing: 3,
    // A carved saint under Obediah's pinned drawing; his Last Drawing is hidden behind its face (4.7e).
    saints: [{ page: 3, x: 204, feet: 288 }],
    doors: { 1: { to: "sleeping-gallery", door: 3, mode: "enter", face: 1 } },
    climbs: [],
  },
  "dormitory": {
    name: "The Dormitory", grid: dormitoryGrid, art: "cloister", wing: 3,
    doors: { 1: { to: "sleeping-gallery", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Dormitory west wall, ledge", x: 32, side: -1, from: 312, to: 232 },
      { name: "Dormitory east wall, ledge", x: 608, side: 1, from: 312, to: 232 },
    ],
    // Obediah (4.7d), asleep on his key east of the pendulum until the Vessel crosses the room.
    actors: [{ id: "obediah", kind: "obediah", x: 420, feet: 312, face: -1 }],
  },
  // Milestone 4.8b: the Envy wing, the Mirror-Spire Gardens (docs/design/WORLD.md,
  // refs/locked/gardens-*.png). Ascended: the pale terrace, the reflecting stair up two storeys, the
  // court of mirrors and the Shattered Hall. Off the court, a cell behind a false mirror, and the
  // silvered corridor (passage 5-5) back down to the terrace.
  "pale-terrace": {
    name: "Pale Terrace", grid: paleTerraceGrid, art: "gardens", wing: 5,
    doors: {
      1: { to: "choir-gallery", door: 4, mode: "enter", face: 1 },
      2: { to: "reflecting-stair", door: 1, mode: "walk", face: 1 },
      // The silver gate: in the story it stays latched until the Vessel first comes down the corridor.
      3: { to: "silvered-corridor", door: 2, mode: "enter", face: 1, latch: "5-5" },
    },
    climbs: [{ name: "Garden wall, west face", x: 768, side: 1, from: 240, to: 160 }],
    // The Glass Sentry (4.8c) keeps the upper terrace; its blade never reaches the stair or the wall.
    actors: [{ id: "sentry-terrace", kind: "glass-sentry", x: 600, feet: 240, face: -1, patrol: [488, 660] }],
  },
  "reflecting-stair": {
    name: "Reflecting Stair", grid: reflectingStairGrid, art: "gardens", wing: 5, above: "reflecting-stair-head",
    doors: { 1: { to: "pale-terrace", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Stair's west ledge, east face", x: 112, side: -1, from: 312, to: 160 },
      { name: "Mirror wall, west face", x: 512, side: 1, from: 184, to: 72 },
    ],
  },
  "reflecting-stair-head": {
    name: "Reflecting Stair, Head", grid: reflectingStairHeadGrid, art: "gardens", wing: 5, below: "reflecting-stair",
    doors: { 2: { to: "mirror-court", door: 1, mode: "walk", face: 1 } },
    climbs: [{ name: "Shaft's west wall, ledge", x: 8, side: -1, from: 224, to: 144 }],
  },
  "mirror-court": {
    name: "Mirror Court", grid: mirrorCourtGrid, art: "gardens", wing: 5,
    doors: {
      1: { to: "reflecting-stair-head", door: 2, mode: "walk", face: -1 },
      2: { to: "shattered-hall", door: 1, mode: "walk", face: 1 },
      // The false mirror: the one glass that shows no reflection of the Vessel.
      3: { to: "behind-the-glass", door: 1, mode: "enter", face: 1 },
      4: { to: "silvered-corridor", door: 1, mode: "enter", face: 1, gate: "silver" },
    },
    climbs: [],
    rest: { x: 120, feet: 264 },
    // The Mirror Moth (4.8c), a thin line of silver in the alcove.
    actors: [{ id: "moth-mirror", kind: "mirror-moth", x: 552, feet: 120, face: -1, patrol: [524, 640] }],
  },
  "silvered-corridor": {
    name: "The Silvered Corridor", grid: silveredCorridorGrid, art: "gardens", wing: 5,
    doors: {
      1: { to: "mirror-court", door: 4, mode: "enter", face: -1, gate: "silver" },
      // The latch side: coming out onto the terrace unbars its gate for good.
      2: { to: "pale-terrace", door: 3, mode: "enter", face: 1, latch: "5-5", latchSide: true },
    },
    climbs: [],
  },
  "behind-the-glass": {
    name: "Behind the Glass", grid: behindTheGlassGrid, art: "gardens", wing: 5,
    // A carved saint at the cell's far end, past the silvering bench; Syrinx's Confession is behind its face (4.8e).
    saints: [{ page: 5, x: 492, feet: 288 }],
    doors: { 1: { to: "mirror-court", door: 3, mode: "enter", face: 1 } },
    climbs: [],
  },
  "shattered-hall": {
    name: "The Shattered Hall", grid: shatteredHallGrid, art: "gardens", wing: 5,
    doors: { 1: { to: "mirror-court", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Shattered Hall west wall, ledge", x: 32, side: -1, from: 312, to: 232 },
      { name: "Shattered Hall east wall, ledge", x: 608, side: 1, from: 312, to: 232 },
    ],
    // Syrinx (4.8d), not yet to be seen: she steps out of the great mirror once the Vessel crosses.
    actors: [{ id: "syrinx", kind: "syrinx", x: 420, feet: 312, face: -1 }],
  },
  // Milestone 4.9b: the Lust wing, the Ruby Sanctum (docs/design/WORLD.md, refs/locked/sanctum-*.png).
  // Descended by candlelight: the votive aisle, the candle tiers down two storeys, the chapel of the
  // Pyre Altar and the Heart-Forge. Under the lower tiers, past a cleft behind the pier, a grotto and
  // the watchman's niche. The linen cartway (passage 2-6, 4.10b) comes in on the tiers' high bracket.
  "votive-aisle": {
    name: "Votive Aisle", grid: votiveAisleGrid, art: "sanctum", wing: 6,
    doors: {
      1: { to: "east-walk", door: 2, mode: "enter", face: 1 },
      2: { to: "candle-tiers", door: 1, mode: "walk", face: 1 },
    },
    climbs: [],
    // The Wax Penitent (4.9c), under the candle-wheels: they carry the Vessel over it, out of its hearing.
    actors: [{ id: "penitent-aisle", kind: "penitent", x: 560, feet: 296, face: -1, patrol: [460, 600] }],
  },
  "candle-tiers": {
    name: "Candle Tiers", grid: candleTiersGrid, art: "sanctum", wing: 6, below: "candle-tiers-foot",
    doors: {
      1: { to: "votive-aisle", door: 2, mode: "walk", face: -1 },
      // The linen cartway's gate (passage 2-6), on the high bracket: latched from the Maw's side.
      2: { to: "rib-walk", door: 3, mode: "enter", face: -1, latch: "2-6" },
    },
    climbs: [],
    // The Censer Moth (4.9c) keeps the side platform, and wakes for nobody off it.
    actors: [{ id: "moth-tiers", kind: "censer-moth", x: 512, feet: 94, face: -1, patrol: [478, 546] }],
  },
  "candle-tiers-foot": {
    name: "Candle Tiers, Foot", grid: candleTiersFootGrid, art: "sanctum", wing: 6, above: "candle-tiers",
    dripless: [[360, 456, 280]], // the passage under the pier
    doors: {
      2: { to: "pyre-altar", door: 1, mode: "walk", face: 1 },
      3: { to: "votive-niche", door: 1, mode: "enter", face: 1 },
    },
    climbs: [
      { name: "Wax buttress, east face", x: 520, side: -1, from: 312, to: 216 },
      { name: "Wax buttress, west face", x: 480, side: 1, from: 312, to: 216 },
    ],
  },
  "votive-niche": {
    name: "The Votive Niche", grid: votiveNicheGrid, art: "sanctum", wing: 6,
    // A carved saint at the raised end, past the barred squint; Perrin's Last Watch is behind its face (4.9e).
    saints: [{ page: 6, x: 490, feet: 272 }],
    doors: { 1: { to: "candle-tiers-foot", door: 3, mode: "enter", face: -1 } },
    climbs: [],
  },
  "pyre-altar": {
    name: "The Pyre Altar", grid: pyreAltarGrid, art: "sanctum", wing: 6,
    doors: {
      1: { to: "candle-tiers-foot", door: 2, mode: "walk", face: -1 },
      // The forge's gate, at the stair's foot.
      2: { to: "heart-forge", door: 1, mode: "enter", face: -1 },
    },
    climbs: [],
    rest: { x: 120, feet: 264 },
  },
  "heart-forge": {
    name: "The Heart-Forge", grid: heartForgeGrid, art: "sanctum", wing: 6,
    doors: { 1: { to: "pyre-altar", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Heart-Forge west wall, ledge", x: 32, side: -1, from: 312, to: 232 },
      { name: "Heart-Forge east wall, ledge", x: 608, side: 1, from: 312, to: 216 },
    ],
    // Ignis (4.9d), singing to the great heart with her back to the door until it seals.
    actors: [{ id: "ignis", kind: "ignis", x: 420, feet: 312, face: 1 }],
  },
  // Milestone 4.10b: the Gluttony wing, the Osseous Maw (docs/design/WORLD.md, refs/locked/maw-*.png).
  // West along the Rib Walk under the great beast's ribs, down the cistern's shaft, over its water, and
  // east to the Offering Table and the Gullet-Vault. The lever on the sluice wall drains the cistern: the
  // stair into it stands bare, and the channel under the east floor leads to the low channel.
  "rib-walk": {
    name: "Rib Walk", grid: ribWalkGrid, art: "maw", wing: 2,
    doors: {
      1: { to: "undercroft", door: 4, mode: "enter", face: -1 },
      2: { to: "cistern-steps", door: 1, mode: "walk", face: -1 },
      // The linen cartway's gate (passage 2-6): the latch side. Going through unbars the Sanctum's for good.
      3: { to: "candle-tiers", door: 2, mode: "enter", face: 1, latch: "2-6", latchSide: true },
    },
    climbs: [],
    // The Rib Crawler (4.10c), between the two drops from the ledges.
    actors: [{ id: "crawler-ribs", kind: "rib-crawler", x: 576, feet: 296, face: -1, patrol: [532, 616] }],
  },
  "cistern-steps": {
    name: "Cistern Steps", grid: cisternStepsGrid, art: "maw", wing: 2, below: "cistern-steps-foot",
    doors: { 1: { to: "rib-walk", door: 2, mode: "walk", face: 1 } },
    climbs: [],
  },
  "cistern-steps-foot": {
    name: "Cistern Steps, Foot", grid: cisternStepsFootGrid, art: "maw", wing: 2, above: "cistern-steps",
    doors: {
      2: { to: "offering-table", door: 1, mode: "walk", face: 1 },
      // Coming out of the low channel finds the cistern dry, always: nobody is ever shut in there by water.
      3: { to: "low-channel", door: 1, mode: "walk", face: 1, drains: true },
    },
    lever: { id: "cistern", x: 492, feet: 152 },
    flood: { lever: "cistern", x0: 208, x1: 464, line: 176, bed: 320, ticks: 190 },
    climbs: [],
    // The Cistern Leech (4.10c), in the channel, once the cistern has run out through it.
    actors: [{ id: "leech-channel", kind: "cistern-leech", x: 600, feet: 320, face: -1, patrol: [560, 628] }],
  },
  "low-channel": {
    name: "The Low Channel", grid: lowChannelGrid, art: "maw", wing: 2,
    // A carved saint at the dry end, under the last of the tallies; Brann's Count is behind its face (4.10e).
    saints: [{ page: 2, x: 550, feet: 272 }],
    doors: { 1: { to: "cistern-steps-foot", door: 3, mode: "walk", face: -1 } },
    climbs: [],
  },
  "offering-table": {
    name: "The Offering Table", grid: offeringTableGrid, art: "maw", wing: 2,
    doors: {
      1: { to: "cistern-steps-foot", door: 2, mode: "walk", face: -1 },
      2: { to: "gullet-vault", door: 1, mode: "walk", face: 1 },
    },
    climbs: [],
    rest: { x: 116, feet: 264 },
  },
  "gullet-vault": {
    name: "The Gullet-Vault", grid: gulletVaultGrid, art: "maw", wing: 2,
    // Vorag (4.10d), under the water until the Vessel comes to the bank.
    actors: [{ id: "vorag", kind: "vorag", x: 320, feet: 328, face: -1 }],
    doors: { 1: { to: "offering-table", door: 2, mode: "walk", face: -1 } },
    climbs: [
      { name: "Gullet-Vault west wall, ledge", x: 32, side: -1, from: 312, to: 216 },
      { name: "Gullet-Vault east wall, ledge", x: 608, side: 1, from: 312, to: 240 },
    ],
  },
};
Object.assign(layouts, {
  // Beyond the Great Door (5.4). `beyond` rooms are reached only through the open Door (storage.js holds a save to it).
  "door-passage": {
    name: "The Passage Below", grid: doorPassageGrid, art: "beyond", beyond: true,
    doors: {
      1: { to: "door-hall", door: 2, mode: "enter", face: 1 },
      2: { to: "gate-hall", door: 1, mode: "walk", face: 1 },
    },
    climbs: [],
    rest: { x: 712, feet: 296 },
    signs: [{ id: "scratches", x: 600, feet: 296 }],
    keepClear: [[52, 30], [600, 34], [712, 44]],
  },
  "gate-hall": {
    name: "Before the Sealed Gate", grid: gateHallGrid, art: "beyond", beyond: true,
    doors: { 1: { to: "door-passage", door: 2, mode: "walk", face: -1 } },
    climbs: [],
    signs: [{ id: "gate", x: 556, feet: 312 }],
    // Vespera (5.5), her back to the door and a hand on the bars.
    actors: [{ id: "vespera", kind: "vespera", x: 496, feet: 312, face: 1 }],
    keepClear: [[320, 300]], // the floor of a fight (5.5): nothing on it
  },
  // The road from the Church's door, in the rain: Ending B only (5.10, ending-road.js).
  outside: { name: "Outside", grid: ROAD_GRID, art: "outside", doors: {}, climbs: [] },
  ...ASCENT_ROOMS, // the finale in grey (5.4c, ascent.js): practice only
});
export const ROOM_IDS = Object.keys(layouts);
export const SKY_ROOMS = Object.keys(ASCENT_ROOMS);
export const BEYOND_ROOMS = ROOM_IDS.filter(id => layouts[id].beyond);

function targetAt(x, feet) {
  return {
    x, feet, box: rect(x - 10, feet - 32, 20, 32), hp: 24,
    flash: 0, timer: 0, reset: 0, tell: null, active: null, lane: null,
  };
}

export function buildRoom(id) {
  const layout = layouts[id];
  const rows = layout.grid.trim().split("\n");
  const width = rows[0].length * size;
  const height = rows.length * size;
  if (rows.length > MAX_ROOM_ROWS && !layout.sky) throw new Error(`Room ${id} is ${rows.length} rows tall; the limit is ${MAX_ROOM_ROWS}`);
  const map = new TileMap(size);
  const room = {
    id, name: layout.name, width, height, map, seed: ROOM_SEED,
    drawSolids: [], anchors: [], spikes: [], portals: [], target: null, goal: null,
    returnGuide: layout.returnGuide, above: layout.above, below: layout.below, dripless: layout.dripless, art: layout.art ?? null,
    doors: [], npcs: (layout.npcs ?? []).map(npc => ({ ...npc })), arches: (layout.arches ?? []).map(a => ({ ...a })),
    lift: layout.lift ?? null, wing: layout.wing ?? null, climbs: layout.climbs ?? [],
    greatDoor: layout.greatDoor ?? null,
    // Relic altars by paid arches (3.7): { wing, x, feet }.
    altars: (layout.altars ?? []).map(a => ({ ...a })),
    // Carved saints' faces with a Confession behind (3.8): { page, x, feet }.
    saints: (layout.saints ?? []).map(s => ({ ...s })),
    // Things to read with Up (beyond.js): { id, x, feet }.
    signs: (layout.signs ?? []).map(s => ({ ...s })),
    // Enemies authored for the room: { id, kind, x, feet, face } (actors.js spawns them).
    actorSpecs: (layout.actors ?? []).map(spec => ({ ...spec })),
    // Timing hazards (hazards.js), rebuilt with the room, and the rest station { x, feet }.
    hazards: makeHazards(layout.hazards), age: 0, rest: layout.rest ?? null,
    // Deep water the Vessel drowns in, or open slag (slag: true): { x0, x1, line } (world px, line = the surface).
    pools: layout.pools ?? [],
    // Ladders { x, top, feet } (player.js), each under a timber landing drawn with it (ladder-art.js).
    ladders: layout.ladders ?? [],
    // Water a lever drains, and the lever (cistern.js).
    flood: layout.flood ? { ...layout.flood, age: null } : null, lever: layout.lever ?? null,
    // Props that detail (crystals, carvings, debris) keeps clear of: [x, radius].
    keepClear: layout.keepClear ?? [],
  };

  for (const [row, line] of rows.entries()) {
    if (line.length * size !== width) throw new Error("Inconsistent room grid width");
    for (const match of line.matchAll(/#+|=+|[ASPTF1-9]/g)) {
      const [glyph] = match;
      const x = match.index * size;
      const y = row * size;
      const center = x + size / 2;
      const cellWidth = glyph.length * size;
      switch (glyph[0]) {
        case "#":
          map.fill(match.index, row, glyph.length, 1);
          room.drawSolids.push(rect(x, y, cellWidth, size));
          break;
        case "=": map.shelves.push(rect(x, y, cellWidth, 4)); if (room.ladders.some(l => l.landing.x === x && l.top === y)) map.shelves.at(-1).timber = true; break;
        case "A": room.anchors.push({ x: center, y, radius: 32 / 3 }); break;
        case "S": room.spawn = { x: center, feet: y + size }; break;
        case "P": room.portals.push({
          x: center - 12, y: y + size - 52, w: 24, h: 52,
          feet: y + size, center, destination: layout.link, direction: layout.direction,
        }); break;
        case "T": room.target = targetAt(center, y + size); break;
        case "F": room.goal = { x: center, feet: y + size }; break;
        default: {
          const door = layout.doors?.[glyph];
          if (!door) throw new Error(`Room ${id} has door ${glyph} without a destination`);
          room.doors.push({ id: Number(glyph), x: center, feet: y + size, ...door });
          // The other wing a paired passage comes out in: its gate stays shut until that wing's own arch is paid (altar.js).
          if (door.latch && layouts[door.to].wing !== layout.wing) room.doors.at(-1).into = layouts[door.to].wing;
        }
      }
    }
  }
  // Moving decks (decks.js): carts and hoists, each with its one-way ledge among the room's shelves.
  room.decks = makeDecks(layout.decks);
  map.shelves.push(...room.decks.map(d => d.shelf));
  if (room.flood) settleFlood(room);
  room.sky = makeSky(layout.sky, map);
  return room;
}

export function portalAt(room, player) {
  return room.portals.find(portal =>
    Math.abs(portal.feet - player.feet) < 12 && portal.direction * (player.x - portal.center) >= 0
  );
}

// The whole body must leave the room before it crosses into the stacked neighbour.
export function verticalExitAt(room, player) {
  const { b } = player;
  if (room.below && b.y > room.height) return { destination: room.below, edge: "bottom" };
  if (room.above && b.y + b.h < 0) return { destination: room.above, edge: "top" };
  return null;
}

// A walk door opens when a grounded body at its floor crosses it outward; an enter door opens on
// an Up press within 10 px of it.
export function doorAt(room, player, upPressed) {
  if (!player.b.grounded) return null;
  return room.doors.find(door => Math.abs(door.feet - player.feet) < 2 && (door.mode === "walk"
    ? door.face * (player.x - door.x) >= 0 && door.face * player.b.vx > 0
    : upPressed && Math.abs(player.x - door.x) <= 10)) ?? null;
}

// The pool a body has sunk into: its feet more than 6 px below the surface, centre over the water.
export function poolAt(room, player) {
  return room.pools.find(p => player.x > p.x0 && player.x < p.x1 && player.feet > p.line + 6) ?? null;
}

// Where a body arrives through a door: just inside a walk door, on an enter door's mark.
export function arrivalAt(room, doorId) {
  const door = room.doors.find(d => d.id === doorId);
  if (!door) throw new Error(`Room ${room.id} has no door ${doorId}`);
  const inward = door.mode === "walk" ? -door.face : door.face; // enter and lift doors face their way
  return { x: door.mode === "walk" ? door.x + inward * 20 : door.x, feet: door.feet, facing: inward };
}
