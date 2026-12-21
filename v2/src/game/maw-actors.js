// The Osseous Maw's two regular enemies (Milestone 4.10c), kinds for actors.js. Each has one tell and one
// answer, and each teaches something Vorag's wing asks for:
//   Rib Crawler    a low patrol of bone. Shut, its ribs turn every blow, from any side and from above. When
//                  the Vessel is before it, it stops, and its cage opens like a trap; then it throws itself
//                  on its own teeth where it stands. Step back out of the mouth, then cut it while the teeth
//                  are stuck in the floor. It has no reach and never charges: only what stays in the mouth
//                  is bitten.
//   Cistern Leech  rooted in the channel the cistern drained through. Under the water nothing touches it: a
//                  ringed hump, sliding to the Vessel. It stirs, stands up, draws back its head, and lunges
//                  long and low the way it was facing. Standing, blows slide off its
//                  tight hide. Jump it, then cut it while it lies stretched out. So
//                  it has to be baited out of the water.
// Times are ticks, distances px.
import { hitsBox, rect } from "../engine/physics.js";

export const CRAWLER = {
  w: 28, h: 16, open: 28, hp: 80, speed: 0.35, sense: 20, band: 40, turn: 20,
  tell: 38, unsealed: 12,                 // the cage opens; from here a blow goes in
  fall: 3, active: 5, reach: 20, tall: 28, // the bite: from its front edge, as high as the open cage
  stuck: 50, rise: 14, soft: 8, cooldown: 26,
};
export const LEECH = {
  w: 12, h: 30, low: 10, hp: 80, line: 5,    // the depth of the water it lies in
  sense: 86, near: 30, band: 44, swim: 0.45, flee: 1, lurk: 52, crowd: 40,
  stir: 14, trodden: 20, tell: 40, clear: 8, // it shakes the water (longer with the Vessel on top of it); stands; its first ticks standing touch nobody
  fall: 4, run: 8, reach: 88, hold: 8, high: 11, // the lunge: over and down, then along the floor
  spent: 48, sink: 16, cooldown: 60,
};

function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
const enter = (a, state) => { a.state = state; a.timer = 0; };
const front = a => (a.face > 0 ? a.b.x + a.b.w : a.b.x);
const ahead = (a, from, w, h) => rect(a.face > 0 ? a.x + from : a.x - from - w, a.feet - h, w, h);

// ---- Rib Crawler ---------------------------------------------------------------------------------

// Open: from partway into the tell until its teeth come down. Pitched: from then until it pulls free.
const gaping = a => (a.state === "tell" && a.timer >= CRAWLER.unsealed) || (a.state === "snap" && a.timer < CRAWLER.fall);
const pitched = a => (a.state === "snap" && a.timer >= CRAWLER.fall) || a.state === "stuck";
// Low on its legs; as tall as its cage while it is open; thrown forward on its teeth, and drawn back off them.
export const crawlerBox = a => {
  const C = CRAWLER, back = pitched(a) ? 0 : a.state === "rise" ? Math.min(1, a.timer / C.rise) : 1;
  if (gaping(a)) return rect(a.b.x, a.feet - C.open, a.b.w, C.open);
  return back < 1 ? ahead(a, -8 - 6 * back, 40 - 12 * back, 24 - 8 * back) : rect(a.b.x, a.b.y, a.b.w, a.b.h);
};
// Its ribs are shut unless the cage is open or its teeth are in the floor.
export const crawlerShut = a => a.alive && !pitched(a) && !gaping(a);
export const crawlerHarmless = a => a.state === "stuck" || (a.state === "rise" && a.timer < CRAWLER.soft);
// The bite on its live ticks.
export function biteBox(a) {
  const C = CRAWLER;
  if (a.state !== "snap" || a.timer < C.fall || a.timer > C.fall + C.active) return null;
  return rect(a.face > 0 ? front(a) - 4 : front(a) - C.reach, a.feet - C.tall, C.reach + 4, C.tall);
}

export function crawlerThink(a, game) {
  const { player, room } = game, C = CRAWLER;
  a.state ??= "patrol";
  a.timer++;
  a.b.vx = 0;
  const dx = player.x - a.x;
  if (a.ward) { if (a.ward === 10) a.rung = Math.sign(dx) * a.face || 1; a.ward--; }
  const gap = Math.abs(dx) - C.w / 2;
  const near = player.hp > 0 && gap < C.sense && player.feet > a.feet - C.band && player.feet <= a.feet + 4;
  switch (a.state) {
    case "patrol": {
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      if (near && Math.sign(dx) !== a.face) {
        // It comes round slowly, unless a blow has just rung on it.
        a.turning = (a.turning ?? 0) + (a.ward ? 4 : 1);
        if (a.turning >= C.turn) { a.face = -a.face; a.turning = 0; }
        break;
      }
      a.turning = 0;
      if (near) { if (!a.cool) { enter(a, "tell"); game.cue("crawler-tell", { x: a.x }); } break; }
      const [p0, p1] = a.patrol ?? [-Infinity, Infinity], edge = a.face > 0 ? a.b.x + a.b.w + 1 : a.b.x - 1;
      if (a.b.grounded && (room.map.wallAt(a.b, a.face) || !solidAt(room.map, edge, a.feet + 1) || (a.face > 0 ? a.x >= p1 : a.x <= p0))) a.face = -a.face;
      a.b.vx = a.b.grounded ? a.face * C.speed : 0;
      a.gait = (a.gait ?? 0) + 1;
      break;
    }
    case "tell":
      if (a.timer >= C.tell) { enter(a, "snap"); game.cue("crawler-snap", { x: a.x }); }
      break;
    case "snap": if (a.timer >= C.fall + C.active) enter(a, "stuck"); break;
    case "stuck": if (a.timer >= C.stuck) { enter(a, "rise"); game.cue("crawler-free", { x: a.x }); } break;
    case "rise": if (a.timer >= C.rise) { enter(a, "patrol"); a.cool = C.cooldown; } break;
  }
  // An open cage gives no footing: a pogo onto it falls into the teeth.
  a.crownAnchor = gaping(a) ? { x: a.x, y: a.feet, radius: -99 } : null;
  const bite = biteBox(a);
  if (bite && hitsBox(bite, player.b)) player.hurt(8, a.x);
}

// ---- Cistern Leech -------------------------------------------------------------------------------

const out = a => a.state === "lunge" || a.state === "spent" || a.state === "sink";
// How far its head has run along the floor from its root.
export const leechLength = a => {
  const L = LEECH;
  if (a.state === "lunge") return Math.min(a.far ?? L.reach, 24 + Math.max(0, a.timer - L.fall) * L.run);
  if (a.state === "spent") return a.far;
  return a.state === "sink" ? a.far * (1 - a.timer / L.sink) : 0;
};
export const leechUp = a => { const t = Math.min(1, a.timer / 16); return t * t * (3 - 2 * t); };
export const leechBox = a => {
  const L = LEECH;
  if (out(a) && !(a.state === "lunge" && a.timer < L.fall)) return ahead(a, -L.w / 2, L.w / 2 + Math.max(6, leechLength(a)), L.low);
  if (a.state === "tell" || a.state === "lunge") { const h = a.state === "lunge" ? L.h : Math.min(L.h, Math.max(10, 36 * leechUp(a) - 4)); return rect(a.b.x, a.feet - h, a.b.w, h); }
  return rect(a.b.x - 4, a.feet - 10, a.b.w + 8, 10);
};
// Under the water it is out of reach, and it can only hurt once it stands clear of it.
export const leechUnder = a => a.state !== "lunge" && a.state !== "spent" && !(a.state === "tell" && a.timer >= LEECH.clear);
// Standing, its hide is drawn tight and a blow slides off it: only stretched out can it be cut.
export const leechTight = a => a.alive && ((a.state === "tell" && a.timer >= LEECH.clear) || (a.state === "lunge" && a.timer < LEECH.fall));
export const leechHarmless = a => leechUnder(a) || a.state === "spent";
// Its head as it comes over and down (px ahead of its root, px up), on the first ticks of the lunge.
export function fallAt(a) { const k = Math.min(1, a.timer / LEECH.fall) * Math.PI / 2; return [-2 + 26 * Math.sin(k), 5 + 25 * Math.cos(k)]; }
export function lungeBox(a) {
  const L = LEECH;
  if (a.state !== "lunge" || a.timer < 1) return null;
  if (a.timer < L.fall) { const [x, h] = fallAt(a); return rect(a.x + a.face * x - 5, a.feet - h - 5, 10, 10); }
  return ahead(a, 0, leechLength(a), L.high);
}
// Clear floor and air for the lunge from its root, along the channel.
export function lungeReach(a, map) {
  let d = 12;
  while (d < LEECH.reach && !solidAt(map, a.x + a.face * (d + 6), a.feet - 6) && solidAt(map, a.x + a.face * (d + 4), a.feet + 1)) d += 4;
  return Math.min(d, LEECH.reach);
}
export function leechInit(a) { a.state = "under"; a.cool = LEECH.cooldown; a.hidden = false; }

export function leechThink(a, game) {
  const { player, room } = game, L = LEECH, [p0, p1] = a.patrol;
  // Nothing of it while the cistern still stands, or runs: it comes with the last of the water.
  a.hidden = Boolean(room.flood && room.flood.age !== Infinity);
  if (a.hidden) { enter(a, "under"); a.cool = L.cooldown; return; }
  a.timer++;
  const dx = player.x - a.x, far = Math.abs(dx);
  if (a.ward) { if (a.ward === 10) { a.rung = Math.sign(dx) * a.face || 1; game.cue("leech-slick", { x: a.x }); } a.ward--; }
  // A blow on the hump only strikes water.
  const act = player.action, blow = act && (act.kind === "slash" || act.kind === "pogo") && act !== a.lastAct && far < 32 && (act.kind === "pogo" || far < 8 || Math.sign(dx) === -act.face) && Math.abs(player.feet - a.feet) < 30;
  if (act) a.lastAct = act;
  if (blow && (a.state === "under" || a.state === "stir")) { a.splashed = a.age; game.cue("leech-splash", { x: a.x }); }
  const near = player.hp > 0 && player.feet > a.feet - L.band && player.feet <= a.feet + 4 && far < L.sense;
  const slide = dir => { const to = Math.max(p0, Math.min(p1, a.x + dir)), moved = to - a.x; a.b.x += moved; if (moved) a.way = Math.sign(moved); return moved; };
  switch (a.state) {
    case "under":
      a.cool = Math.max(0, a.cool - 1);
      // Walked after to the end of its water, it is crowded, and stands all the same.
      a.crowded = near && far < L.near && !a.cool ? (a.crowded ?? 0) + 1 : 0;
      if (near && far < L.near && a.crowded < L.crowd) {
        // Too close under the Vessel's feet to stand: it slips away to the end of its beat that is further off.
        a.off ??= player.x - p0 > p1 - player.x ? -1 : 1;
        slide(a.off * L.flee);
      } else {
        a.off = null;
        if (near && !a.cool) { a.face = Math.sign(dx) || 1; enter(a, "stir"); game.cue("leech-stir", { x: a.x }); break; }
        if (near && far > L.lurk) slide(Math.sign(dx) * L.swim);
        else if (!near) { a.roam ??= -1; if (!slide(a.roam * L.swim * 0.6)) a.roam = -a.roam; }
      }
      break;
    case "stir": if (a.timer >= (a.crowded >= L.crowd ? L.trodden : L.stir)) { a.face = Math.sign(dx) || a.face; enter(a, "tell"); game.cue("leech-tell", { x: a.x }); } break;
    case "tell": if (a.timer >= L.tell) { a.far = lungeReach(a, room.map); enter(a, "lunge"); game.cue("leech-lunge", { x: a.x }); } break;
    case "lunge": if (a.timer >= L.fall + Math.ceil((a.far - 24) / L.run) + L.hold) { enter(a, "spent"); game.cue("leech-spent", { x: a.x + a.face * a.far }); } break;
    case "spent": if (a.timer >= L.spent) { enter(a, "sink"); game.cue("leech-sink", { x: a.x }); } break;
    case "sink": if (a.timer >= L.sink) { enter(a, "under"); a.cool = L.cooldown; } break;
  }
  // A pogo lands anywhere along its back, not on a ring round its middle.
  const box = leechBox(a);
  a.crownAnchor = { x: Math.max(box.x, Math.min(box.x + box.w, player.x)), y: box.y, radius: 5 };
  const lunge = lungeBox(a);
  if (lunge && hitsBox(lunge, player.b)) player.hurt(8, a.x);
}
