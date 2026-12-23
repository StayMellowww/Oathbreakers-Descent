// Stone dressing for the hub's play layer and near walls, toward the anchor's carved, weathered
// masonry: recessed panels, statue niches, roundels and drain grates cut into big blocks, a string
// course under wide lips, corbels under every exposed underside, damp streaks, tile joints and
// scattered debris on floors; and on the big pierced walls, pilasters, blind arcading, niches with
// saints, damp under the windows and varied bricks. All of it is static and cached per room;
// doors, NPC stations, trial arches and the lift are kept clear.
import { ROOFS } from "./valley-sky.js";
import { archSpans, hash, STONE } from "./materials.js";
import { blocks } from "./ring-art.js";
import { cacheLayer, cacheShared } from "./hub-detail.js";

const DEEP = [0.07, 0.065, 0.12], STATUE = [0.34, 0.33, 0.46], STATUE_SHADE = [0.22, 0.21, 0.32];
const DAMP = [0.13, 0.12, 0.21], MOSS = [0.36, 0.31, 0.46], BONE = [0.62, 0.58, 0.68], LEAF = [0.26, 0.20, 0.30];
const IRON = [0.16, 0.15, 0.22], IVY = [0.17, 0.15, 0.24];
const mul = (c, k) => c.map(v => Math.min(1, v * k));

function clearings(room) {
  return [
    ...room.doors.map(d => [d.x, 22]), ...room.npcs.map(n => [n.x, 30]), ...room.arches.map(a => [a.x, 30]),
    ...(room.lift ? [[room.lift.x, 34]] : []), ...(room.keepClear ?? []),
  ];
}

// ---- Carved features --------------------------------------------------------------------------

function panel(rect, x, y, w, h, m, seed) {
  // A worn recess: filled one shade darker than the brick, a lit top edge, a dark foot, and a
  // quatrefoil or a weathered boss carved in it.
  rect(x, y, w, h, STONE.dark, m);
  rect(x, y, w, 1, STONE.lipShade, m);
  rect(x, y + h - 1, w, 1, DEEP, m);
  const cx = x + Math.floor(w / 2), cy = y + Math.floor(h / 2);
  if (hash(seed, 1) > 0.5) {
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) rect(cx + dx - 1, cy + dy - 1, 2, 2, STONE.light, m);
    rect(cx, cy, 1, 1, DEEP, m);
  } else {
    rect(cx - 2, cy - 1, 5, 3, STONE.light, m);
    rect(cx - 1, cy - 2, 3, 1, STONE.light, m);
    rect(cx + 1, cy, 2, 1, STONE.dark, m);
  }
}

function niche(rect, x, y, w, h, m, seed, tone = STONE) {
  archSpans(w + 2, h + 1).forEach((s, j) => { if (s) rect(x - 1 + s[0], y - 1 + j, s[1] - s[0], 1, tone.lipShade, m); });
  archSpans(w, h).forEach((s, j) => { if (s) rect(x + s[0], y + j, s[1] - s[0], 1, DEEP, m); });
  // A small robed saint, hooded, hands folded, on a plinth.
  const cx = x + Math.floor(w / 2), base = y + h - 2, sh = Math.min(h - 6, 18);
  rect(cx - 1, base - sh, 3, 3, STATUE, m);
  rect(cx - 2, base - sh + 2, 5, 3, STATUE, m);
  for (let j = 5; j < sh; j++) {
    const half = 2 + Math.floor((j - 5) / 5);
    rect(cx - half, base - sh + j, half * 2 + 1, 1, STATUE, m);
    rect(cx + half, base - sh + j, 1, 1, STATUE_SHADE, m);
  }
  if (hash(seed, 2) > 0.5) rect(cx - 1, base - sh + 7, 3, 1, STATUE_SHADE, m);
  rect(cx - 4, base, 9, 2, tone.light, m);
  rect(x - 2, y + h, w + 4, 2, tone.lip, { ...m, ny: -0.8 });
}

function roundel(rect, cx, cy, r, m) {
  for (let a = 0; a < 28; a++) {
    const t = a / 28 * Math.PI * 2, x = Math.round(cx + Math.cos(t) * r), y = Math.round(cy + Math.sin(t) * r);
    rect(x, y, 1, 1, Math.sin(t) > 0 ? STONE.lip : DEEP, m);
  }
  for (let a = 0; a < 6; a++) {
    const t = a / 6 * Math.PI * 2;
    rect(Math.round(cx + Math.cos(t) * r * 0.5), Math.round(cy + Math.sin(t) * r * 0.5), 1, 1, STONE.lipShade, m);
  }
  rect(cx - 1, cy - 1, 3, 3, STONE.lipShade, m);
}

function grate(rect, x, y, m) {
  rect(x - 1, y - 1, 12, 1, STONE.lipShade, m);
  rect(x, y, 10, 6, DEEP, m);
  for (const bx of [2, 5, 8]) rect(x + bx, y, 1, 6, IRON, m);
  rect(x - 1, y + 6, 12, 1, STONE.lip, m);
  rect(x + 4, y + 7, 1, 6 + Math.floor(hash(x, y) * 10), DAMP, m);
  rect(x + 1, y + 7, 2, 1, MOSS, m);
}

// ---- Floor and block dressing -------------------------------------------------------------------

export function dressSolids(rect, room, lips) {
  cacheLayer(rect, room, "dress", rect => drawDress(rect, room, lips));
}

function drawDress(rect, room, lips) {
  const m = { z: 0.199, o: 1 };
  const clear = clearings(room);
  const free = (x0, x1) => !clear.some(([cx, r]) => x1 > cx - r && x0 < cx + r);
  const cells = room.map.cells, cols = room.width / 8, rows = room.height / 8;
  const solid = (c, r) => c < 0 || c >= cols || r < 0 || r >= rows || cells.has(c + "," + r);
  for (const [i, b] of blocks(room).entries()) {
    // Skip blocks whose top is not open (inner fill): only exposed faces get carving.
    const open = !solid(b.x / 8, b.y / 8 - 1);
    if (b.w >= 48 && b.h >= 30) {
      if (open && b.w >= 64 && b.h >= 48) {
        // A sunken string course in shade (no lit top, so it never reads as a ledge).
        rect(b.x + 1, b.y + 24, b.w - 2, 1, DEEP, m);
        rect(b.x + 1, b.y + 25, b.w - 2, 1, STONE.dark, m);
      }
      for (let fx = b.x + 12 + Math.floor(hash(i, 1) * 24); fx < b.x + b.w - 28; fx += 70 + Math.floor(hash(i, fx) * 50)) {
        if (!free(fx - 4, fx + 28)) continue;
        const kind = hash(i, fx, 2), room8 = Math.min(b.h - 30, 30);
        const fy = b.y + 32 + Math.floor(hash(i, fx, 3) * Math.max(0, room8));
        if (fy + 18 > b.y + b.h - 2) continue;
        if (kind < 0.25) panel(rect, fx, fy, 12 + Math.floor(hash(i, fx, 4) * 14), 9 + Math.floor(hash(i, fx, 5) * 6), m, i * 31 + fx);
        else if (kind < 0.5) continue;
        else if (kind < 0.8) roundel(rect, fx + 8, fy + 8, 6, m);
        else grate(rect, fx, fy + 4, m);
      }
    }
    for (let x = b.x + 3; x < b.x + b.w - 3; x += 9 + Math.floor(hash(i, x, 7) * 22)) {
      if (hash(i, x, 8) < 0.5 || b.h < 12) continue;
      const l = 6 + Math.floor(hash(i, x, 9) ** 2 * Math.min(44, b.h - 8));
      rect(x, b.y + 4, 1, l, DAMP, m);
      if (l > 18) rect(x + 1, b.y + 6, 1, l - 10, DAMP, m);
    }
  }
  // Corbels under every exposed underside, every 32 px, as on the anchor's ledges.
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) {
    if (!solid(c, r) || solid(c, r + 1) || (c * 8) % 32 !== 16) continue;
    if (!solid(c - 1, r) || !solid(c + 1, r)) continue;
    const x = c * 8 + 4, y = (r + 1) * 8;
    if (ROOFS[room.id] && y <= ROOFS[room.id].depth) continue; // the roof has its own (valley-sky.js)
    if (room.id === "ring" && y >= 296) continue; // the Ring deck rests flush on its arcade
    rect(x - 4, y, 8, 2, STONE.base, m);
    rect(x - 3, y + 2, 6, 2, STONE.base, m);
    rect(x - 2, y + 4, 4, 2, STONE.base, m);
    rect(x - 1, y + 6, 2, 1, STONE.base, m);
    rect(x - 4, y, 1, 2, STONE.light, m);
    rect(x + 3, y, 1, 2, STONE.dark, m);
    rect(x + 2, y + 2, 1, 4, STONE.dark, m);
  }
  // Ivy sheets hanging over the face below a lip, every 150-200 px, away from doors and stations.
  for (const [i, lip] of lips.entries()) {
    for (let x = lip.x + 20 + Math.floor(hash(i, 50) * 60); x < lip.x + lip.w - 30; x += 150 + Math.floor(hash(i, x, 51) * 50)) {
      if (!free(x, x + 30) || solid(Math.floor(x / 8), lip.y / 8 - 1)) continue;
      const w = 14 + Math.floor(hash(i, x, 52) * 18), depthBelow = room.height - lip.y - 6;
      for (let k = 0; k < w; k += 1 + Math.floor(hash(i, x + k, 53) * 2)) {
        const env = Math.sin((k + 1) / (w + 1) * Math.PI), l = Math.min(depthBelow, Math.round(4 + env * (8 + hash(i, x + k, 54) * 26)));
        rect(x + k, lip.y + 3, 1, l, k % 3 ? LEAF : IVY, m);
        if (hash(i, x + k, 55) > 0.7) rect(x + k - 1, lip.y + 3 + Math.floor(l * 0.6), 3, 1, MOSS, m);
      }
    }
  }
  // Floors: tile joints along each lip, and scattered debris away from doors and stations.
  for (const [i, lip] of lips.entries()) {
    for (let x = lip.x + 8 + (i % 2) * 8; x < lip.x + lip.w - 4; x += 16) rect(x, lip.y, 1, 3, STONE.mortar, m);
    for (let x = lip.x + 6; x < lip.x + lip.w - 8; x += 16 + Math.floor(hash(i, x, 20) * 36)) {
      if (!free(x - 6, x + 10)) continue;
      const kind = hash(i, x, 21), dm = { z: 0.198 };
      if (kind < 0.35) {
        for (let k = 0; k < 4; k++) {
          const sx = x + Math.floor(hash(i, x, k + 22) * 9), sh = 1 + (k % 3 === 0 ? 1 : 0) + (k === 1 ? 1 : 0), sw = 2 + (k % 2);
          rect(sx, lip.y - sh, sw, sh, STONE.base, dm);
          rect(sx, lip.y - sh, sw, 1, STONE.lipShade, dm);
        }
      } else if (kind < 0.55) {
        rect(x, lip.y - 1, 5, 1, BONE, dm); rect(x - 1, lip.y - 2, 2, 2, BONE, dm); rect(x + 5, lip.y - 2, 2, 2, BONE, dm);
        if (kind > 0.48) { rect(x + 8, lip.y - 3, 3, 3, BONE, dm); rect(x + 9, lip.y - 2, 1, 1, DEEP, dm); }
      } else if (kind < 0.8) {
        for (let k = 0; k < 5; k++) rect(x + k * 2 + Math.floor(hash(i, x, k + 30) * 3), lip.y - 1 - (k % 2), 2, 1, k % 2 ? MOSS : LEAF, dm);
      } else {
        rect(x, lip.y - 3, 4, 3, STONE.base, dm); rect(x, lip.y - 3, 4, 1, STONE.light, dm); rect(x + 5, lip.y - 1, 2, 1, STONE.base, dm);
      }
    }
  }
}

// ---- Near walls ---------------------------------------------------------------------------------

// Relief on a big pierced wall at z 0.42: pilasters, a blind arcade band, saints in niches, damp
// under the windows, varied bricks and moss. Nothing is drawn into an opening.
export function wallRelief(rect, x0, x1, y0, y1, openings, color, seed) {
  cacheShared(rect, `relief:${x0}:${x1}:${y0}:${y1}:${seed}`, rect => {
    const m = { z: 0.415 };
    const light = mul(color, 1.35), dark = mul(color, 0.6), deep = mul(color, 0.42);
    const tone = { lipShade: light, light: mul(color, 1.5), lip: mul(color, 1.8) };
    const hits = (x, y, w, h) => openings.some(o => x < o.x + o.w + 3 && x + w > o.x - 3 && y < o.y + o.h + 3 && y + h > o.y - 3);
    const hitsColumn = (x, w) => openings.some(o => x < o.x + o.w + 4 && x + w > o.x - 4);
    // Varied bricks and moss.
    for (let y = y0 + 4; y < y1 - 4; y += 8) for (let x = x0 + ((y >> 3) % 2) * 9; x < x1 - 8; x += 18) {
      const v = hash(x, y, seed);
      if (v > 0.9 && !hits(x, y, 8, 3)) rect(x + 1, y, 7, 3, light, m);
      else if (v < 0.07 && !hits(x, y, 8, 3)) rect(x + 1, y + 1, 6, 3, deep, m);
      else if (v > 0.86 && v < 0.88 && !hits(x, y, 6, 2)) rect(x + 2, y + 1, 4, 2, MOSS, m);
    }
    // Pilasters with capitals and bases.
    for (let x = x0 + 24 + Math.floor(hash(seed, 1) * 30); x < x1 - 16; x += 84 + Math.floor(hash(seed, x) * 40)) {
      if (hitsColumn(x - 3, 12)) continue;
      rect(x, y0, 6, y1 - y0, mul(color, 1.18), m);
      rect(x, y0, 1, y1 - y0, light, { ...m, nx: -0.6 });
      rect(x + 5, y0, 1, y1 - y0, dark, { ...m, nx: 0.6 });
      for (let y = y0 + 40; y < y1 - 20; y += 60) { rect(x - 2, y, 10, 3, mul(color, 1.25), m); rect(x - 2, y + 3, 10, 1, dark, m); }
      rect(x - 2, y1 - 6, 10, 6, mul(color, 1.2), m);
      rect(x - 2, y1 - 6, 10, 1, light, m);
    }
    // Saints in niches in the clear bays, at mid height.
    for (let x = x0 + 40 + Math.floor(hash(seed, 2) * 40); x < x1 - 30; x += 120 + Math.floor(hash(seed, x, 3) * 60)) {
      const y = Math.round(y0 + (y1 - y0) * (0.4 + 0.2 * hash(seed, x, 4)));
      if (hits(x - 4, y - 2, 22, 40) || y + 36 > y1) continue;
      niche(rect, x, y, 14, 32, m, seed + x, tone);
    }
    // A blind arcade band low on the wall.
    const by = y1 - 46;
    for (let x = x0 + 6; x < x1 - 18; x += 18) {
      if (hits(x, by, 16, 26)) continue;
      archSpans(14, 24).forEach((s, j) => {
        if (!s) return;
        rect(x + s[0], by + j, 1, 1, light, m);
        rect(x + s[1] - 1, by + j, 1, 1, deep, m);
      });
      rect(x - 1, by + 24, 17, 1, light, m);
    }
    // Damp streaks under each opening's sill.
    for (const o of openings) {
      for (let k = 0; k < 4; k++) {
        const sx = o.x + 2 + Math.floor(hash(o.x, k, seed) * Math.max(1, o.w - 4)), l = 8 + Math.floor(hash(o.x, k, seed + 1) * 30);
        if (o.y + o.h + 2 + l < y1) rect(sx, o.y + o.h + 2, 1, l, deep, m);
      }
      rect(o.x - 2, o.y + o.h, o.w + 4, 2, light, m);
    }
  });
}

// ---- Stairs and shelves -------------------------------------------------------------------------

// Rubble ramps over every one-tile riser, along the same smoothed line the Vessel's drawn feet
// follow (TileMap.smoothGround): a lit rubble pile fills the inner corner, and the tread's outer
// corner is chamfered to broken stone, so a stair reads as a crumbling slope.
export function stairRubble(rect, room) {
  cacheLayer(rect, room, "stairs", rect => drawStairs(rect, room));
}

function drawStairs(rect, room) {
  const m = { z: 0.199, o: 1 }, cells = room.map.cells, cols = room.width / 8, rows = room.height / 8;
  const solid = (c, r) => c < 0 || c >= cols || r < 0 || r >= rows || cells.has(c + "," + r);
  for (let r = 1; r < rows - 1; r++) for (let c = 0; c < cols; c++) {
    if (!solid(c, r) || solid(c, r - 1)) continue;
    for (const d of [-1, 1]) {
      if (solid(c + d, r) || !solid(c + d, r + 1) || solid(c + d, r - 1)) continue;
      const R = d > 0 ? (c + 1) * 8 : c * 8, U = r * 8, L = U + 8;
      for (let k = 0; k < 16; k++) {
        const x = R - 8 + k, lower = d > 0 ? x >= R : x < R;
        const y = Math.round(room.map.smoothGround(x + 0.5, L));
        if (lower) {
          if (y >= L) continue;
          rect(x, y, 1, L - y, STONE.base, m);
          if (L - y > 2 && hash(c, r, k) > 0.5) rect(x, y + 1 + Math.floor(hash(c, r, k + 9) * (L - y - 1)), 1, 1, hash(c, k, 3) > 0.5 ? STONE.light : STONE.dark, m);
        } else if (y > U) {
          rect(x, U, 1, y - U, STONE.dark, m);
        }
        rect(x, y, 1, 1, STONE.lip, { ...m, ny: -0.85 });
        rect(x, y + 1, 1, 1, STONE.lipShade, m);
        if (hash(c, r, k + 30) > 0.8) rect(x, y - 1, 1, 1, STONE.light, m);
      }
      // A few loose stones resting on the ramp.
      for (let k = 0; k < 2; k++) {
        const x = R - 6 + Math.floor(hash(c, r, k + 40) * 12), y = Math.round(room.map.smoothGround(x + 0.5, L));
        rect(x, y - 2, 2 + k, 2, STONE.base, m);
        rect(x, y - 2, 2 + k, 1, STONE.lipShade, m);
      }
    }
  }
}

// Every shelf is held up, so no slab juts into the air unsupported: a stone bracket under each end
// that meets a solid wall, stepped corbels under any stretch that runs in front of a background
// wall (`walls`: [x0, x1, bottom] spans), and chains to the vault (or the top of the frame) from
// each end left in open air.
// Carry a hall wall that ends at `bottom` on down to whatever floor or stair is under it, so its foot
// is always hidden behind the stone. `edge` is the dark end trim, [x, w].
export function wallFoot(rect, room, x0, x1, bottom, color, edge, trim) {
  const m = { z: 0.42 }, cells = room.map.cells, seam = mul(color, 0.6);
  for (let c = Math.floor(x0 / 8); c * 8 < x1; c++) {
    let r = bottom / 8;
    while (r < room.height / 8 && !cells.has(c + "," + r)) r++;
    const y = r * 8 + 4, a = Math.max(x0, c * 8), b = Math.min(x1, c * 8 + 8);
    if (y <= bottom + 4) continue;
    rect(a, bottom, b - a, y - bottom, color, m);
    for (let s = bottom + 7; s < y; s += 8) { rect(a, s, b - a, 1, seam, { z: 0.415 }); if ((c + (s >> 3)) % 2) rect(a, s - 7, 1, 7, seam, { z: 0.415 }); }
    const e0 = Math.max(a, edge[0]), e1 = Math.min(b, edge[0] + edge[1]);
    if (e1 > e0) rect(e0, bottom, e1 - e0, y - bottom, trim, m);
  }
}

export function supportShelves(rect, room, chainFn, walls = []) {
  const cells = room.map.cells, solid = (c, r) => cells.has(c + "," + r);
  // A chain hangs from the vault, or from the underside of a shelf above it; it never crosses a
  // walkable lip it does not hold.
  const ceilingAbove = (x, y) => {
    const over = room.map.shelves.filter(o => !o.deck && o.y < y && x >= o.x && x < o.x + o.w).map(o => o.y + 10);
    for (let r = Math.floor(y / 8) - 1; r >= 0; r--) if (solid(Math.floor(x / 8), r)) return Math.max((r + 1) * 8, ...over);
    return Math.max(0, ...over);
  };
  const backed = (x, y) => walls.some(([x0, x1, bottom]) => x >= x0 - 12 && x <= x1 + 12 && y < bottom);
  // A slab reaching out past the wall behind it hangs by both ends, unless an end is deep in the wall.
  const juts = s => walls.length > 0 && !walls.some(([x0, x1]) => s.x >= x0 && s.x + s.w <= x1);
  const deepIn = x => walls.some(([x0, x1]) => x > x0 && x < x1 && Math.min(x - x0, x1 - x) > 0 && (x0 < 100 ? x1 - x : x - x0) > 40);
  const roof = ROOFS[room.id], hallTop = x => (roof && (x < roof.open[0] || x > roof.open[1]) ? roof.depth + 2 : 0);
  const m = { z: 0.2, o: 1 };
  for (const [i, s] of runs(room.map.shelves.filter(s => !s.timber && !s.deck)).entries()) {
    const row = s.y / 8, left = solid(s.x / 8 - 1, row), right = solid((s.x + s.w) / 8, row);
    const hung = juts(s) && !left && !right && !deepIn(s.x + 3) && !deepIn(s.x + s.w - 4);
    for (let cx = s.x + 10; cx < s.x + s.w - 6; cx += 20) {
      if (hung || !backed(cx, s.y)) continue;
      for (let j = 0; j < 4; j++) rect(cx - 6 + j, s.y + 10 + j * 3, 12 - j * 2, 3, j % 2 ? STONE.dark : STONE.base, m);
      rect(cx - 6, s.y + 10, 1, 3, STONE.lipShade, m);
    }
    for (const [wallSide, at] of [[left, -1], [right, 1]]) {
      const ex = at < 0 ? s.x + 3 : s.x + s.w - 4;
      if (wallSide) bracket(rect, at < 0 ? s.x : s.x + s.w, s.y + 10, at, i);
      else if (!backed(ex, s.y) || (juts(s) && !deepIn(ex))) chainFn(rect, ex, Math.max(hallTop(ex), ceilingAbove(ex, s.y)), s.y);
    }
  }
}

// Shelf cells merged into runs.
function runs(shelves) {
  const out = [];
  for (const s of [...shelves].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const last = out[out.length - 1];
    if (last && last.y === s.y && last.x + last.w === s.x) last.w += s.w;
    else out.push({ x: s.x, y: s.y, w: s.w });
  }
  return out;
}

function bracket(rect, wx, y, side, seed) {
  const m = { z: 0.2, o: 1 }, len = 26;
  for (let j = 0; j < len; j++) {
    const w = Math.max(2, Math.round(22 * (1 - j / len) ** 1.3));
    const x = side < 0 ? wx : wx - w;
    rect(x, y + j, w, 1, STONE.base, m);
    rect(side < 0 ? x + w - 1 : x, y + j, 1, 1, STONE.dark, m);
    if (j % 6 === 3) rect(x, y + j, w, 1, STONE.mortar, m);
  }
  rect(side < 0 ? wx : wx - 22, y, 22, 1, STONE.lipShade, m);
  if (hash(seed, 7) > 0.4) rect(side < 0 ? wx + 4 : wx - 6, y + 4, 2, 6 + Math.floor(hash(seed, 8) * 8), DAMP, m);
}
