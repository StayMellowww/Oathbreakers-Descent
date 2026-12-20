// Milestone 4.9e art for the Lust wing's rewards: the altar's heart sigil, Ignis's Remembrance (the
// Wick End), the red thread of her Lust unwound from her robe in the claim, and the Cinder-Thorn Scythe
// Cassian forges from it: off the anvil, in the Vessel's hands (vessel-rig.js draws the sweep from these
// parts) and its ring of fire. Drawn in code (AGENTS.md).
import { hash } from "./materials.js";

const OUT = [0.05, 0.03, 0.06], RED = [0.80, 0.24, 0.12], HOT = [1.0, 0.58, 0.26], WHITE = [1.0, 0.92, 0.74];
const EMBER = [0.88, 0.34, 0.14], AMBER = [1.0, 0.56, 0.20], GOLD = [1.0, 0.80, 0.40], SMOKE = [0.46, 0.43, 0.55];
export const LUST = [0.95, 0.40, 0.56], LUST_DEEP = [0.62, 0.13, 0.26], LUST_HOT = [1.0, 0.80, 0.84], WICK_GLOW = [1.0, 0.74, 0.44];
// The scythe: black thorn-wood, a dark blade with an ember edge that never goes out.
export const SCYTHE = { wood: [0.17, 0.12, 0.14], woodLit: [0.58, 0.46, 0.46], thorn: [0.80, 0.66, 0.60], bind: [0.66, 0.20, 0.24], iron: [0.36, 0.32, 0.44], ironLit: [0.78, 0.74, 0.88], edge: [1.0, 0.66, 0.30] };

// Lust's sigil: a heart with a flame's slit down it, as on the arch's keystone.
const HEART = [".###...###.", "#####.#####", "###########", "#####.#####", ".####.####.", "..###.###..", "...#####...", "....###....", ".....#....."];
export const heartCells = HEART.flatMap((row, j) => [...row].flatMap((c, i) => c === "#" ? [[i - 5, j]] : []));

// The Wick End: the stub of the last candle she held. Four hollows where her fingers closed on it, the wax
// run down one side, a bent black wick that still smokes. (x, y) is its middle. heat runs 0 to 1 on the anvil.
const WAX = { lit: [0.96, 0.92, 0.86], body: [0.74, 0.69, 0.68], dark: [0.46, 0.41, 0.49], hollow: [0.30, 0.24, 0.33] };
export const WICK_BODY = WAX.body;
const STUB = [[-3, 2], [-4, 3], [-4, 3], [-4, 2], [-4, 3], [-4, 3], [-4, 2], [-4, 3], [-4, 3], [-5, 4], [-5, 4]];
export function wickEnd(rect, x, y, { heat = 0, tick = 0, coal = 0.8, gone = 0, size = 1 } = {}) {
  const C = heat > 0.75 ? { lit: WHITE, body: HOT, dark: [0.92, 0.42, 0.18], hollow: RED } : heat > 0.35 ? { lit: HOT, body: RED, dark: [0.54, 0.15, 0.10], hollow: [0.30, 0.08, 0.08] } : WAX;
  const e = 0.1 + heat * 0.7, keep = (i, j) => !gone || hash(i + 20, j + 20, 5) >= gone, has = (i, j) => { i = Math.round(i / size); j = Math.round(j / size); const r = STUB[j + 3]; return Boolean(r) && i >= r[0] && i <= r[1]; };
  for (let j = -4; j <= 8; j++) for (let i = -6; i <= 5; i++) {
    if (!keep(i, j)) continue;
    if (!has(i, j)) { if (has(i - 1, j) || has(i + 1, j) || has(i, j - 1) || has(i, j + 1)) rect(x + i, y + j, 1, 1, OUT, { z: 0.1395 }); continue; }
    const finger = i > 0 && (j === 0 || j === 3), tear = i === -4 && j > -2, rim = j === -3 || i === STUB[j + 3][0];
    rect(x + i, y + j, 1, 1, finger ? C.hollow : rim || tear ? C.lit : i >= 2 ? C.dark : C.body, { z: 0.139, e: rim ? e + 0.25 : e });
  }
  if (gone > 0.5 || size < 1) return;
  // The wick, bent over, its tip a coal; then one thread of smoke.
  for (const [i, j] of [[-1, -4], [-1, -5], [0, -6], [1, -7]]) rect(x + i, y + j, 1, 1, [0.42, 0.30, 0.34], { z: 0.1388, e: 0.2 });
  rect(x + 1, y - 7, 2, 1, heat > 0.35 ? WHITE : AMBER, { z: 0.1385, e: 1.3 * Math.max(coal, heat) });
  if (heat < 0.35) for (let k = 0; k < 9; k++) rect(x + 2 + Math.round(Math.sin(tick * 0.07 + k * 0.7) * (0.6 + k * 0.22)), y - 9 - k * 2, 1, 2, SMOKE, { z: 0.1392, e: 0.3 * (1 - k / 9) * (1 - gone) });
}

// One thread of her Lust, from a to b: it runs out to the Vessel, hangs a moment, then its end leaves her
// robe and follows. `head` and `tail` are how far along each end has come (0 to 1). Drawn as level runs.
export function redThread(rect, a, b, head, tail, { sag = 0, wave = 0, phase = 0, e = 1, floor = Infinity } = {}) {
  if (head <= tail) return;
  const dx = b.x - a.x, dy = b.y - a.y, n = Math.max(2, Math.ceil(Math.hypot(dx, dy) * 1.1));
  const at = u => [Math.round(a.x + dx * u), Math.min(floor - 3, Math.round(a.y + dy * u + Math.sin(u * Math.PI) * (sag + Math.sin(u * 9 + phase) * wave)))];
  let run = null;
  const flush = () => { if (run) rect(run.x0, run.y, run.x1 - run.x0 + 1, 1, run.c, { z: 0.14, e: run.e }); run = null; };
  for (let i = Math.floor(tail * n); i <= head * n; i++) {
    const u = i / n, [x, y] = at(u), near = head - u < 0.10 && head < 1, c = near ? LUST_HOT : (i >> 3) % 3 === 0 ? LUST_DEEP : LUST, g = (near ? 1.3 : c === LUST ? 0.9 : 0.55) * e;
    if (run && run.y === y && run.c === c && x >= run.x0 - 1 && x <= run.x1 + 1) { run.x0 = Math.min(run.x0, x); run.x1 = Math.max(run.x1, x); continue; }
    flush(); run = { x0: x, x1: x, y, c, e: g };
  }
  flush();
  // Its leading end: a bead of light, and a loose curl where the other end comes away.
  if (head < 1) { const [x, y] = at(head); rect(x - 1, y - 1, 3, 3, LUST, { z: 0.1398, e: 1.0 * e }); rect(x, y, 1, 1, LUST_HOT, { z: 0.1396, e: 1.6 * e }); }
  if (tail > 0 && tail < 1) { const [x, y] = at(tail), s = Math.sign(dx) || 1; for (const [i, j] of [[-1, 1], [-2, 2], [-3, 1], [-2, 0]]) rect(x + s * i, y + j, 1, 1, LUST, { z: 0.14, e: 0.8 * e }); }
}

// The blade, as cells [u, v, colour, glow] round the haft's head: u back along the haft's line (0 at the
// full reach, negative toward the hand), a the angle ahead of it. A crescent, broad at its heel.
export const BLADE = 0.78;   // how far the point leads the haft, in radians
export function bladeCells(reach, { hot = false } = {}) {
  const out = [], K = hot ? { iron: HOT, ironLit: WHITE, edge: WHITE } : SCYTHE, n = Math.ceil(reach * BLADE * 1.6);
  for (let i = 0; i <= n; i++) {
    const k = i / n, wide = k < 0.12 ? 4.5 + k * 16 : 6.4 * Math.pow(1 - (k - 0.12) / 0.88, 0.75);
    // The inner side is the cutting edge, as a scythe's is.
    for (let r = 0; r <= wide; r += 0.6) out.push([reach - 0.5 - r - k * k * 2, k * BLADE, r + 0.6 > wide ? K.edge : r < 0.6 ? K.ironLit : K.iron, r + 0.6 > wide ? 1.2 : r < 0.6 ? 0.6 : 0.3]);
  }
  return out;
}
// Where along the haft a thorn stands, and on which side.
export const THORNS = [[6, 1], [10, -1], [14, 1], [18, -1]];

// The Cinder-Thorn Scythe upright, as it comes off the anvil: hot at first, then black wood with only its
// edge still burning.
export function cinderScythe(rect, x, y, spin, glow) {
  const hot = glow > 0.6, e = 0.2 + glow * 0.7, W = hot ? { wood: RED, lit: HOT, thorn: WHITE } : { wood: SCYTHE.wood, lit: SCYTHE.woodLit, thorn: SCYTHE.thorn };
  const at = (j, i = 0) => x + i + Math.round(Math.sin((j + 16) / 34 * Math.PI) * 1.6);
  for (let j = -16; j <= 18; j++) { rect(at(j), y + j, 1, 1, W.lit, { z: 0.138, e }); rect(at(j, 1), y + j, 1, 1, W.wood, { z: 0.138, e: e * 0.5 }); }
  for (const [j, s] of [[-8, 1], [-3, -1], [2, 1], [7, -1], [12, 1]]) { rect(at(j, s > 0 ? 2 : -1), y + j, 1, 1, W.thorn, { z: 0.138, e }); rect(at(j, s > 0 ? 3 : -2), y + j - 1, 1, 1, W.thorn, { z: 0.138, e }); }
  for (let j = -15; j < -11; j++) rect(at(j), y + j, 2, 1, hot ? WHITE : SCYTHE.bind, { z: 0.1378, e: e + 0.2 });
  // The blade, out and down from the head, its point hanging.
  for (let i = 0; i <= 22; i++) {
    const k = i / 22, top = y - 17 + Math.round(k * k * 11), deep = Math.max(1, Math.round(5 * Math.pow(1 - k, 0.7)));
    for (let d = 0; d < deep; d++) rect(x + 1 + i, top + d, 1, 1, d === deep - 1 ? (hot ? WHITE : SCYTHE.edge) : d === 0 ? (hot ? WHITE : SCYTHE.ironLit) : hot ? HOT : SCYTHE.iron, { z: 0.1376, e: d === deep - 1 ? 1.1 : d === 0 ? 0.5 + glow : 0.12 + glow });
  }
  for (let i = 0; i < 5; i++) { const t = (spin * 2 + i * 0.37) % 1; rect(x + 4 + i * 4, y - 12 + Math.round(t * 16), 1, 1, t < 0.5 ? AMBER : EMBER, { z: 0.1374, e: 1 - t }); }
}

// The ring of fire (the technique), lit on the floor before the Vessel: it burns three times, on the ticks
// it strikes, and lies low between. (x, y) its middle, 4 px over its floor; inner and r its hurt ring.
export const BURNS = [1, 13, 25];
export function fireRing(rect, e) {
  const x = Math.round(e.x), floor = Math.round(e.y) + 5, t = e.age, inner = Math.round(e.inner), r = Math.round(e.r);
  const since = t - BURNS.filter(b => b <= t).at(-1), k = since < 5 ? 1 - since * 0.12 : t >= 26 ? Math.max(0, 1 - (t - 25) / 12) : 0.42 + (since > 9 ? (since - 9) * 0.06 : 0);
  // It burns only on what is there: nothing inside masonry, and no foot standing on empty air.
  const under = px => e.ground ? e.ground[px - x + (e.ground.length >> 1)] : [floor, -Infinity], clear = (px, py) => { const c = under(px); return Boolean(c) && py >= c[1] && py < (c[0] ?? floor - 5 - Math.round(hash(px, 5) * 8)); };
  // Flames standing out from its bare middle, each its own length, the longest to its full reach.
  if (since < 5) {
    const seen = new Set();
    for (let a = 0; a <= 96; a++) {
      const th = a / 96 * Math.PI, c = Math.cos(th), s = Math.sin(th), n = 0.5 * hash(a >> 2, t >> 1, 3) + 0.5 * hash(a >> 1, 7), out = inner + (r - inner) * Math.min(1, (0.5 + 0.75 * n) * (1 - since * 0.07)), from = inner + since * 1.6;
      for (let q = from; q <= out; q += 0.7) {
        const px = Math.round(x + c * q), py = Math.round(e.y - s * q), key = `${px},${py}`; if (!clear(px, py) || seen.has(key)) continue; seen.add(key);
        const m = (q - from) / Math.max(1, out - from);
        rect(px, py, 1, 1, m < 0.28 ? GOLD : m < 0.66 ? AMBER : EMBER, { z: 0.141, e: (m < 0.28 ? 1.1 : 0.75) * (1 - since * 0.15) });
      }
    }
  }
  // Tongues of it along the floor, outside its bare middle.
  for (const s of [-1, 1]) for (let d = inner; d < r; d += 2) {
    const n = hash(d * s, (t + d * 3) >> 2), tall = Math.round((2 + 12 * Math.sin((d - inner + 2) / (r - inner + 4) * Math.PI)) * k * (0.3 + 1.0 * n)); if (tall < 1) continue;
    const px = s > 0 ? x + d : x - d - 1, g = under(px)?.[0], at = Math.round(g); if (!Number.isFinite(g) || under(px + 1)?.[0] !== g) continue;
    // Up a stair, no higher than the ring reaches.
    const h = Math.min(tall, at - Math.ceil(e.y - Math.sqrt(Math.max(0, e.r * e.r - d * d))), at - under(px)[1]); if (h < 1) continue;
    rect(px, at - h, 2, h, EMBER, { z: 0.1408, e: 0.7 }); rect(px, at - Math.ceil(h * 0.65), 2, Math.ceil(h * 0.65), AMBER, { z: 0.1406, e: 0.9 }); if (n > 0.55) rect(px + (d & 2 ? 1 : 0), at - Math.ceil(h * 0.35), 1, Math.ceil(h * 0.35), GOLD, { z: 0.1404, e: 1.1 });
  }
  // Scorched thorns where it took, and sparks going up.
  for (const d of [-r, -inner, inner, r]) if (clear(x + d, floor - 1)) rect(x + d, floor - 1, 1, 1, SCYTHE.thorn, { z: 0.1402, e: 0.3 * k });
  for (let i = 0; i < 7; i++) { const u = ((t * 0.04 + i * 0.29) % 1), px = x + Math.round((hash(i, 3) - 0.5) * 2 * r); const py = Math.round(floor - 9 - u * 19); if (k > 0.2 && clear(px, py)) rect(px, py, 1, 1, i % 2 ? GOLD : AMBER, { z: 0.1402, e: (1 - u) * k }); }
}
// Nothing under it to burn on: a pinch of cinders falling, and no fire.
export function witheredRing(rect, e) {
  const k = 1 - e.age / 26; if (k <= 0) return;
  for (let i = 0; i < 9; i++) rect(Math.round(e.x + (hash(i, 2) - 0.5) * 26), Math.round(e.y - 24 + e.age * (0.5 + hash(i, 4) * 0.7) + hash(i, 6) * 8), 1, 1, i % 3 ? EMBER : SMOKE, { z: 0.141, e: 0.8 * k });
}
