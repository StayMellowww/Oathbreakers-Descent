// The Mirror-Spire Gardens' two regular enemies (Milestone 4.8c), kinds for actors.js. Each has one
// tell and one answer, and each teaches something Syrinx's wing asks for:
//   Glass Sentry  a narrow duelist of silvered glass. It mirrors the Vessel's steps to keep its
//                 measure, and its guard turns every strike from the front and from above; a turned
//                 strike draws a quicker thrust. It draws its rapier back, a glint running to the point, then
//                 thrusts long and level: jump the blade, and strike while the arm is out.
//   Mirror Moth   folded edge-on it is one thin upright line of silver, and harmless. A shimmer climbs
//                 the line, glints mark the curve it will take, and it sweeps down that curve: step
//                 off the curve (a jump goes up into its wings), then strike while it hangs with
//                 its wings open. Then it turns edge-on and is gone, and the line shows again in the alcove.
// Times are ticks, distances px.
import { hitsBox, rect } from "../engine/physics.js";

export const SENTRY = {
  w: 12, h: 34, low: 24, hp: 80, speed: 0.4, close: 0.7, back: 0.85,
  sense: 120, band: 44, turn: 22,
  near: 34, far: 48, range: 52,         // its measure (front edge to the Vessel), and when it thrusts
  tell: 38, quick: 28,                  // drawing back; after a turned strike
  step: 2, steps: 7, grow: 15, reach: 44, under: 8, over: 15, active: 12,   // the blade: 8 to 15 px up
  recover: 50, rise: 12, hold: 30, notice: 45, cooldown: 36,
};
export const MIRROR_MOTH = {
  w: 14, h: 14, hp: 40, sense: 190, tell: 44, glints: 22, speed: 4.5, skim: 34,
  hang: 52, fold: 14, away: 40, cooldown: 34,
};

function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
const enter = (a, state) => { a.state = state; a.timer = 0; };
const front = a => (a.face > 0 ? a.b.x + a.b.w : a.b.x);

// ---- Glass Sentry --------------------------------------------------------------------------------

const extended = a => a.state === "thrust" || a.state === "recover" || a.state === "rise";
// Upright it stands 34 px; with the arm out it is bent low enough to vault.
export const sentryBox = a => { const h = extended(a) || a.stooped ? SENTRY.low : SENTRY.h; return rect(a.b.x, a.feet - h, a.b.w, h); };
// The guard turns strikes from the front, and a pogo on its head, until the thrust leaves it; it is
// back as the Sentry straightens. `seen` is the Vessel's x.
export const sentryHelmed = a => a.alive && (a.state === "guard" || a.state === "tell" || a.state === "rise");
export const sentryShielded = a => sentryHelmed(a) && Math.sign((a.seen ?? a.x) - a.x) === a.face;
// The rapier's hit box while the thrust is live: a level strip from its front edge to the point.
export function rapierBox(a) {
  if (a.state !== "thrust" || a.timer > SENTRY.active || !a.blade) return null;
  return rect(a.face > 0 ? front(a) : front(a) - a.blade, a.feet - SENTRY.over, a.blade, SENTRY.over - SENTRY.under);
}
function bladeRoom(a, map) {
  let d = 0;
  while (d < SENTRY.reach && !solidAt(map, front(a) + a.face * (d + 2), a.feet - 12)) d += 2;
  return d;
}
// It can step `way` (±1) without leaving its beat, its floor, or meeting a wall.
function canStep(a, map, way, by) {
  const [lo, hi] = a.patrol ?? [-Infinity, Infinity], edge = way > 0 ? a.b.x + a.b.w : a.b.x;
  if (way > 0 ? a.x + by > hi : a.x - by < lo) return false;
  return solidAt(map, edge + way * by, a.feet + 1) && !map.wallAt(a.b, way);
}

export function sentryThink(a, game) {
  const { player, room } = game, S = SENTRY, map = room.map;
  a.state ??= "guard";
  a.turning ??= 0;
  const struck = (a.ward ?? 0) >= 10;                     // a strike turned since its last tick
  a.ward = Math.max(0, (a.ward ?? 0) - 1);
  if (player.b.grounded) a.stooped = false;
  a.timer++;
  a.b.vx = 0;
  a.seen = player.x;
  const dx = player.x - a.x, gap = Math.abs(dx) - S.w / 2, ahead = Math.sign(dx) === a.face;
  const near = player.hp > 0 && player.feet >= a.feet - S.band && player.feet <= a.feet + 4 && Math.abs(dx) < S.sense;
  const go = (way, by) => { if (a.b.grounded && canStep(a, map, way, by)) { a.b.vx = way * by; return true; } return false; };
  // A blow turned on its guard, from in front or overhead, always draws the quicker thrust.
  const riposte = () => { a.draw = S.quick; a.face = Math.sign(dx) || a.face; a.turning = 0; a.stooped = !player.b.grounded; enter(a, "tell"); game.cue("sentry-tell", { x: a.x }); };
  switch (a.state) {
    case "guard": {
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      if (struck && player.hp > 0) { riposte(); break; }
      if (near && !ahead) { if (++a.turning >= S.turn) { a.face = -a.face; a.turning = 0; } break; }
      a.turning = 0;
      // It takes the Vessel's measure first: the footwork shows before any thrust.
      if (near && !a.noticed) a.cool = Math.max(a.cool, S.notice);
      a.noticed = near;
      if (near) {
        // It thrusts only at a Vessel the blade would reach, standing where it is.
        // (At the end of its beat it cannot step in, so it waits for the Vessel to come closer.)
        const [lo, hi] = a.patrol ?? [-Infinity, Infinity], into = Math.max(0, Math.min(S.step * S.steps, a.face > 0 ? hi - a.x : a.x - lo));
        if (!a.cool && gap < Math.min(S.range, S.reach + into - 2)) { a.draw = S.tell; enter(a, "tell"); game.cue("sentry-tell", { x: a.x }); break; }
        // The measure: it gives ground as the Vessel comes on and follows as it backs away.
        if (gap < S.near) go(-a.face, S.back); else if (gap > S.far) go(a.face, S.close);
        break;
      }
      if (!go(a.face, S.speed) && a.b.grounded) a.face = -a.face;
      break;
    }
    case "tell":
      if (a.timer >= a.draw) { a.blade = 0; enter(a, "thrust"); game.cue("sentry-thrust", { x: a.x }); }
      break;
    case "thrust":
      if (a.timer <= S.steps) go(a.face, S.step);
      a.blade = Math.min(bladeRoom(a, map), S.grow * a.timer);
      if (a.timer > S.active) enter(a, "recover");
      break;
    case "recover":
      if (a.timer >= S.recover) enter(a, "rise");
      break;
    case "rise": {
      if (struck && player.hp > 0) { riposte(); break; }
      // It stays low while the Vessel is over it, so a vault begun in the punish ends clear.
      const over = Math.abs(dx) < S.w / 2 + 12 && player.feet <= a.feet - S.low + 4;
      if (a.timer >= S.rise && (!over || a.timer >= S.rise + S.hold)) { enter(a, "guard"); a.cool = S.cooldown; a.stooped = !player.b.grounded; }
      break;
    }
  }
  const blade = rapierBox(a);
  if (blade && hitsBox(blade, player.b)) player.hurt(8, a.x);
}

// ---- Mirror Moth ---------------------------------------------------------------------------------

const M = MIRROR_MOTH;
const centre = a => ({ x: a.x, y: a.b.y + M.h / 2 });
const put = (a, x, y) => { a.b.x = x - M.w / 2; a.b.y = y - M.h / 2; };
export function mirrorMothInit(a) {
  const y = a.spawn.feet - M.h / 2;
  Object.assign(a, { state: "folded", perches: [{ x: a.spawn.x - 10, y }, { x: a.spawn.x + 10, y }], perch: 0, cool: M.cooldown, heading: Math.PI / 2 });
  put(a, a.perches[0].x, y);
}
// A line of silver harms nobody; only the sweep and the open wings do. Edge-on and gone, nothing
// can reach it.
export const mirrorMothHarmless = a => a.state !== "sweep" && a.state !== "hang";
export const mirrorMothGone = a => a.state === "away";

const blocked = (map, x, y) => map.query(x - M.w / 2, y - M.h / 2, M.w, M.h).some(t => x - M.w / 2 < t.x + t.w && x + M.w / 2 > t.x && y - M.h / 2 < t.y + t.h && y + M.h / 2 > t.y);
// The curve from the perch to the Vessel and on past it, level, for `skim` px or to the end of its
// floor: points 1 px or so apart. Tries the straightest bow first; null if stone shuts every one.
export function sweepPath(map, from, to) {
  const bows = [];
  for (const cy of [from.y + 6, from.y + (to.y - from.y) * 0.55, to.y]) for (let k = 0; k <= 144; k += 8) for (const s of k ? [-1, 1] : [1]) bows.push([to.x + s * k, cy, k + Math.abs(cy - from.y) * 0.2]);
  bows.sort((p, q) => p[2] - q[2]);
  for (const [cx, cy] of bows) {
    const path = [], n = 160;
    let ok = true, px = from.x, py = from.y;
    for (let i = 1; i <= n && ok; i++) {
      const u = i / n, x = (1 - u) ** 2 * from.x + 2 * u * (1 - u) * cx + u * u * to.x, y = (1 - u) ** 2 * from.y + 2 * u * (1 - u) * cy + u * u * to.y;
      if (blocked(map, x, y)) ok = false;
      if (Math.hypot(x - px, y - py) >= 1) { path.push({ x, y }); px = x; py = y; }
    }
    if (!ok) continue;
    // On past the Vessel, the way the curve was going (a straight drop goes away from the perch).
    const way = Math.sign(to.x - cx) || Math.sign(to.x - from.x) || 1;
    for (let d = 1; d <= M.skim; d++) {
      const x = to.x + way * d;
      if (blocked(map, x, to.y) || !solidAt(map, x, to.y + 16)) break;
      path.push({ x, y: to.y });
    }
    return { path, way, reach: path.length };
  }
  return null;
}

export function mirrorMothThink(a, game) {
  const { player, room } = game, c = centre(a), [lo, hi] = a.patrol ?? [-Infinity, Infinity];
  a.timer++;
  switch (a.state) {
    case "folded": {
      a.cool = Math.max(0, a.cool - 1);
      if (a.hp < a.maxHp && !a.stung) { a.stung = true; a.cool = 0; }   // the first blow wakes it
      put(a, a.perches[a.perch].x, a.perches[a.perch].y + Math.sin(a.age * 0.05) * 1.5);
      const p = { x: player.x, y: player.feet - 8 };
      a.face = p.x < c.x ? -1 : 1;
      // It wakes only for a Vessel on its feet in its own bay that a curve can reach.
      if (a.cool || player.hp <= 0 || !player.b.grounded || p.x < lo || p.x > hi || p.y < c.y || Math.hypot(p.x - c.x, p.y - c.y) > M.sense) break;
      const sweep = sweepPath(room.map, c, p);
      if (!sweep) break;
      Object.assign(a, { path: sweep.path, way: sweep.way, at: 0 });   // fixed on the shimmer's first tick
      enter(a, "shimmer");
      game.cue("mirror-moth-tell", { x: a.x });
      break;
    }
    case "shimmer":
      if (a.timer >= M.tell) { const q = a.path[Math.min(4, a.path.length - 1)]; a.heading = Math.atan2(q.y - c.y, q.x - c.x); a.face = Math.sign(q.x - c.x) || a.face; enter(a, "sweep"); game.cue("mirror-moth-sweep", { x: a.x }); }
      break;
    case "sweep": {
      a.at = Math.min(a.path.length - 1, a.at + M.speed);
      const q = a.path[Math.floor(a.at)];
      a.heading = Math.atan2(q.y - c.y, q.x - c.x);
      if (Math.abs(q.x - c.x) > 1.5) a.face = Math.sign(q.x - c.x);       // no flip as the curve passes upright
      put(a, q.x, q.y);
      if (a.at >= a.path.length - 1) { a.face = a.way; enter(a, "hang"); }
      break;
    }
    case "hang":
      if (a.timer >= M.hang) { enter(a, "fold"); game.cue("mirror-moth-fold", { x: a.x }); }
      break;
    case "fold":
      if (a.timer >= M.fold) enter(a, "away");
      break;
    case "away":
      if (a.timer >= M.away) { a.perch = 1 - a.perch; a.cool = M.cooldown; put(a, a.perches[a.perch].x, a.perches[a.perch].y); enter(a, "folded"); }
      break;
  }
}
