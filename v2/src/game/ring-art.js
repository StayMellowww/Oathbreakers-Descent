// Reliquary Ring crossing, drawn in code against refs/locked/ring-crossing.png and the cathedral
// anchor: pale distance, layered indigo masonry, dark framing and warm lantern focal points.
// Layers, back to front: sky (z 1), far spires (0.9), mid arcade (0.66), near walls (0.42), water,
// play solids (0.2, occluding), props, the Vessel (0.15) and dark foreground framing (0.02).
// Returns the room's lighting record for the renderer.
import { LANTERN_RADIUS, RELICS } from "./armory.js";
import {
  arch, archSpans, banner, candle, chain, flora, hash, IRON, lantern, masonry, slab, spire, STONE,
} from "./materials.js";

const FAR = [0.34, 0.33, 0.52], MID = [0.25, 0.24, 0.40], NEAR = [0.15, 0.14, 0.25], NEAR_DARK = [0.10, 0.095, 0.17];
const FRAME = [0.035, 0.035, 0.06], WATER = [0.06, 0.07, 0.13];
const STATUE = [0.33, 0.37, 0.37], STATUE_DARK = [0.20, 0.23, 0.24];
const WARM = [1.0, 0.66, 0.32], TEAL = [0.30, 0.95, 0.88];
export const RING = { x: 300, y: 222, outer: 50, inner: 43, sockets: 7 };
// Socket glow for each sacrificed Relic, in RELICS order.
export const RELIC_GLOW = {
  censer: [1.0, 0.30, 0.12], wings: [0.92, 0.90, 0.82], chalice: [0.85, 0.22, 0.32], aegis: [0.50, 0.70, 1.0],
  crown: [1.0, 0.86, 0.40], veil: [0.70, 0.45, 1.0], lantern: [0.95, 0.50, 0.12],
};
// Lanterns: anchor (chain top or post base), body top, and sway phase. kind: chain | post.
const LANTERNS = [
  { x: 200, top: 0, at: 62, kind: "chain", phase: 0.3 },
  { x: 332, top: 0, at: 140, kind: "chain", phase: 1.9 },
  { x: 424, top: 0, at: 48, kind: "chain", phase: 3.1 },
  { x: 100, top: 168, at: 148, kind: "post", phase: 0 },
  { x: 110, top: 224, at: 202, kind: "post", phase: 0 },
  { x: 560, top: 128, at: 136, kind: "chain", phase: 4.4 },
];

function lanternPosition(l, tick) {
  if (l.kind === "post") return { x: l.x, y: l.at };
  const len = l.at - l.top;
  return { x: l.x + Math.round(Math.sin(tick * 0.021 + l.phase) * len * 0.012), y: l.at };
}

export function socketPosition(i) {
  const t = -Math.PI / 2 + i * Math.PI * 2 / RING.sockets;
  const r = (RING.outer + RING.inner) / 2;
  return { x: Math.round(RING.x + Math.cos(t) * r), y: Math.round(RING.y + Math.sin(t) * r) };
}

// A wall from x0..x1, y0..y1 with pointed-arch openings cut through it (only wall pixels are drawn).
function pierced(rect, x0, x1, y0, y1, openings, color, material) {
  const spans = openings.map(o => ({ ...o, rows: archSpans(o.w, o.h) }));
  for (let y = y0; y < y1; y++) {
    const holes = [];
    for (const o of spans) {
      const span = y >= o.y && y < o.y + o.h ? o.rows[y - o.y] : null;
      if (span) holes.push([o.x + span[0], o.x + span[1]]);
    }
    holes.sort((a, b) => a[0] - b[0]);
    let from = x0;
    for (const [l, r] of holes) {
      if (l > from) rect(from, y, l - from, 1, color, material);
      from = Math.max(from, r);
    }
    if (from < x1) rect(from, y, x1 - from, 1, color, material);
  }
  // Tracery: a mullion and a rim on each opening.
  for (const o of spans) {
    if (o.mullion) rect(o.x + Math.floor(o.w / 2) - 1, o.y + 6, 2, o.h - 6, color, material);
    if (o.transoms) for (let ty = o.y + 40; ty < o.y + o.h; ty += 30) rect(o.x, ty, o.w, 2, color, { ...material, z: 0.41 });
    if (o.glow) o.rows.forEach((span, j) => {
      if (span && span[1] - span[0] > 2) rect(o.x + span[0] + 1, o.y + j, span[1] - span[0] - 2, 1, o.glow, { ...material, e: o.glowE ?? 0.7 });
    });
  }
}

function sky(rect) {
  rect(0, 0, 640, 360, [0.42, 0.40, 0.62], { z: 1 });
}

function farLayer(rect) {
  const m = { z: 0.9 };
  rect(214, 168, 232, 140, FAR, m);
  spire(rect, 330, 176, 20, 70, FAR, m);
  spire(rect, 286, 182, 12, 52, FAR, m);
  spire(rect, 376, 182, 12, 52, FAR, m);
  spire(rect, 240, 198, 10, 38, FAR, m);
  spire(rect, 420, 198, 10, 40, FAR, m);
  spire(rect, 168, 214, 14, 70, FAR, m);
  spire(rect, 498, 178, 12, 84, FAR, m);
  spire(rect, 540, 210, 8, 50, FAR, m);
  // Rose window ring on the central mass, and flying buttresses.
  for (let a = 0; a < 48; a++) {
    const t = a / 48 * Math.PI * 2;
    rect(Math.round(330 + Math.cos(t) * 13), Math.round(196 + Math.sin(t) * 13), 1, 1, MID, m);
  }
  for (let i = 0; i < 26; i++) {
    rect(214 - i, 168 + i, 2, 1, FAR, m);
    rect(444 + i, 168 + i, 2, 1, FAR, m);
  }
}

// Second distance: a clerestory of lancets, flying buttresses and a faintly lit rose window that
// fill the pale centre without competing with the play layer.
function clerestory(rect) {
  const m = { z: 0.8 };
  for (let x = 204; x < 460; x += 22) arch(rect, x, 122, 12, 30, MID, m, 2, [0.40, 0.36, 0.58], { z: 0.8, e: 0.12 });
  for (let x = 204; x < 460; x += 22) rect(x - 2, 152, 16, 3, MID, m); // sill pieces, never a continuous ledge
  for (const [x0, dir] of [[196, -1], [466, 1]]) {
    for (let i = 0; i < 40; i++) rect(x0 + dir * i, 152 - Math.round(Math.sqrt(i) * 7), 2, 2, MID, m);
  }
  const cx = 330, cy = 92, r = 24;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > r + 0.5) continue;
    const t = Math.atan2(dy, dx);
    const spoke = Math.abs(Math.sin(t * 6)) < 0.18 && d > 5;
    const frame = d > r - 2.2 || Math.abs(d - 11) < 0.8 || spoke;
    rect(cx + dx, cy + dy, 1, 1, frame ? MID : [0.52, 0.42, 0.72], frame ? m : { z: 0.8, e: 0.22 });
  }
}

function midLayer(rect) {
  const m = { z: 0.66 };
  const bridge = { z: 0.8 }; // far enough back that its rail never reads as a walkable ledge
  spire(rect, 252, 236, 10, 58, MID, m);
  spire(rect, 408, 234, 10, 54, MID, m);
  // Arcade bridge with a balustrade.
  rect(176, 238, 300, 6, MID, bridge);
  for (let x = 178; x < 474; x += 6) rect(x, 231, 2, 7, MID, bridge);
  rect(176, 229, 300, 2, MID, bridge);
  for (let bay = 176; bay < 476; bay += 50) {
    rect(bay, 244, 8, 70, MID, bridge);
    archSpans(42, 18).forEach((span, j) => {
      if (!span) { rect(bay + 8, 244 + j, 42, 1, MID, bridge); return; }
      rect(bay + 8, 244 + j, span[0], 1, MID, bridge);
      rect(bay + 8 + span[1], 244 + j, 42 - span[1], 1, MID, bridge);
    });
  }
  rect(476, 244, 8, 70, MID, bridge);
}

function nearLayer(rect) {
  const m = { z: 0.42 };
  pierced(rect, 8, 156, 0, 224, [
    { x: 22, y: 34, w: 40, h: 108, mullion: true },
    { x: 84, y: 34, w: 40, h: 108, mullion: true },
  ], NEAR, m);
  rect(150, 0, 6, 224, NEAR_DARK, m);
  pierced(rect, 470, 632, 0, 224, [
    { x: 484, y: 50, w: 34, h: 100, mullion: true },
    { x: 556, y: 30, w: 44, h: 128, mullion: true, transoms: true, glow: [0.62, 0.34, 0.20], glowE: 0.14 },
  ], NEAR, m);
  rect(470, 0, 6, 224, NEAR_DARK, m);
  // Tops of the near walls break into crenellated parapets against the haze.
  for (let x = 8; x < 156; x += 12) rect(x, 0, 6, 4, NEAR_DARK, m);
  // Upper ceiling vault between the walls, mostly lost in the haze.
  for (let x = 156; x < 470; x += 2) {
    const sag = Math.round(10 + 8 * Math.sin((x - 156) / 314 * Math.PI));
    rect(x, 0, 2, 22 - sag, NEAR_DARK, m);
  }
}

function underDeck(rect, tick) {
  rect(0, 296, 640, 64, WATER, { z: 0.5 });
  for (let i = 0; i < 26; i++) {
    const x = Math.round(hash(i, 3) * 620), y = 316 + Math.floor(hash(i, 5) * 40);
    const w = 3 + Math.floor(hash(i, 7) * 10);
    const shift = Math.round(Math.sin(tick * 0.02 + i) * 2);
    rect(x + shift, y, w, 1, x > 300 && x < 460 ? TEAL : [0.22, 0.24, 0.40], { z: 0.5, e: x > 300 && x < 460 ? 0.25 : 0 });
  }
  const m = { z: 0.25 };
  for (let bay = 8; bay < 632; bay += 80) {
    rect(bay, 296, 12, 44, STONE.base, m);
    rect(bay, 296, 1, 44, STONE.dark, { ...m, nx: -0.6 });
    archSpans(68, 22).forEach((span, j) => {
      if (!span) { rect(bay + 12, 296 + j, 68, 1, STONE.dark, m); return; }
      rect(bay + 12, 296 + j, span[0], 1, STONE.dark, m);
      rect(bay + 12 + span[1], 296 + j, 68 - span[1], 1, STONE.dark, m);
    });
  }
}

// Merge vertically stacked tile runs into blocks so masonry courses line up.
function blocks(room) {
  const merged = [];
  const open = new Map();
  for (const t of [...room.drawSolids].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const key = `${t.x}|${t.w}`;
    const block = open.get(key);
    if (block && block.y + block.h === t.y) block.h += t.h;
    else { const b = { ...t }; merged.push(b); open.set(key, b); }
  }
  return merged;
}

function solids(rect, room, lips) {
  for (const [i, b] of blocks(room).entries()) masonry(rect, b, { lip: false, seed: i });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, STONE.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, STONE.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  for (const [i, shelf] of room.map.shelves.entries()) slab(rect, shelf, { seed: i });
}

function ring(rect, filled, tick) {
  const { x, y, outer, inner } = RING;
  const mid = (outer + inner) / 2, half = (outer - inner) / 2;
  const m = { z: 0.22, o: 1 };
  // Stand: two splayed legs and a plinth on the deck.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 30; j++) rect(x + side * (14 + j * 0.45) - 1, y + 28 + j, 3, 1, IRON.base, m);
  }
  rect(x - 16, 274, 32, 6, STONE.base, m);
  rect(x - 16, 274, 32, 1, STONE.lip, { ...m, ny: -0.85 });
  // Iron band with radial normals: outer half faces out, inner half faces in.
  for (let dy = -outer; dy <= outer; dy++) {
    let run = null;
    const flush = () => { if (run) rect(run.x, y + dy, run.w, 1, run.c, run.m); run = null; };
    for (let dx = -outer; dx <= outer; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > outer + 0.5 || d < inner - 0.5) { flush(); continue; }
      const k = Math.max(-1, Math.min(1, (d - mid) / half));
      const nx = Math.round(dx / d * k * 4) / 5, ny = Math.round(dy / d * k * 4) / 5;
      const c = Math.abs(k) > 0.75 ? IRON.dark : ny < -0.2 ? IRON.light : IRON.base;
      const key = `${c}|${nx}|${ny}`;
      if (run && run.key === key) run.w++;
      else { flush(); run = { x: x + dx, w: 1, c, m: { ...m, nx, ny }, key }; }
    }
    flush();
  }
  // Seven sockets: an iron collar each, glowing with the Relic sacrificed into it.
  RELICS.forEach((relic, i) => {
    const s = socketPosition(i);
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.4 && d >= 3.2) rect(s.x + dx, s.y + dy, 1, 1, d > 4.6 ? IRON.dark : IRON.light, { ...m, nx: dx / 8, ny: dy / 8 });
      else if (d < 3.2) {
        // Sacrificed: a saturated rim and a dimmer core keep each Relic's hue through bloom.
        // Empty: a black hollow with one cold catchlight.
        const lit = filled.has(relic.id), glow = RELIC_GLOW[relic.id];
        if (lit) {
          const pulse = d < 0.8 + 0.6 * (0.5 + 0.5 * Math.sin(tick * 0.05 + i));
          const c = d > 2 ? glow : pulse ? glow.map(v => Math.min(1, v * 0.6 + 0.4)) : glow.map(v => v * 0.55);
          rect(s.x + dx, s.y + dy, 1, 1, c, { z: 0.22, e: d > 2 ? 0.8 : 0.45 });
        } else {
          const catchlight = dx === -1 && dy === -1;
          rect(s.x + dx, s.y + dy, 1, 1, catchlight ? [0.50, 0.55, 0.72] : [0.02, 0.02, 0.04], { z: 0.22 });
        }
      }
    }
  });
}

// A faint veil shimmers inside the Ring, thicker with every Relic it holds.
function veil(rect, count, tick) {
  if (!count) return;
  const { x, y, inner } = RING;
  const phase = Math.floor(tick / 6);
  for (let dy = -inner + 3; dy < inner - 2; dy++) for (let dx = -inner + 3; dx < inner - 2; dx++) {
    if (Math.hypot(dx, dy) > inner - 3) continue;
    if (hash(dx + 64, dy + 64, phase + ((dx + dy) & 3)) > 0.006 * count) continue;
    rect(x + dx, y + dy, 1, 1, [0.70, 0.62, 0.95], { z: 0.23, e: 0.5 });
  }
  const sweep = Math.round(((tick * 0.6) % (inner * 4)) - inner * 2);
  for (let dy = -inner + 4; dy < inner - 3; dy += 2) {
    const dx = sweep + Math.round(dy * 0.3);
    if (Math.hypot(dx, dy) < inner - 3) rect(x + dx, y + dy, 1, 1, [0.80, 0.74, 1.0], { z: 0.23, e: 0.35 * count / 7 });
  }
}

function font(rect, tick) {
  const m = { z: 0.22 };
  rect(366, 266, 30, 2, TEAL, { ...m, e: 1 });
  rect(363, 268, 36, 2, STONE.lip, { ...m, ny: -0.85 });
  rect(365, 270, 32, 3, STONE.base, m);
  rect(368, 273, 26, 2, STONE.dark, m);
  rect(376, 275, 10, 3, STONE.base, m);
  rect(372, 278, 18, 2, STONE.lipShade, m);
  for (let i = 0; i < 9; i++) {
    const life = (tick * 0.35 + i * 17) % 40;
    const px = 368 + Math.floor(hash(i, 11) * 26) + Math.round(Math.sin((tick + i * 9) * 0.06));
    rect(px, 265 - life * 0.9, 1, 1, TEAL, { ...m, e: 1 - life / 50 });
  }
}

function statue(rect, x, base) {
  const m = { z: 0.24 };
  rect(x - 10, base - 10, 20, 10, STONE.base, m);
  rect(x - 10, base - 10, 20, 1, STONE.lip, { ...m, ny: -0.85 });
  rect(x - 5, base - 46, 10, 36, STATUE, m);
  rect(x - 6, base - 36, 12, 26, STATUE, m);
  rect(x + 3, base - 46, 3, 36, STATUE_DARK, { ...m, nx: 0.6 });
  rect(x - 4, base - 54, 8, 9, STATUE, { ...m, ny: -0.4 });
  rect(x - 2, base - 50, 4, 4, STATUE_DARK, m);
  rect(x - 9, base - 62, 1, 52, STATUE_DARK, m);
  rect(x - 10, base - 64, 3, 3, STATUE, m);
}

// Sealed upper doors: Vespera's perch at the end of the hanging walk, Roland's muster on the loft.
function upperDoors(rect) {
  const m = { z: 0.24 };
  arch(rect, 130, 76, 22, 36, STONE.lipShade, m, 2, [0.06, 0.05, 0.08], m);
  for (let y = 88; y < 112; y += 6) rect(134, y, 14, 1, IRON.base, m);
  rect(140, 92, 2, 3, [0.62, 0.50, 0.32], m);
  arch(rect, 602, 76, 22, 36, STONE.lipShade, m, 2, [0.06, 0.05, 0.08], m);
  for (let x = 606; x < 620; x += 4) rect(x, 84, 1, 28, IRON.base, m);
}

function doors(rect) {
  // West walk: a dark arched door on the terrace with a teal sill. East walk: a warm grille.
  arch(rect, 18, 186, 26, 38, STONE.lipShade, { z: 0.24 }, 2, [0.07, 0.06, 0.08], { z: 0.24 });
  rect(30, 196, 2, 28, IRON.base, { z: 0.24 });
  rect(18, 223, 26, 1, TEAL, { z: 0.24, e: 0.6 });
  arch(rect, 592, 184, 30, 40, STONE.lipShade, { z: 0.24 }, 2, [0.80, 0.42, 0.18], { z: 0.24, e: 0.45 });
  for (let gx = 597; gx < 618; gx += 4) rect(gx, 192, 1, 32, IRON.base, { z: 0.24 });
}

function foreground(rect) {
  const m = { z: 0.02 };
  rect(0, 0, 10, 360, FRAME, m);
  rect(10, 0, 3, 300, FRAME, m);
  rect(630, 0, 10, 360, FRAME, m);
  rect(627, 0, 3, 300, FRAME, m);
  // Undercroft pillars and hanging chains, and edge chains, as near-black framing.
  for (const x of [150, 470]) { rect(x, 300, 16, 60, FRAME, m); rect(x - 3, 300, 22, 4, FRAME, m); }
  for (const [x, top, bottom] of [[230, 296, 338], [404, 296, 330], [22, 0, 210], [618, 0, 230]]) {
    for (let y = top; y < bottom; y += 5) { rect(x - 1, y, 3, 3, FRAME, m); rect(x, y + 3, 1, 2, FRAME, m); }
  }
  for (let x = 0; x < 640; x += 4) {
    const h = 3 + Math.floor(hash(x, 21) * 6) + (hash(x, 22) > 0.85 ? 8 : 0);
    rect(x, 0, 4, h, FRAME, m);
  }
  for (const [x0, w] of [[0, 90], [550, 90]]) {
    for (let x = x0; x < x0 + w; x += 3) rect(x, 344 - Math.floor(hash(x, 31) * 10), 3, 20, FRAME, m);
  }
}

export function paintRing({ batch, rect, game, lips, paintPlayer }) {
  const { room, player, tick } = game;
  const filled = new Set(player.state.gates);
  sky(rect);
  farLayer(rect);
  clerestory(rect);
  midLayer(rect);
  nearLayer(rect);
  underDeck(rect, tick);
  solids(rect, room, lips);
  doors(rect);
  upperDoors(rect);
  ring(rect, filled, tick);
  veil(rect, filled.size, tick);
  font(rect, tick);
  statue(rect, 540, 224);
  banner(rect, 92, 0, 12, 70, tick, 0.5);
  banner(rect, 440, 0, 12, 76, tick, 2.2);
  banner(rect, 36, 175, 10, 44, tick, 1.1);
  banner(rect, 446, 185, 10, 34, tick, 3.3);
  chain(rect, 168, 0, 112);
  chain(rect, 274, 0, 112);
  banner(rect, 604, 50, 10, 64, tick, 4.0, { z: 0.4 });
  chain(rect, 62, 0, 120);
  chain(rect, 612, 0, 150, { z: 0.3 });
  for (const l of LANTERNS) {
    const p = lanternPosition(l, tick);
    if (l.kind === "chain") chain(rect, l.x, l.top, p.y - 2);
    else rect(l.x - 1, p.y + 10, 2, l.top - p.y - 10, IRON.base, { z: 0.22 });
    lantern(rect, p.x, p.y);
  }
  candle(rect, 526, 224, 5, tick, 1);
  candle(rect, 551, 224, 7, tick, 2);
  candle(rect, 557, 224, 4, tick, 3);
  candle(rect, 122, 224, 6, tick, 4);
  flora(rect, 8, 224, 112, tick, 1);
  flora(rect, 120, 280, 230, tick, 2);
  flora(rect, 498, 224, 90, tick, 3);
  flora(rect, 16, 168, 180, tick, 4);
  flora(rect, 402, 168, 90, tick, 7);
  flora(rect, 514, 112, 84, tick, 5);
  flora(rect, 160, 112, 110, tick, 6);
  batch.layer(0.15, 0);
  paintPlayer();
  foreground(rect);
  return lighting(game, filled);
}

export function lighting(game, filled = new Set(game.player.state.gates)) {
  const { tick, player } = game;
  const flicker = i => 0.9 + 0.1 * hash(i, Math.floor(tick / 4));
  const lights = LANTERNS.map((l, i) => {
    const p = lanternPosition(l, tick);
    return { x: p.x, y: p.y + 5, radius: 150, color: WARM, intensity: 2.4 * flicker(i), shadow: true };
  });
  lights.push({ x: 381, y: 262, radius: 100, color: TEAL, intensity: 1.8, shadow: true });
  lights.push({ x: 578, y: 120, radius: 110, color: [0.95, 0.55, 0.26], intensity: 0.6, shadow: false });
  lights.push({ x: 607, y: 206, radius: 80, color: WARM, intensity: 1.6, shadow: false });
  lights.push({ x: 541, y: 214, radius: 48, color: WARM, intensity: 1.2 * flicker(9), shadow: false });
  RELICS.forEach((relic, i) => {
    if (!filled.has(relic.id)) return;
    const s = socketPosition(i);
    lights.push({ x: s.x, y: s.y, radius: 44, color: RELIC_GLOW[relic.id], intensity: 1.4, shadow: false });
  });
  // The Lantern of Lust: a warm personal light while the Relic is worn.
  if (player.has("lantern")) {
    lights.push({ x: player.x + (player.b.facing ?? 1) * 4, y: player.feet - 9, radius: LANTERN_RADIUS, color: WARM, intensity: 2.4, shadow: false, personal: true });
  }
  return {
    lights,
    ambient: [0.15, 0.15, 0.26],
    fogTop: [0.36, 0.35, 0.56], fogBottom: [0.12, 0.12, 0.22], fogCentre: [0.74, 0.72, 0.92],
    fogFocus: [0.5, 0.36], fogStrength: 0.95,
    shaft: [0.94, 0.34, 15, 0.24],
    mist: 0.55, bloom: 0.9, bloomThreshold: 0.72,
  };
}

