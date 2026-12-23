// The finale's grey shapes (5.4c): enough to read what each thing does, nothing to judge as art (5.8).
import { BEAT, FADE, THICK, beatAt } from "./ascent.js";
import { LANTERN_RADIUS } from "./armory.js";
import { hash } from "./materials.js";

const VOID = [0.03, 0.025, 0.06];
const FACE = { gather: [0.30, 0.29, 0.40], still: [0.30, 0.29, 0.40], light: [0.62, 0.52, 0.30], fade: [0.52, 0.30, 0.36], beat: [0.26, 0.42, 0.52] };
const LIP = { gather: [0.72, 0.70, 0.84], still: [0.72, 0.70, 0.84], light: [1.0, 0.88, 0.56], fade: [0.96, 0.62, 0.64], beat: [0.58, 0.88, 0.96] };
export const RELIC_TONE = { lantern: [1.0, 0.72, 0.36], wings: [0.96, 0.92, 0.98], veil: [0.66, 0.44, 1.0], aegis: [0.62, 0.72, 0.92], censer: [0.98, 0.42, 0.28], chalice: [0.86, 0.26, 0.40], crown: [1.0, 0.82, 0.34] };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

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
    const dx = warn ? (sky.age >> 1) % 2 : 0;
    rect(x + dx - 1, feet - 1, w + 2, THICK + 2, [0.05, 0.04, 0.09]); rect(x + dx, feet, w, THICK, mix(FACE[kind], [0.05, 0.04, 0.09], warn ? 0.6 : 0.35)); rect(x + dx, feet, w, 7, FACE[kind]); rect(x + dx, feet, w, 2, LIP[kind], { e: 0.25 });
    for (const ex of [x + dx, x + dx + w - 2]) rect(ex, feet + 2, 2, THICK - 3, mix(FACE[kind], LIP[kind], 0.45)); // its ends, to be held
  }
  for (const [id, x, feet] of sky.relics) if (!player.has(id)) {
    const y = feet - 20 + Math.round(Math.sin(game.tick / 18 + x) * 2), c = RELIC_TONE[id];
    rect(x - 1, y - 5, 2, 10, c); rect(x - 3, y - 3, 6, 6, c); rect(x - 5, y - 1, 10, 2, c); rect(x - 1, y - 1, 2, 2, [1, 1, 1]); rect(x - 7, feet - 1, 14, 1, c);
  }
  for (const c of sky.curtains) for (let y = c.y0; y < c.y1; y += 4) { const k = hash(y, sky.age >> 2); rect(c.x - 2, y, 4, 4, [0.92, 0.84, 1.0]); rect(c.x - 5 + k * 3, y, 2, 3, RELIC_TONE.veil); rect(c.x + 3 - k * 3, y + 1, 2, 3, RELIC_TONE.veil); }
}

export function paintSkyFront(rect, game, width, height) {
  const { room, camera, player } = game, sky = room.sky;
  for (const t of sky.blades) {
    rect(t.x - 12, t.y - 9, 8, 20, [0.20, 0.19, 0.28]); rect(t.x - 5, t.y - 3, 3, 6, [0.96, 0.5, 0.4]);
    for (const f of t.flying) { rect(f.x - 7, f.y - 1, 14, 3, f.dir === t.face ? [0.97, 0.70, 0.62] : [0.72, 0.84, 1.0]); rect(f.x + f.dir * 4 - 1, f.y - 3, 3, 7, [0.99, 0.94, 0.9]); }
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
