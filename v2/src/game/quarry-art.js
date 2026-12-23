// The Iron Cinder-Quarry (the Wrath wing, Milestone 3.4), drawn in code against the locked Wrath
// room studies (refs/locked/wrath-*.png and their lock notes): indigo quarry stone, iron rivets,
// amber slag and copper haze, side-on. Rooms share the hub's pipeline: the layered descent
// backdrop (hub-backdrop.js recipes), a pierced back wall at the play depth, play solids, props,
// the Vessel, then near framing. Amber stays in slag, furnaces and lanterns; the stone stays
// indigo. Returns the room's lighting record, with light positions in screen space.
//   Furnace Walk      a riveted girder hall; furnace mouths in the back wall, grates under the floor
//   Slag Stairs       a cut chasm under a timber beam; chains drip slag; the assay tower
//   Slag Stairs foot  the chasm floor, slag pooled in its seams
//   Assayer's Loft    the timber assay house on the quarry wall: scales and a bell
//   Offering Floor    a crypt hall; the quiet antechamber with earlier Vessels chained by the door
//   Cinder-Anvil      the crucible: a cracked bridge over the molten pit, chain-winch walls, the anvil
import { figure, lit, ramp } from "./foe-kit.js";
import { machineLights, paintHammer, paintMachines, slag } from "./quarry-machines.js";
import { canFree } from "./vespera.js";
import { drawEnding, endingLights } from "./ending-art.js";
import { heroLight } from "./armory.js";
import { arch, archSpans, chain, hangingLantern, hash, IRON, masonry, swingLantern } from "./materials.js";
import { SPIRE_ROOMS } from "./spire-art.js";
import { VAULT_ROOMS, flueHatch } from "./vault-art.js";
import { CLOISTER_ROOMS, ropeGate } from "./cloister-art.js";
import { GARDENS_ROOMS, silverGate } from "./gardens-art.js";
import { SANCTUM_ROOMS } from "./sanctum-art.js";
import { MAW_ROOMS, linenGate } from "./maw-art.js";
import { BEYOND_ART } from "./beyond-art.js";
import { gateBarred } from "./altar.js";
import { blocks, pierced as pierceWall } from "./ring-art.js";
import { stairRubble, supportShelves } from "./hub-dressing.js";
import { backdropBands, paintBackdrop } from "./hub-backdrop.js";
import { cacheShared, cracksAndChips, faceMoss, hangingMoss, rubble, setDetailView, waterFor } from "./hub-detail.js";
import { chevron, door } from "./hub-art.js";
import { REST_TICKS, restAt } from "./practice.js";
import { drawMalakor, drawMalakorEffects, malakorLights } from "./malakor-art.js";
import { ARENA } from "./malakor.js";
import { WARDEN } from "./actors.js";
import { drawMoth, drawSentinel, spireActorLights } from "./spire-actors-art.js";
import { drawBailiff, drawScarab, vaultActorLights } from "./vault-actors-art.js";
import { cloisterActorLights, drawCustodian } from "./cloister-actors-art.js";
import { drawCenserMoth, drawPenitent, sanctumActorLights } from "./sanctum-actors-art.js";
import { drawCisternLeech, drawRibCrawler, mawActorLights } from "./maw-actors-art.js";
import { drawGlassSentry, drawMirrorMoth, gardensActorLights } from "./gardens-actors-art.js";
import { aureliaLights, drawAurelia } from "./aurelia-art.js";
import { drawMidas, drawMidasEffects, midasLights } from "./midas-art.js";
import { drawSyrinx, drawSyrinxEffects, syrinxLights } from "./syrinx-art.js";
import { drawVorag, drawVoragEffects, voragLights } from "./vorag-art.js";
import { drawNehushtar, drawTearing, tearingLights } from "./nehushtar-art.js";
import { drawTestimony, drawVespera, drawVesperaEffects, vesperaLights } from "./vespera-art.js";
import { drawIgnis, drawIgnisEffects, ignisLights } from "./ignis-art.js";
import { drawObediah, drawObediahEffects, drawObediahFront, obediahLights } from "./obediah-art.js";
import { claimLights, drawClaim } from "./altar-art.js";
import { paintSaints, saintLights } from "./confession-art.js";

// The Cinder-Anvil's way out, cut through the west winch housing (its face is the wall at x 32).
const ARENA_DOOR = { x0: 10, x1: 32, h: 44 };

// Quarry stone: the hub's indigo, a touch warmer and rougher, with a copper-lit lip.
export const QUARRY = {
  base: [0.165, 0.165, 0.30], light: [0.21, 0.205, 0.36], dark: [0.095, 0.095, 0.185],
  mortar: [0.065, 0.065, 0.13], lip: [0.54, 0.52, 0.76], lipShade: [0.33, 0.31, 0.48],
};
const RIVET = [0.62, 0.58, 0.70], RUST = [0.30, 0.15, 0.10];
const STRAP = { base: [0.24, 0.23, 0.31], light: [0.58, 0.56, 0.70], dark: [0.07, 0.07, 0.10] };
const SLAG = { crust: [0.16, 0.09, 0.08], glow: [0.62, 0.26, 0.07], hot: [1.0, 0.62, 0.26] };
const TIMBER = { base: [0.17, 0.11, 0.09], dark: [0.09, 0.06, 0.05], light: [0.26, 0.18, 0.13] };
const LINEN = { base: [0.09, 0.085, 0.11], dark: [0.04, 0.04, 0.05], salt: [0.62, 0.60, 0.66] };
const NEAR = [0.15, 0.135, 0.23], NEAR_DARK = [0.10, 0.09, 0.16], FRAME = [0.035, 0.03, 0.05];
const WAXEN = [0.86, 0.80, 0.66];
const WARM = [1.0, 0.66, 0.32], FORGE = [1.0, 0.42, 0.14], EMBER = [1.0, 0.5, 0.2];

// ---- Materials and pieces ----------------------------------------------------------------------

// Pierced back walls are cached like the hub's.
function pierced(rect, x0, x1, y0, y1, openings, color, material) {
  cacheShared(rect, `qpierce:${x0}:${x1}:${y0}:${y1}:${JSON.stringify(openings)}:${color}:${material?.z}`,
    rect => pierceWall(rect, x0, x1, y0, y1, openings, color, material));
}

// Exposed vertical faces of the play solids (not the room's outer walls), as runs of rows.
function faces(room) {
  const cells = room.map.cells, solid = (c, r) => cells.has(c + "," + r);
  const cols = room.width / 8, rows = room.height / 8, out = [];
  for (const side of [-1, 1]) {
    for (let c = 1; c < cols - 1; c++) {
      let start = null;
      for (let r = 0; r <= rows; r++) {
        const face = r < rows && solid(c, r) && !solid(c + side, r);
        if (face && start === null) start = r;
        if (!face && start !== null) { if (r - start >= 3) out.push({ x: side < 0 ? c * 8 : c * 8 + 7, y: start * 8, h: (r - start) * 8, side }); start = null; }
      }
    }
  }
  return out;
}

// Riveted iron: an iron strap down every climbable face (so the faces read as climb lines) and a
// riveted band under each lip of a deep block.
function ironwork(rect, room, lips) {
  const m = { z: 0.19, o: 1 };
  for (const f of faces(room)) {
    // A 4 px strap set 1 px in from the edge, lit on its outer edge, with a rivet every 6 px and
    // a cross-band every 24 px reaching back into the block.
    const x = f.side < 0 ? f.x + 1 : f.x - 4;
    rect(x, f.y + 3, 4, f.h - 4, STRAP.base, m);
    rect(f.side < 0 ? x : x + 3, f.y + 3, 1, f.h - 4, STRAP.light, { ...m, nx: f.side * 0.7, e: 0.06 });
    rect(f.side < 0 ? x + 3 : x, f.y + 3, 1, f.h - 4, STRAP.dark, m);
    for (let y = f.y + 6; y < f.y + f.h - 3; y += 6) rect(x + 1 + (f.side < 0 ? 0 : 1), y, 1, 1, RIVET, { ...m, e: 0.16 });
    for (let y = f.y + 14; y < f.y + f.h - 8; y += 24) {
      const bx = f.side < 0 ? x : x - 8;
      rect(bx, y, 12, 2, STRAP.base, m);
      rect(bx, y, 12, 1, STRAP.light, { ...m, ny: -0.6 });
    }
    if (hash(f.x, f.y, 3) > 0.5) rect(x, f.y + 6 + Math.floor(hash(f.x, f.y) * (f.h - 14)), 4, 3, RUST, m);
  }
  for (const lip of lips) {
    if (lip.w < 24) continue;
    const deep = room.map.cells.has(`${Math.floor((lip.x + 4) / 8)},${lip.y / 8 + 2}`);
    if (!deep) continue;
    rect(lip.x, lip.y + 5, lip.w, 2, IRON.base, m);
    rect(lip.x, lip.y + 5, lip.w, 1, IRON.light, { ...m, ny: -0.6 });
    for (let x = lip.x + 4; x < lip.x + lip.w - 2; x += 10) rect(x, lip.y + 5, 1, 1, RIVET, { ...m, e: 0.05 });
  }
}

// Slag in the seams: a few lips crack with amber that runs a little way down the face.
// Only inside `near` spans [x0, x1] (by the grates and pits), so amber never speckles the floors.
function slagSeams(rect, room, lips, seed, near = []) {
  for (const [i, lip] of lips.entries()) {
    if (lip.w < 32) continue;
    for (let x = lip.x + 10; x < lip.x + lip.w - 10; x += 26) {
      if (!near.some(([a, b]) => x >= a && x <= b) || hash(seed, i, x) > 0.5) continue;
      const len = 4 + Math.floor(hash(seed, x, 2) * 9);
      let cx = x;
      for (let y = lip.y + 3; y < lip.y + 3 + len; y++) {
        rect(cx, y, 1, 1, y < lip.y + 6 ? SLAG.hot : SLAG.glow, { z: 0.185, e: y < lip.y + 6 ? 1.0 : 0.6 });
        if (hash(seed, x, y) > 0.7) cx += hash(seed, y, x) > 0.5 ? 1 : -1;
      }
      rect(x - 2, lip.y + 2, 5, 1, SLAG.glow, { z: 0.185, e: 0.7 });
    }
  }
}

// `skip` rects are solids with their own art (the anvil-altar), left out of the masonry.
function quarrySolids(rect, room, lips, seed, skip = [], seams = []) {
  const skipped = b => skip.some(([x, y, w, h]) => b.x >= x && b.x < x + w && b.y >= y && b.y < y + h);
  for (const [i, b] of blocks(room).entries()) if (!skipped(b)) masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: QUARRY, course: 10 });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, QUARRY.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, QUARRY.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  // Shelves are slag slabs bound in riveted iron.
  for (const s of shelfRuns(room)) {
    const m = { z: 0.2, o: 1 };
    rect(s.x, s.y, s.w, 2, QUARRY.lip, { ...m, ny: -0.85 });
    rect(s.x, s.y + 2, s.w, 5, SLAG.crust, m);
    rect(s.x, s.y + 7, s.w, 2, IRON.base, m);
    rect(s.x, s.y + 7, s.w, 1, IRON.light, { ...m, ny: -0.6 });
    for (let x = s.x + 3; x < s.x + s.w - 1; x += 8) rect(x, s.y + 7, 1, 1, RIVET, { ...m, e: 0.05 });
    for (let x = s.x + 5; x < s.x + s.w - 4; x += 11) {
      if (hash(s.x, x) < 0.45) rect(x, s.y + 3, 2 + Math.floor(hash(x, s.y) * 4), 1, QUARRY.dark, m);
    }
    rect(s.x, s.y, 1, 9, IRON.dark, m);
    rect(s.x + s.w - 1, s.y, 1, 9, IRON.dark, m);
  }
  ironwork(rect, room, lips);
  slagSeams(rect, room, lips, seed, seams);
  stairRubble(rect, room);
  // A chain hung from a shelf above starts at that shelf's underside (these slabs are 9 px deep,
  // the hub's corbelled ones 16), so lift its top to meet it.
  supportShelves(rect, room, (r, x, top, bottom) => chain(r, x, top > 8 ? top - 7 : top, bottom));
}

function shelfRuns(room) {
  const out = [];
  for (const s of room.map.shelves.filter(s => !s.deck).sort((a, b) => a.y - b.y || a.x - b.x)) {
    const last = out[out.length - 1];
    if (last && last.y === s.y && last.x + last.w === s.x) last.w += s.w;
    else out.push({ x: s.x, y: s.y, w: s.w });
  }
  return out;
}

// A riveted iron girder from x0 to x1 at y: two flanges, a web with lightening holes and rivets.
function girder(rect, x0, x1, y, h = 12, z = 0.3) {
  const m = { z, o: 0.6 };
  rect(x0, y, x1 - x0, h, IRON.dark, m);
  rect(x0, y, x1 - x0, 2, IRON.base, { ...m, ny: -0.6 });
  rect(x0, y + h - 2, x1 - x0, 2, IRON.base, m);
  for (let x = x0 + 6; x < x1 - 6; x += 16) {
    rect(x, y + 4, 6, h - 8, [0.05, 0.045, 0.07], m);
    rect(x - 3, y + 2, 1, 1, RIVET, { ...m, e: 0.04 });
    rect(x + 9, y + h - 3, 1, 1, RIVET, { ...m, e: 0.04 });
  }
}

// An iron truss pier down from a girder to the floor, braced.
function truss(rect, x, top, bottom, z = 0.31) {
  const m = { z, o: 0.6 };
  rect(x, top, 3, bottom - top, IRON.dark, m);
  rect(x + 11, top, 3, bottom - top, IRON.dark, m);
  rect(x + 3, top, 8, bottom - top, [0.05, 0.05, 0.075], m);
  rect(x, top, 1, bottom - top, IRON.base, { ...m, nx: -0.6 });
  for (let y = top + 10; y < bottom - 6; y += 30) { rect(x, y, 14, 2, IRON.base, m); rect(x + 6, y + 1, 1, 1, RIVET, { ...m, e: 0.04 }); }
}

// A furnace mouth in the back wall: a pointed brick arch, a glowing throat, coals and a grate.
function furnace(rect, x, feet, tick, w = 30) {
  const h = Math.round(w * 1.3), m = { z: 0.4 };
  arch(rect, x - 3, feet - h - 3, w + 6, h + 3, QUARRY.dark, m);
  arch(rect, x, feet - h, w, h, [0.30, 0.10, 0.03], { z: 0.4, e: 0.55 });
  const flick = 0.75 + 0.25 * hash(x, Math.floor(tick / 5));
  arch(rect, x + 4, feet - h + 8, w - 8, h - 8, [0.62, 0.26, 0.06], { z: 0.4, e: 0.8 * flick });
  rect(x + 6, feet - 10, w - 12, 6, [1.0, 0.56, 0.20], { z: 0.4, e: 1.1 * flick });
  for (let i = 0; i < w - 8; i += 3) rect(x + 4 + i, feet - 6 - Math.floor(hash(x, i) * 3), 2, 2, SLAG.crust, m);
  for (let gx = x + 2; gx < x + w - 2; gx += 4) rect(gx, feet - h + 10, 1, h - 12, IRON.dark, m);
  rect(x - 4, feet - 3, w + 8, 3, QUARRY.base, m);
  rect(x - 4, feet - 3, w + 8, 1, QUARRY.lip, { ...m, ny: -0.8 });
}

// A kiln mouth cut into a solid furnace mass (centred at x, its sill at y): a small arch
// glowing through a grate, kept clear of the mass's climb faces.
function kiln(rect, x, y, tick) {
  const m = { z: 0.19, o: 1 }, flick = 0.75 + 0.25 * hash(x, Math.floor(tick / 5));
  arch(rect, x - 12, y - 26, 24, 26, QUARRY.dark, m);
  arch(rect, x - 10, y - 24, 20, 24, [0.40, 0.14, 0.04], { ...m, e: 0.7 * flick });
  rect(x - 7, y - 7, 14, 5, [1.0, 0.56, 0.20], { ...m, e: 1.1 * flick });
  for (let gx = x - 8; gx <= x + 8; gx += 4) rect(gx, y - 20, 1, 20, IRON.dark, m);
  rect(x - 13, y, 26, 2, QUARRY.lip, { ...m, ny: -0.8 });
}

// A floor grate set in the deck, glowing from the furnace pit below it.
function grate(rect, x, feet, tick, w = 32) {
  const flick = 0.8 + 0.2 * hash(x, Math.floor(tick / 6));
  rect(x, feet + 6, w, 10, [0.50, 0.20, 0.05], { z: 0.19, o: 1, e: 0.7 * flick });
  for (let gx = x; gx <= x + w; gx += 4) rect(gx, feet + 6, 1, 10, IRON.dark, { z: 0.185, o: 1 });
  rect(x, feet + 6, w, 1, IRON.base, { z: 0.185, o: 1 });
  rect(x, feet + 15, w, 1, IRON.base, { z: 0.185, o: 1 });
}

// A chain from the vault ending in a hook that drips slag: the drips' glow and a mark below.
function dripChain(rect, x, top, bottom, tick, floor = null, drips = true) {
  chain(rect, x, top, bottom);
  rect(x - 1, bottom, 3, 2, IRON.base, { z: 0.22 });
  if (!drips) return;
  rect(x, bottom + 2, 1, 2, SLAG.hot, { z: 0.22, e: 1.1 });
  const phase = (tick + Math.floor(hash(x) * 90)) % 90;
  if (phase < 6) rect(x, bottom + 4 + phase, 1, 2, SLAG.hot, { z: 0.22, e: 1.0 });
  if (floor !== null) {
    rect(x - 4, floor - 1, 9, 1, SLAG.glow, { z: 0.185, e: 0.5 });
    rect(x - 2, floor - 1, 5, 1, SLAG.hot, { z: 0.185, e: 0.7 });
  }
}

// A timber beam spanning the chasm, socketed into the walls, with iron bands.
function beam(rect, x0, x1, y, h = 8, z = 0.3) {
  const m = { z, o: 0.6 };
  rect(x0, y, x1 - x0, h, TIMBER.base, m);
  rect(x0, y, x1 - x0, 1, TIMBER.light, { ...m, ny: -0.7 });
  rect(x0, y + h - 1, x1 - x0, 1, TIMBER.dark, m);
  for (let x = x0 + 30; x < x1 - 10; x += 60) { rect(x, y - 1, 3, h + 2, IRON.base, m); rect(x + 1, y + 2, 1, 1, RIVET, { ...m, e: 0.04 }); }
  for (let x = x0 + 8; x < x1; x += 13) if (hash(x, y) > 0.6) rect(x, y + 3, 5 + Math.floor(hash(y, x) * 6), 1, TIMBER.dark, m);
}

// An earlier Vessel, collapsed against the wall in its chains, at the player's own scale: the
// grey-violet hood torn and fallen forward, its eye dark, the black linen pooled, salt on the
// folds, one arm hung up by a chain to a ring in the wall.
function fallenVessel(rect, x, feet, seed, ringY) {
  const m = { z: 0.23 }, d = hash(seed) > 0.5 ? 1 : -1;
  // Dark silhouettes like the hero, so they read against the lit wall, with a pale rim from the door seam.
  const linen = [0.045, 0.045, 0.06], fold = [0.02, 0.02, 0.03], hood = [0.06, 0.06, 0.08], rim = [0.78, 0.66, 0.56];
  rect(x - 6, feet - 3, 13, 3, linen, m);                    // linen pooled on the floor
  rect(x - 4, feet - 10, 8, 7, linen, m);                    // the body, sat slumped against the wall
  rect(x - 4, feet - 10, 1, 7, fold, m);
  rect(x - 4 + 3 * d, feet - 16, 7, 6, hood, m);             // the hood, fallen forward
  rect(x - 4 + 3 * d, feet - 16, 7, 1, [0.56, 0.54, 0.66], { ...m, ny: -0.7 });
  rect(x - 1 + 3 * d + (d > 0 ? 2 : 0), feet - 13, 2, 1, [0.30, 0.30, 0.34], m); // the eye, gone grey
  rect(x - 4 + 3 * d + (d > 0 ? 6 : -1), feet - 17, 2, 2, hood, m);                // torn hood tip
  rect(x + 4, feet - 15, 1, 12, rim, { ...m, e: 0.05 });     // rim from the door seam
  rect(x - 6, feet - 3, 2, 1, LINEN.salt, m);
  rect(x + 1, feet - 7, 2, 1, LINEN.salt, m);
  // The chained arm up to the wall ring.
  const wx = x + 4 * d, top = ringY + 2;
  for (let y = feet - 8; y > top; y -= 2) rect(Math.round(wx + ((feet - 8 - y) / (feet - 8 - top)) * 3 * d), y, 1, 1, STRAP.light, { ...m, e: 0.12 });
  rect(wx + 3 * d - 2, ringY - 2, 5, 5, IRON.base, { z: 0.4 });
  rect(wx + 3 * d - 1, ringY - 1, 3, 3, STRAP.light, { z: 0.4 });
  rect(wx + 3 * d, ringY, 1, 1, IRON.dark, { z: 0.4 });
}

// The rest shrine by the west door (3.5, rebuilt after the owner's 3.6 review): a stepped stone
// altar under a gothic niche, an iron cross standing in the niche, and a two-tier iron stand of
// votive candles for the Vessels who went down before. Cold until the Vessel reaches it; then its
// own candle lights at the front and the flame passes along the stand, one wick at a time, and
// the shrine stays lit as its checkpoint. A kneeler before it for the rest.
const VOTIVES = [[-12, -31], [-8, -31], [-4, -31], [4, -31], [8, -31], [12, -31], [-10, -37], [-6, -37], [6, -37], [10, -37]];
function shrine(rect, x, feet, tick, state = { lit: false, since: Infinity }) {
  const m = { z: 0.4 }, STONE = QUARRY.base, CUT = QUARRY.light, DARK = QUARRY.dark;
  const FLAME = [1.0, 0.62, 0.26], CORE = [1.0, 0.9, 0.62], COLD = [0.34, 0.31, 0.30];
  // The niche: an outer frame with a lit edge, a deep recess and a hood moulding.
  arch(rect, x - 20, feet - 84, 40, 58, DARK, m);
  arch(rect, x - 18, feet - 82, 36, 56, QUARRY.lipShade, m);
  arch(rect, x - 16, feet - 80, 32, 54, [0.10, 0.09, 0.16], m);
  rect(x - 22, feet - 28, 44, 2, QUARRY.lip, { ...m, ny: -0.8 });
  // The iron cross standing in the niche, a lit edge on its left and its top, rivets at the joins.
  const cx = x, cy = feet - 74, IRONC = [0.20, 0.20, 0.27], IRONL = [0.56, 0.54, 0.68];
  rect(cx - 2, cy, 4, 38, IRONC, m); rect(cx - 2, cy, 1, 38, IRONL, m); rect(cx - 2, cy, 4, 1, IRONL, m);
  rect(cx - 9, cy + 8, 18, 4, IRONC, m); rect(cx - 9, cy + 8, 18, 1, IRONL, m); rect(cx - 9, cy + 8, 1, 4, IRONL, m);
  for (const [dx, dy] of [[0, 9], [-7, 9], [7, 9], [0, 2], [0, 30]]) rect(cx + dx, cy + dy, 1, 1, RIVET, m);
  rect(cx - 5, cy + 36, 10, 2, IRONC, m); // its foot on the altar
  // The altar: a slab over a carved front, on two steps.
  rect(x - 20, feet - 28, 40, 4, CUT, m); rect(x - 20, feet - 28, 40, 1, QUARRY.lip, { ...m, ny: -0.8 });
  rect(x - 17, feet - 24, 34, 16, STONE, m);
  rect(x - 13, feet - 21, 26, 10, DARK, m);                       // the carved panel
  rect(x - 1, feet - 20, 2, 8, CUT, m); rect(x - 4, feet - 18, 8, 2, CUT, m); // a cross in relief
  rect(x - 22, feet - 8, 44, 4, STONE, m); rect(x - 22, feet - 8, 44, 1, CUT, { ...m, ny: -0.7 });
  rect(x - 25, feet - 4, 50, 4, STONE, m); rect(x - 25, feet - 4, 50, 1, CUT, { ...m, ny: -0.7 });
  // The candle stand: two iron rails on the slab, the stubs of earlier candles along them.
  rect(x - 14, feet - 29, 28, 1, IRONC, { z: 0.395 }); rect(x - 12, feet - 35, 24, 1, IRONC, { z: 0.395 });
  for (const dx of [-14, 13]) rect(x + dx, feet - 35, 1, 7, IRONC, { z: 0.395 });
  rect(x - 6, feet - 30, 3, 1, WAXEN, { z: 0.395 }); rect(x + 15, feet - 29, 2, 1, WAXEN, { z: 0.395 }); // wax run down
  const step = 7; // ticks for the flame to pass from one wick to the next
  const litAt = i => state.lit && state.since >= 8 + i * step;
  VOTIVES.forEach(([dx, dy], i) => {
    const h = 3 + (i * 7) % 3, top = feet + dy + 1 - h;
    rect(x + dx, top, 2, h, litAt(i) ? [0.60, 0.46, 0.28] : [0.42, 0.38, 0.33], { z: 0.395 }); // ochre wax; only the flame is bright
    if (litAt(i)) {
      const f = 0.8 + 0.2 * hash(i + x, Math.floor(tick / 4));
      // A thin flame over each wick, 1 px wide so the row stays a row of candles, not a strip.
      rect(x + dx + (i % 2), top - 3, 1, 3, FLAME, { z: 0.394, e: 0.65 * f }); rect(x + dx + (i % 2), top - 1, 1, 1, CORE, { z: 0.393, e: 0.9 * f });
    } else rect(x + dx + (i % 2), top - 1, 1, 1, COLD, { z: 0.394 }); // a cold black wick
  });
  // The Vessel's own candle, tall at the front centre: it lights first.
  rect(x - 1, feet - 36, 3, 8, WAXEN, { z: 0.394 }); rect(x - 1, feet - 36, 1, 8, [1.0, 0.95, 0.85], { z: 0.394 });
  if (state.lit) {
    const f = 0.85 + 0.15 * hash(x, Math.floor(tick / 4)), burst = Math.max(0, 1 - state.since / 30);
    rect(x - 1, feet - 40, 3, 4, FLAME, { z: 0.393, e: (1.3 + burst) * f }); rect(x, feet - 39, 1, 2, CORE, { z: 0.392, e: 1.6 * f });
    if (burst > 0) for (let i = 0; i < 4; i++) rect(x - 3 + hash(i, state.since) * 6, feet - 42 - state.since * 0.4 - i * 2, 1, 1, CORE, { z: 0.392, e: burst * 1.4 });
  } else rect(x, feet - 37, 1, 1, COLD, { z: 0.393 });
  // The kneeler.
  rect(x + 26, feet - 6, 12, 6, TIMBER.base, { z: 0.23 });
  rect(x + 26, feet - 6, 12, 1, TIMBER.light, { z: 0.23 });
  rect(x + 27, feet - 2, 2, 2, TIMBER.dark, { z: 0.23 });
  rect(x + 35, feet - 2, 2, 2, TIMBER.dark, { z: 0.23 });
}

// The great riveted door at the antechamber's end: iron leaves with an amber seam of light.
function arenaDoor(rect, x, feet, tick, w = 56, h = 96) {
  const m = { z: 0.4 }, x0 = x - w / 2;
  rect(x0 - 6, feet - h - 8, w + 12, h + 8, QUARRY.dark, m);
  rect(x0 - 4, feet - h - 6, w + 8, 2, QUARRY.lip, { ...m, ny: -0.7 });
  rect(x0, feet - h, w, h, [0.11, 0.08, 0.08], m);
  for (const lx of [x0, x + 1]) {
    for (let y = feet - h + 6; y < feet - 4; y += 14) {
      rect(lx + 1, y, w / 2 - 2, 2, IRON.base, m);
      for (let rx = lx + 3; rx < lx + w / 2 - 2; rx += 5) rect(rx, y, 1, 1, RIVET, { ...m, e: 0.05 });
    }
  }
  const pulse = 0.85 + 0.15 * Math.sin(tick * 0.05);
  rect(x - 1, feet - h + 2, 2, h - 2, [0.9, 0.48, 0.16], { z: 0.4, e: 1.1 * pulse });
  rect(x - 4, feet - 30, 3, 6, IRON.light, m);
  rect(x + 2, feet - 30, 3, 6, IRON.light, m);
}

// The anvil-altar over its solid (32 wide, 24 high, top at `top`): a stepped plinth with an
// anvil on it whose horn points west; a brand sigil glows faintly on the face.
function anvilAltar(rect, cx, top) {
  const m = { z: 0.2, o: 1 };
  // Stone plinth (the bottom 8 px, the solid's full width), a waisted iron body, and the face:
  // an overhanging slab 6 px thick with a lit top edge and the horn's stub to the west.
  rect(cx - 16, top + 16, 32, 8, QUARRY.base, m);
  rect(cx - 16, top + 16, 32, 1, QUARRY.lip, { ...m, ny: -0.8 });
  rect(cx - 16, top + 16, 1, 8, QUARRY.dark, m);
  rect(cx + 15, top + 16, 1, 8, QUARRY.dark, m);
  rect(cx - 12, top + 13, 24, 3, IRON.base, m);
  rect(cx - 12, top + 13, 24, 1, STRAP.base, m);
  rect(cx - 8, top + 7, 16, 6, IRON.base, m);
  rect(cx - 8, top + 7, 1, 6, STRAP.base, { ...m, nx: -0.6 });
  rect(cx + 7, top + 7, 1, 6, IRON.dark, m);
  rect(cx - 16, top, 32, 6, IRON.base, m);
  rect(cx - 16, top, 32, 1, STRAP.light, { ...m, ny: -0.85, e: 0.05 });
  rect(cx - 16, top + 5, 32, 1, IRON.dark, m);
  rect(cx - 16, top + 6, 32, 1, [0.03, 0.03, 0.04], m);
  rect(cx + 9, top + 2, 2, 2, IRON.dark, m);
}

// The molten pit under the bridge: the wing's own slag (quarry-machines.js), its embers kept under the deck, with the
// bridge's piers standing in it.
function moltenPit(rect, x0, x1, top, bottom, tick) {
  // Bright at its skin only: his name and health are written over the depths.
  slag((x, y, w, h, c, m) => { const k = y > top + 9 ? 0.42 : 1; rect(x, y, w, h, c.map(v => v * k), { ...m, e: (m.e ?? 0) * k }); }, { x0, x1, line: top + 6, roofed: true }, bottom, tick);
  for (const px of [96, 228, 412, 544]) {
    rect(px, top - 2, 16, bottom - top + 2, QUARRY.dark, { z: 0.184, o: 1 });
    rect(px, top - 2, 1, bottom - top + 2, QUARRY.lipShade, { z: 0.184, o: 1, nx: -0.6 });
    rect(px + 1, top + 5, 14, 3, [0.62, 0.22, 0.06], { z: 0.183, e: 0.7 }); rect(px + 2, top + 8, 12, bottom - top - 8, [0.30, 0.10, 0.04], { z: 0.183, e: 0.35 });
  }
}

// Glowing cracks through the bridge deck, one of them spilling a thread of molten iron below.
function bridgeCracks(rect, x0, x1, deck, depth, tick) {
  for (const [x, s] of [[x0 + 120, 1], [x0 + 236, 2], [x0 + 410, 3], [x0 + 530, 4]]) {
    let cx = x;
    for (let y = deck + 2; y < deck + depth; y++) {
      rect(cx, y, 1, 1, y < deck + 5 ? SLAG.hot : SLAG.glow, { z: 0.185, e: 0.9 });
      if (hash(s, y) > 0.6) cx += hash(y, s) > 0.5 ? 1 : -1;
    }
    for (let i = -6; i <= 6; i += 3) if (hash(s, i) > 0.4) rect(x + i, deck + 1, 2, 1, SLAG.glow, { z: 0.185, e: 0.6 });
    if (s === 2 || s === 3) {
      const len = 26 + Math.floor(hash(s, 9) * 14);
      rect(cx, deck + depth, 1, len, SLAG.hot, { z: 0.19, e: 1.1 });
      const p = (tick * 0.6 + s * 13) % len;
      rect(cx, deck + depth + Math.round(p), 1, 3, [1.0, 0.8, 0.5], { z: 0.19, e: 1.4 });
    }
  }
}

// A chain-winch housing: the side wall itself (x0..x1 solid), clad as a riveted iron box with a
// strapped, climbable inner face, a drum near the top and an arm reaching in that carries the
// winch chain down toward the bridge.
function winch(rect, x0, x1, top, feet, side, tick) {
  const m = { z: 0.19, o: 1 }, w = x1 - x0, face = side > 0 ? x1 - 1 : x0;
  rect(x0, top, w, feet - top, [0.10, 0.095, 0.13], m);
  for (let y = top; y < feet; y += 32) {
    rect(x0, y, w, 2, STRAP.base, m);
    rect(x0, y, w, 1, STRAP.light, { ...m, ny: -0.6 });
    for (let rx = x0 + 3; rx < x1 - 2; rx += 6) rect(rx, y + 4, 1, 1, RIVET, { ...m, e: 0.06 });
  }
  for (let y = top; y < feet; y += 6) {
    rect(face - (side > 0 ? 3 : 0), y + 2, 4, 1, STRAP.base, m);
    rect(face - (side > 0 ? 2 : -1), y + 2, 1, 1, RIVET, { ...m, e: 0.16 });
  }
  rect(face, top, 1, feet - top, STRAP.light, { ...m, nx: side * 0.7, e: 0.06 });
  const dy = top + 26, dx = x0 + w / 2;
  for (let r = -7; r <= 7; r++) { const hw = Math.round(Math.sqrt(49 - r * r)); rect(dx - hw, dy + r, hw * 2 + 1, 1, IRON.dark, m); }
  rect(dx - 1, dy - 1, 3, 3, RIVET, { ...m, e: 0.06 });
  // The arm: a riveted beam out over the bridge, the chain hanging from its end.
  const ax = side > 0 ? x1 : x0 - 34, arm = { z: 0.21, o: 0.6 };
  rect(ax, top + 8, 34, 6, IRON.base, arm);
  rect(ax, top + 8, 34, 1, STRAP.light, { ...arm, ny: -0.7 });
  for (let i = 0; i < 12; i++) rect(side > 0 ? x1 + i : x0 - 1 - i, top + 14 + i, 2, 1, IRON.base, arm);
  const cx = side > 0 ? x1 + 30 : x0 - 30, sway = Math.floor(tick / 30) % 2;
  chain(rect, cx, top + 14, feet - 70 + sway * 2, { z: 0.21 });
  rect(cx - 3, feet - 70 + sway * 2, 7, 5, IRON.base, { z: 0.21 });
}

// The assay house's furniture: a balance on a post, a bell under a little gable.
function balance(rect, x, feet, tick) {
  const m = { z: 0.24 }, arm = STRAP.light, pan = [0.66, 0.50, 0.26];
  rect(x - 1, feet - 30, 2, 30, TIMBER.light, m);
  rect(x - 6, feet - 2, 12, 2, TIMBER.base, m);
  const tilt = Math.round(Math.sin(tick * 0.02) * 1.5);
  rect(x - 14, feet - 30 - tilt, 14, 1, arm, m);
  rect(x, feet - 30 + tilt, 14, 1, arm, m);
  rect(x - 2, feet - 32, 4, 3, pan, { ...m, e: 0.05 });
  for (const [px, d] of [[x - 13, -tilt], [x + 13, tilt]]) {
    rect(px, feet - 29 + d, 1, 9, IRON.light, m);
    rect(px - 4, feet - 20 + d, 9, 2, pan, { ...m, e: 0.12 });
  }
}
// A bronze bell: crown and loop, shoulders, a straight waist and a flared lip, its clapper below.
function bell(rect, x, y) {
  const m = { z: 0.24 }, bronze = [0.60, 0.44, 0.22], lit = [0.80, 0.62, 0.34], shade = [0.34, 0.24, 0.12];
  rect(x - 9, y - 6, 18, 2, TIMBER.base, m);
  rect(x - 1, y - 4, 2, 2, IRON.light, m);
  const rows = [3, 5, 6, 6, 6, 6, 7, 7, 8, 10, 11];
  rows.forEach((hw, r) => {
    rect(x - hw, y - 2 + r, hw * 2, 1, bronze, { ...m, e: 0.05 });
    rect(x - hw, y - 2 + r, 1, 1, lit, { ...m, e: 0.08 });
    rect(x + hw - 2, y - 2 + r, 2, 1, shade, m);
  });
  rect(x - 11, y + 9, 22, 1, lit, { ...m, e: 0.08 });
  rect(x - 1, y + 9, 2, 3, IRON.base, m);
}

// Dark rock framing the near view: ragged columns at the room's ends and a jagged ceiling edge.
function rockFrame(rect, room, seed) {
  const W = room.width, m = { z: 0.02 };
  for (const [x0, dir] of [[0, 1], [W, -1]]) {
    for (let y = 0; y < 360; y += 4) {
      const w = 6 + Math.floor(hash(seed, y >> 3, dir) * 5) + Math.round(2 * Math.sin(y * 0.03 + seed));
      rect(dir > 0 ? x0 : x0 - w, y, w, 4, FRAME, m);
    }
  }
  for (let x = 0; x < W; x += 4) {
    const h = 4 + Math.floor(hash(x, seed) * 6) + (hash(x, seed, 2) > 0.88 ? 10 : 0);
    rect(x, 0, 4, h, FRAME, m);
  }
}

// Near-black quarry spoil along the bottom of the near layer (f 1.25): slag heaps, cut blocks
// stacked and fallen, a tipped cart and a derrick's foot, standing in front of the floor's
// footing, never above y 334 so no walkable lip is covered.
function quarrySpoil(L, room, seed) {
  const W = Math.ceil(room.width * 1.25) + 80, m = { z: 0.02 }, ink = FRAME;
  L(-40, 352, W, 8, ink, m);
  for (let x = -40, i = 0; x < W; i++) {
    const kind = Math.floor(hash(seed, i, 1) * 4), y0 = 344 + Math.floor(hash(seed, i, 2) * 6);
    if (kind === 0) { // a slag heap
      const w = 30 + Math.floor(hash(seed, i, 3) * 40), h = 8 + Math.floor(hash(seed, i, 4) * 10);
      for (let u = 0; u < w; u += 2) { const t = u / w, hh = Math.round(h * Math.sin(Math.PI * t) ** 0.7); L(x + u, 352 - hh, 2, hh, ink, m); }
      x += w + 10;
    } else if (kind === 1) { // cut blocks, one on another
      L(x, y0 - 4, 18, 360 - y0 + 4, ink, m);
      L(x + 5, y0 - 12, 12, 8, ink, m);
      x += 34;
    } else if (kind === 2) { // a tipped cart on its side, one wheel up
      L(x, y0 - 6, 22, 12, ink, m);
      for (let r = -3; r <= 3; r++) L(x + 26 - Math.round(Math.sqrt(9 - r * r)), y0 - 10 + r, Math.round(Math.sqrt(9 - r * r)) * 2 + 1, 1, ink, m);
      x += 44;
    } else { // a derrick's foot: a leaning post and its stay
      L(x + 4, y0 - 26, 3, 30, ink, m);
      for (let k = 0; k < 20; k++) L(x + 6 + k, y0 - 24 + k, 1, 1, ink, m);
      x += 40;
    }
  }
}

// ---- Rooms ---------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.15, 0.13, 0.22], fogTop: [0.32, 0.28, 0.44], fogBottom: [0.14, 0.10, 0.15],
  fogCentre: [0.86, 0.64, 0.56], fogFocus: [0.5, 0.4], fogStrength: 0.92,
  shaft: [0.7, 0.3, 18, 0.12], mist: 0.45, bloom: 0.95, bloomThreshold: 0.7,
};
const DEEP = { ...LIGHT, ambient: [0.13, 0.11, 0.19], fogTop: [0.26, 0.22, 0.36], fogCentre: [0.80, 0.56, 0.48], shaft: [0.6, 0.3, 18, 0] };

const ROOMS = {
  "furnace-walk": {
    sky: [0.36, 0.30, 0.46], seed: 41, light: LIGHT,
    lanterns: [{ x: 230, top: 28, at: 150 }, { x: 452, top: 28, at: 138 }, { x: 760, top: 28, at: 156 }],
    furnaces: [[118, 240, 40], [882, 256, 40]],
    kilns: [[456, 284]],
    foreground: true,
    paint({ rect, room, tick }) {
      const near = { z: 0.42 };
      // The girder hall: walled at both ends, with a furnace mouth in each wall; between them the
      // hall stands open on iron trusses over the cut, the landscape seen under the girders.
      pierced(rect, 8, 216, 34, 300, [{ x: 40, y: 70, w: 50, h: 120, mullion: true }], NEAR, near);
      pierced(rect, 744, 952, 34, 300, [{ x: 800, y: 70, w: 50, h: 120, mullion: true, glow: [0.52, 0.32, 0.26], glowE: 0.08 }], NEAR, near);
      for (const bx of [204, 744]) { rect(bx, 34, 12, 266, QUARRY.base, { z: 0.41 }); rect(bx, 34, 2, 266, QUARRY.lipShade, { z: 0.41, nx: -0.6 }); rect(bx + 10, 34, 2, 266, QUARRY.dark, { z: 0.41, nx: 0.6 }); }
      girder(rect, 8, 952, 16, 14);
      girder(rect, 216, 744, 42, 8, 0.34);
      for (const x of [300, 400]) truss(rect, x, 30, 288, 0.33);
      for (const x of [560, 680]) truss(rect, x, 30, 340, 0.33);
      for (const [x, f, w] of this.furnaces) furnace(rect, x - w / 2, f, tick, w);
      quarrySolids(rect, room, this.lips, this.seed, [], [[280, 400]]);
      for (const [x, y] of this.kilns) kiln(rect, x, y, tick);
      for (const x of [244, 350]) grate(rect, x, 288, tick, 28);
      dripChain(rect, 540, 30, 110, tick, null, false);
      chain(rect, 700, 30, 100);
    },
  },
  "slag-stairs": {
    sky: [0.34, 0.28, 0.44], seed: 43, light: LIGHT, dripTop: 32,
    lanterns: [{ x: 96, top: 26, at: 178 }, { x: 334, top: 26, at: 120 }],
    furnaces: [],
    paint({ rect, room, tick }) {
      beam(rect, 8, 632, 22, 10);
      // The assay tower's timber hoarding against the buttress, the loft's stair above.
      rect(560, 64, 64, 112, [0.07, 0.05, 0.05], { z: 0.36 });
      for (let x = 562; x < 622; x += 10) rect(x, 64, 2, 112, TIMBER.base, { z: 0.35 });
      for (let y = 72; y < 176; y += 22) rect(560, y, 64, 2, TIMBER.base, { z: 0.35 });
      quarrySolids(rect, room, this.lips, this.seed, [], [[450, 520]]);
    },
  },
  "slag-stairs-foot": {
    sky: [0.30, 0.25, 0.40], seed: 47, light: DEEP,
    lanterns: [{ x: 560, top: 16, at: 200 }, { x: 120, top: 16, at: 150 }],
    furnaces: [[650, 312, 30]],
    foreground: true,
    paint({ rect, room, tick }) {
      pierced(rect, 480, 632, 120, 312, [{ x: 520, y: 150, w: 40, h: 110, mullion: true }], NEAR_DARK, { z: 0.42 });
      for (const [x, f, w] of this.furnaces) furnace(rect, x - w / 2, f, tick, w);
      beam(rect, 8, 632, 16, 8);
      quarrySolids(rect, room, this.lips, this.seed, [], [[40, 110], [380, 430], [590, 630]]);
      for (const x of [60, 390, 596]) grate(rect, x, 312, tick, 24);
    },
  },
  "assayers-loft": {
    sky: [0.38, 0.32, 0.48], seed: 53, light: LIGHT,
    lanterns: [{ x: 132, top: 46, at: 214 }, { x: 470, top: 46, at: 150 }],
    furnaces: [],
    paint({ rect, room, tick }) {
      // The assay house: a timber frame on the quarry wall, with framed windows onto the cut.
      const m = { z: 0.4 };
      rect(8, 40, 624, 280, [0.10, 0.07, 0.065], m);
      for (let y = 44; y < 320; y += 7) rect(8, y, 624, 1, [0.065, 0.045, 0.04], m);
      for (let x = 8; x < 632; x += 52) rect(x, 40, 6, 280, TIMBER.base, { z: 0.39 });
      for (const y of [40, 214]) rect(8, y, 624, 5, TIMBER.base, { z: 0.39 });
      for (const [wx, wy, ww, wh] of this.windows) {
        const f = { z: 0.385 };
        rect(wx - 4, wy - 4, ww + 8, 4, TIMBER.base, f);
        rect(wx - 4, wy - 4, ww + 8, 1, TIMBER.light, { ...f, ny: -0.7 });
        rect(wx - 4, wy, 4, wh, TIMBER.base, f);
        rect(wx + ww, wy, 4, wh, TIMBER.dark, f);
        rect(wx - 6, wy + wh, ww + 12, 4, TIMBER.base, f);
        rect(wx - 6, wy + wh, ww + 12, 1, TIMBER.light, { ...f, ny: -0.8 });
        rect(wx + (ww >> 1) - 1, wy, 3, wh, TIMBER.dark, f);
        rect(wx, wy + (wh >> 1) - 1, ww, 3, TIMBER.dark, f);
      }
      // The shaft down to Slag Stairs: dark inside, a masonry collar round its mouth.
      rect(560, 320, 64, 40, [0.03, 0.03, 0.05], { z: 0.42 });
      quarrySolids(rect, room, this.lips, this.seed);
      rect(556, 318, 4, 42, QUARRY.dark, { z: 0.19, o: 1 });
      rect(624, 318, 4, 42, QUARRY.dark, { z: 0.19, o: 1 });
      // On the assayer's platform: the balance, the bell on its bracket, the assay bench.
      const pm = { z: 0.23 };
      rect(8, 196, 60, 4, TIMBER.base, pm);
      for (let j = 0; j < 22; j++) rect(8, 200 + j, Math.max(2, 22 - j), 1, TIMBER.dark, pm);
      bell(rect, 52, 204);
      chain(rect, 52, 200, 200);
      balance(rect, 92, 272, tick);
      rect(20, 258, 40, 3, TIMBER.light, pm);
      rect(22, 261, 2, 11, TIMBER.dark, pm);
      rect(56, 261, 2, 11, TIMBER.dark, pm);
      for (let i = 0; i < 3; i++) rect(26 + i * 10, 251, 6, 7, [0.34, 0.24, 0.16], pm);
    },
    windows: [[180, 90, 70, 110], [300, 90, 90, 110], [440, 90, 90, 110]],
  },
  "offering-floor": {
    sky: [0.32, 0.27, 0.42], seed: 59, light: DEEP,
    lanterns: [{ x: 160, top: 30, at: 220, kind: "chain" }, { x: 540, top: 30, at: 150, kind: "chain" }, { x: 800, top: 30, at: 200, kind: "chain" }],
    furnaces: [],
    foreground: true,
    gates: [2],
    paint({ rect, room, tick }) {
      const near = { z: 0.42 };
      pierced(rect, 8, 952, 20, 312, [
        { x: 160, y: 70, w: 56, h: 150, mullion: true },
        { x: 420, y: 60, w: 70, h: 170, mullion: true, transoms: true },
        { x: 640, y: 80, w: 44, h: 120 },
      ], NEAR, near);
      for (const bx of [300, 560, 760]) { rect(bx, 20, 14, 292, QUARRY.base, { z: 0.41 }); rect(bx, 20, 2, 292, QUARRY.lipShade, { z: 0.41, nx: -0.6 }); rect(bx + 12, 20, 2, 292, QUARRY.dark, { z: 0.41, nx: 0.6 }); }
      beam(rect, 8, 952, 20, 10, 0.38);
      // The antechamber's back wall: plain coursed stone, no openings: the breath before.
      masonry(rect, { x: 800, y: 30, w: 152, h: 258 }, { z: 0.405, o: 0, seed: 5, tone: { ...QUARRY, base: [0.14, 0.13, 0.22] }, course: 12, lip: false });
      // The arena door is the room's east door: drawn here instead of the hub door arch.
      arenaDoor(rect, 920, 288, tick);
      shrine(rect, 100, 312, tick, room.shrineState);
      quarrySolids(rect, room, this.lips, this.seed);
      // Earlier Vessels, chained by the arena door. They went down; none came back.
      for (const [x, s] of [[844, 1], [866, 3], [888, 6]]) fallenVessel(rect, x, 288, s, 262 - (s % 3) * 5);
      // One guttering candle among them, so they read in the dark.
      rect(876, 280, 2, 8, WAXEN, { z: 0.23 });
      rect(876, 278, 2, 2, [1.0, 0.62, 0.26], { z: 0.23, e: 1.2 });
      for (const x of [844, 888]) { rect(x - 3, 246, 6, 6, IRON.base, { z: 0.4 }); rect(x - 2, 247, 4, 4, IRON.dark, { z: 0.4 }); }
    },
  },
  "cinder-anvil": {
    gates: [1], // the way out has its own doorway in the winch housing
    sky: [0.30, 0.24, 0.38], seed: 61, light: { ...DEEP, ambient: [0.16, 0.12, 0.18], fogCentre: [0.92, 0.58, 0.44], fogFocus: [0.5, 0.7] },
    lanterns: [],
    furnaces: [],
    paint({ rect, room, tick }) {
      moltenPit(rect, 32, 608, 320, 352, tick);
      quarrySolids(rect, room, this.lips.filter(l => l.y !== 272), this.seed, [[304, 272, 32, 24]]);
      bridgeCracks(rect, 32, 608, 296, 24, tick);
      winch(rect, 8, 32, 40, 296, 1, tick);
      winch(rect, 608, 632, 40, 296, -1, tick);
      doorway(rect, ARENA_DOOR, 296);
      if (room.anvilBroken) brokenAnvil(rect, 320, 296, tick - room.anvilBroken);
      else anvilAltar(rect, 320, 272);
      girder(rect, 32, 608, 16, 10, 0.25);
      // Malakor's phase-two drippers (3.6): plain chains until then.
      for (const [x, b] of ARENA.chains) dripChain(rect, x, 26, b, tick, null, false);
    },
  },
};

// The pieces a wing's own art module (spire-art.js) borrows from the quarry's.
const KIT = { pierced, blocks, masonry, faces, shelfRuns, stairRubble, supportShelves, chain, archSpans, shrine };

export function paintQuarry({ batch, rect, game, lips, paintPlayer }) {
  const { room, player, tick, camera } = game;
  const spec = SPECS[room.id];
  const camX = camera.x;
  const at = f => (x, y, w, h, c, m) => rect(x + camX * (1 - f), y, w, h, c, m);
  setDetailView(camX);
  rect(camX, 0, 640, 360, spec.sky, { z: 1 });
  paintBackdrop(at, room, tick);
  const ctx = { lips, lanterns: spec.lanterns.map(l => ({ kind: "chain", ...l })), furnaces: spec.furnaces, kilns: spec.kilns ?? [], windows: spec.windows ?? [], seed: spec.seed };
  room.shrineState = { lit: Boolean(game.shrineLit?.(room.id)), since: game.kindledAt?.room === room.id ? tick - game.kindledAt.tick : Infinity };
  if (spec.windows) {
    // Timber walls with window openings: draw the wall around the windows only.
    const clipped = (x, y, w, h, c, m) => {
      if (m?.z >= 0.39 && m?.z <= 0.4) {
        for (const piece of around({ x, y, w, h }, spec.windows)) rect(piece.x, piece.y, piece.w, piece.h, c, m);
      } else rect(x, y, w, h, c, m);
    };
    spec.paint.call(ctx, { rect: clipped, room, tick, kit: KIT });
  } else spec.paint.call(ctx, { rect, room, tick, kit: KIT, game });
  cracksAndChips(rect, room);
  hangingMoss(rect, room);
  faceMoss(rect, room);
  rubble(rect, room);
  spec.over?.call(ctx, { rect, room, tick, kit: KIT, game }); // what lies over the grid's own detail: deep water
  paintMachines(rect, room, tick);
  for (const h of room.hazards ?? []) {
    if (h.kind === "drip") slagDrip(rect, h, room.age, spec.dripTop ?? 24);
    else if (h.kind === "hammer") paintHammer(rect, h, room.age, tick);
  }
  if (room.rest && !game.resting && restAt(room, player)) chevron(rect, { x: room.rest.x, mode: "enter" }, room.rest.feet - 96, tick, true);
  for (const a of room.actors ?? []) if (a.kind === "malakor") drawMalakorEffects(rect, a, tick);
  for (const a of room.actors ?? []) if (a.kind === "midas") drawMidasEffects(rect, a, tick);
  for (const a of room.actors ?? []) if (a.kind === "obediah") drawObediahEffects(rect, a, tick);
  for (const a of room.actors ?? []) if (a.kind === "syrinx") drawSyrinxEffects(rect, a, tick);
  for (const a of room.actors ?? []) if (a.kind === "ignis") drawIgnisEffects(rect, a, tick);
  for (const a of room.actors ?? []) if (a.kind === "vorag") drawVoragEffects(rect, a, tick);
  for (const a of room.actors ?? []) if (a.kind === "vespera") { drawVesperaEffects(rect, a, tick); }
  if (![2, 5, 6].includes(game.claim?.wing)) drawClaim(rect, game); // Syrinx's, Ignis's and Vorag's are painted over them (paintGreybox)
  paintSaints(rect, game);
  // The paired passages' ends draw themselves, with the Up chevron only while unbarred: the assay
  // flue's hatches (4.6b), the rope walk's gates (4.7b), the silver gates (4.8b) and the linen cartway's (4.10b).
  for (const d of room.doors) if (d.latch || d.gate) {
    const barred = gateBarred(game, d);
    (d.latch === "1-3" ? ropeGate : d.latch === "2-6" ? linenGate : d.latch === "5-5" || d.gate === "silver" ? silverGate : flueHatch)(rect, d, barred);
    if (!barred && player.b.grounded && Math.abs(player.x - d.x) <= 10 && Math.abs(player.feet - d.feet) < 2) chevron(rect, { x: d.x, mode: "enter" }, d.feet - 58, tick, true);
  }
  for (const d of room.doors) if (room.sealed) portcullis(rect, d, tick - (room.sealedAt ?? tick), ARENA_DOOR);
  else if (!spec.gates?.includes(d.id) && !d.latch && !d.gate) door(rect, d, tick, player.b.grounded && Math.abs(player.x - d.x) <= 10 && Math.abs(player.feet - d.feet) < 2);
  for (const l of ctx.lanterns) hangingLantern(rect, l, tick);
  batch.layer(0.15, 0);
  paintPlayer();
  for (const a of room.actors ?? []) if (a.kind === "obediah") drawObediahFront(rect, a, tick);
  if (game.ending) drawEnding(rect, game);
  if (game.tearing) drawTearing(rect, game);
  // Over her: the pages' light on the Vessel, and the Up that shows them (5.5).
  for (const a of room.actors ?? []) if (a.kind === "vespera") { drawTestimony(rect, a, player, tick); if (canFree(a, player)) chevron(rect, { x: player.x, mode: "enter" }, player.feet - 74, tick, true); }
  // The rock frame stays at the room's ends (1:1, as the hub's framing does): a faster near
  // layer would carry the far end's frame into the middle of the view.
  rockFrame(rect, room, spec.seed);
  // Quarry spoil in the near foreground, only in rooms whose play stays above it.
  if (spec.foreground) quarrySpoil(at(1.25), room, spec.seed);
  return quarryLighting(game, spec, camX, ctx.lanterns);
}

// The parts of rect r outside every window [x, y, w, h].
function around(r, windows) {
  let pieces = [r];
  for (const [wx, wy, ww, wh] of windows) {
    const next = [];
    for (const p of pieces) {
      const x1 = Math.max(p.x, wx), y1 = Math.max(p.y, wy), x2 = Math.min(p.x + p.w, wx + ww), y2 = Math.min(p.y + p.h, wy + wh);
      if (x1 >= x2 || y1 >= y2) { next.push(p); continue; }
      if (p.y < y1) next.push({ x: p.x, y: p.y, w: p.w, h: y1 - p.y });
      if (y2 < p.y + p.h) next.push({ x: p.x, y: y2, w: p.w, h: p.y + p.h - y2 });
      if (p.x < x1) next.push({ x: p.x, y: y1, w: x1 - p.x, h: y2 - y1 });
      if (x2 < p.x + p.w) next.push({ x: x2, y: y1, w: p.x + p.w - x2, h: y2 - y1 });
    }
    pieces = next;
  }
  return pieces;
}

// Lights in screen space: lanterns, furnace mouths, slag drips and the pit, culled to the view,
// capped at 31 plus the hero light.
export function quarryLighting(game, spec = SPECS[game.room.id], camX = game.camera.x, lanterns = spec.lanterns.map(l => ({ kind: "chain", ...l }))) {
  const { tick, player, room } = game;
  const flicker = i => 0.88 + 0.12 * hash(i, Math.floor(tick / 4));
  const world = lanterns.map((l, i) => {
    const p = swingLantern(l, tick);
    return { x: p.x, y: p.y + 5, radius: 140, color: WARM, intensity: 2.2 * flicker(i), shadow: true };
  });
  for (const [i, [x, feet, w]] of spec.furnaces.entries()) world.push({ x, y: feet - w * 0.5, radius: 120, color: FORGE, intensity: 2.0 * flicker(i + 10), shadow: true });
  if (room.id === "cinder-anvil") {
    for (const x of [96, 240, 400, 544]) world.push({ x, y: 345, radius: 140, color: FORGE, intensity: 1.4 * flicker(x), shadow: true });
    world.push({ x: 320, y: 280, radius: 50, color: EMBER, intensity: 0.6, shadow: false });
  }
  for (const [i, [x, y]] of (spec.kilns ?? []).entries()) world.push({ x, y: y - 12, radius: 90, color: FORGE, intensity: 1.6 * flicker(i + 20), shadow: false });
  if (room.id === "offering-floor") {
    world.push({ x: 920, y: 240, radius: 120, color: EMBER, intensity: 1.2, shadow: false });
    world.push({ x: 876, y: 276, radius: 70, color: WARM, intensity: 1.1, shadow: false });
    // The shrine: a faint cold glow until its candle is lit, then a steady warm light that flares
    // as the flame passes along the stand and again when the Vessel rests.
    const rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
    const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
    world.push(lit ? { x: 100, y: 250, radius: 80 + 30 * Math.max(rest, spread), color: WARM, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
      : { x: 100, y: 262, radius: 50, color: [0.62, 0.60, 0.86], intensity: 0.5, shadow: false });
  }
  for (const a of room.actors ?? []) {
    if (a.kind === "malakor") world.push(...malakorLights(a));
    if (a.spec.boss) world.push(...claimLights(game));
    if (a.kind === "warden" && a.alive && a.state === "tell") world.push({ x: a.x - a.face * 12, y: a.feet - 42, radius: 50, color: [1.0, 0.86, 0.66], intensity: 1.6 * (a.timer / 30), shadow: false });
  }
  for (const p of room.pools ?? []) if (p.slag) for (let x = p.x0 + 40; x < p.x1; x += 90) world.push({ x, y: p.line, radius: 130, color: FORGE, intensity: 1.3 * flicker(x), shadow: false });
  for (const h of room.hazards ?? []) {
    if (h.kind === "hammer") world.push({ x: h.x, y: h.y - 4, radius: 90, color: FORGE, intensity: 1.2, shadow: false });
    if (h.kind !== "drip") continue;
    const d = h.at(room.age);
    if (d.kind === "form" && d.grow > 0.3) world.push({ x: h.x, y: h.tip + 3, radius: 40, color: FORGE, intensity: 0.9 * d.grow, shadow: false });
    if (d.kind === "fall") world.push({ x: h.x, y: d.y, radius: 40, color: FORGE, intensity: 1.0, shadow: false });
    if (d.kind === "splash") world.push({ x: h.x, y: (d.y ?? h.feet) - 4, radius: 60, color: FORGE, intensity: 1.6 * (1 - d.t / 10), shadow: false });
  }
  world.push(...saintLights(game));
  world.push(...spireActorLights(room), ...vaultActorLights(room), ...cloisterActorLights(room), ...gardensActorLights(room), ...sanctumActorLights(room), ...mawActorLights(room));
  for (const a of room.actors ?? []) if (a.kind === "aurelia") world.push(...aureliaLights(a));
  for (const a of room.actors ?? []) if (a.kind === "midas") world.push(...midasLights(a));
  for (const a of room.actors ?? []) if (a.kind === "obediah") world.push(...obediahLights(a));
  for (const a of room.actors ?? []) if (a.kind === "syrinx") world.push(...syrinxLights(a));
  for (const a of room.actors ?? []) if (a.kind === "ignis") world.push(...ignisLights(a));
  for (const a of room.actors ?? []) if (a.kind === "vorag") world.push(...voragLights(a));
  for (const a of room.actors ?? []) if (a.kind === "vespera") world.push(...vesperaLights(a));
  if (game.tearing) world.push(...tearingLights(game));
  world.push(...endingLights(game));
  if (spec.lights) world.push(...spec.lights(game));
  world.push(...machineLights(room));
  for (const d of room.doors) if (d.mode === "walk" && !spec.gates?.includes(d.id)) world.push({ x: d.x, y: d.feet - 18, radius: 60, color: [0.62, 0.60, 0.86], intensity: 0.7, shadow: false });
  const lights = world
    .map(l => ({ ...l, x: l.x - camX }))
    .filter(l => l.x > -l.radius && l.x < 640 + l.radius)
    .slice(0, 31);
  lights.push(heroLight(player, camX));
  return { lights, ...spec.light, ...spec.mood?.(game), ...backdropBands(room.id, camX), water: waterFor(camX), time: tick / 60 };
}

export const QUARRY_ROOMS = Object.keys(ROOMS);
// Every room this pipeline paints: the quarry's, the Gilded Spire's (4.5b), the Vault's (4.6b),
// the Cloister's (4.7b), the Gardens' (4.8b), the Ruby Sanctum's (4.9b), the Osseous Maw's (4.10b) and the two beyond the Great Door (5.4).
const SPECS = { ...ROOMS, ...SPIRE_ROOMS, ...VAULT_ROOMS, ...CLOISTER_ROOMS, ...GARDENS_ROOMS, ...SANCTUM_ROOMS, ...MAW_ROOMS, ...BEYOND_ART };

// ---- Teachers (Milestone 3.5) ------------------------------------------------------------------

const W_IRON = [0.26, 0.26, 0.40], W_LIT = [0.50, 0.49, 0.68], W_DARK = [0.08, 0.08, 0.13];
const W_HOOD = [0.07, 0.07, 0.11], W_HOOD_LIT = [0.22, 0.21, 0.32], W_RIM = [0.74, 0.70, 0.86];
const W_APRON = [0.42, 0.22, 0.13], W_APRON_DARK = [0.22, 0.11, 0.07], W_SLIT = [1.0, 0.62, 0.26];
const HOT_WHITE = [1.0, 0.90, 0.72], W_FLASH = [0.78, 0.78, 0.92];
const WR_HOOD = lit(0.07, ramp([0.063, 0.057, 0.103], [0.115, 0.109, 0.172], [0.196, 0.178, 0.282], [0.31, 0.287, 0.437], [0.483, 0.448, 0.644]));
const WR_IRON = lit(0.13, ramp([0.128, 0.128, 0.205], [0.243, 0.243, 0.358], [0.397, 0.397, 0.563], [0.589, 0.576, 0.794], [0.845, 0.819, 1.]));
const WR_MAIL = lit(0.12, ramp([0.121, 0.115, 0.189], [0.216, 0.209, 0.324], [0.338, 0.324, 0.486], [0.499, 0.486, 0.702]));
const WR_APRON = lit(0.16, ramp([0.257, 0.128, 0.088], [0.405, 0.209, 0.128], [0.567, 0.304, 0.176], [0.743, 0.419, 0.243]));
const WR_BOOT = lit(0.1, ramp([0.084, 0.077, 0.126], [0.182, 0.168, 0.252], [0.336, 0.322, 0.448]));
const EMBER_TRIM = [1.0, 0.56, 0.20];

// The Warden's body, facing right: a torn cloak, iron over mail, a long scorched apron, heavy boots, and a deep hood
// with a cage of bars over the lit slit. `lean` carries its upper half ahead, `drop` lowers it, `gait` is its stride.
function wardenBody(rect, x, F, f, { lean, drop, gait, spent, flash, breath }) {
  const g = figure(), s = Math.sin(gait), up = h => h - drop, at = (dx, h) => [dx + lean * Math.min(1, h / 24), up(h)];
  // The cloak hangs from the hump, its hem in rags that lag the stride.
  g.poly([at(-3, 26), at(-9, 22), [-11 - s, 5], [-8 - s, 3], [-7, 6], [-5 - s, 2], [-3, 5], [0, 4], at(2, 20)], WR_HOOD, (k, h, px) => (px + (h >> 2)) % 4 === 0 ? 0 : k < 0.2 ? 2 : 1);
  for (const [bx, k] of [[-4, 1], [4, -1]]) { // the far boot, then the near one
    const fx = bx + s * k * 3, lift = Math.max(0, Math.cos(gait) * k) * 1.6;
    g.limb([bx * 0.7, 9], [fx, 3 + lift], 2.6, 2.4, WR_MAIL); g.poly([[fx - 3, lift], [fx - 3, 3 + lift], [fx + 2, 4 + lift], [fx + 5, 1.6 + lift], [fx + 5, lift]], WR_BOOT); g.dot(fx - 2, 4 + lift, WR_IRON[3][0], 0.12, 4);
  }
  g.ell(...at(0, 16), 8.5, 7.5, WR_MAIL, { pat: (u, v, i) => (Math.round(u * 8) + Math.round(v * 7)) % 2 && i > 0 ? i - 1 : i });
  // The apron: leather, scorched dark at the hem, pleated by the stride; a studded belt with embers caught in it.
  g.poly([at(-5, 19), at(6, 19), at(8, 13), [8 + s, 5], [5, 3], [2, 5], [-2, 3], [-5, 4], [-7 + s, 6], at(-7, 13)], WR_APRON, (k, h, px) => h < up(7) && (px * 5 + h * 3) % 4 === 0 ? 0 : Math.round(k * 9 + s) % 4 === 0 ? 1 : k > 0.85 ? 3 : k < 0.15 ? 0 : 2);
  const [wx, wh] = at(0, 13); for (let k = -7; k <= 8; k++) { g.dot(wx + k, wh, WR_HOOD[0][0], 0, 1, 2); if (k % 4 === 0) g.dot(wx + k, wh, k === 0 ? EMBER_TRIM : WR_IRON[4][0], k === 0 ? 0.6 : 0.25); }
  // Pauldrons: a small far one, a great near one in two lames with rivets.
  g.ell(...at(8, 19), 3.6, 3.4, WR_IRON);
  g.ell(...at(-5, 17.5), 5.4, 3.6, WR_IRON); g.ell(...at(-5, 20.5 + breath), 5.6, 4.6, WR_IRON, { pat: (u, v, i) => (v < -0.55 ? 0 : i) });
  for (const k of [-3, 0, 3]) { const [px, ph] = at(-5 + k, 18.6 + breath); g.dot(px, ph, WR_IRON[4][0], 0.3); }
  // The hood: a deep cowl drawn to a drooping point behind, open on a black hollow.
  g.poly([at(-6, 24 + breath), at(-10, 29 + breath), at(-9, 31 + breath), at(-3, 33 + breath), at(4, 33 + breath), at(3, 24)], WR_HOOD, (k, h) => (h > up(31) ? 4 : k < 0.3 ? 2 : 3));
  g.ell(...at(3, 26 + breath), 8.2, 7.4, WR_HOOD, { pat: (u, v, i) => (Math.abs(u + 0.35 + v * 0.3) < 0.07 ? Math.max(0, i - 2) : i) });
  g.ell(...at(6.6, 25 + breath), 4.4, 5.6, [[[0.02, 0.018, 0.035], 0]]);
  const [ex, eh] = at(6, 26.5 + breath);
  for (let k = -3; k <= 4; k++) if (k !== 0 || !spent) g.dot(ex + k, eh, W_SLIT, spent ? 0.25 : 1.0, 1, k === -2 || k === 2 ? 2 : 1);
  for (const k of [-3, 0, 3]) { const n = k ? 7 : 9; g.dot(ex + k, eh + (n >> 1), k === 3 ? WR_IRON[4][0] : WR_IRON[3][0], 0.12, 1, n); }
  g.dot(ex - 3, eh - 3, WR_IRON[2][0], 0.08, 8);
  g.rim([0.74, 0.70, 0.88], 0.32, (px, h) => h > 7);
  g.outline(); g.clip(0); g.flush(rect, x, F, f, 0.151, flash);
}

function line(rect, x0, y0, x1, y1, color, m, gap = 1) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i += gap) rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, color, m);
}

// The Slag Warden (refs/locked/slag-warden.png and its lock note): a hooded quarry guard in
// indigo iron with a rust-brown apron, an iron cage over a lit slit for a face, and a flat
// a short haft with a heavy chain and a spiked slag-iron weight on its end (owner, 2026-12-06:
// not a rake). Beats: the weight swinging on its chain (patrol), whirled overhead and going
// white-hot (the tell), flung out rolling along the floor with the chain paying out behind it,
// trailing slag sparks (the sweep), reeled back in (retract), then bent over the slack chain
// (the punish).
function drawWarden(rect, actor, tick) {
  if (!actor.alive && Math.floor(actor.dying / 3) % 2) return;
  const f = actor.face, x = Math.round(actor.x), F = Math.round(actor.feet), st = actor.state ?? "patrol";
  const flash = actor.flash > 0 || !actor.alive, c = col => (flash ? W_FLASH : col);
  const m = { z: 0.15 };
  // P: a rect at a forward offset dx from the centre (mirrored when facing left).
  const X = dx => x + f * dx;
  const lean = st === "tell" ? -2 : st === "sweep" || st === "retract" ? 1 : st === "recover" ? 4 : 0;
  const bob = st === "patrol" && Math.floor(actor.age / 10) % 2 ? 1 : 0;
  const top = F - 30 + bob + (st === "recover" ? 7 : 0), into = st === "recover" ? Math.min(1, actor.timer / 8) * Math.min(1, (WARDEN.recover - actor.timer) / 8) : 0;
  wardenBody(rect, x, F, f, { lean, drop: 7 * into + (st === "sweep" ? 2 : 0) + bob * 0.5, gait: actor.b?.vx ? actor.age * 0.16 : st === "sweep" || st === "retract" ? 0.9 : 0, spent: st === "recover" || !actor.alive, flash, breath: Math.round(0.5 + 0.5 * Math.sin(actor.age * 0.07)) * (st === "recover" ? 1 : 0.5) });
  // A short iron-banded haft in the fist, a heavy chain and the flat toothed head on its end.
  // The chain is what makes the reach read: it hangs, it whirls, it pays out along the floor.
  const glow = st === "tell" ? actor.timer / 30 : 0;
  const CH = c([0.64, 0.62, 0.78]), CH_DARK = c([0.30, 0.30, 0.42]);
  // Links along a sagging path from a to b: a lit oval link, then a dark side-on one.
  const chain = (a, b, sag, lit = 0.12) => {
    const n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 2.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n, px = Math.round(a.x + (b.x - a.x) * t), py = Math.round(a.y + (b.y - a.y) * t + sag * 4 * t * (1 - t));
      // Rim-lit like the Warden's own edge so the chain holds on light and dark ground alike.
      // Links turn as they go: a flat oval seen from above, then one side-on, each lit on top.
      const y2 = py + (hash(i, a.x) > 0.75 ? -1 : 0);
      if (i % 2) { rect(px, y2 - 1, 1, 2, CH, { z: 0.15, e: lit + 0.2 }); rect(px + 1, y2, 1, 1, CH_DARK, m); }
      else { rect(px - 1, y2, 3, 1, CH, { z: 0.15, e: lit + 0.25 }); rect(px, y2, 1, 1, CH_DARK, m); rect(px - 1, y2 + 1, 3, 1, CH_DARK, m); }
    }
  };
  // The weight: a spiked ball of slag-iron (centre hy + 1, 5 px round), dark-edged so it holds
  // against the hall, grey iron lit from above, eight even spikes, and when hot one jagged crack.
  const head = (hx, hy, hot, spin = 0, to = null) => {
    const cy = hy + 1, hotm = { z: 0.15, e: 0.25 + 0.9 * hot };
    const rows = [[-5, 4], [-4, 8], [-3, 10], [-2, 10], [-1, 12], [0, 12], [1, 12], [2, 10], [3, 10], [4, 8], [5, 4]];
    for (const [dy, w] of rows) rect(hx - w / 2, cy + dy, w, 1, c(W_DARK), m);           // the dark rim
    for (const [dy, w] of rows.slice(1, -1)) {
      rect(hx - (w - 2) / 2, cy + dy, w - 2, 1, c(dy < -1 ? W_LIT : dy > 1 ? [0.24, 0.24, 0.34] : [0.40, 0.40, 0.54]), dy < -1 ? { z: 0.15, e: 0.14 } : m);
    }
    rect(hx - 3, cy - 3, 3, 1, c(W_RIM), { z: 0.15, e: 0.3 });           // the highlight, up and to one side
    rect(hx - 4, cy - 2, 1, 1, c(W_RIM), { z: 0.15, e: 0.3 });
    for (let k = 0; k < 8; k++) {                                        // eight even spikes
      const an = spin + (k * Math.PI) / 4, ca = Math.cos(an), sa = Math.sin(an);
      rect(Math.round(hx + ca * 5.6 - 0.5), Math.round(cy + sa * 5.6 - 0.5), 1, 1, c(W_IRON), m);
      rect(Math.round(hx + ca * 7 - 0.5), Math.round(cy + sa * 7 - 0.5), 1, 1, c(hot > 0.6 ? SLAG.glow : W_LIT), hot > 0.6 ? hotm : { z: 0.15, e: 0.14 });
    }
    const eye = ringAt(hx, hy, to);                                      // the eye, where the chain is fixed
    rect(eye.x - 1, eye.y - 1, 2, 2, c(W_LIT), { z: 0.15, e: 0.2 });
    if (hot > 0) for (const [dx, dy] of [[2, -2], [1, -1], [1, 0], [0, 1], [-1, 2], [-1, 3]]) rect(hx + dx, cy + dy, 1, 1, SLAG.hot, hotm); // one crack
  };
  // The eye of a weight centred at (hx, hy + 1), turned toward the point its chain runs to.
  const ringAt = (hx, hy, to) => {
    const cy = hy + 1;
    if (!to) return { x: hx, y: cy - 6 };
    const d = Math.hypot(to.x - hx, to.y - cy) || 1;
    return { x: Math.round(hx + ((to.x - hx) / d) * 6), y: Math.round(cy + ((to.y - cy) / d) * 6) };
  };
  // The arm: a mailed sleeve from the shoulder to the fist, drawn over the body.
  const arm = (sx, sy, hand, elbow = null) => {
    // Shoulder to elbow to fist: a mailed sleeve, an elbow cop, a gauntlet with an ember-lit cuff.
    const el = elbow ?? { x: Math.round((sx + hand.x) / 2), y: Math.round((sy + hand.y) / 2) + 5 };
    const g = figure(), own = p => [(p.x - x) * f, F - p.y], a = own({ x: sx, y: sy }), b = own(el), h = own(hand);
    g.limb(a, b, 2.6, 2.2, WR_MAIL); g.limb(b, h, 2.2, 2.0, WR_IRON); g.ell(...b, 2.6, 2.6, WR_IRON); g.ell(...h, 2.7, 2.5, WR_IRON);
    const cuff = [b[0] + (h[0] - b[0]) * 0.62, b[1] + (h[1] - b[1]) * 0.62]; g.dot(cuff[0], cuff[1] + 1, EMBER_TRIM, 0.4, 1, 2);
    g.outline(); g.flush(rect, x, F, f, 0.1495, flash);
  };
  const shoulder = { x: X(4 + lean), y: top + 11 };
  const haft = (hand, dx, dy) => {
    line(rect, hand.x + 1, hand.y, hand.x + dx + 1, hand.y + dy, c(W_DARK), m);
    line(rect, hand.x, hand.y, hand.x + dx, hand.y + dy, c(TIMBER.light), { z: 0.15, e: 0.2 });
    rect(hand.x + dx, hand.y + dy, 1, 1, c(W_LIT), { z: 0.15, e: 0.25 });  // the ring the chain hangs from         // the iron cap the chain hangs from
    return { x: hand.x + dx, y: hand.y + dy };
  };
  if (st === "tell") {
    // The fist raised over the hood, the head whirling round it and heating as it goes.
    // The arm bent out past the hood's front so it reads against the hall, not the cowl.
    const hand = { x: X(9 + lean), y: top - 7 }, end = haft(hand, 0, -6);
    arm(X(5 + lean), top + 12, hand, { x: X(15 + lean), y: top + 4 });
    const a = actor.timer * 0.42, R = 20;
    // The circle is centred forward of the fist, so the chain always leaves the haft at a slant.
    const o = { x: end.x + f * 9, y: end.y };
    const h = { x: Math.round(o.x + f * Math.cos(a) * R), y: Math.round(o.y + Math.sin(a) * R * 0.6) };
    for (let k = 1; k <= 5; k++) {                                       // the blur of its circle
      const b = a - k * 0.22;
      rect(Math.round(o.x + f * Math.cos(b) * R), Math.round(o.y + Math.sin(b) * R * 0.6) + 2, 2, 1, glow > 0.4 ? SLAG.glow : CH, { z: 0.15, e: 0.1 + 0.5 * glow * (1 - k / 6) });
    }
    chain(end, ringAt(h.x, h.y + 1, end), 0);
    head(h.x, h.y + 1, 0.25 + 0.75 * glow, a, end); // warm from the first turn, so it holds against the hall
  } else if (st === "sweep" || st === "retract") {
    // Flung: the chain runs from the fist down to the floor and out along it to the head.
    const back = st === "retract" ? Math.round(3 * (1 - actor.timer / WARDEN.back)) : 0;
    const hand = { x: X(10 + lean - back), y: F - 14 }, end = haft(hand, f * 3, 2);
    arm(shoulder.x, shoulder.y, hand);
    const ground = { x: X(14 - back), y: F - 3 }, hx = X(10 + (actor.rake ?? 0) + 4);
    chain(end, ground, 0, 0.18);
    const toward = { x: hx - f * 12, y: F - 5 }, eye = ringAt(hx, F - 7, toward);
    if (Math.abs(eye.x - ground.x) > 3) chain(ground, eye, 0, 0.18);
    if (st === "retract") chain({ x: hand.x - f, y: hand.y + 1 }, { x: hand.x - f * 5, y: hand.y + 1 }, 6); // the gathered slack
    head(hx, F - 7, st === "sweep" ? 0.4 : 0, f * (actor.rake ?? 0) / 5, toward);
    if (st === "sweep") for (let d = 4; d < (actor.rake ?? 0); d += 2) {
      const k = d / Math.max(1, actor.rake);
      if (hash(d, Math.floor(tick / 2)) < 0.45 - 0.35 * k) continue;
      rect(X(10 + d), F - 1 - Math.floor(hash(tick, d) * (1 + 4 * k)), k > 0.8 ? 2 : 1, 1, k > 0.6 ? SLAG.hot : SLAG.glow, { z: 0.15, e: 0.6 + 1.0 * k });
    }
  } else if (st === "recover") {
    // Bent over, the chain lying slack across the floor to the head.
    const hand = { x: X(10 + lean), y: F - 9 }, end = haft(hand, f * 3, 2), hx = X(28);
    arm(shoulder.x, shoulder.y, hand);
    chain(end, { x: X(15), y: F - 2 }, 0);
    chain({ x: X(15), y: F - 2 }, { x: X(21), y: F - 2 }, -5);            // a loop of slack on the floor
    const toward = { x: hx - f * 12, y: F - 4 }, eye = ringAt(hx, F - 7, toward);
    chain({ x: X(21), y: F - 2 }, eye, 0);
    head(hx, F - 7, Math.max(0, 0.5 * (1 - actor.timer / 24)), 0, toward);
  } else {
    // The patrol: the head hangs on a short chain from the haft and swings with the stride.
    // Held up and forward so the weight hangs clear of the floor and the front leg.
    const hand = { x: X(10 + lean), y: F - 14 + bob }, end = haft(hand, f * 4, -7);
    const sway = Math.round(Math.sin(actor.age * 0.12) * 2);
    const h = { x: X(17) + sway, y: F - 10 };
    arm(shoulder.x, shoulder.y + bob, hand);
    head(h.x, h.y, 0, sway * 0.3, end);
    chain(end, ringAt(h.x, h.y, end), 0);
  }
  // The Vessel's eye sees the sweep's reach while it tells: a faint scorch along the floor.
  if (st === "tell" && actor.timer > 10) {
    const reach = 84;
    for (let d = 12; d < reach; d += 6) rect(X(10 + d), F - 1, 2, 1, SLAG.glow, { z: 0.15, e: 0.15 * glow });
  }
}
export const ACTOR_ART = { warden: drawWarden, malakor: drawMalakor, vorag: drawVorag, vespera: drawVespera, nehushtar: drawNehushtar, sentinel: drawSentinel, moth: drawMoth, aurelia: drawAurelia, bailiff: drawBailiff, scarab: drawScarab, custodian: drawCustodian, "glass-sentry": drawGlassSentry, "mirror-moth": drawMirrorMoth, penitent: drawPenitent, "censer-moth": drawCenserMoth, "rib-crawler": drawRibCrawler, "cistern-leech": drawCisternLeech, midas: drawMidas, obediah: drawObediah, syrinx: drawSyrinx, ignis: drawIgnis };

// The boss seal: an iron portcullis dropping over the door (fast, then a bounce).
function portcullis(rect, d, age, way) {
  const w = way.x1 - way.x0, h = way.h, x0 = way.x0, drop = Math.min(1, age / 10), bounce = age >= 10 && age < 16 ? Math.round(Math.sin((age - 10) / 6 * Math.PI) * 3) : 0;
  const top = d.feet - h, bottom = Math.round(d.feet - (1 - drop) * h) - bounce, m = { z: 0.14 };
  const spring = top + 10, half = w / 2, mid = x0 + half;
  // The bars rise into the arch: each starts where the arch's curve meets it.
  const archTop = x => { const d = Math.abs(x + 1 - mid) / half; return Math.round(spring - (spring - top) * Math.sqrt(Math.max(0, 1 - d * d))); };
  for (let x = x0 + 1; x < x0 + w - 1; x += 5) {
    const t = Math.min(archTop(x) + 2, bottom - 1); // clear of the arch ring, which stays drawn
    rect(x, t, 2, bottom - t, [0.20, 0.20, 0.27], m);
    rect(x, t, 1, bottom - t, [0.52, 0.50, 0.64], m);
    rect(x, bottom - 3, 2, 3, IRON.dark, m);
    rect(x, bottom, 2, 1, [0.55, 0.53, 0.62], m);
  }
  for (const y of [spring + 2, top + 26, bottom - 9]) if (y < bottom - 2) rect(x0 + 1, y, w - 2, 2, IRON.dark, m);
  if (age < 14) for (let i = 0; i < 6; i++) rect(x0 + hash(i, age) * w, d.feet - 2 - hash(age, i) * 6, 1, 1, [1, 0.8, 0.5], { z: 0.13, e: 1.2 });
}

// The arena's way out, cut through the west winch housing: a dark passage with the Offering
// Floor's violet light at its far end, under a riveted iron lintel. The portcullis drops in it.
function doorway(rect, way, feet) {
  const w = way.x1 - way.x0, top = feet - way.h, spring = top + 10, m = { z: 0.185, o: 1 };
  // A pointed arch: full width below the springing line, narrowing to a point above it.
  const half = w / 2, mid = way.x0 + half;
  for (let y = top; y < feet; y++) {
    const k = y < spring ? (y - top) / (spring - top) : 1, hw = Math.round(half * Math.sqrt(k * (2 - k)));
    if (hw <= 0) continue;
    rect(mid - hw, y, hw * 2, 1, [0.035, 0.03, 0.05], m);
    if (hw > 3 && y > top + 4) rect(mid - hw + 3, y, hw * 2 - 6, 1, [0.32, 0.27, 0.50], { z: 0.186, e: 0.24 });
    rect(mid - hw - 1, y, 1, 1, y < spring ? STRAP.light : IRON.dark, m);
    rect(mid + hw, y, 1, 1, STRAP.light, { ...m, nx: 0.7, e: 0.06 });
  }
  for (const x of [way.x0 - 2, way.x1 - 1]) rect(x, spring, 3, 2, IRON.base, m); // the springing blocks
  rect(way.x0, feet - 2, w, 2, [0.16, 0.15, 0.20], m);
}

// The anvil-altar after his first phase-two slam: split in two, embers in the break.
function brokenAnvil(rect, cx, floor, age) {
  const m = { z: 0.2, o: 1 }, STONE = [0.22, 0.20, 0.25], LIT = [0.38, 0.35, 0.42];
  rect(cx - 16, floor - 8, 32, 8, STONE, m);
  rect(cx - 16, floor - 8, 32, 1, LIT, m);
  // Two halves tipped apart.
  rect(cx - 18, floor - 15, 13, 7, IRON.base, m); rect(cx - 18, floor - 15, 13, 1, LIT, m);
  rect(cx + 5, floor - 13, 14, 5, IRON.base, m); rect(cx + 5, floor - 13, 14, 1, LIT, m);
  for (let i = 0; i < 8; i++) rect(cx - 22 + Math.floor(hash(i, 4) * 44), floor - 2 - Math.floor(hash(i, 6) * 3), 2, 2, STONE, m);
  const glow = Math.max(0.3, 1.4 - age / 240);
  rect(cx - 4, floor - 9, 8, 1, [1, 0.6, 0.2], { z: 0.2, e: glow });
  rect(cx - 2, floor - 12, 3, 3, [1, 0.8, 0.5], { z: 0.2, e: glow });
}

// A drip chain from the vault (top) to its hook (tip): molten iron forms on the hook, falls
// and splashes on the glowing mark below, which flares as the drop forms.
function slagDrip(rect, d, age, top) {
  const m = { z: 0.21 }, s = d.at(age), x = d.x, F = s.y && s.kind === "splash" ? s.y : d.feet; // a deck can catch it
  chain(rect, x, top, d.tip);
  rect(x - 1, d.tip, 3, 2, IRON.base, m);
  if (s.kind === "form") {
    // A teardrop swelling under the hook: a thin neck, then a rounding body that stretches.
    const g = s.grow, body = 1 + Math.round(g * 2), len = 1 + Math.round(g * 4);
    rect(x, d.tip + 2, 1, len, SLAG.hot, { ...m, e: 0.8 + 1.0 * g });
    rect(x - Math.floor(body / 2), d.tip + 2 + len, body, body + 1, SLAG.hot, { ...m, e: 0.8 + 1.2 * g });
    if (body > 1) rect(x - Math.floor(body / 2), d.tip + 3 + len + body, body, 1, HOT_WHITE, { ...m, e: 1.4 * g });
  }
  if (s.kind === "fall") {
    const y = Math.round(s.y);
    rect(x - 1, y, 3, 5, SLAG.hot, { ...m, e: 1.5 });
    rect(x, y - 8, 1, 8, SLAG.glow, { ...m, e: 0.8 });
    rect(x - 1, y - 3, 3, 1, SLAG.glow, { ...m, e: 0.7 });
  }
  const warn = s.kind === "form" ? s.grow : s.kind === "fall" ? 1 : s.kind === "splash" ? 1 - s.t / 10 : 0;
  // The mark: a scorched patch on the floor, pulsing as the drop forms and flaring as it lands.
  const pulse = s.kind === "form" ? 0.5 + 0.5 * Math.sin(s.t * 0.35) : 1;
  const k = 0.5 + 0.9 * warn * pulse, mk = { z: 0.185, o: 1 };
  rect(x - 8, F - 1, 17, 3, SLAG.crust, mk);
  rect(x - 7, F - 1, 15, 1, SLAG.glow, { ...mk, e: 0.6 * k });
  rect(x - 4, F - 1, 9, 2, SLAG.glow, { ...mk, e: 0.8 * k });
  rect(x - 2, F - 1, 5, 2, SLAG.hot, { ...mk, e: 1.1 * k });
  rect(x - 1, F + 1, 3, 1, SLAG.hot, { ...mk, e: 0.7 * k });
  rect(x - 5, F - 2, 11, 1, SLAG.glow, { z: 0.185, e: 0.35 * warn * pulse });
  if (s.kind === "splash") {
    const t = s.t;
    rect(x - 2, F - 3, 5, 2, SLAG.hot, { ...m, e: 1.4 * (1 - t / 10) });
    for (const k of [-1, 1]) for (const [sp, hgt] of [[1, 7], [2, 4], [3, 2]]) {
      const px = x + k * (1 + Math.round(sp * t * 0.8)), py = F - 2 - Math.max(0, Math.round(hgt - Math.abs(t - hgt / 2) * 1.2));
      rect(px, py, 1, 1, sp === 1 ? SLAG.hot : SLAG.glow, { ...m, e: 1.2 });
    }
  }
}
