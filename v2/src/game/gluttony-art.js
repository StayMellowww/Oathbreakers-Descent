// Milestone 4.10e art for the Gluttony wing's rewards: the altar's chalice sigil, Vorag's Remembrance (the
// Supper Token), what he swallowed running back out of him in the claim, and the Lamprey Greatsword Cassian
// forges from the token: off the anvil, in the Vessel's hands (vessel-rig.js swings it from these parts) and
// its bite. Drawn in code (AGENTS.md).
import { hash } from "./materials.js";

const OUT = [0.04, 0.035, 0.05], RED = [0.80, 0.24, 0.12], HOT = [1.0, 0.58, 0.26], WHITE = [1.0, 0.92, 0.74];
export const GLUT = [0.76, 0.80, 0.36], GLUT_DEEP = [0.36, 0.42, 0.14], GLUT_HOT = [0.96, 0.98, 0.72], TOKEN_GLOW = [0.90, 0.84, 0.60];

// Gluttony's sigil: a chalice filled past its brim, as the Great Door's medallion has it.
const CUP = ["###########", "#.........#", ".#..###..#.", ".#########.", "..#######..", "....###....", ".....#.....", "....###....", "..#######.."];
export const chaliceCells = CUP.flatMap((row, j) => [...row].flatMap((c, i) => c === "#" ? [[i - 5, j]] : []));

// The Supper Token: an eight-sided tin token on a hole for its string. One side is lettered in two lines (ADMIT
// / ONE); the other a thumb has worn to a smooth shallow dish. It turns over as it hangs. (x, y) its middle.
const TIN = { rim: [0.92, 0.88, 0.72], face: [0.60, 0.56, 0.46], low: [0.36, 0.33, 0.30], mark: [0.13, 0.11, 0.13], worn: [0.78, 0.74, 0.62] };
export const TOKEN_FACE = TIN.face;
const ADMIT = [[-4, -1], [-3, -1], [-1, -1], [0, -1], [1, -1], [3, -1], [4, -1], [-3, 1], [-2, 1], [0, 1], [2, 1], [3, 1]];
const inside = (i, j) => Math.abs(i) <= 6 && Math.abs(j) <= 5 && Math.abs(i) + Math.abs(j) <= 8;
export function supperToken(rect, x, y, { heat = 0, tick = 0, turn = null, gone = 0, size = 1 } = {}) {
  const C = heat > 0.75 ? { rim: WHITE, face: HOT, low: [0.92, 0.42, 0.18], mark: RED, worn: WHITE } : heat > 0.35 ? { rim: HOT, face: RED, low: [0.54, 0.15, 0.10], mark: [0.28, 0.07, 0.07], worn: HOT } : TIN;
  const c = Math.cos(turn ?? tick * 0.055), k = Math.max(0.16, Math.abs(c)), front = c >= 0, e = 0.1 + heat * 0.7;
  const at = (i, j) => { const q = Math.round(i / (k * size)), r = Math.round(j / size); return Math.abs(i) <= 6 * k * size + 0.5 && inside(Math.max(-6, Math.min(6, q)), r) ? [q, r] : null; };
  for (let j = -7; j <= 7; j++) for (let i = -8; i <= 8; i++) {
    if (gone && hash(i + 20, j + 20, 5) < gone) continue;
    const s = at(i, j);
    if (!s) { if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) rect(x + i, y + j, 1, 1, OUT, { z: 0.1395 }); continue; }
    const [q, r] = s, edge = !at(i - 1, j) || !at(i + 1, j) || !inside(q, r - 1) || !inside(q, r + 1), lit = r < 0 || i < 0;
    if (Math.abs(q) < 1 && r === -3) { rect(x + i, y + j, 1, 1, OUT, { z: 0.139 }); continue; }
    const dish = !front && (q / 3.6) ** 2 + ((r - 1) / 3) ** 2 < 1, col = edge ? (lit ? C.rim : C.low) : dish ? (r > 1 ? C.worn : C.low) : front && ADMIT.some(([a, b]) => a === q && b === r) ? C.mark : C.face;
    rect(x + i, y + j, 1, 1, col, { z: 0.139, e: col === C.rim || col === C.worn ? e + 0.3 : col === C.mark ? heat * 0.3 : e });
  }
}

// The way to a Vessel on a ledge: along the floor, a leap out round the ledge's lip, down onto it and along it to them.
function overLip(a, b, ledge, ground) {
  const out = ledge.x0 < 320 ? 1 : -1, lip = out > 0 ? ledge.x1 : ledge.x0, off = Math.max(lip * out + 14, Math.min(a.x * out, lip * out + 70)) * out, way = Math.sign(off - a.x) || 1;
  const P = [[a.x, a.y]], far = Math.abs(a.x - off);
  if (far > 30) for (let x = a.x + way * 14; (off - x) * way > 0; x += way * 10) P.push([x, ground(x) - 3]);
  P.push([off, Math.min(a.y, ground(off) - 4)], [lip + out * 13, (ledge.feet + a.y) / 2], [lip + out * 8, ledge.feet - 4], [lip - out * 2, ledge.feet - 9], [lip - out * 12, ledge.feet - 3]);
  for (let x = lip - out * 20; (x - b.x) * out > 6; x -= out * 8) P.push([x, ledge.feet - 3]);
  P.push([b.x, b.y]);
  // A step a pixel, and its corners rounded off.
  const Q = [];
  for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let j = 0; j < m; j++) Q.push([x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m]); }
  return Q.map((_, i) => { let x = 0, y = 0, m = 0; for (let j = Math.max(0, i - 7); j <= Math.min(Q.length - 1, i + 7); j++) { x += Q[j][0]; y += Q[j][1]; m++; } return [x / m, y / m]; });
}

// One gout of what he swallowed, from his mouth to the Vessel: it falls to the floor, runs along whatever is
// there (the stone, or the face of the water), and climbs to them. `head` and `tail` are how far along its ends
// have come (0 to 1); `ground` gives the surface at a column.
export function gout(rect, a, b, head, tail, { ground, ledge = null, tick = 0, i = 0, big = 1 } = {}) {
  if (head <= tail) return;
  const dx = b.x - a.x, far = Math.abs(dx), way = Math.sign(dx) || 1, path = ledge && overLip(a, b, ledge, ground), n = path ? path.length - 1 : Math.max(24, Math.ceil(far * 0.8 + Math.abs(b.y - a.y))), s = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));
  const near = clamp((far - 24) / 60);   // close beside him it does not reach the floor
  const at = u => {
    if (path) return path[Math.min(n, Math.round(u * n))];
    const x = a.x + dx * (u < 0.86 ? u * 1.05 : 0.903 + (u - 0.86) * 0.693), g = ground(x) - 2 - Math.abs(Math.sin(u * 14 + tick * 0.2 + i)) * 1.6;
    const line = a.y + (b.y - a.y) * u, k = s(clamp(u / 0.16)) * (1 - s(clamp((u - 0.76) / 0.24))) * near;
    return [x, line + (g - line) * k];
  };
  const seen = new Set(), put = (x, y, c, e) => { x = Math.round(x); y = Math.round(y); const key = x * 4096 + y; if (seen.has(key) || y >= ground(x) || (ledge && x >= ledge.x0 && x < ledge.x1 && y >= ledge.feet && y < ledge.feet + 10)) return; seen.add(key); rect(x, y, 1, 1, c, { z: 0.14, e }); };
  for (let j = Math.floor(head * n); j >= tail * n; j--) {
    const u = j / n, [x, y] = at(u), k = clamp((u - tail) / Math.max(0.02, head - tail)), r = (0.7 + 2.3 * k * k) * big, lead = head < 1 && k > 0.86;
    // Its bright skin on top, then its body, then the dark of it.
    for (let q = -Math.ceil(r); q <= r; q++) { const c = q < -r + 1 ? (lead || (j + tick) % 9 < 3 ? GLUT_HOT : GLUT) : q < r * 0.3 ? GLUT : GLUT_DEEP; put(x, y + q, c, c === GLUT_HOT ? 1.2 : c === GLUT ? 0.85 : 0.4); if (r > 1.6) put(x - way, y + q, c, c === GLUT_HOT ? 1.2 : 0.7); }
    // Drops thrown off it.
    if (j % 7 === 0) put(x - way * 2, y - r - 1 - hash(j, i, tick >> 2) * 4, GLUT, 0.8 * k);
  }
}

// ---- The Lamprey Greatsword ----------------------------------------------------------------------
// A slab of eel as long as the Vessel is tall and more: black-olive hide, a pale belly toward the cut with
// hooked teeth down it, a groove of milk teeth along its fuller, two ribs for a guard, and for a point the round mouth.
export const LAMPREY = { hide: [0.25, 0.27, 0.29], lit: [0.62, 0.65, 0.62], dark: [0.12, 0.12, 0.15], belly: [0.72, 0.64, 0.56], tooth: [0.98, 0.93, 0.76], lip: [0.78, 0.58, 0.56], gum: [0.40, 0.14, 0.20], pit: [0.05, 0.03, 0.05], rib: [0.80, 0.74, 0.60], grip: [0.36, 0.25, 0.24], ink: OUT };
const HOT_BLADE = { hide: RED, lit: HOT, dark: [0.5, 0.14, 0.08], belly: HOT, tooth: WHITE, lip: WHITE, gum: HOT, pit: RED, rib: HOT, grip: RED, ink: OUT };
const MOUTH = 5.6;
// What stands at (r along it from the hand, s across it, toward the cut) of a sword `reach` long: [colour, glow],
// or null. gape 0 shut to 1 open. `fed` (0 to 9) is how far its groove has filled: at 9 its mouth is lit too.
export function lampreyAt(r, s, reach, { gape = 0.7, hot = false, fed = 9 } = {}) {
  const C = hot ? HOT_BLADE : LAMPREY, cx = reach - MOUTH + 1.5, neck = cx - 3.5;
  if (r < -7 || r > reach + 3) return null;
  // Two ribs, hooked forward, for a guard; the grip.
  if (r < 7) {
    const bow = 5 + Math.abs(s) * 0.22 + (Math.abs(s) > 5 ? (Math.abs(s) - 5) * 0.7 : 0);
    if (Math.abs(s) <= 7 && Math.abs(r - bow) < (Math.abs(s) > 5.5 ? 0.7 : 1.1)) return [C.rib, 0.35];
    if (r < 5 && Math.abs(s) < 1.1) return [r < -5.4 ? C.rib : Math.round(r) % 2 ? C.grip : C.dark, 0.15];
    if (r < 5.5) return null;
  }
  // The mouth: a pale lip, a ring of teeth, a pit with a light in it.
  const d = Math.hypot(r - cx, s);
  if (d <= MOUTH) {
    if (d > MOUTH - 1.15) return [s < 0 ? C.lit : C.lip, 0.4];
    const open = 1.1 + (MOUTH - 2.4) * gape, g = Math.atan2(s, r - cx), n = Math.round(g / (Math.PI / 4));
    if (d < open) return d < 1.6 && fed >= 9 ? [GLUT, 1.0] : [C.pit, 0];
    return Math.abs(g - n * Math.PI / 4) * d < 0.75 ? [C.tooth, 0.7] : [C.gum, 0.2];
  }
  if (r > neck + 2) return null;
  // The slab: heaviest past its middle, drawn in at the neck.
  const t = Math.max(0, Math.min(1, (r - 6) / (neck - 6))), hw = 3.2 + 1.9 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.72) - 1.2 * Math.max(0, t - 0.8) * 5 * 0.5;
  if (s > hw) { const k = ((r - 8) % 4.6 + 4.6) % 4.6; return r > 9 && r < neck - 1 && s < hw + 2.4 - k * 0.9 && k < 2.2 ? [C.tooth, 0.75] : null; }
  if (s < -hw) return null;
  if (s < -hw + 1) return [C.lit, 0.4];
  if (r > 8.5 && r < neck - 1.5 && Math.abs(s + 0.6) < 0.85) return (r - 8.5) / (neck - 10) < fed / 9 ? [fed >= 9 && s < -0.6 ? GLUT_HOT : GLUT, fed >= 9 ? 1.1 : 0.8] : [C.pit, 0];
  if (s > hw - 1.7) return [C.belly, 0.3];
  return [s > hw - 2.7 ? C.dark : C.hide, 0.14];
}
// Its cells, turned to angle g about the hand at (hx, hy): [x, y, colour, glow], with ink round them. flip puts its
// cutting side the other way.
export function lampreyCells(hx, hy, g, reach, { gape = 0.7, hot = false, flip = 1, ink = true, fed = 9 } = {}) {
  const c = Math.cos(g), s = Math.sin(g), cells = [], R = Math.ceil(reach + 5), from = -10;
  const xs = [from * c, R * c], ys = [from * s, R * s], x0 = Math.floor(Math.min(...xs)) - 9, x1 = Math.ceil(Math.max(...xs)) + 9, y0 = Math.floor(Math.min(...ys)) - 9, y1 = Math.ceil(Math.max(...ys)) + 9;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, own = new Array(w * h).fill(null);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = x0 + i, dy = y0 + j; own[j * w + i] = lampreyAt(dx * c + dy * s, (dy * c - dx * s) * flip, reach, { gape, hot, fed }); }
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const n = j * w + i, q = own[n];
    if (q) cells.push([hx + x0 + i, hy + y0 + j, q[0], q[1]]);
    else if (ink && (own[n - 1] || own[n + 1] || own[n - w] || own[n + w])) cells.push([hx + x0 + i, hy + y0 + j, OUT, 0]);
  }
  return cells;
}

// The Lamprey Greatsword upright, point up, as it comes off the anvil: hot at first, then its hide, its mouth
// working slowly.
export function lampreyGreatsword(rect, x, y, spin, glow) {
  const hot = glow > 0.6;
  for (const [px, py, c, e] of lampreyCells(x, y + 16, -Math.PI / 2, 37, { gape: 0.55 + 0.35 * Math.sin(spin * 9), hot })) rect(px, py, 1, 1, c, { z: c === OUT ? 0.1385 : 0.138, e: c === OUT ? 0 : e + glow * 0.6 });
  // It drips.
  for (let i = 0; i < 4; i++) { const t = (spin * 2 + i * 0.29) % 1; rect(x - 3 + i * 2, y - 10 + i * 5 + Math.round(t * 12), 1, 2, hot ? HOT : GLUT, { z: 0.1374, e: 0.9 * (1 - t) }); }
}

// The groove filled by the ninth blow: a ring of light drawn in to the Vessel's hand, and a small bright cross there.
// While it stays full a glint stays at the hand, and a drop falls from it now and then.
export function lampreyReady(rect, player, since, face) {
  const x = Math.round(player.x + face * 4), y = Math.round(player.feet - 7);
  if (since < 22) {
    const k = since / 22, r = 13 * (1 - k) ** 1.5 + 1;
    for (let i = 0; i < 10; i++) { const g = i / 10 * Math.PI * 2 + since * 0.12; rect(Math.round(x + Math.cos(g) * r), Math.round(y + Math.sin(g) * r), 1, 1, i % 2 ? GLUT_HOT : GLUT, { z: 0.1392, e: 0.6 + 0.9 * k }); }
    if (since > 8) { const n = since < 16 ? 3 : 1; rect(x - n, y, n * 2 + 1, 1, GLUT_HOT, { z: 0.1391, e: 1.5 }); rect(x, y - n, 1, n * 2 + 1, GLUT_HOT, { z: 0.1391, e: 1.5 }); }
  } else { const t = since % 44, n = (since >> 3) % 4 ? 0 : 1; rect(x - n, y, n * 2 + 1, 1, GLUT_HOT, { z: 0.1391, e: 1.4 }); rect(x, y - 1, 1, 3, GLUT, { z: 0.1392, e: 1.1 }); if (t < 5) return; if (t < 11) rect(x, Math.min(player.feet - 1, y + Math.round((t - 4) ** 2 * 0.2)), 1, t < 9 ? 2 : 1, GLUT, { z: 0.1392, e: 0.9 }); }
}
// Struck, what the groove held is thrown out of the hand and lost.
export function lampreySpill(rect, player, t) {
  for (let i = 0; i < 10; i++) { const x = player.x + (hash(i, 7) - 0.5) * (4 + t * 2.2), y = player.feet - 8 - (0.6 + 1.6 * hash(i, 8)) * t + 0.16 * t * t; if (y < player.feet) rect(Math.round(x), Math.round(y), 1, t < 8 ? 2 : 1, i % 3 ? GLUT : GLUT_HOT, { z: 0.1392, e: 1.1 * (1 - t / 21) }); }
}
// What the bite drank: three gulps of light running back to the Vessel over the twelve ticks before it is made
// whole by one Ward, and the ring as it is. `left` is the ticks until then (below 0 after).
export function leechDraught(rect, player, left, from) {
  const cy = player.feet - 10;
  if (left >= 0) for (let i = 0; i < 3; i++) {
    const u = (12 - left - i * 2.4) / 7; if (u < 0 || u > 1) continue; const x = from.x + (player.x - from.x) * u * u, y = from.y + (cy - from.y) * u - Math.sin(u * Math.PI) * 5;
    for (const [dx, dy, w, h, c, e] of [[-2, -1, 5, 3, GLUT_DEEP, 0.6], [-1, -2, 3, 5, GLUT_DEEP, 0.6], [-1, -1, 3, 3, GLUT, 1], [0, 0, 1, 1, GLUT_HOT, 1.6]]) rect(Math.round(x) + dx, Math.round(y) + dy, w, h, c, { z: 0.1392 - 0.0001 * w, e });
  } else {
    const t = -left; if (t > 12) return;
    for (let i = 0; i < 10; i++) { const g = i / 10 * Math.PI * 2, r = 5 + t * 0.8; rect(Math.round(player.x + Math.cos(g) * r), Math.round(cy + Math.sin(g) * r * 1.2), 1, 1, i % 2 ? GLUT : GLUT_HOT, { z: 0.1392, e: 1.2 * (1 - t / 13) }); }
    for (let i = 0; i < 4; i++) rect(Math.round(player.x + (i - 1.5) * 4), Math.round(player.feet - 4 - t * (0.7 + 0.3 * hash(i, 2))), 1, 2, GLUT, { z: 0.1392, e: 1 - t / 13 });
  }
}
