// The sky rooms' things: platforms and floors (stone-art.js), the shrine, the ways through, Relics, curtains and blades.
import { BEAT, BLADE, FADE, beatAt } from "./ascent.js";
import { LANTERN_RADIUS } from "./armory.js";
import { hash } from "./materials.js";
import { drawFloor, drawStone, floorsOf } from "./stone-art.js";

const VOID = [0.03, 0.025, 0.06];
const FACE = { gather: [0.30, 0.29, 0.40], still: [0.30, 0.29, 0.40], light: [0.62, 0.52, 0.30], fade: [0.52, 0.30, 0.36], beat: [0.26, 0.42, 0.52] };
const LIP = { gather: [0.72, 0.70, 0.84], still: [0.72, 0.70, 0.84], light: [1.0, 0.88, 0.56], fade: [0.96, 0.62, 0.64], beat: [0.58, 0.88, 0.96] };
export const RELIC_TONE = { lantern: [1.0, 0.72, 0.36], wings: [0.96, 0.92, 0.98], veil: [0.66, 0.44, 1.0], aegis: [0.62, 0.72, 0.92], censer: [0.98, 0.42, 0.28], chalice: [0.86, 0.26, 0.40], crown: [1.0, 0.82, 0.34] };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// The floors, then what stands on them: the shrine at the top, and the broken arches between the sky's rooms.
export function paintFloors(rect, game) {
  const { room, camera, tick } = game;
  const floors = floorsOf(room);
  // Where one floor roofs another, slim piers stand behind the Vessel to carry it.
  for (const f of floors) for (const g of floors) if (g !== f && g.y > f.y && g.y - f.y - f.h < 64 && g.x < f.x + f.w && g.x + g.w > f.x) {
    const top = f.y + f.h, n = Math.round(f.w / 54), high = g.y - top;
    for (let i = 0; i <= n; i++) { const x = Math.round(f.x + 8 + (f.w - 16) * i / n); rect(x - 4, top, 8, high, S[0], { z: 0.17 }); rect(x - 3, top, 6, high, S[1], { z: 0.169 }); rect(x - 2, top, 1, high, S[2], { z: 0.168 }); rect(x - 6, top, 12, 3, S[1], { z: 0.168 }); rect(x - 6, top + 2, 12, 1, S[2], { z: 0.167 }); rect(x - 6, g.y - 3, 12, 3, S[1], { z: 0.168 }); }
  }
  for (const f of floors) drawFloor(rect, f, camera);
  if (!room.sealed) for (const d of room.doors) arch(rect, d.x, d.feet, tick);
  if (room.rest) shrine(rect, room.rest.x, room.rest.feet, tick);
}
const S = [[0.05, 0.045, 0.09], [0.14, 0.135, 0.22], [0.25, 0.25, 0.37], [0.46, 0.47, 0.62], [0.78, 0.78, 0.92]], FLAME = [[0.86, 0.42, 0.20], [1.0, 0.74, 0.40], [1.0, 0.95, 0.80]];
function arch(rect, x, feet, tick) {
  // One lancet left standing of a doorway, with dawn-coloured light in it.
  const at = y => y < 14 ? Math.round(Math.sqrt(y * 7.4)) : 10; // half its width, from the point down
  for (let y = 0; y < 46; y++) { const r = at(y), Y = feet - 46 + y, k = y / 46, beat = 0.9 + Math.sin(tick / 26 + y / 9) * 0.1;
    if (y > 2) rect(x - r, Y, r * 2, 1, mix([0.24, 0.18, 0.40], [0.98, 0.80, 0.58], k * 0.8 * beat), { z: 0.166, e: 0.1 + k * 0.22 });
    const w = y < 5 && y % 2 ? 4 : 5; rect(x - r - w, Y, w, 1, y % 9 === 8 ? S[0] : S[2], { z: 0.164 }); rect(x - r - 1, Y, 1, 1, S[4], { z: 0.163, e: 0.05 }); rect(x - r - w, Y, 1, 1, S[0], { z: 0.163 });
    if (y > 7 || y % 3) { rect(x + r, Y, w, 1, y % 9 === 4 ? S[0] : S[1], { z: 0.164 }); rect(x + r + w - 1, Y, 1, 1, S[0], { z: 0.163 }); } }
  rect(x - 2, feet - 51, 4, 6, S[3], { z: 0.162 }); rect(x - 1, feet - 55, 2, 5, S[4], { z: 0.162, e: 0.06 });
  for (const s of [-1, 1]) { rect(x + s * 13 - 4, feet - 4, 8, 4, S[2], { z: 0.162 }); rect(x + s * 13 - 4, feet - 4, 8, 1, S[4], { z: 0.161 }); rect(x + s * 13 - 3, feet - 27, 6, 2, S[3], { z: 0.162 }); }
  for (let i = 0; i < 6; i++) { const u = (tick / 150 + hash(i, x)) % 1; rect(Math.round(x + (hash(i, 3) - 0.5) * 16 + Math.sin(u * 6 + i) * 2), Math.round(feet - 3 - u * 32), 1, 1, FLAME[2], { z: 0.16, e: 0.4 * (1 - u) }); }
}
function shrine(rect, x, feet, tick) {
  // The oath's sword in its plinth under the broken halo, with candles: a place to rest, as below.
  const z = 0.162; for (const [w, h, y, c] of [[34, 3, 3, 2], [28, 3, 6, 1], [20, 9, 15, 2], [24, 3, 18, 3]]) { rect(x - w / 2, feet - y, w, h, S[c], { z }); rect(x - w / 2, feet - y, w, 1, S[Math.min(4, c + 1)], { z: z - 0.001 }); rect(x + w / 2 - 2, feet - y + 1, 2, h - 1, S[0], { z: z - 0.001 }); }
  rect(x - 4, feet - 14, 8, 7, S[0], { z: 0.16 }); rect(x - 1, feet - 13, 2, 5, FLAME[1], { z: 0.159, e: 0.5 });
  rect(x - 1, feet - 42, 2, 24, S[4], { z: 0.16, e: 0.12 }); rect(x, feet - 42, 1, 24, S[3], { z: 0.159 }); rect(x - 5, feet - 37, 10, 2, S[4], { z: 0.159, e: 0.1 }); rect(x - 1, feet - 45, 2, 3, [0.90, 0.78, 0.46], { z: 0.159, e: 0.15 });
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; if (a > 5.1 && a < 5.8) continue; rect(Math.round(x + Math.cos(a) * 11), Math.round(feet - 36 + Math.sin(a) * 11), 1, 1, [0.94, 0.84, 0.56], { z: 0.161, e: 0.35 }); if (i % 5 === 0) rect(Math.round(x + Math.cos(a) * 13), Math.round(feet - 36 + Math.sin(a) * 13), 1, 1, [0.94, 0.84, 0.56], { z: 0.161, e: 0.25 }); }
  for (const [dx, h] of [[-15, 7], [-11, 4], [12, 5], [16, 8]]) { const f = Math.sin(tick / 7 + dx) > 0 ? 1 : 0; rect(x + dx - 1, feet - 3 - h, 3, h, [0.86, 0.80, 0.68], { z: 0.159 }); rect(x + dx + 1, feet - 3 - h, 1, h, [0.56, 0.48, 0.44], { z: 0.158 }); rect(x + dx - 1, feet - 6 - h, 2, 3, FLAME[1], { z: 0.158, e: 0.6 }); rect(x + dx - 1 + f, feet - 8 - h, 1, 2, FLAME[0], { z: 0.158, e: 0.5 }); }
}

export function paintStones(rect, game) {
  const { room, player } = game, sky = room.sky;
  for (const s of sky.stones) {
    const { x, feet, w, kind } = s;
    if (feet > sky.line) continue;
    if (s.shelf.absent) {
      // Not there: its ends and a few motes, drawing together as it takes shape.
      const near = kind === "light" ? s.form > 0 : true; if (!near) continue;
      const gone = kind === "beat" ? Math.max(0, (BEAT.period - beatAt(sky, s)) / (BEAT.period - BEAT.there)) : 1 - s.form;
      for (let i = 0; i < 10; i++) { const px = x + hash(i, x) * w, d = (6 + hash(i, feet) * 22) * gone; rect(px + Math.sin(i * 2.4) * d, feet + Math.cos(i * 1.7) * d, 2, 1, LIP[kind]); }
      if (kind === "beat" || s.form > 0) for (let k = 0; k < w; k += 8) rect(x + k, feet, 3, 1, LIP[kind]);
      continue;
    }
    // About to go: it shakes and thins.
    const left = kind === "fade" && s.stood ? FADE.stand - s.stood : kind === "beat" ? BEAT.there - beatAt(sky, s) : 999, warn = left < (kind === "fade" ? FADE.warn : BEAT.warn);
    drawStone(rect, s, { shake: warn ? (sky.age >> 1) % 2 : 0, fail: warn ? 1 : 0, tick: sky.age });
  }
  for (const [id, x, feet] of sky.relics) if (!player.has(id)) {
    const y = feet - 20 + Math.round(Math.sin(game.tick / 18 + x) * 2), c = RELIC_TONE[id];
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2 + game.tick / 160; if (k % 5) rect(Math.round(x + Math.cos(a) * 10), Math.round(y + Math.sin(a) * 10), 1, 1, c, { e: 0.35 }); else rect(Math.round(x + Math.cos(a) * 12), Math.round(y + Math.sin(a) * 12), 2, 2, [1, 0.95, 0.85], { e: 0.4 }); }
    for (const [r, h, k] of [[1, 14, 0], [2, 10, 0.1], [3, 8, 0.2], [4, 5, 0.3], [5, 2, 0.45]]) rect(x - r, y - h / 2, r * 2, h, mix(c, VOID, k), { z: 0.15 + r * 0.0005, e: 0.3 }); rect(x - 1, y - 4, 1, 5, [1, 1, 1], { z: 0.149, e: 0.7 });
    for (const [r, h] of [[9, 2], [6, 4]]) { rect(x - r, feet - h, r * 2, 2, S[2]); rect(x - r, feet - h, r * 2, 1, S[4]); } for (let k = 0; k < 4; k++) { const u = (game.tick / 90 + k / 4) % 1; rect(Math.round(x + (hash(k, x) - 0.5) * 10), Math.round(feet - 4 - u * 26), 1, 1, c, { e: 0.5 * (1 - u) }); }
  }
  for (const c of sky.curtains) for (let y = c.y0; y < c.y1; y += 4) { const k = hash(y, sky.age >> 2); rect(c.x - 2, y, 4, 4, [0.92, 0.84, 1.0]); rect(c.x - 5 + k * 3, y, 2, 3, RELIC_TONE.veil); rect(c.x + 3 - k * 3, y + 1, 2, 3, RELIC_TONE.veil); }
}

// What walks the last stand: a small black shape of a Sin, stooped, its fire the only colour in it. It fills its box.
const FIRES = [[0.89, 0.39, 0.24], [0.90, 0.72, 0.31]];
export function paintShade(rect, a, tick) {
  const { x, y, w, h } = a.box, fire = FIRES[a.id?.endsWith("2") ? 1 : 0], gone = a.alive ? 0 : 1 - Math.max(0, Math.min(1, a.dying / 24)), body = a.flash > 0 ? [0.92, 0.90, 1.0] : VOID, step = Math.sin(a.x * 0.45);
  for (let r = 0; r < h; r++) {
    const u = r / h, half = u < 0.42 ? 2.6 + Math.sqrt(u / 0.42) * 3.4 : 5.4 + (u - 0.42) * 2.8, lean = Math.round((1 - u) * 1.6 * a.face), cx = x + w / 2 + lean;
    if (hash(r, a.x >> 2, 5) < gone) continue;
    const rag = r > h - 5 ? Math.round(hash(r, 3) * 2) : 0, x0 = Math.round(cx - half) + rag, n = Math.round(half * 2) - rag;
    rect(x0 - 1, y + r, n + 2, 1, a.flash > 0 ? body : [0.36, 0.31, 0.52], { e: 0.06 }); rect(x0, y + r, n, 1, body);
  }
  if (!a.alive) return;
  const head = x + w / 2 + a.face * 2; rect(Math.round(head - 1 + a.face), y + 5, 1, 2, [1, 0.97, 0.9], { e: 0.7 }); rect(Math.round(head + 1 + a.face), y + 5, 1, 2, [1, 0.97, 0.9], { e: 0.7 });
  rect(Math.round(x + w / 2 - 1), y + 11, 2, 3, fire, { e: 0.6 }); rect(Math.round(x + w / 2), y + 12, 1, 1, [1, 0.95, 0.8], { e: 0.8 });
  rect(Math.round(x + 3 + step * 2), y + h - 2, 3, 2, [0.16, 0.14, 0.26]); rect(Math.round(x + w - 6 - step * 2), y + h - 2, 3, 2, [0.16, 0.14, 0.26]);
  for (let i = 0; i < 5; i++) { const u = (tick / 34 + hash(i, 7)) % 1; rect(Math.round(x + w / 2 + (hash(i, 9) - 0.5) * 9 - a.face * u * 5), Math.round(y + 3 - u * 11), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, i % 2 ? fire : VOID, { e: i % 2 ? 0.4 * (1 - u) : 0 }); }
}

export function paintSkyFront(rect, game, width, height) {
  const { room, camera, player } = game, sky = room.sky;
  for (const t of sky.blades) {
    // A carved face in the wall with the blades in its mouth, which warms before each one.
    const f = t.face, X = d => f > 0 ? t.x - 13 + d : t.x + 13 - d, box = (d, y, w, h, c, m) => rect(f > 0 ? X(d) : X(d) - w, t.y + y, w, h, c, m), near = Math.max(0, (sky.age % BLADE.every) / BLADE.every - 0.72) / 0.28;
    box(0, -10, 9, 21, S[0]); box(0, -9, 8, 19, S[2]); box(1, -10, 6, 2, S[3]); box(5, -7, 5, 3, S[3]); box(6, -4, 3, 1, S[0]); box(7, -4, 1, 1, [1, 0.6, 0.4], { e: 0.3 + near * 0.6 }); box(7, -3, 4, 2, S[3]); box(3, -1, 7, 5, S[0]); box(5, 0, 5, 3, mix([0.22, 0.06, 0.08], [1, 0.62, 0.36], near), { e: near * 0.7 }); box(4, 4, 7, 2, S[3]); box(2, 6, 6, 4, S[2]); for (const k of [4, 6, 8]) box(k, -1, 1, 1, S[4]);
    for (const b of t.flying) {
      // A short sword, point first; once struck back it burns pale and flies the other way.
      const back = b.dir !== f, u = b.dir, at = (d, y, w, h, c, m) => rect(u > 0 ? b.x + d : b.x - d - w, b.y + y, w, h, c, m), edge = back ? [0.72, 0.88, 1.0] : [0.98, 0.94, 0.92], glow = back ? [0.36, 0.58, 1.0] : [0.92, 0.36, 0.26];
      for (let i = 0; i < 4; i++) at(-14 - i * 5, i % 2 ? 0 : -1, 5, 2 - (i >> 1), mix(glow, VOID, i * 0.2), { e: 0.4 - i * 0.09 });
      at(-8, -3, 16, 6, VOID); at(-3, -2, 10, 4, mix(edge, glow, 0.35), { e: 0.15 }); at(-3, -1, 12, 2, edge, { e: 0.45 }); at(-3, 1, 9, 1, S[3]); at(-5, -5, 2, 10, [0.92, 0.76, 0.40], { e: 0.1 }); at(-9, -1, 4, 2, [0.42, 0.28, 0.24]); at(-11, -2, 2, 4, [0.92, 0.76, 0.40]);
    }
  }
  // A Relic coming home: a ring closing on the Vessel.
  const r = game.returned, age = r ? game.tick - r.tick : 99;
  if (r && age < 40) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, d = 44 * (1 - age / 40); rect(player.x + Math.cos(a) * d, player.centerY + Math.sin(a) * d, 2, 2, RELIC_TONE[r.id]); }
  // The void: black cloud, heaped, lit only along its top. Its top is where a fall ends.
  if (sky.line < camera.y + height + 24) {
    const y = sky.line, air = game.skyTone ?? [0.4, 0.32, 0.5], deep = [[0.42, 0.10], [0.26, 0.05], [0, 0]];
    for (const [n, [k, e]] of deep.entries()) for (let x = -(((camera.x % 4) + 4) % 4); x < width; x += 4) {
      const X = Math.round(camera.x + x), s = X + sky.age * (0.10 + n * 0.05) * (n % 2 ? -1 : 1), puff = (len, at) => { const u = ((s / len + at) % 1 + 1) % 1 * 2 - 1; return Math.sqrt(1 - u * u); };
      const top = Math.round(y - 13 + n * 6 - 7 * puff(46 - n * 9, n * 0.37) - 4 * puff(23, n * 0.61) + Math.sin(sky.age / 40 + X / 60) * 1.5), c = mix(VOID, air, k * 0.55);
      rect(X, top, 4, 2, mix(VOID, air, k + 0.12), { z: 0.06, e }); rect(X, top + 2, 4, n === 2 ? camera.y + height - top + 4 : 24, c, { z: 0.06 });
    }
  }
}
// The Lantern's reach, so the player sees why some stones come and go.
export function paintLanternReach(rect, game) {
  const { player, room } = game;
  if (!player.has("lantern") || !room.sky.stones.some(s => s.kind === "light" && Math.hypot(s.x - player.x, s.feet - player.centerY) < 260)) return;
  for (let i = 0; i < 48; i += 2) { const a = i / 48 * Math.PI * 2 + game.tick / 400; rect(player.x + Math.cos(a) * LANTERN_RADIUS, player.centerY + Math.sin(a) * LANTERN_RADIUS, 1, 1, RELIC_TONE.lantern); }
}
