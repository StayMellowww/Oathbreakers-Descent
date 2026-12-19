// The Ruby Sanctum's two regular enemies (Milestone 4.9c), kinds for actors.js. Each has one tell
// and one answer, and each teaches something Ignis's wing asks for:
//   Wax Penitent  a blind, shambling thing caked in wax. It knows the Vessel only by what it hears:
//                 a blow, a dash, a landing (never a step). It turns to the sound, rears its long wax
//                 arm, and brings it down along the floor on the place the last sound came from. So
//                 strike, go quiet and be elsewhere; then strike while its hand is stuck in its own
//                 wax. Once it has heard, its wax sets hard and turns every blow, and a blow turned
//                 hurries the arm. Its hood always turns a pogo until the hand is stuck.
//   Censer Moth   a warm-lit moth that carries a censer on a chain. Its wings go up and it hauls the
//                 censer high behind it, the chain wound round its body (it turns blows), then sweeps it
//                 low across the floor: jump it, then strike while the weight drags the Moth down.
// Times are ticks, distances px.
import { hitsBox, rect } from "../engine/physics.js";

export const PENITENT = {
  w: 22, h: 30, low: 24, hp: 80, speed: 0.5, stride: 14, drag: 12, seek: 0.75,
  hears: 120, band: 56,
  hear: 10, tell: 40, fixed: 16,          // it turns to the sound; rears; in its last ticks the place is fixed
  near: 14, reach: 54, grasp: 60, over: 12, height: 16,   // the blow: from its front edge to 12 px past the place
  fall: 5, active: 8, recover: 44, rise: 14, hold: 30, cooldown: 12, search: 170, wait: 50,
  sets: 5, hurried: 20, grab: 4,                  // the wax sets this far into hearing; a turned blow leaves this much tell;
                                          // struck on the hood, its raised hand grabs there in the tell's last ticks
};
export const CENSER_MOTH = {
  w: 16, h: 14, hp: 40, sense: 140, below: 102, side: 42, above: 40,
  fly: 18, tell: 46, swing: 14, spent: 54, sag: 14, climb: 1.5, cooldown: 44, box: 12,
};

function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
const enter = (a, state) => { a.state = state; a.timer = 0; };
const front = a => (a.face > 0 ? a.b.x + a.b.w : a.b.x);

// ---- Wax Penitent --------------------------------------------------------------------------------

const down = a => a.state === "slam" || a.state === "recover" || a.state === "rise";
export const penitentBox = a => { const h = down(a) || a.stooped ? PENITENT.low : PENITENT.h; return rect(a.b.x, a.feet - h, a.b.w, h); };
// The wax on its hood turns a pogo, until its own blow has it by the arm.
export const penitentHelmed = a => a.alive && a.state !== "slam" && a.state !== "recover";
// Once it has heard, the wax sets and turns cuts too, from any side, until the arm is down.
export const penitentShielded = a => a.alive && (a.state === "tell" || (a.state === "hear" && a.timer > PENITENT.sets));

// What the Vessel did this tick that can be heard: a blow or a dash begun, or a landing. Steps cannot.
const LOUD = new Set(["slash", "pogo", "technique", "art", "miracle", "dash"]);
function listen(a, player) {
  const act = player.action, landed = player.landedAt === player.tick;
  const blow = act && act !== a.lastAct && LOUD.has(act.kind);
  a.lastAct = act;
  if (!(blow || landed) || player.hp <= 0) return null;
  if (Math.abs(player.x - a.x) > PENITENT.hears || player.feet < a.feet - PENITENT.band || player.feet > a.feet + 4) return null;
  return player.x;
}
// Where the arm comes down, px past its front edge, for a sound at x.
const placeOf = (a, x) => Math.max(PENITENT.near, Math.min(PENITENT.reach, (x - front(a)) * a.face));
const gapTo = (a, x) => Math.abs(x - a.x) - PENITENT.w / 2;
export const penitentSpot = a => front(a) + a.face * (a.aim ?? PENITENT.near);
// The blow's hit box on its live ticks: the whole arm, along the floor to just past the place.
export function armBox(a) {
  const S = PENITENT;
  if (a.state !== "slam" || a.timer < S.fall || a.timer > S.fall + S.active) return null;
  const w = a.aim + S.over;
  return rect(a.face > 0 ? front(a) : front(a) - w, a.feet - S.height, w, S.height);
}

// The hand as it falls, ticks 1 to 4 of the blow: from over its head along an arc to the place, as
// drawn (px ahead of its centre, px up). It hurts on the way down, so a jump on the spot is no answer.
export function handAt(a) {
  const k = Math.min(1, a.timer / PENITENT.fall) * Math.PI / 2, x = PENITENT.w / 2 + a.aim;
  return [3 + (x - 3) * Math.sin(k), 3 + 38 * Math.cos(k)];
}
export function handBox(a) {
  const S = PENITENT, grabs = a.state === "tell" && a.felt && a.timer >= S.tell - S.grab;
  if (!grabs && (a.state !== "slam" || a.timer < 1 || a.timer >= S.fall)) return null;
  const [x, h] = grabs ? [3, 41] : handAt(a);
  return rect(a.x + a.face * x - 8, a.feet - h - 8, 16, 16);
}

export function penitentThink(a, game) {
  const { player, room } = game, S = PENITENT, map = room.map, [lo, hi] = a.patrol ?? [-Infinity, Infinity];
  a.state ??= "patrol";
  a.gait = ((a.gait ?? 0) + 1) % (S.stride + S.drag);
  if (player.b.grounded) a.stooped = false;
  const turned = (a.ward ?? 0) >= 10;                       // a blow turned since its last tick
  if (turned) { a.wardHigh = player.feet <= a.box.y + 6; a.seen = (Math.sign(player.x - a.x) || 1) * a.face; }
  a.ward = Math.max(0, (a.ward ?? 0) - 1);
  a.timer++;
  a.b.vx = 0;
  const heard = listen(a, player);
  if (heard !== null) { a.heard = heard; a.heardAt = a.age; }
  // A shamble: the good leg's step, then the other dragged after it.
  const go = speed => {
    const free = a.b.grounded && solidAt(map, front(a) + a.face, a.feet + 1) && !map.wallAt(a.b, a.face) && (a.face > 0 ? a.x < hi : a.x > lo);
    if (free) a.b.vx = a.face * speed * (a.gait < S.stride ? 1 : 0.25);
    return free;
  };
  const turnTo = x => { if (Math.abs(x - a.x) > 2) a.face = x < a.x ? -1 : 1; };
  switch (a.state) {
    case "patrol":
    case "seek":
    case "wait":
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      // A sound in the arm's reach draws the blow; one further off draws the Penitent.
      if (heard !== null) a.due = true;
      if (a.due && !a.cool) {
        a.due = false;
        game.cue("penitent-hear", { x: a.x });
        if (gapTo(a, a.heard) <= S.grasp) { enter(a, "hear"); break; }
        turnTo(a.heard); enter(a, "seek");
      }
      if (a.state === "seek") { if (gapTo(a, a.heard) < 4 || a.timer > S.search || !go(S.seek)) enter(a, "wait"); break; }
      // Where it can go no further it stands, turned to the sound, and listens.
      if (a.state === "wait") { if (a.timer >= S.wait) enter(a, "patrol"); break; }
      if (!go(S.speed) && a.b.grounded) a.face = -a.face;
      break;
    case "hear":
      if (a.timer < S.hear) break;
      turnTo(a.heard); a.aim = placeOf(a, a.heard); a.felt = false; a.from = null; enter(a, "tell"); game.cue("penitent-tell", { x: a.x });
      break;
    case "tell":
      // It goes on listening as the arm goes up: a new sound within reach, on that side, moves the blow.
      if (heard !== null && a.timer < S.tell - S.fixed && Math.sign(heard - a.x) === a.face && gapTo(a, heard) <= S.grasp) a.aim = placeOf(a, heard);
      // A blow turned by the wax shows it exactly where the Vessel is, and hurries the arm.
      if (turned && a.wardHigh) a.felt = true;
      if (turned && a.timer < S.tell - S.hurried && Math.sign(player.x - a.x) === a.face && gapTo(a, player.x) <= S.grasp) { a.heard = player.x; a.aim = placeOf(a, player.x); a.from = { t: a.timer, age: a.age }; a.timer = S.tell - S.hurried; }
      if (a.timer >= S.tell) { enter(a, "slam"); game.cue("penitent-slam", { x: a.x }); }
      break;
    case "slam":
      if (a.timer > S.fall + S.active) enter(a, "recover");
      break;
    case "recover":
      if (a.timer >= S.recover) { enter(a, "rise"); game.cue("penitent-free", { x: a.x }); }
      break;
    case "rise": {
      // It stays low while the Vessel is over it, so a vault begun in the punish ends clear.
      const over = Math.abs(player.x - a.x) < S.w / 2 + 12 && player.feet <= a.feet - S.low + 4;
      if (a.timer >= S.rise && (!over || a.timer >= S.rise + S.hold)) { enter(a, "patrol"); a.cool = S.cooldown; a.stooped = !player.b.grounded; a.due = a.age - (a.heardAt ?? -99) < 30; }
      break;
    }
  }
  const arm = armBox(a) ?? handBox(a);
  if (arm && hitsBox(arm, player.b)) player.hurt(8, a.x);
}

// ---- Censer Moth ---------------------------------------------------------------------------------

const M = CENSER_MOTH;
const centre = a => ({ x: a.x, y: a.b.y + M.h / 2 });
const put = (a, x, y) => { a.b.x = x - M.w / 2; a.b.y = y - M.h / 2; };
const ease = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));
export const HAULED = [-22, -20];
// The sweep, as the censer's place from the Moth's station (u the way it swings, v down), k 0 to 1:
// from high behind, down past its feet, low along the floor, and out to the end of a straight chain.
export function sweepAt(k) {
  const u = HAULED[0] + (74 - HAULED[0]) * k, low = M.above - 7;
  const v = u < 16 ? HAULED[1] + (low - HAULED[1]) * ease(clamp((u - HAULED[0]) / (16 - HAULED[0]))) : u < 58 ? low : low - 8 * ease(clamp((u - 58) / 16));
  return [u, v];
}
const clear = (map, x, y, w, h) => !map.query(x - w / 2, y - h / 2, w, h).some(t => x - w / 2 < t.x + t.w && x + w / 2 > t.x && y - h / 2 < t.y + t.h && y + h / 2 > t.y);
// A station beside and above a Vessel at (x, feet), from which the whole sweep, the way there and
// the place the weight drags it to are clear of stone. It takes its own side first.
export function censerStation(map, from, x, feet) {
  const first = from.x <= x ? 1 : -1;
  for (const way of [first, -first]) {
    const s = { x: x - way * M.side, y: feet - M.above, way };
    let ok = clear(map, s.x + way * 10, s.y + M.sag, M.w, M.h);
    for (let i = 0; i <= 24 && ok; i++) ok = clear(map, from.x + (s.x - from.x) * i / 24, from.y + (s.y - from.y) * i / 24, M.w, M.h);
    for (let i = 0; i <= 48 && ok; i++) { const [u, v] = sweepAt(i / 48); ok = clear(map, s.x + way * u, s.y + v, M.box, M.box); }
    if (ok) return s;
  }
  return null;
}
export function censerMothInit(a) {
  const home = { x: a.spawn.x, y: a.spawn.feet - M.h / 2 };
  Object.assign(a, { state: "hover", home, drift: 0, cool: M.cooldown, way: a.spawn.face, censer: { x: home.x, y: home.y + 24 } });
  put(a, home.x, home.y);
}
// Wound in its own chain as it hauls, it turns every blow.
export const censerMothShielded = a => a.alive && a.state === "haul";
// Dragged down by its own weight, and on the way back up, it harms nobody.
export const censerMothHarmless = a => a.state === "spent" || a.state === "rise";
// The censer's hit box while the sweep is live.
export function censerBox(a) {
  if (a.state !== "swing") return null;
  return rect(a.censer.x - M.box / 2, a.censer.y - M.box / 2, M.box, M.box);
}

export function censerMothThink(a, game) {
  const { player, room } = game, map = room.map, c = centre(a), [lo, hi] = a.patrol ?? [-Infinity, Infinity];
  a.ward = Math.max(0, (a.ward ?? 0) - 1);
  a.timer++;
  const hang = (x, y, rate) => { a.censer.x += (x - a.censer.x) * rate; a.censer.y += (y - a.censer.y) * rate; };
  switch (a.state) {
    case "hover": {
      a.cool = Math.max(0, a.cool - 1);
      a.drift++;
      put(a, a.home.x + Math.sin(a.drift * 0.023) * 12, a.home.y + Math.sin(a.drift * 0.07) * 3);
      a.face = player.x < a.x ? -1 : 1;
      hang(a.x + a.face * 5 - Math.cos(a.drift * 0.023) * 3, a.b.y + 31, 0.25);
      // It wakes only for a Vessel on its feet inside its bay, and on its platform, not under it.
      if (a.cool || player.hp <= 0 || !player.b.grounded || player.x < lo || player.x > hi || player.feet < c.y || player.feet > c.y + M.below || Math.hypot(player.x - c.x, player.feet - 8 - c.y) > M.sense) break;
      const s = censerStation(map, c, player.x, player.feet);
      if (!s) break;
      a.from = c; a.station = s; a.way = a.face = s.way;       // fixed on the tell's first tick
      enter(a, "haul");
      game.cue("censer-tell", { x: a.x });
      break;
    }
    case "haul": {
      const k = ease(clamp(a.timer / M.fly)), s = a.station;
      put(a, a.from.x + (s.x - a.from.x) * k, a.from.y + (s.y - a.from.y) * k);
      hang(a.x + a.way * HAULED[0], a.b.y + M.h / 2 + HAULED[1], clamp((a.timer - 6) / 30));
      if (a.timer >= M.tell) { enter(a, "swing"); game.cue("censer-swing", { x: a.x }); }
      break;
    }
    case "swing": {
      const s = a.station, k = clamp(a.timer / M.swing), [u, v] = sweepAt(k);
      a.censer = { x: s.x + a.way * u, y: s.y + v };
      put(a, s.x + a.way * 10 * k, s.y);
      if (a.timer >= M.swing) { enter(a, "spent"); game.cue("censer-spent", { x: a.censer.x }); }
      break;
    }
    case "spent": {
      const s = a.station;
      put(a, s.x + a.way * 10, s.y + M.sag * ease(clamp(a.timer / 12)));
      // The censer drops to the floor, or swings in under the Moth where there is none.
      if (solidAt(map, a.censer.x, s.y + M.above + 1)) hang(a.censer.x, s.y + M.above - 6, 0.3); else hang(a.x + a.way * 16, a.b.y + 34, 0.12);
      if (a.timer >= M.spent) enter(a, "rise");
      break;
    }
    case "rise": {
      const dx = a.home.x - c.x, dy = a.home.y - c.y, d = Math.hypot(dx, dy);
      // Up first, then home.
      if (dy < -6) { const side = dx / (d || 1) * 0.5; put(a, c.x + (clear(map, c.x + side, c.y, M.w, M.h) ? side : 0), c.y - M.climb); }
      else if (d > 1.5) put(a, c.x + dx / d * M.climb, c.y + dy / d * M.climb);
      a.face = dx < 0 ? -1 : 1;
      hang(a.x + a.face * 3, a.b.y + 31, 0.15);
      if (d <= 1.5) { a.drift = 0; a.cool = M.cooldown; enter(a, "hover"); }
      break;
    }
  }
  const box = censerBox(a);
  if (box && hitsBox(box, player.b)) player.hurt(8, a.x);
}
