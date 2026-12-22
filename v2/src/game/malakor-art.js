// Malakor drawn in code: his second look (4.11), the owner's mix of three (docs/reviews/m04-keeper-malakor.md):
// slate plate under a blood-red hood, one square hammer, a chain of real links, and from half his strength the
// furnace his burst chestplate leaves open. malakor-sculpt.js models him; here is what each beat of the fight
// (malakor.js) does with him, the sparks he throws, and the marks and fire in the arena, which are 3.6's.
import { hash } from "./materials.js";
import { ARENA, M } from "./malakor.js";
import { clamp, mix } from "./keeper-clay.js";
import { CLAY, EYES, LIT, PALETTE, SHINE, sculpt } from "./malakor-sculpt.js";

const AMBER = [1.0, 0.60, 0.20], HOT = [1.0, 0.86, 0.60], WHITE = [1.0, 0.96, 0.90], SLAG = [0.62, 0.26, 0.07], BLOCK = [0.14, 0.14, 0.18], BLOCK_LIT = [0.52, 0.50, 0.62], LINKS = [0.42, 0.41, 0.52];
const { PI, round, sin, cos, min, max, abs } = Math;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const to = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const quick = (a, n) => (a.phase === 2 ? round(n * 2 / 3) : n);
const last = (t, end, n) => ease((t - (end - n)) / n);   // 0, then up to 1 over the last n ticks of a recovery

// ---- Poses ------------------------------------------------------------------------------------------
// At rest the hammer's head stands on the floor before him and the chain drags behind.
const HIP = 38, REST = { lead: [15, 33], trail: [-13, 29] }, AT_REST = [0.72, 30], OVER = { lead: [7, 79], trail: [-9, 85] };
const drag = h => [h, [h[0] - 4, h[1] * 0.45], [h[0] - 9, 3], [-34, 2], [-48, 2]], coil = h => [h, [h[0] - 1, 4], [-10, 2], [-26, 4], [-38, 2]];
const pile = (h, s) => [h, [s * 22, 3], [s * 36, 2], [s * 26, 5], [s * 42, 2]];
const paths = (a, b, k) => a.map((q, i) => to(q, b[i], k));

export function malakorPose(a, tick) {
  const s = a.state, t = a.timer, breath = sin(tick * 0.05) > 0 ? 1 : 0;
  const p = { hip: HIP, lean: 0.03, bow: 0.05, lead: [REST.lead[0], REST.lead[1] + breath], trail: [REST.trail[0], REST.trail[1] + breath], twist: 0, look: 1, feet: [8, -7], lift: [0, 0], kneel: false, ram: false, over: false, open: a.phase === 2 || a.cold && a.spent ? 1 : 0, sway: round(sin(tick * 0.06) * 2) / 2, brand: "hip", glow: 0, hot: 0, chainZ: 18, loop: null };
  let ang = AT_REST[0], grip = AT_REST[1], hold = null, low, flat = false, z, haft, links = null, dim = false;
  const rest = { lead: p.lead, trail: p.trail };
  // Back to standing over the end of a recovery.
  const recover = g => { p.hip = mix(p.hip, HIP, g); p.lean = mix(p.lean, 0.03, g); p.bow = mix(p.bow, 0.05, g); p.lead = to(p.lead, rest.lead, g); p.trail = to(p.trail, rest.trail, g); ang = mix(ang, AT_REST[0], g); grip = mix(grip, AT_REST[1], g); p.feet = to(p.feet, [8, -7], g); };
  const over = k => { p.lead = to(rest.lead, OVER.lead, k); p.trail = to(rest.trail, OVER.trail, k); ang = mix(AT_REST[0], -2.5, k); grip = mix(AT_REST[1], 38, k); p.over = k > 0.45; if (p.over) haft = z = -9; };
  const down = k => { p.hip = mix(HIP, 24, k); p.kneel = k > 0.5; };
  switch (s) {
    case "ready": if (a.walked) { const k = sin(a.x * 0.25); p.feet = [8 + k * 6, -7 - k * 6]; p.lift = [max(0, k) * 3, max(0, -k) * 3]; p.hip = HIP - 1 + abs(k); } break;
    case "dormant": case "reveal": {
      // On one knee at his work: the hammer comes down on the block on the anvil cue, every 48 ticks.
      const R = M.reveal, c = s === "dormant" ? t % 48 : 0, up = c < 6 ? 0 : c < 38 ? ease((c - 6) / 32) : 1 - ((c - 38) / 10) ** 2, k = s === "reveal" ? ease((t - R.stop) / (R.rise - R.stop)) : 0;
      if (k >= 1) { const g = ease((t - R.turn) / 14); p.lean = mix(0.03, -0.06, g); p.bow = mix(0.05, -0.1, g); break; }
      down(1 - k); p.lean = mix(0.38, 0.03, k); p.bow = mix(0.15, 0.05, k);
      p.lead = to(to([13, 32], [33, 51], up), rest.lead, k); p.trail = to([-6, 16], rest.trail, k); ang = mix(mix(0.6, -1.25, up), AT_REST[0], k); grip = mix(20, AT_REST[1], k); low = mix(22, 14, k); links = paths(coil(p.trail), drag(p.trail), k); break;
    }
    case "turn": p.feet = [5, -5]; break;
    case "sweepTell": {   // the chain swung up and round over him, going white
      const second = a.chainSecond, k = ease(t / (second ? 8 : 14)); p.lean = mix(0.03, second ? 0.1 : -0.22, k); p.feet = to([8, -7], [12, -10], k);
      p.trail = to(second ? [20, 38] : rest.trail, second ? [4, 92] : [-30, 86], k); p.lead = to(rest.lead, [20, 38], k); ang = mix(AT_REST[0], 0.75, k); p.glow = t / (second ? M.sweep.retell : M.sweep.tell); p.hot = round(p.glow * 5) / 5;
      const [x, h] = p.trail, c = second ? 13 : -13; links = second ? [[x, h], [x + 6, h - 30], [32, 20], [30, 2], [46, 2]] : [[x, h], [x - 9, h - 40], [x - 12, 18], [-44, 2], [-58, 2]]; p.chainZ = second ? -18 : 18;
      if (k > 0.25) p.loop = Array.from({ length: 17 }, (_, i) => { const e = i / 16 * 2 * PI + tick * 0.25; return [x + c * k + cos(e) * 13 * k, h + 4 + sin(e) * 11 * k]; }); break;
    }
    case "sweep": {   // flung out along the floor; the whipping end is drawn on its own (whip)
      const c = a.chain, side = c && c.side !== a.face ? -1 : 1, still = c ? max(0, c.d - M.sweep.whip) : 0, k = ease(t / 4);
      p.lean = side * 0.15; p.trail = to(side > 0 ? [-30, 86] : [4, 92], side > 0 ? [20, 38] : [-32, 40], k); if (c && c.dir < 0) p.trail = to(p.trail, side > 0 ? [11, 36] : [-14, 34], ease(1 - c.d / 80)); p.feet = [14, -12]; p.lead = [20, 36]; links = [p.trail, [side * 32, 3], [side * (32 + min(40, still)), 2]]; break;
    }
    case "gather": {   // hauled in, hand under hand
      const side = a.phase === 2 ? -1 : 1, g = last(t, quick(a, M.sweep.punish), 12), pull = sin(t * 0.45) * 4 * (1 - g);
      p.lean = 0.02 * side; p.feet = [8, -10]; p.trail = side > 0 ? [11, 36 + pull] : [-14, 34 + pull]; recover(g); links = paths(pile(p.trail, side), drag(p.trail), g); break;
    }
    case "slamTell": {
      const k = ease(t / 12); down(0); p.hip = mix(HIP, 24, k); p.lean = mix(0.03, -0.12, k); p.bow = mix(0.05, 0.28, k); p.feet = to([8, -7], [13, -11], k); over(k);
      if (a.leapCount === 1) {   // the Brand Leap's second blow: straight out of the stone, not from standing
        p.hip = 24; p.lean = mix(0.6, -0.12, k); p.lead = to([35, 22], OVER.lead, k); p.trail = to([23, 28], OVER.trail, k); ang = mix(0.4, -2.5, k); grip = mix(22, 38, k); p.feet = to([14, -12], [13, -11], k); if (!p.over) haft = 24;
      }
      links = paths(drag(p.trail), [p.trail, [-27, 52], [-32, 22], [-40, 3], [-56, 2]], k); if (p.over) p.chainZ = -18; break;
    }
    case "leap": {
      const u = clamp((t / M.slam.leap - 0.68) / 0.32) ** 2; p.hip = 30; over(1); p.lean = mix(-0.1, 0.4, u); p.bow = mix(0.2, 0, u); p.lead = to(OVER.lead, [33, 30], u); p.trail = to(OVER.trail, [21, 36], u); p.lead[1] += 6 * (1 - u); p.trail[1] += 6 * (1 - u);
      ang = mix(-2.5, 0.5, u); grip = mix(38, 24, u); p.over = u < 0.35; if (!p.over) z = haft = 24; p.feet = [12, -8]; p.lift = [6, 4]; low = -400; links = [p.trail, [p.trail[0] - 12, p.trail[1] - 26], [-22, 12], [-30, 4], [-40, 10]]; if (u < 0.9) p.chainZ = -18; break;
    }
    case "leapPause": case "pull": {   // the head stuck in the stone
      const end = a.leapCount === 1 ? M.slam.punish : quick(a, M.slam.punish), g = s === "pull" ? last(t, end, 12) : 0, tug = s === "pull" ? sin(t * 0.5) * 0.05 * (1 - g) : 0;
      p.hip = 24; p.lean = 0.6 + tug; p.bow = 0.05; p.lead = [35, 22 + round(tug * 40)]; p.trail = [23, 28 + round(tug * 40)]; ang = 0.4; grip = 22; haft = 24; p.feet = [14, -12]; recover(g); if (g > 0.5) haft = 3; break;
    }
    case "chargeTell": {   // the hammer slung behind, the brand out and heating, a foot scraping
      const k = ease(t / 9), scrape = (t > 8 && t < 16) || (t > 20 && t < 28) ? sin(t * 1.1) * 5 : 0;
      p.hip = mix(HIP, 28, k); p.lean = mix(0.03, 0.48, k); p.bow = mix(0.05, -0.1, k); p.lead = to(rest.lead, [40, 27], k); p.trail = to(rest.trail, [-20, 34], k); hold = to(rest.lead, p.trail, k); ang = mix(AT_REST[0], 3.5, k); z = haft = k > 0.15 ? -9 : undefined;
      if (k > 0.5) p.brand = "hand"; p.glow = round(t / M.charge.tell * 8) / 8; p.feet = [mix(8, 12, k) + scrape, mix(-7, -12, k)]; p.lift = [scrape ? 2 : 0, 0]; break;
    }
    case "charge": {   // bent double like a ram, all of him inside 40 px
      const k = sin(a.x * 0.3); Object.assign(p, { ram: true, hip: 18, lean: 1.42, lead: [46, 13], trail: [-20, 20], brand: "hand", glow: 1, feet: [13 + k * 9, -11 - k * 9], lift: [max(0, k) * 4, max(0, -k) * 4] }); hold = p.trail; ang = 3.06; z = haft = -9; break;
    }
    case "stun": {
      const g = last(t, M.charge.stun, 14); p.hip = 34; p.lean = 0.14 + sin(t * 0.35) * 0.08 * (1 - g); p.bow = 0.35; p.lead = [18, 24]; p.trail = [-14, 25]; ang = 1.0; grip = 20; p.feet = [3, -14]; dim = floor6(t); recover(g); break;
    }
    case "hackTell": {   // he looks behind him, and the hammer goes up over his shoulder
      const k = ease(t / 9); p.look = t > 4 ? -1 : 1; p.lean = mix(0.03, 0.1, k); p.lead = to(rest.lead, [21, 91], k); ang = mix(AT_REST[0], -2.2, k); grip = mix(AT_REST[1], 36, k); if (k > 0.5) z = haft = 18; break;
    }
    case "hack": {   // wheeled about on it
      const g = last(t, M.hack.active + quick(a, M.hack.punish), 10); p.look = g < 0.5 ? -1 : 1; p.twist = 1; p.lean = -0.16; p.lead = [-26, 38]; p.trail = [16, 34]; ang = 2.45; grip = 30; z = 24; haft = 16; recover(g); p.twist = 1 - g; break;
    }
    case "roar": {
      const k = ease(t / 9), g = last(t, M.roar, 14); p.open = ease((t - 6) / 8); p.lean = 0.03 - 0.27 * k; p.bow = -0.3 * k; p.lead = to(rest.lead, [34, 76], k); p.trail = to(rest.trail, [-36, 66], k); ang = mix(AT_REST[0], -1.2, k); recover(g); break;
    }
    case "kneel": {
      const g = last(t, M.stagger.kneel, 12), k = ease(t / 8) * (1 - g); down(k); p.lean = mix(0.03, 0.3, k); p.bow = mix(0.05, 0.3, k); p.lead = to(rest.lead, [27, 22], k); p.trail = to(rest.trail, [-9, 13], k); grip = mix(AT_REST[1], 24, k); dim = g < 0.5; break;
    }
    case "defeated": {   // to his knees; then the hammer goes over, flat
      const n = a.age - (a.defeatAge ?? a.age), k = ease(n / 30); down(k); p.lean = mix(0.1, 0.32, k); p.bow = mix(0.1, 0.5, k); p.lead = to(rest.lead, [16, 18], k); p.trail = to(rest.trail, [-9, 13], k); flat = n >= 40; if (flat) hold = [16, 5], z = 20; links = paths(drag(p.trail), coil(p.trail), k); break;
    }
  }
  p.heat = a.phase === 2 ? 4 : round(clamp(1 - a.hp / a.maxHp) * 8); p.fire = p.open && a.alive ? (tick >> 2) % 16 : 0; p.dim = dim;
  p.chain = links ?? drag(p.trail);
  const [x, h] = hold ?? p.lead; p.hammer = { x: round(x), h: round(h), a: round(ang * 50) / 50, grip: round(grip), low, flat, z, haft };
  for (const k of ["lead", "trail", "feet", "lift"]) p[k] = p[k].map(round); p.hip = round(p.hip); p.lean = round(p.lean * 50) / 50; p.bow = round(p.bow * 50) / 50; p.glow = round(p.glow * 8) / 8;
  p.chain = p.chain.map(q => q.map(round)); p.loop &&= p.loop.map(q => q.map(v => round(v * 2) / 2));
  return p;
}
function floor6(t) { return Math.floor(t / 6) % 2 === 0; }

// ---- The figure ---------------------------------------------------------------------------------------
const ashen = (col, gone) => { const g = (col[0] * 0.4 + col[1] * 0.4 + col[2] * 0.2) * 0.7, w = 0.85 * gone; return [col[0] + (g - col[0]) * w, col[1] + (g * 0.97 - col[1]) * w, col[2] + (g * 1.08 - col[2]) * w]; };
const STRUCK = PALETTE.map((c, i) => (i > 1 ? [0.86, 0.84, 0.95] : c)), DEAD = [0.10, 0.08, 0.09];
// gone: his Wrath drawn out by the claim. fade: his fire going down as he dies. dim: the slit in a daze.
function tones(gone, fade, dim) {
  const cool = (c, i) => { if (!c) return c; if (LIT[i]) { const k = EYES[i] ? max(gone, fade * 0.6, dim ? 0.5 : 0) : max(gone, fade * 0.75); return to(c, DEAD, k); } return gone ? ashen(c, gone) : c; };
  return [PALETTE.map(cool), SHINE.map((e, i) => e * (1 - 0.9 * gone) * (LIT[i] ? 1 - 0.85 * fade : 1) * (EYES[i] ? (dim ? 0.4 : 1.3) : 1))];
}
export function drawMalakor(rect, a, tick) {
  const p = malakorPose(a, tick), feet = round(a.feet), x0 = round(a.x), { dim, ...pose } = p, fallen = a.state === "defeated" ? a.age - (a.defeatAge ?? a.age) : 0;
  const [colours, glow] = tones(a.cold ? 1 : a.drained ?? 0, clamp(fallen / 60), dim), mid = a.state === "turn" ? M.turn / 2 : a.state === "reveal" ? (M.reveal.rise + M.reveal.turn) / 2 : null, d = mid === null ? 9 : abs(a.timer - mid + 0.5);
  // px: w by h at dx ahead, h0 over the floor. All he throws off is drawn with it.
  const px = (dx, h0, w, h, c, e, z = 0.149) => { if (h0 >= 0 || feet < ARENA.floor) rect(a.face > 0 ? x0 + round(dx) : x0 - round(dx) - w + 1, feet - round(h0) - h, w, h, c, { z, e }); };
  if (a.state === "dormant" || (a.state === "reveal" && a.timer < M.reveal.turn)) {   // the block, a brand heating on it
    const f = a.state === "dormant" || a.timer < (M.reveal.rise + M.reveal.turn) / 2 ? 1 : -1, bx = (dx, h, w, k, c, e) => px(f > 0 ? dx : -dx - w + 1, h, w, k, c, e, 0.151);
    bx(20, 0, 18, 8, BLOCK, 0); bx(20, 7, 18, 1, BLOCK_LIT, 0); bx(25, 8, 8, 2, AMBER, 0.9); bx(28, 9, 2, 1, HOT, 1.3);
  }
  sculpt(pose); CLAY.emit(rect, a.x, a.face, feet, a.flash > 0 && a.alive ? STRUCK : colours, glow, 0.15, d < 2 ? 0.55 : d < 4 ? 0.8 : 1);
  const burst = (n, t, life, [x, h], reach, seed) => { for (let i = 0; i < n; i++) { const g = (hash(i, seed) - 0.5) * 2.8, v = 0.8 + hash(i, seed + 1) * 2, y = h + cos(g) * v * t - 0.07 * t * t; if (y > 0) px(x + sin(g) * v * t * reach, y, 1, 1, i % 3 ? AMBER : HOT, 1.4 * (1 - t / life)); } };
  if (a.state === "dormant" && a.timer % 48 < 6 && a.timer >= 48) burst(8, a.timer % 48 + 1, 8, [29, 11], 1, 21);
  if (a.state === "sweep" && a.chain) whip(px, a, tick);
  if (a.state === "hack" && a.timer <= 5) {   // the blow's arc behind him
    for (let i = 0; i <= 18; i++) { const g = 1.85 + i / 18 * 1.3; for (let r = 36; r <= 48; r += 2) { const y = 38 - sin(g) * r; if (y > 1) px(-22 + cos(g) * r, y, 2, 2, r > 44 ? WHITE : HOT, (r > 44 ? 1.4 : 0.8) * (1 - a.timer / 7), 0.151); } }
  }
  if (a.state === "chargeTell" && p.glow > 0.4 && hash(tick, 1) > 0.4) px(p.lead[0] + 17 + hash(tick, 2) * 6, p.lead[1] - 7 + hash(tick, 3) * 7, 1, 1, HOT, 1.2);
  if (a.state === "stun") for (let i = 0; i < 4; i++) {   // his head rings
    const g = a.timer * 0.12 + i / 4 * 2 * PI, x = clamp(x0 + a.face * (12 + cos(g) * 14), ARENA.left + 2, ARENA.right - 4); rect(round(x), round(feet - 100 - sin(g) * 4), 2, 2, i % 2 ? AMBER : WHITE, { z: 0.14, e: 1.3 });
  }
  if (a.state === "kneel" && a.timer < 24) burst(8, a.timer, 24, [6, 40], 1, 11);
  if (a.state === "roar" && a.timer > 6 && a.timer < 52) burst(26, a.timer - 6, 46, [4, 48], 1.3, 9);
  if (a.phase === 2 && a.alive) {   // embers off his plate, and soot and sparks from the flues
    for (let i = 0; i < 6; i++) { const life = (tick * (0.6 + hash(i, 5) * 0.6) + i * 17) % 60; px(hash(i, 7) * 40 - 20, 40 + life * 0.9 + hash(i, 2) * 30, 1, 1, AMBER, 1 - life / 60, 0.14); }
    if (!p.ram && p.open === 1) for (let i = 0; i < 6; i++) { const life = (tick + i * 9) % 54, k = life / 54, x = -11 - 5 * (i % 2) - k * 10 + sin(life * 0.2 + i) * 2, w = k > 0.4 ? 2 : 1; px(x, p.hip + 45 + life * 0.55, w, w, i % 3 ? [0.27, 0.21, 0.26] : AMBER, i % 3 ? 0 : 1 - k, 0.152); }
  }
}

// The sweep's whipping end: lifted off the floor, its links heating to a white hook at the tip, a short smear behind it.
function whip(px, a, tick) {
  const c = a.chain, side = c.side !== a.face ? -1 : 1, edge = side * (M.w / 2), near = max(0, c.d - M.sweep.whip), tall = c.dir > 0 ? M.sweep.out : M.sweep.back, at = (x, h, w, k, col, e, z) => px(side > 0 ? edge + x : edge - x - w + 1, h, w, k, col, e, z);
  for (let x = min(40, near); x < near; x += 4) { at(x, 1, 3, 2, LINKS, 0.05); at(x + 3, 2, 1, 1, BLOCK_LIT, 0.05); }   // the still length on the floor
  for (let x = near, i = 0; x <= c.d; x += 3, i++) { const k = (x - near) / max(1, c.d - near), h = 1 + round(sin(k * PI) * (tall - 5) + abs(sin(x * 0.7 + tick)) * 1.5); at(x, h, i % 2 ? 2 : 3, i % 2 ? 3 : 2, k > 0.8 ? WHITE : k > 0.4 ? HOT : LINKS, k > 0.4 ? 0.6 + k : 0.1); }
  at(c.d - 1, 2, 4, 4, BLOCK_LIT, 0.4); at(c.d, 3, 2, 2, WHITE, 1.4);
  for (let i = 1; i <= 3; i++) at(c.d + (c.dir > 0 ? -1 : 1) * (3 + i * 3), 3, 3, 1, HOT, 0.9 - i * 0.25);
}

// ---- Effects in the arena ------------------------------------------------------------------------
// Drawn under the figure: the slam's marked landing, shockwaves, the landing's dust and cracks,
// the wall impact, phase two's drops and pools, the brand sigils and their columns.
export function drawMalakorEffects(rect, a, tick) {
  const F = ARENA.floor, m = e => ({ z: 0.16, e });
  // The slam's landing: a 2 px band across the 72 px it will strike, solid at the ends, with a
  // bracket at each end rising and brightening through the tell and held at full in the leap.
  if ((a.state === "slamTell" || a.state === "leap") && a.target !== null) {
    const k = a.state === "leap" ? 1 : Math.min(1, a.timer / a.tell), w = M.slam.landW, x0 = Math.round(a.target - w / 2);
    for (let x = 0; x < w; x += 2) {
      const end = x < 6 || x >= w - 6;
      if (end || hash(x, Math.floor(tick / 3)) > 0.4 - 0.4 * k) rect(x0 + x, F - 2, 2, 2, end || x % 6 === 0 ? AMBER : SLAG, m(0.4 + 0.9 * k));
    }
    const h = 2 + Math.round(k * 4);
    for (const bx of [x0, x0 + w - 2]) rect(bx, F - 2 - h, 2, h, k > 0.8 ? HOT : AMBER, m(0.6 + 0.9 * k));
  }
  if (a.landing && a.landing.t < 40) {
    const t = a.landing.t, x = a.landing.x;
    for (let i = 0; i < 14; i++) {
      const dir = i % 2 ? 1 : -1, d = 6 + hash(i, 1) * 30 * Math.min(1, t / 8), up = Math.max(0, 10 - t * 0.4) * hash(i, 2);
      rect(Math.round(x + dir * d), Math.round(F - 2 - up), 2, 2, [0.36, 0.33, 0.40], { z: 0.14 });
    }
    if (t < 8) rect(x - M.slam.landW / 2, F - 2, M.slam.landW, 2, HOT, m(1.6 * (1 - t / 8)));
    for (let i = 0; i < 5; i++) { const cx = x - 30 + i * 15; rect(cx, F, 1, 3 + (i % 2) * 2, AMBER, m(0.9 * (1 - t / 40))); }
  }
  for (const w of a.waves) {
    const x = Math.round(w.x);
    for (let i = 0; i < 4; i++) rect(x - 3 + i * 2 - (w.dir > 0 ? 0 : 0), F - 3 - [3, 8, 11, 6][i], 2, [3, 8, 11, 6][i], i === 2 ? HOT : AMBER, m(0.8 + 0.3 * (i === 2)));
    rect(x - 8 * w.dir, F - 2, 10, 2, SLAG, m(0.6));
  }
  if (a.impact && a.impact.t < 16) {
    const x = a.impact.side > 0 ? ARENA.right : ARENA.left, t = a.impact.t;
    for (let i = 0; i < 16; i++) {
      const ang = (a.impact.side > 0 ? Math.PI : 0) + (hash(i, 3) - 0.5) * 2.4, v = 1.5 + hash(i, 8) * 2.5;
      rect(Math.round(x + Math.cos(ang) * v * t), Math.round(F - 24 + Math.sin(ang) * v * t + 0.1 * t * t), 1, 1, i % 2 ? AMBER : WHITE, m(1.3 * (1 - t / 16)));
    }
  }
  for (const d of a.drops) {
    const [chainX, tip] = [d.x, d.tip];
    if (d.t < M.rain.mark) {
      const k = d.t / M.rain.mark, pulse = 0.6 + 0.4 * Math.sin(d.t * 0.7);
      rect(d.x - M.rain.w / 2, F - 1, M.rain.w, 2, SLAG, m(0.5 + 0.8 * k * pulse));
      rect(d.x - 3, F - 1, 6, 2, AMBER, m(0.6 + 1.0 * k));
      const size = 1 + Math.round(k * 3);
      rect(chainX - Math.floor(size / 2), tip + 3, size, size + 1, HOT, m(0.8 + k));
      const fall = Math.max(0, (d.t - (M.rain.mark - 10)) / 10);
      if (fall > 0) { const y = tip + 4 + (F - tip - 4) * fall * fall; rect(chainX - 1, Math.round(y) - 6, 3, 6, HOT, m(1.5)); }
    } else {
      const age = d.t - M.rain.mark, life = 1 - age / M.rain.pool;
      if (age < 6) for (const k of [-1, 1]) rect(d.x + k * (2 + age * 2), F - 3 - (6 - age), 1, 1, HOT, m(1.2));
      rect(d.x - M.rain.w / 2, F - 3, M.rain.w, 3, SLAG, m(0.7 * life + 0.2));
      rect(d.x - M.rain.w / 2 + 2, F - 4, M.rain.w - 4, 1, AMBER, m(0.9 * life + 0.2));
      if (hash(d.x, Math.floor(tick / 6)) > 0.5) rect(d.x - 4 + Math.floor(hash(tick, d.x) * 8), F - 5, 1, 1, HOT, m(life));
    }
  }
  for (const s of a.sigils) {
    const t = s.t, x = s.x;
    if (t < M.leap.sigil) {
      const k = t / M.leap.sigil, pulse = 0.5 + 0.5 * Math.sin(t * (0.3 + k * 0.6));
      // The brand burned into the stone: a ring with a bar through it.
      for (let i = 0; i < 12; i++) { const ang = (i / 12) * Math.PI * 2; rect(Math.round(x + Math.cos(ang) * 9), F - 1, 1, 1, AMBER, m(0.6 + k * pulse)); }
      rect(x - 6, F - 2, 13, 1, HOT, m(0.4 + 0.9 * k * pulse));
      rect(x - 1, F - 2, 3, 2, HOT, m(0.8 + k));
    } else {
      const c = (t - M.leap.sigil) / M.leap.columnTicks, h = M.leap.column * Math.min(1, c * 3), w = M.leap.columnW;
      rect(x - w / 2, F - h, w, h, SLAG, m(1.0 * (1 - c) + 0.3));
      rect(x - w / 2 + 4, F - h, w - 8, h, AMBER, m(1.3 * (1 - c) + 0.3));
      rect(x - 2, F - h, 4, h, HOT, m(1.6 * (1 - c) + 0.2));
      for (let i = 0; i < 6; i++) rect(Math.round(x - 10 + hash(i, t) * 20), Math.round(F - h - hash(t, i) * 12), 1, 1, HOT, m(1.2));
    }
  }
}

// Lights for the fight, in world space.
export function malakorLights(a) {
  const F = ARENA.floor, out = [], FORGE = [1.0, 0.42, 0.14], EMBER = [1.0, 0.5, 0.2];
  const slit = { x: a.x + a.face * 8, y: a.feet - 76 };
  if (a.alive) out.push({ x: slit.x, y: slit.y, radius: 34, color: EMBER, intensity: 0.7, shadow: false });
  if (a.phase === 2 && a.alive) out.push({ x: a.x + a.face * 4, y: a.feet - 48, radius: 70, color: FORGE, intensity: 1.3, shadow: false });
  if (a.state === "chargeTell" || a.state === "charge") out.push({ x: a.x + a.face * 36, y: a.feet - 24, radius: 60, color: EMBER, intensity: 1.2, shadow: false });
  if (a.state === "sweepTell") out.push({ x: a.x - a.face * 22, y: a.feet - 70, radius: 50, color: [1, 0.9, 0.75], intensity: 1.4 * (a.timer / M.sweep.tell), shadow: false });
  if (a.state === "slamTell" && a.target !== null) out.push({ x: a.target, y: F - 4, radius: 50, color: FORGE, intensity: 1.2 * (a.timer / a.tell), shadow: false });
  if (a.landing && a.landing.t < 12) out.push({ x: a.landing.x, y: F - 10, radius: 110, color: FORGE, intensity: 2.2 * (1 - a.landing.t / 12), shadow: false });
  if (a.impact && a.impact.t < 12) out.push({ x: a.impact.side > 0 ? ARENA.right - 8 : ARENA.left + 8, y: F - 24, radius: 90, color: [1, 0.8, 0.6], intensity: 2.0 * (1 - a.impact.t / 12), shadow: false });
  for (const s of a.sigils) out.push({ x: s.x, y: F - (s.t >= M.leap.sigil ? 24 : 2), radius: s.t >= M.leap.sigil ? 80 : 40, color: FORGE, intensity: s.t >= M.leap.sigil ? 2.0 : 0.8, shadow: false });
  for (const d of a.drops.slice(0, 3)) out.push({ x: d.x, y: F - 3, radius: 40, color: FORGE, intensity: d.t < M.rain.mark ? 0.6 + d.t / M.rain.mark : 0.9, shadow: false });
  return out;
}
