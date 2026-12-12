// The Gilded Spire's two regular enemies (Milestone 4.5c), kinds for actors.js. Each has one tell
// and one answer, and each teaches something Aurelia's wing asks for:
//   Choir Sentinel  a tall gold-armoured guard. It heaves its halberd overhead, then drops into a
//                   low lunge, the blade sweeping at hip height: jump it, then strike while it is
//                   still bent. Standing it is too tall to jump; bent, it can be vaulted.
//   Bell Moth       a pale flier. It tips its bell's mouth at the spot where the Vessel stands and
//                   dives down that one line, then hangs ringing: step off the line, then strike.
// Times are ticks, distances px.
import { hitsBox, rect } from "../engine/physics.js";

export const SENTINEL = {
  w: 18, h: 44, hp: 100, low: 30, speed: 0.35,
  sense: 70, band: 48, turn: 26, tell: 34,
  step: 2, steps: 8, reach: 44, grow: 11, height: 14, active: 14, recover: 50, rise: 12, cooldown: 26,
};
export const MOTH = {
  w: 14, h: 18, hp: 40, drift: 22, bob: 5, sense: 150, tell: 34, speed: 5, over: 10, far: 190,
  ring: 48, climb: 1.4, cooldown: 40, sting: 6,
};

function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
const enter = (a, state) => { a.state = state; a.timer = 0; };

// ---- Choir Sentinel ------------------------------------------------------------------------------

const bent = a => a.state === "lunge" || a.state === "recover" || a.state === "rise";
// Just risen it keeps the bent box (stooped) until the Vessel has its feet on something.
// Upright it stands 44 px, above the Vessel's 43 px jump; bent over the halberd it is 30.
export function sentinelBox(a) {
  const h = bent(a) || a.stooped ? SENTINEL.low : SENTINEL.h;
  return rect(a.b.x, a.feet - h, a.b.w, h);
}
// The blade's hit box while the lunge is live (null otherwise): from its front edge out to the
// halberd's reach, hip height down to the floor, never through a wall.
export function halberdBox(a) {
  if (a.state !== "lunge" || a.timer > SENTINEL.active || !a.blade) return null;
  const front = a.face > 0 ? a.b.x + a.b.w : a.b.x;
  return rect(a.face > 0 ? front : front - a.blade, a.feet - SENTINEL.height, a.blade, SENTINEL.height);
}
function bladeRoom(a, map) {
  const front = a.face > 0 ? a.b.x + a.b.w : a.b.x;
  let d = 0;
  while (d < SENTINEL.reach && !solidAt(map, front + a.face * (d + 2), a.feet - 8)) d += 2;
  return d;
}
const footing = (a, map, ahead) => solidAt(map, (a.face > 0 ? a.b.x + a.b.w : a.b.x) + a.face * ahead, a.feet + 1) && !map.wallAt(a.b, a.face);

// How far the lunge can still carry it before its beat ends.
const stride = (a, lo, hi) => Math.max(0, Math.min(SENTINEL.step * SENTINEL.steps, SENTINEL.step * SENTINEL.steps + (a.face > 0 ? hi - a.x : a.x - lo)));

export function sentinelThink(a, game) {
  const { player, room } = game, S = SENTINEL;
  a.state ??= "patrol";
  a.turning ??= 0;
  if (player.b.grounded) a.stooped = false;
  a.timer++;
  a.b.vx = 0;
  const dx = player.x - a.x, [lo, hi] = a.patrol ?? [-Infinity, Infinity];
  const near = player.hp > 0 && player.feet >= a.feet - S.band && player.feet <= a.feet + 4 && Math.abs(dx) < S.sense;
  // It only swings at what the blade can reach from where it stands on its beat.
  const ahead = Math.sign(dx) === a.face, reaches = Math.abs(dx) < S.w / 2 + stride(a, lo, hi) + S.reach + 2;
  switch (a.state) {
    case "patrol":
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      if (near && ahead && reaches) {
        a.turning = 0;
        if (!a.cool) { enter(a, "tell"); game.cue("sentinel-tell", { x: a.x }); }
        break;
      }
      if (near && !ahead) { if (++a.turning >= S.turn) { a.face = -a.face; a.turning = 0; } break; }
      a.turning = 0;
      if (a.b.grounded && (!footing(a, room.map, 1) || (a.face > 0 && a.x >= hi) || (a.face < 0 && a.x <= lo))) a.face = -a.face;
      a.b.vx = a.b.grounded ? a.face * S.speed : 0;
      break;
    case "tell":
      if (a.timer >= S.tell) { a.blade = 0; enter(a, "lunge"); game.cue("sentinel-sweep", { x: a.x }); }
      break;
    case "lunge": {
      // The drive forward keeps to its own beat and floor, so the shrine and the doors stay clear.
      if (a.timer <= S.steps && stride(a, lo, hi) > 0 && footing(a, room.map, S.step)) a.b.vx = a.face * S.step;
      a.blade = Math.min(bladeRoom(a, room.map), S.grow * a.timer);
      if (a.timer > S.active) enter(a, "recover");
      break;
    }
    case "recover":
      if (a.timer >= S.recover) enter(a, "rise");
      break;
    case "rise": {
      // Straightening up. It stays bent while the Vessel is over it, so a vault or a pogo begun in
      // the punish always ends clear.
      const over = Math.abs(dx) < S.w / 2 + 12 && player.feet <= a.feet - S.low + 4;
      if (a.timer >= S.rise && !over) { enter(a, "patrol"); a.cool = S.cooldown; a.stooped = !player.b.grounded; }
      break;
    }
  }
  const blade = halberdBox(a);
  if (blade && hitsBox(blade, player.b)) player.hurt(8, a.x);
}

// ---- Bell Moth -----------------------------------------------------------------------------------

export function mothInit(a) {
  Object.assign(a, { state: "hover", home: { x: a.spawn.x, y: a.spawn.feet - MOTH.h / 2 }, cool: MOTH.cooldown, aim: Math.PI / 2, tip: 0 });
}
const centre = a => ({ x: a.x, y: a.b.y + MOTH.h / 2 });
const put = (a, x, y) => { a.b.x = x - MOTH.w / 2; a.b.y = y - MOTH.h / 2; };
// The clapper ahead of the bell's mouth, the dive's sting.
export function stingBox(a) {
  if (a.state !== "dive") return null;
  const c = centre(a), s = MOTH.sting;
  return rect(c.x + Math.cos(a.aim) * 12 - s / 2, c.y + Math.sin(a.aim) * 12 - s / 2, s, s);
}

export function mothThink(a, game) {
  const { player, room } = game, M = MOTH, c = centre(a), [lo, hi] = a.patrol ?? [-Infinity, Infinity];
  a.timer++;
  // It only wakes for a Vessel inside its own bay (the patrol limits), never one on the climb.
  const p = { x: player.x, y: player.feet - 8 };
  const inBay = player.hp > 0 && p.x >= lo && p.x <= hi && Math.hypot(p.x - c.x, p.y - c.y) < M.sense && p.y > c.y - 24;
  switch (a.state) {
    case "hover": {
      a.cool = Math.max(0, a.cool - 1);
      a.tip = Math.max(0, a.tip - 0.08);
      a.face = p.x < c.x ? -1 : 1;
      put(a, a.home.x + Math.sin(a.timer * 0.021) * M.drift, a.home.y + Math.sin(a.timer * 0.06) * M.bob);
      if (inBay && !a.cool) {
        // The line is fixed on the tell's first tick: where the mouth points is where it goes.
        const to = { x: Math.max(lo, Math.min(hi, p.x)), y: p.y };
        a.aim = Math.atan2(to.y - c.y, to.x - c.x);
        a.run = Math.min(M.far, Math.hypot(to.x - c.x, to.y - c.y) + M.over);
        a.face = Math.cos(a.aim) < 0 ? -1 : 1;
        enter(a, "tell");
        game.cue("moth-tell", { x: a.x });
      }
      break;
    }
    case "tell":
      a.tip = Math.min(1, a.timer / 12);
      if (a.timer >= M.tell) { a.gone0 = 0; enter(a, "dive"); game.cue("moth-dive", { x: a.x }); }
      break;
    case "dive": {
      let stop = false;
      for (let i = 0; i < M.speed && !stop; i++) {
        const q = centre(a), nx = q.x + Math.cos(a.aim), ny = q.y + Math.sin(a.aim);
        if ([[-7, -9], [6, -9], [-7, 8], [6, 8]].some(([ox, oy]) => solidAt(room.map, nx + ox, ny + oy))) stop = true;
        else { put(a, nx, ny); a.gone0++; if (a.gone0 >= a.run) stop = true; }
      }
      if (stop) { a.landed = solidAt(room.map, a.x, a.feet + 3); enter(a, "ring"); game.cue("moth-ring", { x: a.x }); }
      break;
    }
    case "ring":
      a.tip = Math.max(0, 1 - a.timer / 10);
      if (a.timer >= M.ring) enter(a, "rise");
      break;
    case "rise": {
      const dx = a.home.x - c.x, dy = a.home.y - c.y, d = Math.hypot(dx, dy);
      if (d <= M.climb) { put(a, a.home.x, a.home.y); a.cool = M.cooldown; enter(a, "hover"); break; }
      // Home by the straight way, but it goes round the Vessel: up, aside, or waiting its turn.
      const away = Math.sign(c.x - player.x) || 1, b = player.b, g = 4;
      const open = ([ux, uy]) => ![[-7, -9], [6, -9], [-7, 8], [6, 8]].some(([ox, oy]) => solidAt(room.map, c.x + ux * M.climb + ox, c.y + uy * M.climb + oy));
      const free = way => {
        if (!open(way)) return false;
        const nx = c.x + way[0] * M.climb, ny = c.y + way[1] * M.climb;
        const gap = (x, y) => Math.max(Math.abs(x - player.x) - M.w / 2 - b.w / 2, Math.abs(y - p.y) - M.h / 2 - b.h / 2);
        return gap(nx, ny) > g || gap(nx, ny) > gap(c.x, c.y);
      };
      // Under a ledge (stone shuts both the straight way and up) it only ever edges out toward home.
      const home = [dx / d, dy / d], up = [0, -1];
      const go = (open(home) || open(up) ? [home, up, [away, 0], [-away, 0]] : [[Math.sign(dx) || 1, 0]]).find(free);
      if (go) put(a, c.x + go[0] * M.climb, c.y + go[1] * M.climb);
      break;
    }
  }
  const sting = stingBox(a);
  if (sting && hitsBox(sting, player.b)) player.hurt(8, a.x);
}
