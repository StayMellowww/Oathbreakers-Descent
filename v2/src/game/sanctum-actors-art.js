// The Ruby Sanctum's enemies, drawn in code from their locks (refs/locked/sanctum-wax-penitent.png,
// sanctum-censer-moth.png and sanctum-censer-moth-tell.png, with their notes; 4.9c).
//   Wax Penitent  a hunched crimson robe under caked wax, a blank wax face, three candles burning on
//                 its back, and one long arm: a torn sleeve, a knotted wax forearm, a wide claw of a
//                 hand. Its flames lean to a sound.
//   Censer Moth   about the Vessel's size: a furred dark body, ragged crimson wings edged in cream,
//                 one iron censer on a chain. No lit eye: the only light is the coal.
import { CENSER_MOTH, PENITENT, handAt, penitentSpot, sweepAt } from "./sanctum-actors.js";

const FLASH = [0.95, 0.93, 1.0], INK = [0.07, 0.04, 0.08];
const ROBE = [0.36, 0.11, 0.18], ROBE_LIT = [0.53, 0.18, 0.25], ROBE_DARK = [0.20, 0.06, 0.12];
// Cold wax: the candles and lanterns warm it enough, and it must never read as skin.
const WAX = [0.54, 0.58, 0.64], WAX_LIT = [0.76, 0.81, 0.86], WAX_DARK = [0.30, 0.31, 0.40], FACE = [0.64, 0.68, 0.74];
const FLAME = [1.0, 0.72, 0.30], CORE = [1.0, 0.92, 0.66], EMBER = [1.0, 0.50, 0.20];
const FUR = [0.24, 0.18, 0.25], FUR_LIT = [0.44, 0.35, 0.42], FUR_DARK = [0.13, 0.10, 0.16];
const WING = [0.50, 0.13, 0.19], WING_LIT = [0.68, 0.22, 0.26], WING_DARK = [0.29, 0.07, 0.14], HEM = [0.84, 0.66, 0.54];
const IRON = [0.34, 0.31, 0.40], IRON_LIT = [0.72, 0.68, 0.80];
const clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

// A little canvas in the actor's own frame (x ahead, h up), laid down in runs of one colour.
export function canvas() {
  const px = new Map(), key = (x, h) => Math.round(x) + 512 + (Math.round(h) + 256) * 1024;
  const set = (x, h, col, e = 0.08) => px.set(key(x, h), [col, e]), get = (x, h) => px.get(key(x, h));
  const flush = (rect, ax, feet, f, z, flash) => {
    const rows = new Map();
    for (const [k, v] of px) { const h = Math.floor(k / 1024) - 256, x = k % 1024 - 512; if (!rows.has(h)) rows.set(h, []); rows.get(h).push([x, v]); }
    for (const [h, row] of rows) {
      row.sort((p, q) => p[0] - q[0]);
      for (let i = 0; i < row.length;) {
        const [x, [col, e]] = row[i];
        let j = i + 1;
        while (j < row.length && row[j][0] === x + j - i && row[j][1][0] === col && row[j][1][1] === e) j++;
        rect(f > 0 ? ax + x : ax - x - (j - i) + 1, feet - h, j - i, 1, flash ? FLASH : col, { z, e });
        i = j;
      }
    }
  };
  // Every empty pixel that touches the figure.
  const outline = () => { const edge = []; for (const k of px.keys()) for (const d of [1, -1, 1024, -1024]) if (!px.has(k + d)) edge.push(k + d); for (const k of edge) px.set(k, [INK, 0]); };
  // Nothing below this height (a floor, a waterline).
  const clip = low => { for (const k of px.keys()) if (Math.floor(k / 1024) - 256 < low) px.delete(k); };
  return { set, get, flush, outline, clip };
}
export const line = (p, q, put) => { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.5)); for (let i = 0; i <= n; i++) put(mix(p[0], q[0], i / n), mix(p[1], q[1], i / n), i / n); };

// ---- Wax Penitent --------------------------------------------------------------------------------

// Poses: the hump and the hood (centres), the arm's shoulder, elbow and hand, px ahead and up.
const WALK = { hump: [-4, 14], hood: [5, 17], shoulder: [-5, 15], elbow: [-13, 12], hand: [-20, 4] };
const LISTEN = { hump: [-4, 15], hood: [4, 20], shoulder: [-5, 16], elbow: [-13, 13], hand: [-19, 4] };
const REAR = { hump: [-5, 15], hood: [3, 20], shoulder: [-4, 22], elbow: [-9, 32], hand: [3, 39] };
const mixPose = (p, q, t) => Object.fromEntries(Object.keys(p).map(k => [k, [mix(p[k][0], q[k][0], t), mix(p[k][1], q[k][1], t)]]));
const struck = a => { const x = PENITENT.w / 2 + (a.aim ?? PENITENT.reach); return { hump: [-3, 12], hood: [5, 16], shoulder: [1, 9], elbow: [mix(5, x, 0.42), 9], hand: [x, 3] }; };
// How far the arm has gone up. Hurried, it takes 4 ticks to catch up with the shorter tell.
const raised = a => (a.state === "tell" && a.from ? mix(a.from.t, a.timer, clamp((a.age - a.from.age) / 4)) : a.timer ?? 0);
export function penitentPose(a) {
  const S = PENITENT, st = a.state ?? "patrol", t = a.timer ?? 0;
  if (st === "hear" || st === "wait") return mixPose(WALK, LISTEN, ease(clamp(t / 6)));
  if (st === "tell") { const t = raised(a), k = ease(clamp(t / 22)), p = mixPose(LISTEN, REAR, k); p.hand[0] -= Math.sin(k * Math.PI) * 9; p.elbow[0] -= Math.sin(k * Math.PI) * 3; if (t > 22) { p.hand[0] += Math.sin(t * 0.9) * 0.8; p.hand[1] += t > S.tell - 6 ? 2 : 0; } return p; }
  if (st === "slam") {
    // The arm comes over and down along an arc, stretching as it falls.
    const q = struck(a), k = clamp(t / S.fall), p = mixPose(REAR, q, k);
    p.hand = handAt(a);
    p.elbow = [mix(p.shoulder[0], p.hand[0], 0.45), mix(p.shoulder[1], p.hand[1], 0.45) + 6 * (1 - k) + 3 * k];
    return p;
  }
  if (st === "recover") { const p = struck(a), tug = t > 24 ? Math.round(Math.sin(t * 0.8) * 1.2) : 0; p.hump[0] -= Math.max(0, tug); p.hood[0] -= tug; p.elbow[1] = mix(9, 5, clamp(t / 14)) + (t > 24 ? 2 : 0); return p; }
  // Free, the arm goes back over the hump, never under the robe.
  if (st === "rise") { const k = ease(clamp(t / S.rise)), p = mixPose(struck(a), WALK, k); p.hand[1] += Math.sin(k * Math.PI) * 30; p.elbow[1] += Math.sin(k * Math.PI) * 16; return p; }
  // The shamble: a lurch on the good leg, then the rest dragged after it.
  const lurch = a.b.vx !== 0 ? Math.sin((a.gait ?? 0) / (S.stride + S.drag) * Math.PI * 2) : Math.sin(a.age * 0.05) * 0.5;
  const p = mixPose(WALK, WALK, 0);
  p.hump[1] += lurch * 0.8; p.hood[1] += lurch * 1.2; p.hood[0] += lurch; p.hand[0] += lurch * 2;
  return p;
}

export function drawPenitent(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const S = PENITENT, st = a.state ?? "patrol", t = a.timer ?? 0, p = penitentPose(a), flash = a.flash > 0 || !a.alive;
  const x0 = Math.round(a.x), F = Math.round(a.feet), f = a.face;
  // The robe: a skirt spread on the floor, the hump, the hood over them.
  const body = canvas(), [bx, bh] = p.hump, [hx, hh] = p.hood;
  const step = a.b.vx ? Math.sin((a.gait ?? 0) / (S.stride + S.drag) * Math.PI * 2) : 0;
  for (let h = 1; h <= 11; h++) {
    const k = h / 11, back = mix(-13, bx - 7.5, k ** 0.7), fore = mix(8 + step, hx + 3, k);
    for (let x = Math.ceil(back); x <= fore; x++) {
      if (h === 1 && hash(x + 3) < 0.3) continue;                                   // a torn hem
      const fold = Math.sin(x * 1.15 + h * 0.18) + (h < 3 ? -0.4 : 0);
      body.set(x, h, fold > 0.62 ? ROBE_LIT : fold < -0.35 ? ROBE_DARK : ROBE, fold > 0.62 ? 0.12 : 0.06);
    }
  }
  const blob = (cx, ch, rx, ry, shade) => { for (let h = -Math.ceil(ry); h <= ry; h++) for (let x = -Math.ceil(rx); x <= rx; x++) if ((x / rx) ** 2 + (h / ry) ** 2 <= 1) body.set(cx + x, ch + h, ...shade(x / rx, h / ry, x)); };
  blob(bx, bh, 9.5, 8.5, (u, v, x) => { const fold = Math.sin(x * 0.9 + v * 2); return v < -0.6 || u < -0.8 ? [ROBE_DARK, 0.05] : fold > 0.7 ? [ROBE_LIT, 0.12] : [ROBE, 0.07]; });
  blob(hx, hh, 7, 7.5, (u, v) => (u < -0.55 ? [ROBE_DARK, 0.05] : v > 0.35 || u > 0.75 ? [ROBE_LIT, 0.14] : [ROBE, 0.08]));
  // The hood's mouth, and in it the blank wax face: oval, dull, no eyes, a run of wax off the chin.
  blob(hx + 2.5, hh - 1.5, 5, 6, () => [INK, 0]);
  blob(hx + 3.5, hh - 1, 3.3, 4.6, (u, v) => (u < -0.55 || v < -0.8 ? [WAX, 0.1] : [FACE, 0.2]));
  for (let i = 0; i < 3; i++) body.set(hx + 3, hh - 5 - i, i === 2 ? WAX_DARK : FACE, 0.12);
  // Wax caked over every upper edge, running down in drips of their own lengths.
  // Once it has heard, the wax sets: longer, harder runs of it, down over the robe like plate.
  const set = st === "tell" ? 7 : st === "hear" ? Math.round(7 * clamp((t - S.sets + 3) / 5)) : 0;
  for (let x = -15; x <= 14; x++) {
    let top = null;
    for (let h = 34; h > 8 && top === null; h--) if (body.get(x, h)) top = h;
    if (top === null || top < 12 || x > hx + 5) continue;
    const long = 2 + set + Math.floor(hash(x * 1.7 + 2) * (x % 3 === 0 ? 7 : 3));
    for (let i = 0; i < long; i++) { const under = body.get(x, top - i)?.[0]; if (under && under !== INK && under !== FACE) body.set(x, top - i, i === 0 ? WAX_LIT : i === long - 1 ? WAX_DARK : WAX, i === 0 ? 0.26 : 0.16); }
  }
  // Three candles on its back, of three heights.
  const flames = [];
  for (const [dx, tall, w] of [[-7, 6, 2], [-3, 9, 3], [1, 4, 2]]) {
    const x = Math.round(bx + dx), base = Math.round(bh + 7 - Math.abs(dx + 1) * 0.5);
    for (let h = 0; h < tall; h++) for (let i = 0; i < w; i++) body.set(x + i, base + h, i === w - 1 ? WAX_LIT : h % 4 === 1 && i === 0 ? WAX_DARK : WAX, 0.2);
    flames.push([x + (w >> 1), base + tall]);
  }
  body.outline();
  body.flush(rect, x0, F, f, 0.150, flash);

  // The arm: a robe's sleeve to the elbow, torn and hanging; a thin, knotted forearm of wax; and a
  // wide hand, its four long fingers spread like a rake. Once a blow has rung on its
  // hood they shut over the palm, in the very ticks the raised hand grabs there.
  const arm = canvas(), flat = (st === "slam" && t >= S.fall) || st === "recover";
  const dab = (x, h, r, col, e) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.3 && h + j > 0.5) arm.set(x + i, h + j, j > r * 0.4 ? col[0] : j < -r * 0.4 ? col[2] : col[1], j > r * 0.4 ? e + 0.08 : e); };
  const waxen = [WAX_LIT, WAX, WAX_DARK], cloth = [ROBE_LIT, ROBE, ROBE_DARK];
  line(p.elbow, p.hand, (x, h, k) => dab(x, h, 1.3 + (Math.floor(k * 9) % 3 === 1 ? 0.8 : 0), waxen, 0.12));
  const ex = p.hand[0] - p.elbow[0], eh = p.hand[1] - p.elbow[1], el = Math.hypot(ex, eh) || 1;
  const way = flat ? 0 : Math.atan2(eh, ex), [gx, gh] = p.hand;
  // The palm is broader than the wrist; the fingers spread from it and bend at the knuckle.
  const reach = flat ? 1.15 : 1, curl = st === "tell" ? -0.55 : flat ? -0.18 : -0.35;
  const shut = st === "tell" && a.felt && t >= S.tell - S.grab;
  dab(gx, gh, 3, waxen, 0.14);
  [-0.85, -0.3, 0.28, 0.85].forEach((spread, i) => {
    const a1 = way + spread * (flat ? 0.55 : 1), a2 = shut ? way + Math.PI + spread * 1.1 : a1 + curl, l1 = (4.5 - Math.abs(i - 1.5) * 0.4) * reach * (shut ? 0.8 : 1), l2 = 4 * reach;
    const root = [gx + Math.cos(way + Math.PI / 2) * spread * 2.4, gh + Math.sin(way + Math.PI / 2) * spread * 2.4], knuckle = [root[0] + Math.cos(a1) * l1, root[1] + Math.sin(a1) * l1], tip = [knuckle[0] + Math.cos(a2) * l2, knuckle[1] + Math.sin(a2) * l2];
    const put = col => (x, h) => { if (h > 0.5) arm.set(x, h, col, col === WAX_LIT ? 0.2 : 0.14); };
    // Thick, half-melted fingers, webbed with wax where they leave the palm.
    line([root[0], root[1] - 1], [knuckle[0], knuckle[1] - 1], put(WAX_DARK)); if (i === 1 || i === 2) line([knuckle[0], knuckle[1] - 1], [mix(knuckle[0], tip[0], 0.7), mix(knuckle[1], tip[1], 0.7) - 1], put(WAX_DARK));
    line(root, knuckle, put(i % 2 ? WAX : WAX_LIT)); line(knuckle, tip, put(WAX)); if (tip[1] > 0.5) arm.set(tip[0], tip[1], WAX_LIT, 0.24);
  });
  line(p.shoulder, p.elbow, (x, h, k) => dab(x, h, 2.4 + k * 1.1, cloth, 0.08));
  // The cuff hangs in strips from the elbow, and a few strings of wax from the wrist.
  for (let i = -3; i <= 4; i++) { const long = 3 + Math.floor(hash(i + 20) * 6); for (let j = 0; j < long; j++) if (p.elbow[1] - 2 - j > 0.5) arm.set(p.elbow[0] + i, p.elbow[1] - 2 - j, i % 3 === 0 ? ROBE_LIT : j > long - 2 ? ROBE_DARK : ROBE, 0.07); }
  line(p.elbow, p.hand, (x, h, k) => { const i = Math.round(k * 24); if (k > 0.35 && hash(i + 3) > 0.8) for (let j = 2; j < 4 + hash(i + 9) * 4; j++) if (h - j > 1 && !arm.get(x, h - j)) arm.set(x, h - j, WAX_DARK, 0.1); });
  arm.outline();
  const behind = st === "patrol" || st === "seek" || st === "wait" || st === "hear" || (st === "tell" && raised(a) < 17) || (st === "rise" && t > 4);
  arm.flush(rect, x0, F, f, behind ? 0.152 : 0.147, flash);

  const px = (x, h, w, col, e, z = 0.146, rows = 1) => { x = Math.round(x); rect(f > 0 ? x0 + x : x0 - x - w + 1, F - Math.round(h), w, rows, col, { z, e }); };
  // The flames. They stand up when it hears, and lean to where the sound was.
  const alert = st === "hear" ? clamp(t / 5) : st === "tell" ? 1 : st === "seek" || st === "wait" ? 0.6 : 0;
  const lean = alert && a.heard !== undefined ? Math.sign(a.heard - a.x) * f * 2 * alert : 0;
  flames.forEach(([x, h], i) => {
    const tall = 3 + Math.round(alert * 3) + (Math.floor(a.age / 5 + i * 2) % 3 === 0 ? 1 : 0);
    for (let j = 0; j < tall; j++) { if (!behind && arm.get(x + lean * j / tall, h + 1 + j)) continue; const broad = j > 0 && j < tall - 2; px(x + lean * j / tall - (broad ? 1 : 0), h + 1 + j, broad ? 2 : 1, j < 2 ? CORE : FLAME, 0.9, 0.1495); }
  });
  // The trail it leaves: the hand dragging through spilt wax.
  if (st === "patrol" || st === "seek") for (let i = 0; i < 4; i++) px(p.hand[0] - 5 - i * 4, 0, 2, WAX_DARK, 0.1, 0.153);
  // The place it heard: the sound runs in to it along the floor, then it is marked until the blow.
  if (st === "hear") { const at = (a.heard - a.x) * f, k = t / S.hear, r = 18 * (1 - k) + 5; for (const s of [-1, 1]) px(at + s * r - 1, 0, 3, CORE, 0.8 * k); }
  if (st === "tell") {
    const at = S.w / 2 + a.aim, e = t > S.tell - S.fixed ? (t % 4 < 2 ? 1 : 0.5) : 0.5;
    // All the floor the arm will cover smoulders, brighter as the blow nears; the hand's place most.
    for (let x = S.w / 2 + 1; x < at - 10; x += 4) px(x, 0, 2, EMBER, 0.15 + 0.4 * clamp(t / S.tell) + (t > S.tell - S.fixed && t % 4 < 2 ? 0.2 : 0));
    for (const [x, h, w] of [[-9, 0, 5], [5, 0, 5], [-10, 1, 1], [10, 1, 1]]) px(at + x, h, w, FLAME, e);
  }
  // The blow: wax thrown up at the hand, then a pool that holds it and dulls as it sets.
  if (flat) {
    const at = p.hand[0], since = st === "slam" ? t - S.fall : 99, wide = Math.min(12, 5 + since * 2);
    for (let x = -wide; x <= wide; x++) if (hash(x + 60) > 0.12 || Math.abs(x) < 7) px(at + x, 0, 1, st === "slam" ? WAX_LIT : t < 20 ? WAX : WAX_DARK, st === "slam" ? 0.5 : 0.16);
    if (since < 9) for (let i = 0; i < 9; i++) { const vx = (i - 4) * 1.4, vh = 2.4 + hash(i) * 1.8, h = 3 + vh * since - 0.28 * since * since; if (h > 0) px(at + vx * since * 0.8 + (i - 4), h, 2, i % 3 ? WAX_LIT : CORE, 0.5, 0.146, i % 2 ? 2 : 1); }
  }
  // A blow turned by the set wax sparks where it struck.
  if ((a.ward ?? 0) > 3) { const [x, h] = a.wardHigh ? [hx, hh + 10] : [(a.seen ?? 1) * 11, 13]; px(x - 3, h, 7, CORE, 1.0, 0.145); px(x, h + 3, 1, CORE, 1.0, 0.145, 7); }
}

// ---- Censer Moth ---------------------------------------------------------------------------------

export function drawCenserMoth(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const st = a.state ?? "hover", t = a.timer ?? 0, M = CENSER_MOTH, f = a.face || 1, flash = a.flash > 0 || !a.alive, c = col => (flash ? FLASH : col);
  const cx = Math.round(a.x), cy = Math.round(a.b.y + M.h / 2), beat = Math.sin(a.age * (st === "rise" ? 0.8 : 0.42));
  // Wings by angle: 0 ahead, a quarter turn up, half a turn back. Up for the tell, swept back for the
  // sweep, hanging down behind when the weight has it.
  const up = st === "haul" ? ease(clamp(t / 14)) : 0, back = st === "swing" ? ease(clamp(t / 4)) : 0, limp = st === "spent" ? ease(clamp(t / 10)) : 0;
  let near = mix(2.15 + beat * 0.38, 1.86 + Math.sin(t * 0.9) * 0.03, up), far = mix(1.75 + beat * 0.38, 1.36, up);
  if (st === "swing") { near = mix(1.86, 2.86, back); far = mix(1.36, 2.62, back); }
  if (st === "spent") { near = mix(2.86, 3.75 + Math.sin(t * 0.25) * 0.06, limp); far = mix(2.62, 3.45, limp); }
  if (st === "rise") { const k = ease(clamp(t / 8)); near = mix(3.75, near, k); far = mix(3.45, far, k); }
  const tilt = st === "rise" ? mix(0.62, 0.05, ease(clamp(t / 8))) : st === "swing" ? 0.34 * back : st === "spent" ? mix(0.34, 0.62, limp) : st === "haul" ? -0.28 * up : 0.05;
  const body = canvas(), co = Math.cos(tilt), si = Math.sin(tilt);
  const wing = (ang, len, wide, rear) => {
    // The root is at the shoulder; the trailing edge is ragged, every edge hemmed in cream.
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let h = -28; h <= 30; h++) for (let x = -30; x <= 24; x++) {
      const dx = x - 1, dh = h - 2, along = dx * ca + dh * sa, across = -dx * sa + dh * ca;
      if (along < 0 || along > len) continue;
      const k = along / len, lead = -wide * 0.28 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.8), trail = wide * Math.sin(Math.min(1, k * 1.08) * Math.PI * 0.86) * (0.86 + 0.14 * Math.sin(along * 1.5));
      if (across < lead || across > trail) continue;
      const rib = Math.abs(across - trail * 0.45) < 0.55 || Math.abs(across - trail * 0.12) < 0.45, hem = across < lead + 1 || along > len - 1.4 || (across > trail - 0.9 && k > 0.45);
      if (rear) body.set(x, h, hem ? WING_LIT : WING_DARK, 0.05);
      else body.set(x, h, hem ? HEM : rib ? WING_DARK : across > trail * 0.62 ? WING : WING_LIT, hem ? 0.2 : 0.12);
    }
  };
  wing(far, 19, 8, true);
  // The furred body: a round head, a thick ringed abdomen, a ruff; a dark eye, two cream feelers.
  for (let h = -9; h <= 9; h++) for (let x = -13; x <= 13; x++) {
    const u = x * co - h * si, v = h * co + x * si, head = (u - 6) ** 2 + v ** 2 <= 14, ab = ((u + 4) / 8) ** 2 + ((v + 0.8) / 3.9) ** 2 <= 1, ruff = ((u - 1.5) / 3.4) ** 2 + ((v - 0.2) / 4.6) ** 2 <= 1;
    if (!head && !ab && !ruff) continue;
    if (head && Math.abs(u - 8) < 1 && Math.abs(v - 0.4) < 1) { body.set(x, h, INK, 0); continue; }
    const tuft = hash(x * 3.1 + h * 7.7) > 0.72;
    if (ruff) body.set(x, h, tuft || v > 2 ? HEM : FUR_LIT, 0.14);
    else body.set(x, h, v > 1.8 || (tuft && v > 0) ? FUR_LIT : v < -2 || (ab && Math.round(u + 20) % 4 === 0) ? FUR_DARK : FUR, v > 1.8 ? 0.18 : 0.08);
  }
  wing(near, 21, 11, false);
  for (const s of [0, 1]) for (let i = 0; i < 6; i++) { const u = 7 + s * 2 + i * 0.45, v = 3 + i; body.set(u * co + v * si, v * co - u * si, i % 2 ? HEM : FUR_LIT, 0.2); }
  for (const u of [-3, 0, 3]) for (let i = 0; i < 3; i++) body.set(u + (i >> 1), -4 - i - Math.round(u * si), FUR_DARK, 0.05);
  body.outline();
  body.flush(rect, cx, cy, f, 0.149, flash);

  // The chain from its feet to the censer: straight under load, a little slack otherwise.
  const gx = Math.round(a.censer.x), gy = Math.round(a.censer.y), sx = cx + f * 3, sy = cy + 6, n = Math.max(2, Math.ceil(Math.hypot(gx - sx, gy - sy) / 3));
  const sag = st === "spent" ? 5 * limp : st === "swing" ? 0 : 1;
  for (let i = 0; i <= n; i++) { const k = i / n; rect(Math.round(mix(sx, gx, k)), Math.round(mix(sy, gy - 4, k) + sag * Math.sin(Math.PI * k)), 2, i % 2 ? 1 : 2, c(i % 2 ? IRON : IRON_LIT), { z: 0.148, e: i % 2 ? 0.1 : 0.24 }); }
  // The censer: an iron ball of bars with a lid, the coal showing through; hotter for the tell.
  const heat = st === "haul" ? 0.5 + 0.6 * clamp((t - 10) / 26) : st === "swing" ? 1.15 : st === "spent" ? mix(0.9, 0.35, clamp(t / 40)) : 0.5 + 0.08 * Math.sin(a.age * 0.11);
  const hot = heat > 0.8 ? CORE : FLAME, deep = (st === "haul" && t < 24) || (st === "swing" && t < 4) ? 0.008 : 0;   // behind its body until it is clear
  for (let y = -5; y <= 5; y++) {
    const w = Math.round(Math.sqrt(29 - y * y));
    rect(gx - w, gy + y, w * 2 + 1, 1, c(INK), { z: 0.1475 + deep, e: 0 });
    for (let x = -w + 1; x < w; x++) { const bar = y === 0 || y === -3 || Math.abs(x) === 3 || Math.abs(y) === 4; rect(gx + x, gy + y, 1, 1, c(bar ? (y < 0 && x * f > -1 ? IRON_LIT : IRON) : Math.abs(x) < 2 && y > 0 ? hot : EMBER), { z: 0.147 + deep, e: bar ? 0.12 : heat }); }
  }
  rect(gx - 2, gy - 6, 5, 1, c(IRON_LIT), { z: 0.147 + deep, e: 0.2 }); rect(gx, gy - 8, 1, 2, c(IRON), { z: 0.147 + deep, e: 0.1 });
  // Hauling, it winds the chain twice round its body: iron, so blows ring off it.
  if (st === "haul") for (const [u, from] of [[3, 6], [-3, 12]]) if (t > from) for (let i = -5; i <= 4; i++) { const x = cx + f * Math.round(u + i * 0.5); if ((t - from) * 1.2 > i + 5) { rect(x - 1, cy - i, 4, 1, c(INK), { z: 0.1462, e: 0 }); rect(x, cy - i, 2, 1, c(i === 1 || i === -2 ? IRON : IRON_LIT), { z: 0.146, e: 0.3 }); } }
  if ((a.ward ?? 0) > 3) { rect(cx - 4, cy + 4, 9, 1, CORE, { z: 0.144, e: 1 }); rect(cx, cy, 1, 9, CORE, { z: 0.144, e: 1 }); }
  if (st === "haul" && t > 14) {
    // Smoke off the hauled censer, then embers laid along the floor it will cross.
    for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i * 5) % 20; rect(Math.round(gx + Math.sin(q * 0.5 + i) * 3), Math.round(gy - 8 - q), 2, 2, c(HEM), { z: 0.153, e: 0.22 * (1 - q / 20) }); }
    const since = t - M.tell + 24, k = clamp(since / 12);
    if (since > 0) for (let i = 0; i <= 12 * k; i++) { const [u, v] = sweepAt(0.2 + 0.8 * i / 12), lead = Math.abs(i / 12 - (since % 12) / 12) < 0.09; rect(Math.round(a.station.x + a.way * u), Math.round(a.station.y + v + 5), lead ? 3 : 2, 1, lead ? CORE : EMBER, { z: 0.146, e: lead ? 1 : 0.6 }); }
  }
  // The sweep's wake: coals strung out behind the censer along the way it came.
  if (st === "swing") for (let i = 1; i <= 7; i++) { const k = t / M.swing - i * 0.05; if (k < 0) break; const [u, v] = sweepAt(k); rect(Math.round(a.station.x + a.way * u), Math.round(a.station.y + v + (i % 3 - 1) * 2), i < 3 ? 4 : 2, i < 3 ? 3 : 1, i < 3 ? FLAME : EMBER, { z: 0.1485, e: 0.95 - i * 0.11 }); }
  if (st === "spent" && t < 18) for (let i = 0; i < 6; i++) { const y = gy - 2 - (1.6 + hash(i)) * t + 0.14 * t * t; if (y < gy + 5) rect(Math.round(gx + (i - 2.5) * 0.9 * t), Math.round(y), 1, 1, i % 2 ? CORE : EMBER, { z: 0.146, e: 1 - t / 18 }); }
}

export function sanctumActorLights(room) {
  const out = [], warm = [1.0, 0.70, 0.40];
  for (const a of room.actors ?? []) {
    if (!a.alive) continue;
    if (a.kind === "penitent") {
      const alert = a.state === "hear" ? clamp(a.timer / PENITENT.hear) : a.state === "tell" ? 1 : 0;
      out.push({ x: a.x - a.face * 3, y: a.feet - 28, radius: 52 + 12 * alert, color: warm, intensity: 0.75 + 0.45 * alert, shadow: false });
      if (a.state === "tell") out.push({ x: penitentSpot(a), y: a.feet - 4, radius: 26, color: warm, intensity: 0.7 * clamp(a.timer / PENITENT.tell), shadow: false });
    }
    if (a.kind === "censer-moth") out.push({ x: a.censer.x, y: a.censer.y, radius: 46, color: warm, intensity: a.state === "haul" ? 0.5 + 0.8 * clamp(a.timer / 36) : a.state === "swing" ? 1.4 : 0.6, shadow: false });
  }
  return out;
}
