// Narthex hub rooms around the Reliquary Ring, drawn in code against the cathedral anchor
// (main-ref/): layered indigo masonry, pale hazy distance, dark framing, warm lantern focal
// points, red banners and pale flora. Each room borrows a part of the anchor's composition:
//   West Walk      the anchor's left half: lancet tower, high balcony over an arcade, stair terrace
//   East Walk      the right half: rubble stair, water bridge, the statue tier and its lit arch
//   Choir Gallery  the top: the bridge on piers, hanging slabs and lanterns, near spires
//   Undercroft     the bottom: water, the low bridge arcade and the small lit archway
// Rooms are wider than a screen, so background layers scroll with parallax (at(f) moves a layer at
// f × the camera speed). Play solids, props and the Vessel move 1:1; near framing moves faster.
// Returns the room's lighting record, with light positions in screen space.
import { drawNpc, drawTalkCue, npcLights } from "./npc-rig.js";
import { speakerAt } from "./npcs.js";
import { heroLight } from "./armory.js";
import { altarLights, archChains, archState, keystoneWings, paintAltars } from "./altar-art.js";
import { keystoneCrown } from "./greed-art.js";
import { forgeHammerTick, forgingLights, paintForging } from "./forge-art.js";
import { arch, archSpans, banner, candle, chain, flora, hangingLantern, hash, IRON, lantern, STONE, spire, swingLantern, WAX, CLOTH } from "./materials.js";
import { pierced as pierceWall, solids as drawSolids, windowTracery } from "./ring-art.js";
import { paintLadder } from "./ladder-art.js";
import { dressSolids, stairRubble, supportShelves, wallFoot, wallRelief } from "./hub-dressing.js";
import { backdropBands, paintBackdrop } from "./hub-backdrop.js";
import { chainsOf, paintRoof, ROOFS } from "./valley-sky.js";
import { cageFront, liftShaft, wellMask } from "./lift-art.js";
import { greatDoorLights, paintGreatDoor } from "./door-art.js";
import {
  cacheShared, candleCluster, cathedralBand, ceilingMasses, cobwebs, cracksAndChips, crystalClumps, faceMoss,
  addWater, ash, foreFoliage, frostCrust, hangingMoss, motes, rubble, setDetailView, stainedGlass, wallCrack, wallIvy, waterFor,
  waterCrystals, waterReflections,
} from "./hub-detail.js";

const FAR = [0.34, 0.33, 0.52], MID = [0.25, 0.24, 0.40], NEAR = [0.15, 0.14, 0.25], NEAR_DARK = [0.10, 0.095, 0.17];
const FRAME = [0.035, 0.035, 0.06], WATER = [0.10, 0.11, 0.19], WOOD = [0.16, 0.10, 0.09], WOOD_DARK = [0.09, 0.06, 0.06];
const WARM = [1.0, 0.66, 0.32], FORGE = [1.0, 0.45, 0.16], TEAL = [0.30, 0.95, 0.88], PALE = [0.62, 0.60, 0.86];
const BRASS = [0.62, 0.48, 0.24];
// Each trial arch glows with its Keeper's hue at the sill while the trial stands.
export const KEEPER_HUE = {
  pride: [1.0, 0.84, 0.42], envy: [0.52, 0.86, 0.62], greed: [0.96, 0.52, 0.18],
  lust: [0.95, 0.40, 0.56], gluttony: [0.76, 0.80, 0.36], sloth: [0.42, 0.52, 1.0],
  wrath: [1.0, 0.36, 0.14],
};

// ---- Shared pieces ----------------------------------------------------------------------------

// Every big pierced near wall gets carved relief, and every play solid its dressing.
function pierced(rect, x0, x1, y0, y1, openings, color, material) {
  cacheShared(rect, `pierce:${x0}:${x1}:${y0}:${y1}:${JSON.stringify(openings)}:${color}:${material?.z}`,
    rect => pierceWall(rect, x0, x1, y0, y1, openings, color, material));
  wallRelief(rect, x0, x1, y0, y1, openings, color, x0 * 7 + y0);
}
function solids(rect, room, lips) {
  drawSolids(rect, room, lips);
  dressSolids(rect, room, lips);
  stairRubble(rect, room);
  supportShelves(rect, room, chain);
  for (const l of room.ladders) paintLadder(rect, l);
}

function sky(rect, tone) { rect(0, 0, 640, 360, tone, { z: 1 }); }

// Far cathedral massing across a band, seeded per room so every room's distance differs.
function farSpires(rect, width, seed, base = 300, color = FAR) {
  const m = { z: 0.9 };
  for (let x = -20, i = 0; x < width + 40; i++) {
    const w = 8 + Math.floor(hash(seed, i) * 14), h = 40 + Math.floor(hash(seed, i, 1) * 90);
    spire(rect, x, base - Math.floor(hash(seed, i, 2) * 50), w, h, color, m);
    if (hash(seed, i, 3) > 0.55) rect(x - 30, base - 60 + Math.floor(hash(seed, i, 4) * 30), 60, 160, color, m);
    x += 34 + Math.floor(hash(seed, i, 5) * 50);
  }
}

// A distant bridge on arches with a balustrade (the anchor's background viaduct).
function viaduct(rect, x0, x1, y, color = MID, z = 0.8) {
  const m = { z };
  rect(x0, y, x1 - x0, 6, color, m);
  rect(x0, y - 9, x1 - x0, 2, color, m);
  for (let x = x0 + 2; x < x1; x += 6) rect(x, y - 7, 2, 7, color, m);
  for (let bay = x0; bay < x1; bay += 46) {
    rect(bay, y + 6, 7, 90, color, m);
    archSpans(39, 16).forEach((span, j) => {
      if (!span) { rect(bay + 7, y + 6 + j, 39, 1, color, m); return; }
      rect(bay + 7, y + 6 + j, span[0], 1, color, m);
      rect(bay + 7 + span[1], y + 6 + j, 39 - span[1], 1, color, m);
    });
  }
}

// Faint coursing on a near wall so large planes keep texture in shadow.
function coursing(rect, x0, x1, y0, y1, color = NEAR_DARK, z = 0.43) {
  for (let y = y0 + 7, row = 0; y < y1; y += 8, row++) {
    rect(x0, y, x1 - x0, 1, color, { z });
    for (let x = x0 + (row % 2) * 9; x < x1; x += 18) rect(x, y - 7, 1, 7, color, { z });
  }
}

// A balustrade standing on a ledge top, drawn behind the Vessel.
function balustrade(rect, x0, x1, y, z = 0.21) {
  rect(x0, y - 11, x1 - x0, 2, STONE.lipShade, { z, ny: -0.8 });
  for (let x = x0 + 1; x < x1 - 1; x += 5) {
    rect(x, y - 9, 3, 1, STONE.base, { z });
    rect(x + 1, y - 8, 1, 6, STONE.base, { z });
    rect(x, y - 2, 3, 2, STONE.base, { z });
  }
}

// Arched underside between two piers: the spandrels of a bridge, lit from below.
function bridgeArch(rect, x0, x1, top, rise) {
  const w = x1 - x0, m = { z: 0.21, o: 1 };
  archSpans(w, rise).forEach((span, j) => {
    if (!span) { rect(x0, top + j, w, 1, STONE.dark, m); return; }
    rect(x0, top + j, span[0], 1, STONE.dark, m);
    rect(x0 + span[1], top + j, w - span[1], 1, STONE.dark, m);
    rect(x0 + span[0], top + j, 1, 1, STONE.lipShade, { ...m, ny: 0.6 });
    rect(x0 + span[1] - 1, top + j, 1, 1, STONE.lipShade, { ...m, ny: 0.6 });
  });
}

// The arcade under a water bridge: lit piers and arch rings holding the deck up, a reflective
// water band with a pale highlight line and drifting glints.
export function waterArcade(rect, x0, x1, top, tick, glint = [0.22, 0.24, 0.40], lanterns = [], depth = 30, flush = false) {
  const line = top + depth;
  addWater(x0, x1, line, 0.7);
  // The arches open onto the haze beyond (the backdrop shows through), shaded under the deck, so
  // the water has light to mirror.
  // A flush arcade starts right under the deck, its piers and arch heads meeting the stone with
  // no shadow band between.
  if (!flush) {
    rect(x0, top, x1 - x0, 4, [0.06, 0.06, 0.11], { z: 0.3 });
    rect(x0, top + 4, x1 - x0, 3, [0.10, 0.10, 0.17], { z: 0.3 });
  }
  rect(x0, line, x1 - x0, 360 - line, WATER, { z: 0.5 });
  rect(x0, line, x1 - x0, 1, [0.62, 0.62, 0.86], { z: 0.5, e: 0.35 });
  rect(x0, line + 1, x1 - x0, 2, [0.10, 0.11, 0.20], { z: 0.5 });
  for (let i = 0; i < (x1 - x0) / 12; i++) {
    const x = x0 + Math.round(hash(i, 3, x0) * (x1 - x0 - 10)), y = line + 4 + Math.floor(hash(i, 5, x0) * (352 - line - 4));
    const w = 3 + Math.floor(hash(i, 7) * 9), span = x1 - x0 - w;
    const drift = (x - x0 + tick * (0.15 + hash(i, 8) * 0.25)) % span;
    rect(x0 + Math.round(drift), y, w, 1, glint === TEAL ? glint : [0.36, 0.38, 0.58], { z: 0.5, e: glint === TEAL ? 0.25 : 0.14 });
  }
  waterReflections(rect, lanterns, x0, x1, line, tick);
  if (glint === TEAL) waterCrystals(rect, x0, x1, line, x0);
  const m = { z: 0.25 };
  for (let bay = x0; bay < x1; bay += 64) {
    rect(bay, top, 10, line - top, [0.32, 0.30, 0.46], m);
    rect(bay, top, 1, line - top, STONE.dark, { ...m, nx: -0.6 });
    rect(bay + 9, top, 1, line - top, STONE.dark, { ...m, nx: 0.6 });
    // A footing where each pier stands in the water, so the arcade rests on something.
    rect(bay - 1, line - 2, 12, 2, [0.24, 0.22, 0.36], m);
    rect(bay - 1, line - 2, 12, 1, [0.36, 0.34, 0.50], { ...m, ny: -0.6 });
    const w = Math.min(54, x1 - bay - 10);
    if (w > 8) archSpans(w, 18).forEach((span, j) => {
      if (!span) { rect(bay + 10, top + j, w, 1, STONE.light, m); return; }
      rect(bay + 10, top + j, span[0], 1, STONE.light, m);
      rect(bay + 10 + span[1], top + j, w - span[1], 1, STONE.light, m);
      rect(bay + 10 + span[0], top + j, 1, 1, STONE.lipShade, { ...m, ny: 0.6 });
      rect(bay + 9 + span[1], top + j, 1, 1, STONE.lipShade, { ...m, ny: 0.6 });
    });
  }
}

// An open flooded basin between solids, painted after them so the submerged stone sinks out of
// sight: deepening water, drifting glints, lantern streaks and a damp stain on every face above
// the line. The renderer mirrors the room into it.
function floodedBasin(rect, room, x0, x1, line, tick, lanterns) {
  addWater(x0, x1, line, 0.62);
  rect(x0, line, x1 - x0, 360 - line, WATER, { z: 0.5 });
  for (let j = 0; j < 4; j++) rect(x0, line + 12 + j * 12, x1 - x0, 12, WATER.map(v => v * (0.86 - j * 0.1)), { z: 0.5 });
  for (let i = 0; i < (x1 - x0) / 10; i++) {
    const y = line + 3 + Math.floor(hash(i, 5, x0) * (354 - line - 3)), w = 3 + Math.floor(hash(i, 7) * 9);
    const drift = (hash(i, 3, x0) * (x1 - x0) + tick * (0.12 + hash(i, 8) * 0.2)) % (x1 - x0 - w);
    rect(x0 + Math.round(drift), y, w, 1, [0.30, 0.32, 0.50], { z: 0.49, e: 0.12 });
  }
  waterReflections(rect, lanterns, x0, x1, line, tick);
  // The damp stain on each face that stands in the water: dark wet stone with a pale scum line.
  for (const s of room.drawSolids) {
    if (s.x + s.w <= x0 || s.x >= x1 || s.y > line || s.y + s.h < line) continue;
    const a = Math.max(s.x, x0), b = Math.min(s.x + s.w, x1);
    rect(a, line - 7, b - a, 7, [0.07, 0.08, 0.13], { z: 0.2, o: 1 });
    rect(a, line - 8, b - a, 1, [0.30, 0.34, 0.36], { z: 0.2, o: 1 });
    for (let x = a; x < b; x += 3) if (hash(x, 61) > 0.5) rect(x, line - 10 - Math.floor(hash(x, 62) * 3), 1, 2, [0.12, 0.20, 0.17], { z: 0.2 });
    // ripples lapping at the face
    const lap = Math.round(Math.sin(tick * 0.06 + a) * 1.5);
    rect(a - 2 + lap, line + 1, 2, 1, [0.55, 0.56, 0.74], { z: 0.49, e: 0.3 });
    rect(b + 1 - lap, line + 1, 2, 1, [0.55, 0.56, 0.74], { z: 0.49, e: 0.3 });
  }
}

// Fallen masonry breaking the surface: low lumpy heaps, wider than tall, mossy and shaded, with
// dark reflections, so they read as rubble rather than fins or footing.
function sunkenRubble(rect, list, line, tick) {
  const m = { z: 0.21, o: 1 };
  for (const [x, w, h] of list) {
    for (let i = 0; i < w; i++) {
      const t = i / (w - 1), hump = Math.sin(t * Math.PI);
      const top = Math.max(1, Math.round(h * Math.pow(hump, 0.7) - (hash(x, i, 91) > 0.6 ? 1 : 0)));
      rect(x + i, line - top, 1, top, i < 2 || i > w - 3 ? STONE.dark : STONE.base, m);
      rect(x + i, line - top, 1, 1, hash(x, i, 92) > 0.55 ? [0.16, 0.24, 0.18] : STONE.lipShade, { ...m, ny: -0.7 });
      if (hash(x, i, 93) > 0.7) rect(x + i, line - top + 1, 1, 1, STONE.dark, m);
      rect(x + i, line + 1, 1, Math.max(1, top - 1), [0.05, 0.05, 0.09], { z: 0.48 });
    }
    const r = 3 + Math.round((Math.sin(tick * 0.05 + x) + 1) * 2);
    rect(x - r, line + 1, 2, 1, [0.55, 0.56, 0.74], { z: 0.49, e: 0.3 });
    rect(x + w + r - 2, line + 1, 2, 1, [0.55, 0.56, 0.74], { z: 0.49, e: 0.3 });
  }
}

// The springer of a fallen arch: a short broken stub that leaves a face at (x, y) toward dir and
// falls away steeply (its top drops more than 1 px per px), dark-topped and ragged, so it reads as
// the root of a broken arch, never as footing. Keep y at least 24 px below the walkable top.
function brokenSpan(rect, x, y, dir, len, seed) {
  const m = { z: 0.2, o: 1 };
  for (let i = 0; i < len; i++) {
    const top = y + Math.round(i * 1.4) + (i > len - 4 ? Math.floor(hash(seed, i) * 3) : 0);
    const bottom = y + 16 - Math.round(i * 0.4);
    if (bottom - top < 2) break;
    const cx = dir > 0 ? x + i : x - 1 - i;
    rect(cx, top, 1, bottom - top, STONE.base, m);
    rect(cx, top, 1, 1, STONE.dark, m);
    rect(cx, bottom - 1, 1, 1, STONE.dark, { ...m, ny: 0.7 });
    if (i % 4 === 2) rect(cx, top + 1, 1, bottom - top - 2, STONE.dark, m);
  }
  // A crack running back into the face from the break.
  for (let j = 0; j < 10; j++) rect(x + (dir > 0 ? -1 : 0) - dir * Math.floor(j / 3), y + 3 + j, 1, 1, STONE.dark, m);
}

// Ripple rings and droplets where the Vessel went under, for 40 ticks.
function splashRings(rect, game) {
  const s = game.splash;
  if (!s || game.tick - s.tick > 40) return;
  const age = game.tick - s.tick, r = 2 + age * 0.6, e = 0.5 * (1 - age / 40);
  for (const k of [1, 0.55]) {
    const rr = Math.round(r * k);
    rect(s.x - rr - 2, s.line, 3, 1, [0.80, 0.82, 1.0], { z: 0.48, e });
    rect(s.x + rr, s.line, 3, 1, [0.80, 0.82, 1.0], { z: 0.48, e });
  }
  if (age < 18) for (let i = 0; i < 5; i++) {
    const vx = (hash(i, 71) - 0.5) * 1.6, vy = -1.8 - hash(i, 72) * 1.2;
    const x = s.x + vx * age, y = s.line + vy * age + 0.09 * age * age;
    if (y < s.line) rect(Math.round(x), Math.round(y), 1, 1, [0.78, 0.80, 1.0], { z: 0.14, e: 0.4 });
  }
}

// A small lit shrine archway far back under the bridge, at the waterline (the anchor's), with its
// reflection. It sits behind the arcade piers and below the walkway, so it never reads as a door.
export function waterShrine(rect, x, line, tick, h = 24) {
  const m = { z: 0.27 }, ih = h - 6;
  archSpans(14, h).forEach((s, j) => { if (s) rect(x + s[0], line - h + j, s[1] - s[0], 1, [0.42, 0.30, 0.22], { z: 0.27, e: 0.3 }); });
  archSpans(8, ih).forEach((s, j) => { if (s) rect(x + 3 + s[0], line - ih + j, s[1] - s[0], 1, [0.88, 0.62, 0.36], { z: 0.27, e: 0.55 }); });
  rect(x - 3, line - 2, 20, 2, STONE.light, m);
  for (let j = 0; j < 12; j += 2) {
    rect(x + 3 + Math.round(Math.sin(tick * 0.05 + j)), line + 2 + j, Math.max(2, 8 - j / 2), 1, [0.88, 0.60, 0.34], { z: 0.49, e: 0.28 * (1 - j / 14) });
  }
}

// A Keeper statue about three Vessels tall: hooded robe, spear and a faint halo, lighter stone
// so it silhouettes against a lit window.
function keeperStatue(rect, x, feet) {
  const L = [0.40, 0.42, 0.50], D = [0.22, 0.23, 0.30], m = { z: 0.235 };
  rect(x - 14, feet - 8, 28, 8, STONE.base, m);
  rect(x - 14, feet - 8, 28, 1, STONE.lip, { ...m, ny: -0.85 });
  for (let j = 0; j < 32; j++) {
    const half = Math.round(5 + j * 0.2);
    rect(x - half, feet - 40 + j, half * 2, 1, L, m);
    rect(x + half - 2, feet - 40 + j, 2, 1, D, { ...m, nx: 0.6 });
  }
  rect(x - 4, feet - 49, 8, 9, L, { ...m, ny: -0.4 });
  rect(x - 2, feet - 46, 4, 5, D, m);
  rect(x + 1, feet - 53, 2, 4, L, m);
  rect(x - 8, feet - 34, 4, 3, L, m);
  rect(x - 8, feet - 62, 1, 54, D, m);
  for (let j = 0; j < 6; j++) rect(x - 8 - (j < 3 ? j : 5 - j) * 0.5, feet - 68 + j, 1 + (j < 3 ? j : 5 - j), 1, L, m);
  for (let a = 0; a < 32; a++) {
    const t = a / 32 * Math.PI * 2;
    rect(Math.round(x + Math.cos(t) * 8), Math.round(feet - 52 + Math.sin(t) * 8), 1, 1, [0.85, 0.72, 0.48], { z: 0.236, e: 0.3 });
  }
}

// Passage doors: a walk door is an open arch toward pale light; an enter door shows a stair.
// `cueOnly` draws just the Up chevron: a trial arch that is also a door has its own art.
export function door(rect, d, tick, near, { cueOnly = false } = {}) {
  const m = { z: 0.24 };
  const x = d.x - 13, top = d.feet - 38;
  if (cueOnly) return chevron(rect, d, top, tick, near);
  // A stair door is cut into the wall behind it: a deep moulded surround with a keystone.
  if (d.mode !== "walk") {
    arch(rect, x - 6, top - 7, 38, 45, STONE.dark, m);
    arch(rect, x - 4, top - 5, 34, 43, STONE.base, m);
    rect(d.x - 2, top - 8, 5, 4, STONE.lip, { ...m, ny: -0.6 });
    rect(x - 6, d.feet - 3, 38, 3, STONE.base, m);
    rect(x - 6, d.feet - 3, 38, 1, STONE.lip, { ...m, ny: -0.8 });
  }
  arch(rect, x - 2, top - 2, 30, 40, STONE.lipShade, m);
  if (d.mode === "walk") {
    arch(rect, x, top, 26, 38, [0.36, 0.34, 0.54], { z: 0.24, e: 0.18 });
    rect(x + 3, d.feet - 1, 20, 1, PALE, { z: 0.24, e: 0.5 });
  } else {
    arch(rect, x, top, 26, 38, [0.05, 0.045, 0.07], m);
    // A stair climbing into the dark, lit from its far end.
    for (let s = 0; s < 6; s++) rect(x + 4 + s * 3, d.feet - 4 - s * 4, 18 - s * 3, 1, [0.30, 0.26, 0.30], { z: 0.24, e: 0.05 * (6 - s) });
    rect(x + 9, top + 8, 8, 6, [0.70, 0.46, 0.28], { z: 0.24, e: 0.35 });
  }
  chevron(rect, d, top, tick, near);
}

// UI cue: a soft chevron over an enter door while the Vessel stands at it.
export function chevron(rect, d, top, tick, near) {
  if ((d.mode === "enter" || d.mode === "lift") && near) {
    const bob = Math.round(Math.sin(tick * 0.12));
    rect(d.x - 5, top - 12 + bob, 11, 7, [0.03, 0.03, 0.05], { z: 0.1 });
    for (let i = 0; i < 3; i++) rect(d.x - 2 + i, top - 9 + bob + (i === 1 ? -1 : 0), 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
    rect(d.x - 3, top - 8 + bob, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
    rect(d.x + 1, top - 8 + bob, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
  }
}

const ease = t => t * t * (3 - 2 * t);
// A Keeper's trial arch: a tall pointed portal, a veil and the Keeper's hue. Sealed (wings not
// built yet) or barred (a paid gate not yet paid, 3.7) it has iron bars, the barred one chained;
// as the ritual opens it the bars draw up into the arch; open, the veil burns brighter.
function trialArch(rect, a, tick, state = { sealed: true }) {
  const hue = KEEPER_HUE[a.id], m = { z: 0.26 };
  const x = a.x - 22, top = a.feet - 64;
  rect(x - 4, a.feet - 4, 52, 4, STONE.base, m);
  rect(x - 4, a.feet - 4, 52, 1, STONE.lip, { ...m, ny: -0.85 });
  arch(rect, x - 3, top - 4, 50, 64, STONE.lipShade, m);
  arch(rect, x, top, 44, 60, STONE.dark, m);
  arch(rect, x + 4, top + 5, 36, 55, [0.04, 0.035, 0.06], m);
  // A slow veil of the Keeper's colour drifting up inside.
  const spans = archSpans(36, 55);
  for (let j = 0; j < 55; j++) {
    const span = spans[j];
    if (!span) continue;
    for (let i = span[0]; i < span[1]; i += 2) {
      if (hash(i, j, Math.floor((tick + i * 3) / 10)) > (state.open ? 0.09 : 0.035)) continue;
      rect(x + 4 + i, top + 5 + j, 1, 1, hue, { z: 0.26, e: state.open ? 0.55 : 0.3 });
    }
  }
  if (state.open) {
    // Open: steps going down into the wing, lit faintly from below.
    for (let st = 0; st < 5; st++) rect(x + 8 + st * 2, a.feet - 6 - st * 3, 28 - st * 4, 1, hue.map(v => v * 0.5), { z: 0.261, e: 0.06 * (5 - st) });
  } else {
    const lift = state.opening === undefined ? 0 : ease(state.opening), len = Math.round(52 * (1 - lift));
    if (len > 0) {
      for (let bx = x + 9; bx < x + 38; bx += 6) {
        rect(bx, top + 12, 2, len, IRON.base, m); rect(bx, top + 12, 1, len, [0.40, 0.38, 0.50], { ...m, e: 0.08 });
        if (lift > 0) { rect(bx, top + 12 + len, 2, 1, IRON.light, { ...m, e: 0.15 }); rect(bx, top + 13 + len, 1, 1, IRON.light, m); } // the gate's spiked foot, rising
      }
      if (len > 20) { rect(x + 5, top + 30, 34, 2, IRON.base, m); rect(x + 5, top + 30, 34, 1, [0.40, 0.38, 0.50], { ...m, e: 0.08 }); }
    }
  }
  rect(x + 6, a.feet - 6, 32, 1, hue, { z: 0.26, e: 0.5 });
  // Keystone sigil: on a paid arch's keystone, the Sin's flame that its altar also bears.
  if (Number.isInteger(a.wing)) {
    const e = state.open ? 0.9 : 0.45;
    if (a.wing === 1) keystoneWings(rect, a.x, top - 3, hue, e * 0.6);
    else if (a.wing === 4) keystoneCrown(rect, a.x, top - 3, hue, e * 0.6);
    else if (a.wing === 3) keystoneGear(rect, a.x, top - 3, hue, e * 0.6);
    else if (a.wing === 5) keystoneEye(rect, a.x, top - 3, hue, e * 0.6);
    else if (a.wing === 6) keystoneHeart(rect, a.x, top - 3, hue, e * 0.6);
    else if (a.wing === 2) keystoneMaw(rect, a.x, top - 3, hue, e * 0.6);
    else rect(a.x - 3, top + 1, 7, 1, hue, { z: 0.26, e: e * 0.6 });
    if (![1, 2, 3, 4, 5, 6].includes(a.wing)) for (const [dx, dy, h] of [[-2, -2, 3], [-1, -4, 5], [0, -5, 6], [1, -3, 4], [2, -1, 2]]) rect(a.x + dx, top + dy, 1, h, hue, { z: 0.26, e });
  } else rect(a.x - 2, top - 2, 4, 5, hue.map(v => v * 0.7), { z: 0.26, e: 0.45 });
}

// Gluttony's keystone (4.10b): a closed mouth of blunt teeth between two ribs, its top row at y.
function keystoneMaw(rect, x, y, hue, e) {
  const m = { z: 0.26, e }, deep = hue.map(v => v * 0.25);
  for (const [dy, hw] of [[1, 4], [2, 6], [3, 7], [4, 7], [5, 7], [6, 7], [7, 6], [8, 4]]) rect(x - hw, y + dy, hw * 2 + 1, 1, hue, m);
  for (const dx of [-5, -2, 1, 4]) rect(x + dx, y + 3, 1, 4, deep, { z: 0.26 });
  rect(x - 6, y + 5, 13, 1, deep, { z: 0.26 });
  for (const s of [-1, 1]) for (const [dy, dx] of [[-1, 6], [0, 8], [1, 9], [3, 10], [5, 10], [7, 9], [8, 8], [10, 6]]) rect(x + s * dx - (s < 0 ? 1 : 0), y + dy, 2, 2, hue, m);
}

// Lust's keystone (4.9b): a heart with a flame's slit down it, its top row at y.
function keystoneHeart(rect, x, y, hue, e) {
  const m = { z: 0.26, e }, deep = hue.map(v => v * 0.25);
  for (const s of [-1, 1]) rect(s < 0 ? x - 5 : x + 2, y, 4, 1, hue, m);
  for (const [dy, hw] of [[1, 6], [2, 7], [3, 7], [4, 6], [5, 5], [6, 4], [7, 3], [8, 2], [9, 1], [10, 0]]) rect(x - hw, y + dy, hw * 2 + 1, 1, hue, m);
  rect(x, y, 1, 2, deep, { z: 0.26 });
  rect(x, y + 3, 1, 5, deep, { z: 0.26 });
}

// Envy's keystone (4.8b): an open eye, as on the Door's medallion, its top row at y.
function keystoneEye(rect, x, y, hue, e) {
  const m = { z: 0.26, e }, dark = { z: 0.26 }, deep = hue.map(v => v * 0.25);
  for (const [dy, hw] of [[2, 3], [3, 5], [4, 7], [5, 8], [6, 7], [7, 5], [8, 3]]) rect(x - hw, y + dy, hw * 2 + 1, 1, hue, m);
  for (const [dy, hw] of [[4, 5], [5, 6], [6, 5]]) rect(x - hw, y + dy, hw * 2 + 1, 1, deep, dark);
  rect(x - 1, y + 3, 3, 5, hue, m); rect(x, y + 4, 1, 3, deep, dark);
}

// Sloth's keystone (4.7b): a small cog with a stopped hand across it, its top row at y.
function keystoneGear(rect, x, y, hue, e) {
  const m = { z: 0.26, e };
  for (let j = -4; j <= 4; j++) { const hw = Math.round(Math.sqrt(16 - j * j)); rect(x - hw, y + 5 + j, hw * 2 + 1, 1, hue, m); }
  for (const [dx, dy] of [[0, -6], [0, 5], [-6, 0], [5, 0], [-4, -4], [3, -4], [-4, 3], [3, 3]]) rect(x + dx, y + 5 + dy, 2, 2, hue, m);
  rect(x - 1, y + 4, 3, 3, hue.map(v => v * 0.35), { z: 0.26 });
  rect(x, y + 2, 1, 4, hue.map(v => v * 0.35), { z: 0.26 });
}

// NPC stations: the prop each character works at. The figures are drawn by npc-rig.js.
function station(rect, npc, tick, forging = false) {
  const { x, feet } = npc, m = { z: 0.23 };
  switch (npc.station) {
    case "forge": {
      // Hearth behind and to the west, anvil to the east.
      const hx = x - 60;
      rect(hx + 14, 96, 20, feet - 98 - 96, STONE.dark, m);
      rect(hx + 12, 96, 24, 3, STONE.lipShade, m);
      rect(hx - 4, feet - 76, 56, 8, STONE.lipShade, { ...m, ny: -0.6 });
      // Quench trough west of the hearth.
      rect(hx - 26, feet - 10, 20, 10, WOOD, m);
      rect(hx - 7, feet - 10, 1, 10, [0.80, 0.42, 0.20], { ...m, e: 0.25 });
      rect(hx - 25, feet - 10, 18, 1, [0.36, 0.52, 0.62], { z: 0.23, e: 0.15 });
      rect(hx - 26, feet - 4, 20, 1, WOOD_DARK, m);
      for (let j = 0; j < 22; j++) rect(hx + 18 - j * 0.6, feet - 98 + j, 12 + j * 1.2, 1, STONE.dark, m);
      rect(hx, feet - 68, 48, 68, STONE.base, m);
      arch(rect, hx + 8, feet - 46, 32, 46, [0.55, 0.20, 0.08], { z: 0.23, e: 0.6 });
      arch(rect, hx + 12, feet - 34, 24, 34, FORGE, { z: 0.23, e: 0.95 });
      for (let i = 0; i < 7; i++) {
        const life = (tick * 0.5 + i * 13) % 30;
        rect(hx + 14 + Math.floor(hash(i, 2) * 20), feet - 40 - life, 1, 1, WAX.core, { z: 0.22, e: 1 - life / 34 });
      }
      const ax = x + 14; // Cassian (npc-rig) hammers on it
      // A true anvil on a stump: tapering horn to the west, a flat face, a narrow waist and splayed
      // feet, with a glowing bar on the face where the hammer lands.
      rect(ax - 6, feet - 6, 12, 6, WOOD, m);
      rect(ax - 6, feet - 4, 12, 1, WOOD_DARK, m);
      rect(ax - 8, feet - 8, 16, 2, IRON.light, m);
      rect(ax - 3, feet - 12, 6, 4, IRON.light, m);
      rect(ax - 8, feet - 8, 1, 2, [0.80, 0.42, 0.20], { ...m, e: 0.3 });   // forge-side rim light
      rect(ax - 3, feet - 12, 1, 4, [0.80, 0.42, 0.20], { ...m, e: 0.3 });
      rect(ax - 9, feet - 15, 19, 3, IRON.light, { ...m, ny: -0.8 });
      rect(ax - 9, feet - 15, 19, 1, [0.52, 0.52, 0.60], { ...m, ny: -0.9, e: 0.1 });
      rect(ax + 10, feet - 15, 2, 2, IRON.light, m);
      rect(ax - 13, feet - 15, 4, 2, IRON.light, m);
      rect(ax - 16, feet - 15, 3, 1, IRON.light, m);
      rect(ax - 16, feet - 15, 7, 1, [0.95, 0.55, 0.30], { ...m, ny: -0.9, e: 0.35 }); // horn catches the forge
      rect(ax - 9, feet - 14, 1, 2, [0.80, 0.42, 0.20], { ...m, e: 0.3 });
      if (!forging) {   // the bar he works, set aside while a Remembrance lies on the anvil
        rect(ax - 5, feet - 16, 7, 1, [0.40, 0.30, 0.28], { z: 0.229, e: 0.12 });   // plain iron stock, not gold
        rect(ax - 4, feet - 17, 5, 1, [0.52, 0.40, 0.34], { z: 0.229, e: 0.1 });
      }
      // Tool rack: tongs and hammers hanging on the hood.
      for (const [tx, len] of [[hx + 52, 14], [hx + 56, 10], [hx + 60, 16]]) rect(tx, feet - 66, 1, len, IRON.light, m);
      break;
    }
    case "confessional": {
      const bx = x + 18;
      rect(bx, feet - 44, 34, 44, WOOD, m);
      rect(bx - 2, feet - 48, 38, 4, WOOD_DARK, { ...m, ny: -0.6 });
      arch(rect, bx + 3, feet - 40, 12, 40, WOOD_DARK, m);
      for (let gy = feet - 32; gy < feet - 14; gy += 3) rect(bx + 20, gy, 10, 1, WOOD_DARK, m);
      rect(bx + 20, feet - 32, 10, 18, [0.30, 0.20, 0.14], { z: 0.231, e: 0.12 });
      for (let j = 0; j < 36; j++) rect(bx + 4 + Math.round(Math.sin(tick * 0.02 + j * 0.3) * 0.6), feet - 38 + j, 10, 1, CLOTH.dark, m);
      candle(rect, bx - 6, feet, 5, tick, 11);
      break;
    }
    case "perch": {
      rect(x - 22, feet - 6, 44, 6, STONE.base, m);
      rect(x - 22, feet - 6, 44, 1, STONE.lip, { ...m, ny: -0.85 });
      arch(rect, x - 16, feet - 62, 32, 56, BRASS, m);
      arch(rect, x - 13, feet - 58, 26, 52, [0.18, 0.12, 0.24], { z: 0.23, e: 0.12 });
      for (let i = 0; i < 5; i++) rect(x - 8 + i * 4, feet - 64 - (i % 2) * 3, 1, 4, BRASS, m);
      candle(rect, x - 20, feet - 6, 6, tick, 21);
      candle(rect, x + 18, feet - 6, 4, tick, 22);
      break;
    }
    case "desk": {
      rect(x + 10, feet - 14, 30, 3, WOOD, { ...m, ny: -0.8 });
      rect(x + 12, feet - 11, 3, 11, WOOD_DARK, m);
      rect(x + 35, feet - 11, 3, 11, WOOD_DARK, m);
      rect(x + 16, feet - 16, 14, 2, WAX.base, m);
      rect(x + 31, feet - 21, 1, 7, [0.85, 0.82, 0.76], m);
      candle(rect, x + 36, feet - 14, 4, tick, 31);
      // Muster board: names tallied in rows.
      rect(x + 8, feet - 58, 36, 28, WOOD_DARK, m);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) if (hash(r, c, 9) > 0.3) rect(x + 11 + c * 5, feet - 54 + r * 5, 3, 1, WAX.dark, m);
      break;
    }
  }
}

function lanterns(rect, list, tick) {
  for (const l of list) hangingLantern(rect, l, tick);
}

const lanternAt = swingLantern;

// Flora along the exposed lips, kept clear of doors and stations.
function floraOnLips(rect, room, lips, tick) {
  const clear = [...room.doors.map(d => d.x), ...room.npcs.map(n => n.x), ...room.arches.map(a => a.x)];
  for (const [i, lip] of lips.entries()) {
    if (lip.y < 16 || lip.w < 16) continue;
    let from = lip.x + 2;
    const stops = clear.filter(x => x > lip.x && x < lip.x + lip.w).sort((a, b) => a - b);
    for (const x of [...stops, lip.x + lip.w - 2]) {
      const to = x === lip.x + lip.w - 2 ? x : x - 26;
      if (to - from > 8) flora(rect, from, lip.y, to - from, tick, i * 7 + from, { density: 0.24 });
      from = x + 26;
    }
  }
}

// Near-black framing at the room ends, a jagged vault edge and foreground silhouettes that move
// faster than play.
function framing(rect, near, room, vault = 0) {
  const W = room.width, m = { z: 0.02 };
  rect(0, 0, 10, 360, FRAME, m);
  rect(W - 10, 0, 10, 360, FRAME, m);
  if (ROOFS[room.id]) return;
  for (let x = 0; x < W; x += 4) {
    const h = vault + 3 + Math.floor(hash(x, 21) * 6) + (hash(x, 22) > 0.85 ? 8 : 0);
    rect(x, 0, 4, h, FRAME, m);
  }
}

// ---- Rooms ------------------------------------------------------------------------------------

const ROOMS = {
  "west-walk": {
    sky: [0.42, 0.40, 0.62], seed: 3, crownSkip: [[24, 240], [850, 916]],
    lanterns: [
      { x: 200, top: 152, at: 132, kind: "post" },
      { x: 412, top: 8, at: 150, kind: "chain" },
      { x: 680, top: 8, at: 160, kind: "chain" },
      { x: 880, top: 224, at: 204, kind: "post" },
    ],
    extraLights: [{ x: 524, y: 270, radius: 120, color: FORGE, intensity: 2.2, shadow: true }],
    light: {
      ambient: [0.15, 0.15, 0.26], fogTop: [0.36, 0.35, 0.56], fogBottom: [0.12, 0.12, 0.22],
      fogCentre: [0.74, 0.72, 0.92], fogFocus: [0.5, 0.36], fogStrength: 0.95,
      shaft: [0.94, 0.34, 15, 0.22], mist: 0.5, bloom: 0.9, bloomThreshold: 0.72,
    },
    paint({ rect, at, room, tick }) {
      const near = { z: 0.42 };
      // Lancet tower over the balcony and the arcade under it.
      pierced(rect, 8, 300, 0, 152, [
        { x: 36, y: 22, w: 42, h: 116, mullion: true, transoms: true },
        { x: 112, y: 22, w: 42, h: 116, mullion: true, transoms: true },
        { x: 196, y: 40, w: 34, h: 96, mullion: true },
      ], NEAR, near);
      rect(294, 0, 6, 152, NEAR_DARK, near);
      stainedGlass(rect, { x: 196, y: 40, w: 34, h: 96, tint: "warm", e: 0.3 });
      pierced(rect, 8, 264, 184, 296, [
        { x: 20, y: 200, w: 56, h: 96, glow: [0.30, 0.26, 0.44], glowE: 0.06 },
        { x: 100, y: 200, w: 56, h: 96 },
        { x: 180, y: 200, w: 56, h: 96, glow: [0.30, 0.26, 0.44], glowE: 0.06 },
      ], NEAR_DARK, near);
      // Forge hall back wall and the east wall by the Ring door.
      pierced(rect, 440, 760, 96, 296, [
        { x: 650, y: 120, w: 40, h: 110, mullion: true },
        ...[0, 1, 2, 3].map(i => ({ x: 456 + i * 26, y: 108, w: 16, h: 46 })),
        { x: 604, y: 108, w: 16, h: 46 },
      ], NEAR, near);
      // Buttress bays and a string course break the hall wall.
      for (const bx of [440, 712]) {
        rect(bx, 96, 10, 200, STONE.base, { z: 0.41 });
        rect(bx, 96, 2, 200, STONE.lipShade, { z: 0.41, nx: -0.6 });
        rect(bx + 8, 96, 2, 200, STONE.dark, { z: 0.41, nx: 0.6 });
      }
      rect(440, 158, 320, 3, STONE.lipShade, { z: 0.41, ny: -0.6 });
      rect(440, 94, 320, 3, STONE.lipShade, { z: 0.41, ny: -0.6 });
      for (let i = 0; i < 4; i++) spire(rect, 470 + i * 80, 94, 6, 12, NEAR, { z: 0.42 });
      coursing(rect, 440, 640, 162, 296);
      wallIvy(rect, 450, 712, 97, 1, [[456, 16], [482, 16], [508, 16], [534, 16], [604, 16]]);
      wallCrack(rect, 470, 170, 60, 3);
      wallCrack(rect, 618, 180, 44, 4);
      stainedGlass(rect, { x: 650, y: 120, w: 40, h: 110, tint: "cool", e: 0.18 });
      coursing(rect, 700, 760, 100, 296);
      pierced(rect, 760, 952, 0, 296, [
        { x: 784, y: 40, w: 36, h: 120, mullion: true },
        { x: 860, y: 30, w: 46, h: 150, mullion: true, transoms: true, glow: [0.58, 0.38, 0.24], glowE: 0.12 },
      ], NEAR, near);
      stainedGlass(rect, { x: 860, y: 30, w: 46, h: 150, tint: "rose", e: 0.28 });
      waterArcade(rect, 300, 440, 296, tick, undefined, this.lanterns);
      solids(rect, room, this.lips);
      balustrade(rect, 836, 916, 224);
      balustrade(rect, 12, 60, 152);
      candleCluster(rect, 168, 152, tick, 1, 4);
      candleCluster(rect, 846, 224, tick, 2, 3);
      candleCluster(rect, 470, 296, tick, 3, 5);
      banner(rect, 88, 186, 10, 62, tick, 0.7);
      banner(rect, 170, 186, 10, 56, tick, 2.1);
      banner(rect, 252, 186, 10, 50, tick, 3.4);
      banner(rect, 744, 100, 12, 74, tick, 1.4);
      banner(rect, 586, 164, 10, 52, tick, 2.6);
      chain(rect, 320, 8, 120);
      return { near: at(1.25) };
    },
  },
  "east-walk": {
    sky: [0.43, 0.41, 0.63], seed: 7, crownSkip: [[750, 830]],
    lanterns: [
      { x: 100, top: 224, at: 204, kind: "post" },
      { x: 300, top: 8, at: 140, kind: "chain" },
      { x: 470, top: 8, at: 100, kind: "chain" },
      { x: 626, top: 288, at: 268, kind: "post" },
      { x: 722, top: 168, at: 148, kind: "post" },
    ],
    extraLights: [
      { x: 790, y: 96, radius: 130, color: [0.95, 0.55, 0.26], intensity: 1.0, shadow: false },
      { x: 760, y: 130, radius: 50, color: [0.70, 0.70, 0.95], intensity: 0.6, shadow: false },
      { x: 776, y: 230, radius: 70, color: WARM, intensity: 0.9, shadow: false },
    ],
    light: {
      ambient: [0.15, 0.15, 0.26], fogTop: [0.36, 0.35, 0.56], fogBottom: [0.12, 0.12, 0.22],
      fogCentre: [0.76, 0.73, 0.93], fogFocus: [0.45, 0.34], fogStrength: 0.95,
      shaft: [0.9, 0.3, 14, 0.24], mist: 0.55, bloom: 0.9, bloomThreshold: 0.72,
    },
    paint({ rect, at, room, tick }) {
      const near = { z: 0.42 };
      pierced(rect, 8, 150, 0, 224, [{ x: 40, y: 40, w: 40, h: 120, mullion: true }], NEAR, near);
      rect(144, 0, 6, 224, NEAR_DARK, near);
      wallFoot(rect, room, 8, 150, 224, NEAR, [144, 6], NEAR_DARK);
      // The statue mass: tall lit window behind Greed's step, two glowing lancets on its face.
      pierced(rect, 680, 952, 0, 168, [
        { x: 694, y: 40, w: 24, h: 100, mullion: true },
        { x: 766, y: 20, w: 48, h: 126, mullion: true, transoms: true, glow: [0.82, 0.48, 0.22], glowE: 0.4 },
        { x: 868, y: 50, w: 22, h: 80, mullion: true },
      ], NEAR, near);
      stainedGlass(rect, { x: 766, y: 20, w: 48, h: 126, tint: "warm", e: 0.3 });
      stainedGlass(rect, { x: 694, y: 40, w: 24, h: 100, tint: "cool", e: 0.16 });
      rect(680, 0, 6, 168, NEAR_DARK, near);
      wallFoot(rect, room, 680, 952, 168, NEAR, [680, 6], NEAR_DARK);
      coursing(rect, 720, 762, 0, 168);
      coursing(rect, 818, 860, 0, 168);
      waterArcade(rect, 224, 608, 304, tick, undefined, this.lanterns);
      solids(rect, room, this.lips);
      for (const [wx, wy] of [[760, 196], [800, 196]]) {
        arch(rect, wx, wy, 24, 56, STONE.dark, { z: 0.19, o: 1 });
        arch(rect, wx + 3, wy + 3, 18, 53, [0.66, 0.40, 0.20], { z: 0.19, e: 0.35 });
        windowTracery(rect, { x: wx + 3, y: wy + 3, w: 18, h: 53, rows: archSpans(18, 53), mullion: true }, STONE.dark, { z: 0.19 });
      }
      arch(rect, 650, 244, 20, 36, STONE.dark, { z: 0.19 });
      balustrade(rect, 232, 450, 288);
      balustrade(rect, 534, 600, 288); // clear of Lust's altar (4.9e)
      balustrade(rect, 12, 120, 224);
      keeperStatue(rect, 790, 168);
      banner(rect, 690, 172, 10, 60, tick, 1.2);
      banner(rect, 930, 160, 10, 56, tick, 2.6);
      banner(rect, 154, 30, 12, 80, tick, 0.3);
      candleCluster(rect, 764, 168, tick, 4, 3);
      candleCluster(rect, 818, 168, tick, 5, 3);
      candleCluster(rect, 40, 224, tick, 6, 3);
      return { near: at(1.25) };
    },
  },
  "choir-gallery": {
    sky: [0.46, 0.44, 0.66], seed: 11, crownSkip: [[20, 84], [520, 724], [820, 932]],
    lanterns: [
      { x: 236, top: 16, at: 108, kind: "chain" },
      { x: 372, top: 16, at: 70, kind: "chain" },
      { x: 660, top: 16, at: 120, kind: "chain" },
      { x: 696, top: 184, at: 164, kind: "post" } /* west end: Envy's altar (4.8e) has the east */,
    ],
    extraLights: [{ x: 480, y: 80, radius: 90, color: [0.78, 0.62, 0.95], intensity: 0.8, shadow: false }],
    light: {
      ambient: [0.17, 0.17, 0.28], fogTop: [0.40, 0.39, 0.60], fogBottom: [0.14, 0.14, 0.24],
      fogCentre: [0.80, 0.78, 0.95], fogFocus: [0.5, 0.3], fogStrength: 1.0,
      shaft: [0.92, 0.36, 18, 0.3], mist: 0.45, bloom: 0.9, bloomThreshold: 0.72,
    },
    paint({ rect, at, room, tick }) {
      const near = { z: 0.42 };
      pierced(rect, 8, 112, 16, 288, [{ x: 30, y: 60, w: 44, h: 130, mullion: true, transoms: true }], NEAR, near);
      pierced(rect, 808, 952, 16, 288, [
        { x: 826, y: 50, w: 40, h: 120, mullion: true },
        { x: 892, y: 70, w: 36, h: 110, mullion: true, glow: [0.56, 0.36, 0.24], glowE: 0.1 },
      ], NEAR, near);
      stainedGlass(rect, { x: 30, y: 60, w: 44, h: 130, tint: "cool", e: 0.2 });
      stainedGlass(rect, { x: 892, y: 70, w: 36, h: 110, tint: "rose", e: 0.3 });
      solids(rect, room, this.lips);
      bridgeArch(rect, 384, 584, 136, 40);
      // The bridge once spanned the hall: its arches fell into the flooded floor, leaving the
      // springers on the bridge piers, the tiers and the stubs of the old piers.
      // Each springer starts 24 px or more below the walkable top beside it.
      brokenSpan(rect, 368, 148, -1, 10, 1);
      brokenSpan(rect, 600, 148, 1, 10, 2);
      brokenSpan(rect, 216, 186, 1, 9, 3);
      brokenSpan(rect, 688, 210, -1, 9, 4);
      brokenSpan(rect, 272, 194, 1, 8, 5);
      brokenSpan(rect, 304, 170, -1, 8, 6);
      brokenSpan(rect, 632, 178, -1, 8, 7);
      balustrade(rect, 372, 596, 120);
      balustrade(rect, 690, 806, 184);
      // Painted after the grid detail (see overlay), so nothing on the drowned floor shows.
      this.overlay = () => {
        floodedBasin(rect, room, 216, 688, 300, tick, this.lanterns);
        sunkenRubble(rect, [[222, 13, 4], [286, 11, 3], [342, 15, 5], [450, 12, 3], [604, 14, 4], [662, 12, 3]], 300, tick);
      };
      candleCluster(rect, 836, 288, tick, 7, 4);
      banner(rect, 400, 138, 10, 48, tick, 1.6);
      banner(rect, 562, 138, 10, 48, tick, 2.9);
      banner(rect, 150, 18, 12, 90, tick, 0.4);
      banner(rect, 860, 18, 12, 84, tick, 3.8);
      return { near: at(1.25) };
    },
  },
  undercroft: {
    sky: [0.20, 0.22, 0.34], seed: 17,
    lanterns: [
      { x: 92, top: 200, at: 180, kind: "post" },
      { x: 250, top: 32, at: 180, kind: "chain" },
      { x: 600, top: 32, at: 150, kind: "chain" },
      { x: 440, top: 288, at: 268, kind: "post" },
      { x: 830, top: 232, at: 212, kind: "post" },
    ],
    extraLights: [
      { x: 52, y: 166, radius: 90, color: [0.70, 0.70, 0.95], intensity: 1.0, shadow: true },
      { x: 432, y: 330, radius: 140, color: TEAL, intensity: 0.8, shadow: false },
      { x: 896, y: 150, radius: 110, color: [0.55, 0.75, 0.95], intensity: 1.1, shadow: false },
    ],
    light: {
      ambient: [0.13, 0.14, 0.23], fogTop: [0.16, 0.18, 0.30], fogBottom: [0.06, 0.08, 0.14],
      fogCentre: [0.58, 0.55, 0.76], fogFocus: [0.38, 0.32], fogStrength: 0.85,
      shaft: [0.1, 0.4, 10, 0.18], mist: 0.75, bloom: 1.0, bloomThreshold: 0.7,
    },
    paint({ rect, at, room, tick }) {
      // Low arcades vanishing into teal haze instead of sky.
      viaduct(at(0.6), 120, 760, 210, [0.14, 0.16, 0.26]);
      const near = { z: 0.42 };
      // The stair door is set in solid wall; the window stands clear of it, above the landing.
      pierced(rect, 8, 120, 32, 200, [{ x: 76, y: 92, w: 30, h: 76, glow: [0.36, 0.34, 0.50], glowE: 0.15 }], NEAR_DARK, near);
      pierced(rect, 624, 952, 32, 232, [
        { x: 660, y: 120, w: 40, h: 112, mullion: true, transoms: true },
        { x: 726, y: 64, w: 72, h: 140 },
        { x: 820, y: 110, w: 44, h: 122, glow: [0.20, 0.30, 0.36], glowE: 0.1 },
      ], NEAR_DARK, near);
      stainedGlass(rect, { x: 820, y: 110, w: 44, h: 122, tint: "cool", e: 0.12 });
      // The breach: broken stones biting into the opening and a fallen heap at its sill.
      // Every broken stone is attached to the opening's edge at its own row.
      const breach = archSpans(72, 140);
      for (let k = 0; k < 16; k++) {
        const side = k % 2 ? 1 : -1, y = 90 + Math.floor(hash(k, 171) * 110), w = 2 + Math.floor(hash(k, 172) * 5);
        const span = breach[y - 64];
        if (!span) continue;
        rect(side < 0 ? 726 + span[0] : 726 + span[1] - w, y, w, 3 + Math.floor(hash(k, 174) * 4), NEAR_DARK, near);
      }
      for (let k = 0; k < 9; k++) rect(730 + Math.floor(hash(k, 175) * 58), 196 + Math.floor(hash(k, 176) * 6), 4 + Math.floor(hash(k, 177) * 8), 8, NEAR_DARK, near);
      wallIvy(rect, 726, 798, 64, 6, []);
      wallIvy(rect, 630, 950, 33, 5, [[660, 40], [820, 44]]);
      // Vault ribs hanging from the ceiling: a 2 px band per row that also spans the step from the
      // row above, so each rib is one continuous curve with no gaps where it runs shallow.
      const ribHalf = j => Math.round(Math.sqrt(Math.max(0, 28 * 28 - (28 - j) ** 2)) * 0.9);
      for (let x = 16; x < 960; x += 96) {
        if (x > ROOFS.undercroft.open[0] - 30 && x < ROOFS.undercroft.open[1] + 30) continue; // fallen with the vault
        for (let j = 0; j < 28; j++) {
          const a = ribHalf(j), b = j ? ribHalf(j - 1) : a, lo = Math.min(a, b), step = Math.abs(a - b);
          rect(x - lo - step - 1, 32 + j, step + 3, 1, NEAR_DARK, near);
          rect(x + lo, 32 + j, step + 3, 1, NEAR_DARK, near);
        }
      }
      waterArcade(rect, 240, 624, 304, tick, TEAL, this.lanterns);
      waterShrine(rect, 462, 334, tick);
      // A pilaster closes the arcade against the quay wall.
      rect(612, 32, 14, 256, STONE.dark, { z: 0.3 });
      rect(612, 32, 1, 256, STONE.lipShade, { z: 0.3, nx: -0.6 });
      solids(rect, room, this.lips);
      // The Abyssal lift is drawn by paintHub (lift-art.js), as in the Door hall.
      balustrade(rect, 244, 490, 288);
      balustrade(rect, 586, 620, 288); // clear of Gluttony's altar (4.10e)
      candleCluster(rect, 120, 200, tick, 8, 3);
      candleCluster(rect, 700, 232, tick, 9, 4);
      banner(rect, 128, 56, 10, 60, tick, 0.9);
      banner(rect, 700, 56, 10, 54, tick, 2.2);
      for (const [x, top, bottom] of [[200, 32, 120], [470, 32, 100], [760, 32, 90]]) chain(rect, x, top, bottom);
      return { near: at(1.25) };
    },
  },
  // The Great Door hall (4.2): the lift's shaft cut into the west rock, a bridge on one pier over the
  // chasm, a ruined arcade wall behind the terrace, and the Door group on its dais (door-art.js).
  "door-hall": {
    sky: [0.30, 0.28, 0.46], seed: 23, crownSkip: [[40, 128], [880, 1240]],
    lanterns: [
      { x: 170, top: 280, at: 260, kind: "post" },
      { x: 270, top: 24, at: 150, kind: "chain" },
      { x: 440, top: 24, at: 170, kind: "chain" },
      { x: 784, top: 280, at: 260, kind: "post" },
      { x: 676, top: 24, at: 120, kind: "chain" },
    ],
    extraLights: [
      { x: 84, y: 120, radius: 110, color: [0.62, 0.60, 0.90], intensity: 0.9, shadow: false },
      { x: 360, y: 230, radius: 160, color: [0.66, 0.64, 0.92], intensity: 0.7, shadow: false },
    ],
    lights: (game, tick) => greatDoorLights(game, tick),
    light: {
      ambient: [0.14, 0.14, 0.24], fogTop: [0.30, 0.29, 0.48], fogBottom: [0.09, 0.09, 0.17],
      fogCentre: [0.68, 0.66, 0.88], fogFocus: [0.3, 0.4], fogStrength: 0.9,
      shaft: [0.3, 0.3, 12, 0.18], mist: 0.7, bloom: 1.0, bloomThreshold: 0.7,
    },
    paint({ rect, at, room, tick, game }) {
      const near = { z: 0.42 }, rock = [0.085, 0.08, 0.14], shaftDark = [0.11, 0.105, 0.17];
      // The west rock the lift's shaft is cut into, its face ragged toward the chasm.
      cacheShared(rect, "door-hall:west-rock", rect => {
        for (let y = 0; y < 280; y += 2) {
          const edge = 186 + Math.round(Math.sin(y * 0.07) * 6 + hash(y >> 3, 61) * 10);
          rect(8, y, edge - 8, 2, rock, near);
          rect(edge - 2, y, 2, 2, NEAR, { ...near, nx: 0.6 });
        }
        rect(50, 0, 68, 280, shaftDark, near);
        rect(50, 0, 2, 280, NEAR, { ...near, nx: 0.6 });
        rect(116, 0, 2, 280, NEAR_DARK, near);
        // The shaft's lining: coursed stone, darker toward its back.
        for (let y = 6, row = 0; y < 280; y += 8, row++) {
          rect(52, y, 64, 1, NEAR_DARK, near);
          for (let bx = 52 + (row % 2) * 8; bx < 116; bx += 16) rect(bx, y - 7, 1, 7, NEAR_DARK, near);
        }
        for (let k = 0; k < 30; k++) {
          const x = 10 + Math.floor(hash(k, 62) * 170), y = Math.floor(hash(k, 63) * 270);
          if (x > 46 && x < 120) continue;
          rect(x, y, 3 + Math.floor(hash(k, 64) * 8), 1, NEAR, near);
        }
      });
      wallIvy(rect, 130, 190, 40, 9, []);
      // The ruined arcade wall behind the terrace, its lancets open on the abyss, its top broken.
      pierced(rect, 520, 884, 96, 280, [
        { x: 548, y: 132, w: 44, h: 124 },
        { x: 626, y: 116, w: 56, h: 140, mullion: true },
        { x: 716, y: 132, w: 44, h: 124 },
        { x: 800, y: 150, w: 40, h: 106, glow: [0.30, 0.28, 0.44], glowE: 0.1 },
      ], NEAR_DARK, near);
      for (let x = 520; x < 884; x += 6) {
        const h = Math.floor(hash(x, 65) * 18) + (hash(x, 66) > 0.7 ? 14 : 0);
        rect(x, 96 - h, 6, h, NEAR_DARK, near);
      }
      wallIvy(rect, 520, 700, 96, 10, []);
      wallCrack(rect, 700, 100, 60, 11);
      // The east rock beyond the facade.
      rect(1234, 0, 40, 280, rock, near);
      solids(rect, room, this.lips);
      // Under the bridge: two arches springing from the landing, the pier and the terrace.
      bridgeArch(rect, 192, 328, 296, 40);
      bridgeArch(rect, 376, 512, 296, 40);
      balustrade(rect, 196, 508, 280);
      balustrade(rect, 520, 796, 280);
      balustrade(rect, 120, 186, 280);
      // Hanging chains from the vault over the chasm, one festooned.
      for (const [x, top, bottom] of [[330, 20, 150], [520, 30, 110], [860, 30, 90]]) chain(rect, x, top, bottom);
      candleCluster(rect, 136, 280, tick, 50, 3);
      candleCluster(rect, 528, 280, tick, 51, 3);
      candleCluster(rect, 790, 280, tick, 52, 4);
      // A banner on the west rock, pinned under a bracket in the stone.
      rect(144, 54, 18, 3, IRON.base, { z: 0.24 });
      banner(rect, 148, 56, 10, 60, tick, 0.7);
      paintGreatDoor(rect, game, tick);
      return { near: at(1.25) };
    },
  },
};

export function paintHub({ batch, rect, game, lips, paintPlayer }) {
  const { room, player, tick, camera } = game;
  const spec = ROOMS[room.id];
  const camX = camera.x;
  // A layer at f scrolls at f × the camera: world x maps to x - camX × f on screen.
  const at = f => (x, y, w, h, c, m) => rect(x + camX * (1 - f), y, w, h, c, m);
  setDetailView(camX);
  sky(at(0), spec.sky);
  paintBackdrop(at, room, tick);
  // Lips under a pool's surface are drowned floor: no props, flora or frost on them.
  // Narrow stepping stones inside a pool keep their tops clear for landing.
  lips = lips.filter(l => !room.pools.some(p => l.x < p.x1 && l.x + l.w > p.x0 && (l.y > p.line || l.w < 40)));
  const ctx = { lips, lanterns: spec.lanterns };
  const { near } = spec.paint.call(ctx, { rect, at, room, tick, game });
  if (room.lift) liftShaft(rect, room.lift, game.rideOffset ?? 0, tick);
  paintRoof(rect, room, chainsOf(room, spec.lanterns));
  // Detail derived from the collision grid: cracks, moss, rubble, webs and crystal flora.
  cracksAndChips(rect, room);
  hangingMoss(rect, room);
  faceMoss(rect, room);
  rubble(rect, room);
  cobwebs(rect, room);
  crystalClumps(rect, room, lips, tick);
  frostCrust(rect, room, lips, tick);
  ctx.overlay?.();
  for (const a of room.arches) { const s = archState(game, a); trialArch(rect, a, tick, s); archChains(rect, a, s, tick, room.altars?.find(al => al.wing === a.wing)); }
  paintAltars(rect, game);
  for (const [i, a] of room.arches.entries()) {
    // An altar stands in place of the candles on its side.
    for (const [k, x] of [a.x - 32, a.x + 32].entries()) if (!room.altars?.some(al => Math.abs(al.x - x) < 18)) candleCluster(rect, x, a.feet, tick, 20 + k + i * 2, 3);
  }
  for (const n of room.npcs) station(rect, n, tick, Boolean(game.forging));
  const loss = player.state.gates.filter(Boolean).length;
  const speaker = game.talk || game.forging || game.ending ? null : speakerAt(room, player);
  for (const n of room.npcs) {
    // At the forging Cassian turns to the anvil, his hammer falling on each of its blows.
    const forging = game.forging && n.id === "cassian";
    drawNpc(rect, n, forging ? { tick: forgeHammerTick(game.forging.age), player: null, loss } : { tick, player: game.ending ? null : player, talking: game.talk?.npc === n, loss });
    if (n === speaker) drawTalkCue(rect, n, tick, player);
  }
  for (const d of room.doors) {
    const near = player.b.grounded && Math.abs(player.x - d.x) <= 10 && Math.abs(player.feet - d.feet) < 2;
    // The lift's cage is its door: only the Up cue, over the cage's roof lamp, and none while riding.
    if (d.mode === "lift") { if (!game.ride && !game.talk) chevron(rect, d, d.feet - 58, tick, near); continue; }
    // The Great Door is drawn by door-art.js; open, it wears only the cue.
    if (d.great) { if (game.doorOpened && !game.talk) chevron(rect, d, d.feet - 44, tick, near); continue; }
    door(rect, d, tick, near, { cueOnly: room.arches.some(a => Math.abs(a.x - d.x) < 4 && a.feet === d.feet) });
  }
  lanterns(rect, spec.lanterns, tick);
  splashRings(rect, game);
  paintForging(rect, game);
  floraOnLips(rect, room, lips, tick);
  motes(rect, 0, room.width, room.id === "undercroft" ? 40 : 20, 300, tick, 70, room.width);
  ash(rect, 0, room.width, -8, 360, game.reducedMotion ? 0 : tick, Math.round(room.width / 16), room.width + 7);
  batch.layer(0.15, 0);
  paintPlayer();
  // Riding, the cage's gate drops across the Vessel; in the Undercroft the quay closes over the cage.
  if (room.lift) {
    cageFront(rect, room.lift, game.rideOffset ?? 0, game.ride);
    if (room.id === "undercroft") wellMask(rect, room.lift, game.rideOffset ?? 0);
  }
  ctx.front?.();
  framing(rect, near, room);
  if (!ROOFS[room.id]) ceilingMasses(rect, room, spec.seed, 6, spec.crownSkip);
  // No hanging strands in the Undercroft, or in the Door hall, where they would cross the facade.
  foreFoliage(near, room, spec.seed, !ROOFS[room.id] && !room.greatDoor);
  return hubLighting(game, spec, camX);
}

// Lights in screen space, culled to the view and capped at 32 for the renderer.
export function hubLighting(game, spec = ROOMS[game.room.id], camX = game.camera.x) {
  const { tick, player, room } = game;
  const flicker = i => 0.9 + 0.1 * hash(i, Math.floor(tick / 4));
  const world = spec.lanterns.map((l, i) => {
    const p = lanternAt(l, tick);
    return { x: p.x, y: p.y + 5, radius: 150, color: WARM, intensity: 2.4 * flicker(i), shadow: true };
  });
  world.push(...spec.extraLights, ...(spec.lights?.(game, tick) ?? []), ...npcLights(room, tick), ...altarLights(game), ...forgingLights(game));
  for (const a of room.arches) world.push({ x: a.x, y: a.feet - 10, radius: 60, color: KEEPER_HUE[a.id], intensity: archState(game, a).open ? 1.6 : 1.0, shadow: false });
  for (const d of room.doors) if (d.mode === "walk") world.push({ x: d.x, y: d.feet - 18, radius: 60, color: PALE, intensity: 0.7, shadow: false });
  const lights = world
    .map(l => ({ ...l, x: l.x - camX }))
    .filter(l => l.x > -l.radius && l.x < 640 + l.radius)
    .slice(0, 31);
  lights.push(heroLight(player, camX));
  return { lights, ...spec.light, ...backdropBands(room.id, camX), water: waterFor(camX), time: tick / 60 };
}

export const HUB_ROOMS = Object.keys(ROOMS);
