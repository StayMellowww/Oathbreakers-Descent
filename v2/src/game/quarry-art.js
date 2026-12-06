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
import { heroLight } from "./armory.js";
import { arch, chain, hangingLantern, hash, IRON, masonry, swingLantern } from "./materials.js";
import { blocks, pierced as pierceWall } from "./ring-art.js";
import { stairRubble, supportShelves } from "./hub-dressing.js";
import { backdropBands, paintBackdrop } from "./hub-backdrop.js";
import { cacheShared, cracksAndChips, faceMoss, hangingMoss, rubble, setDetailView, waterFor } from "./hub-detail.js";
import { door } from "./hub-art.js";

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
  for (const s of [...room.map.shelves].sort((a, b) => a.y - b.y || a.x - b.x)) {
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

// The slag cart's rail along a floor (feet), side-on: one iron rail on timber sleepers, with
// a buffer stop at each end. The cart itself is an actor (Milestone 3.5).
function rail(rect, x0, x1, feet) {
  const m = { z: 0.19, o: 1 };
  for (let x = x0; x < x1; x += 10) rect(x, feet - 2, 6, 2, TIMBER.dark, m);
  rect(x0, feet - 4, x1 - x0, 2, IRON.base, m);
  rect(x0, feet - 4, x1 - x0, 1, STRAP.light, { ...m, ny: -0.8 });
  for (const [x, d] of [[x0, -1], [x1, 1]]) {
    rect(x - (d > 0 ? 0 : 6), feet - 12, 6, 12, TIMBER.base, m);
    rect(x - (d > 0 ? 0 : 6), feet - 12, 6, 2, IRON.base, m);
  }
}

// A chain from the vault ending in a hook that drips slag: the drips' glow and a mark below.
function dripChain(rect, x, top, bottom, tick, floor = null) {
  chain(rect, x, top, bottom);
  rect(x - 1, bottom, 3, 2, IRON.base, { z: 0.22 });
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

// The rest shrine by the west door: a gothic niche with a saint's relief over a stone altar, a
// candle burning on it and a kneeler (the rest station proper is Milestone 3.5).
function shrine(rect, x, feet, tick) {
  const m = { z: 0.4 };
  arch(rect, x - 15, feet - 66, 30, 40, QUARRY.dark, m);
  arch(rect, x - 12, feet - 63, 24, 37, [0.20, 0.19, 0.32], m);
  rect(x - 2, feet - 52, 4, 12, QUARRY.light, m);
  rect(x - 4, feet - 56, 8, 4, QUARRY.light, m);
  rect(x - 18, feet - 26, 36, 26, QUARRY.base, m);
  rect(x - 18, feet - 26, 36, 2, QUARRY.lip, { ...m, ny: -0.8 });
  for (const dx of [-12, 6]) rect(x + dx, feet - 20, 6, 14, QUARRY.dark, m);
  rect(x + 6, feet - 33, 2, 7, WAXEN, { z: 0.39 });
  const f = 0.85 + 0.15 * hash(x, Math.floor(tick / 4));
  rect(x + 6, feet - 35, 2, 2, [1.0, 0.62, 0.26], { z: 0.39, e: 1.3 * f });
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

// The molten pit under the bridge: banded lava, slow bright currents, a dark bed line.
// Seen through a dark gap under the deck, past the bridge's piers; the glow deepens with depth.
function moltenPit(rect, x0, x1, top, bottom, tick) {
  const bands = [[0.07, 0.03, 0.03, 0.05], [0.16, 0.05, 0.02, 0.2], [0.30, 0.10, 0.03, 0.4], [0.46, 0.16, 0.04, 0.65], [0.56, 0.20, 0.05, 0.85]];
  const bh = Math.ceil((bottom - top) / bands.length);
  bands.forEach(([r, g, b, e], i) => rect(x0, top + i * bh, x1 - x0, bh, [r, g, b], { z: 0.19, e }));
  for (const px of [96, 228, 412, 544]) {
    rect(px, top - 2, 16, bottom - top + 2, QUARRY.dark, { z: 0.192, o: 1 });
    rect(px, top - 2, 1, bottom - top + 2, QUARRY.lipShade, { z: 0.192, o: 1, nx: -0.6 });
    rect(px + 2, bottom - 8, 12, 8, [0.40, 0.14, 0.04], { z: 0.191, e: 0.5 });
  }
  for (let k = 0; k < 18; k++) {
    const y = top + Math.floor(bh * 2.5) + Math.floor(hash(k, 1) * (bottom - top - bh * 2.5 - 1));
    const x = x0 + ((hash(k, 2) * (x1 - x0) + tick * (0.05 + hash(k, 3) * 0.08) * (k % 2 ? 1 : -1)) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    rect(Math.round(x), y, 3 + Math.floor(hash(k, 4) * 8), 1, [1.0, 0.62, 0.26], { z: 0.19, e: 0.9 });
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
    kilns: [[528, 280]],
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
      for (const x of [300, 420, 600, 700]) truss(rect, x, 30, 288, 0.33);
      for (const [x, f, w] of this.furnaces) furnace(rect, x - w / 2, f, tick, w);
      quarrySolids(rect, room, this.lips, this.seed, [], [[280, 460]]);
      for (const [x, y] of this.kilns) kiln(rect, x, y, tick);
      for (const x of [296, 420]) grate(rect, x, 288, tick, 28);
      rail(rect, 580, 812, 288);
      dripChain(rect, 590, 30, 120, tick);
      chain(rect, 700, 30, 100);
    },
  },
  "slag-stairs": {
    sky: [0.34, 0.28, 0.44], seed: 43, light: LIGHT,
    lanterns: [{ x: 96, top: 26, at: 178 }, { x: 360, top: 26, at: 120 }],
    furnaces: [],
    paint({ rect, room, tick }) {
      beam(rect, 8, 632, 22, 10);
      // The assay tower's timber hoarding against the buttress, the loft's stair above.
      rect(560, 64, 64, 112, [0.07, 0.05, 0.05], { z: 0.36 });
      for (let x = 562; x < 622; x += 10) rect(x, 64, 2, 112, TIMBER.base, { z: 0.35 });
      for (let y = 72; y < 176; y += 22) rect(560, y, 64, 2, TIMBER.base, { z: 0.35 });
      quarrySolids(rect, room, this.lips, this.seed, [], [[290, 320], [480, 520]]);
      for (const [x, b] of [[200, 160], [256, 200], [300, 140]]) dripChain(rect, x, 32, b, tick, 304);
      dripChain(rect, 440, 32, 210, tick);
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
      quarrySolids(rect, room, this.lips, this.seed, [], [[40, 110], [360, 420], [580, 630]]);
      for (const [x, b] of [[420, 120], [470, 170], [530, 110]]) dripChain(rect, x, 24, b, tick, 312);
      for (const x of [60, 380, 600]) grate(rect, x, 312, tick, 24);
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
      masonry(rect, { x: 680, y: 30, w: 272, h: 258 }, { z: 0.405, o: 0, seed: 5, tone: { ...QUARRY, base: [0.14, 0.13, 0.22] }, course: 12, lip: false });
      // The arena door is the room's east door: drawn here instead of the hub door arch.
      arenaDoor(rect, 920, 288, tick);
      shrine(rect, 100, 312, tick);
      quarrySolids(rect, room, this.lips, this.seed);
      // Earlier Vessels, chained by the arena door. They went down; none came back.
      for (const [x, s] of [[712, 1], [736, 2], [766, 3], [826, 4], [852, 5], [876, 6]]) fallenVessel(rect, x, 288, s, 262 - (s % 3) * 5);
      // One guttering candle among them, so they read in the dark.
      rect(796, 280, 2, 8, WAXEN, { z: 0.23 });
      rect(796, 278, 2, 2, [1.0, 0.62, 0.26], { z: 0.23, e: 1.2 });
      for (const x of [700, 820]) { rect(x - 3, 246, 6, 6, IRON.base, { z: 0.4 }); rect(x - 2, 247, 4, 4, IRON.dark, { z: 0.4 }); }
    },
  },
  "cinder-anvil": {
    sky: [0.30, 0.24, 0.38], seed: 61, light: { ...DEEP, ambient: [0.16, 0.12, 0.18], fogCentre: [0.92, 0.58, 0.44], fogFocus: [0.5, 0.7] },
    lanterns: [],
    furnaces: [],
    paint({ rect, room, tick }) {
      moltenPit(rect, 32, 608, 320, 352, tick);
      quarrySolids(rect, room, this.lips.filter(l => l.y !== 272), this.seed, [[304, 272, 32, 24]]);
      bridgeCracks(rect, 32, 608, 296, 24, tick);
      winch(rect, 8, 32, 40, 296, 1, tick);
      winch(rect, 608, 632, 40, 296, -1, tick);
      anvilAltar(rect, 320, 272);
      girder(rect, 32, 608, 16, 10, 0.25);
      for (const [x, b] of [[150, 110], [240, 70], [400, 90], [490, 120]]) dripChain(rect, x, 26, b, tick);
    },
  },
};

export function paintQuarry({ batch, rect, game, lips, paintPlayer }) {
  const { room, player, tick, camera } = game;
  const spec = ROOMS[room.id];
  const camX = camera.x;
  const at = f => (x, y, w, h, c, m) => rect(x + camX * (1 - f), y, w, h, c, m);
  setDetailView(camX);
  rect(camX, 0, 640, 360, spec.sky, { z: 1 });
  paintBackdrop(at, room, tick);
  const ctx = { lips, lanterns: spec.lanterns.map(l => ({ kind: "chain", ...l })), furnaces: spec.furnaces, kilns: spec.kilns ?? [], windows: spec.windows ?? [], seed: spec.seed };
  if (spec.windows) {
    // Timber walls with window openings: draw the wall around the windows only.
    const clipped = (x, y, w, h, c, m) => {
      if (m?.z >= 0.39 && m?.z <= 0.4) {
        for (const piece of around({ x, y, w, h }, spec.windows)) rect(piece.x, piece.y, piece.w, piece.h, c, m);
      } else rect(x, y, w, h, c, m);
    };
    spec.paint.call(ctx, { rect: clipped, room, tick });
  } else spec.paint.call(ctx, { rect, room, tick });
  cracksAndChips(rect, room);
  hangingMoss(rect, room);
  faceMoss(rect, room);
  rubble(rect, room);
  for (const d of room.doors) if (!spec.gates?.includes(d.id)) door(rect, d, tick, player.b.grounded && Math.abs(player.x - d.x) <= 10 && Math.abs(player.feet - d.feet) < 2);
  for (const l of ctx.lanterns) hangingLantern(rect, l, tick);
  batch.layer(0.15, 0);
  paintPlayer();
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
export function quarryLighting(game, spec = ROOMS[game.room.id], camX = game.camera.x, lanterns = spec.lanterns.map(l => ({ kind: "chain", ...l }))) {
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
    world.push({ x: 796, y: 276, radius: 70, color: WARM, intensity: 1.1, shadow: false });
    world.push({ x: 106, y: 276, radius: 60, color: WARM, intensity: 1.0, shadow: false });
  }
  for (const d of room.doors) if (d.mode === "walk" && !spec.gates?.includes(d.id)) world.push({ x: d.x, y: d.feet - 18, radius: 60, color: [0.62, 0.60, 0.86], intensity: 0.7, shadow: false });
  const lights = world
    .map(l => ({ ...l, x: l.x - camX }))
    .filter(l => l.x > -l.radius && l.x < 640 + l.radius)
    .slice(0, 31);
  lights.push(heroLight(player, camX));
  return { lights, ...spec.light, ...backdropBands(room.id, camX), water: waterFor(camX), time: tick / 60 };
}

export const QUARRY_ROOMS = Object.keys(ROOMS);
