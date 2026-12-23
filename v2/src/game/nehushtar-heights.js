// Nehushtar above the broken stage (Milestone 5.9b; docs/design/ARCHBISHOP-FIGHT.md): six stones over the void, the
// climb with him under it, two stones in the dawn, and the last blow. nehushtar.js holds his spells and calls this for
// every phase from the fourth. `a.x0` is his middle and `a.y0` the hem of his robe, both in the room's own px.
import { FADE_LINES as SAY, N, go, nehushtarStart, roll, spell } from "./nehushtar.js";

// What his walls and curtains cross: from one side of the frame to the other, and down to the void.
export const HEIGHTS = { left: 36, right: 612, top: 1060, floor: 1408 };
export const H = {
  rise: 150, say: 40, sink: 70, last: 260, hurt: 500,
  // Right over five of the six stones, his hem just clear of the Vessel's head, to be cut from below (the owner's
  // playtest). Never the middle one: another stone is over it, and it is the place to rest.
  perches: [[76, 1308], [200, 1260], [324, 1196], [444, 1260], [564, 1204]],
  // The Hours: three heights, each with two stones to stand on.
  bands: [[1306, 1362], [1250, 1298], [1194, 1242]],
  table: { tell: 90, life: 260 },
  // The beam: a thread that follows for `aim`, stops, swells over the last `grow` of `hold`, and only then, at its full
  // width and locked where it lies, burns; then it thins out, harmless, over `fade` of `rest`.
  climb: { wait: 240, ray: { aim: 45, hold: 30, grow: 14, burn: 14, fade: 14, rest: 41, r: 11 }, pace: 1.1, under: 54 },
  dawn: 110, summit: 276, two: [[252, 300], [388, 300]], stay: 140, coin: { every: 140, life: 80 },
  held: 40, let: 300,
};
export const bandOf = feet => (feet > 1310 ? 0 : feet > 1240 ? 1 : 2);
export function bandsFor(feet) { const b = bandOf(feet); return b === 0 ? [0, 1, 2] : b === 2 ? [2, 1, 0] : [1, 2, 1]; }
export const stoneUnder = (game, x, feet) => game.room.sky?.stones.find(s => !s.shelf.absent && Math.abs(s.feet - feet) < 2 && x > s.x - 5 && x < s.x + s.w + 5);
// The stone the Vessel stands on, or is over: the nearest below it.
export function stoneFor(game) {
  const p = game.player, six = game.room.sky.stones.filter(s => s.kind === "still");
  return stoneUnder(game, p.x, p.feet) ?? six.reduce((m, s) => { const d = Math.hypot(s.x + s.w / 2 - p.x, s.feet - p.feet); return !m || d < m.d ? { s, d } : m; }, null).s;
}

export function perch(a, game) {
  const p = game.player, all = a.phase >= 6 ? H.two : H.perches, teeth = a.spells.find(s => s.kind === "table")?.spans ?? [];
  const can = all.filter(q => q[0] !== a.x0 && !teeth.some(([x0, x1]) => q[0] > x0 && q[0] < x1)).sort((q, r) => Math.abs(q[0] - p.x) - Math.abs(r[0] - p.x));
  return can[roll(a, Math.min(a.phase >= 6 ? 2 : 3, can.length))];
}
// Carried up from the broken stage: his health, his dice and what he has done.
export function carry(a, was) { for (const k of ["hp", "lastHp", "seenHp", "seed", "told", "moves", "last", "staggers", "revealed", "maxHp"]) a[k] = was[k]; }

// A fall must not land on teeth: the last footing moves to the nearest stone without them.
function keepFooting(a, game) {
  const table = a.spells.find(s => s.kind === "table"), f = game.safe; if (!table || !f) return;
  const on = ([x0, x1, y]) => Math.abs(y - f.feet) < 2 && f.x > x0 - 4 && f.x < x1 + 4; if (!table.spans.some(on)) return;
  const s = game.room.sky.stones.filter(q => q.kind === "still" && !table.spans.some(t => t[0] === q.x)).sort((q, r) => Math.abs(q.x + q.w / 2 - f.x) - Math.abs(r.x + r.w / 2 - f.x))[0];
  game.safe = { x: s.x + s.w / 2, feet: s.feet };
}

// Everything his states do from the fourth phase on. Returns true when it has dealt with this one.
export function thinkHeights(a, game) {
  const p = game.player, sky = game.room.sky;
  keepFooting(a, game);
  switch (a.state) {
    case "rise":
      // The six stones take shape; he is below, and comes back up.
      if (a.timer === 1) { game.room.sealed = true; sky.shut = true; a.revealed ||= game.tick; }
      if (a.timer === H.say) a.say = SAY[4];
      if (a.timer >= H.rise) { a.say = null; [a.x0, a.y0] = perch(a, game); go(a, "gather"); game.cue("nehushtar-gather", { x: a.x0 }); }
      return true;
    case "gone":
      if (a.timer >= N.gone) { [a.x0, a.y0] = perch(a, game); a.face = Math.sign(p.x - a.x0) || 1; go(a, "gather"); game.cue("nehushtar-gather", { x: a.x0 }); }
      return true;
    case "sink":
      // The way up opens and he goes down into the void.
      if (a.timer === 1) { sky.shut = false; game.cue("nehushtar-void", { x: a.x0 }); }
      a.y0 += 0.4 + a.timer * 0.06;
      if (a.timer >= H.sink) go(a, "follow");
      return true;
    case "follow": {
      const C = H.climb, k = C.ray;
      if (a.timer >= C.wait) sky.begun = true;
      // He holds still under a beam that has stopped, so that it stays his; then he follows again.
      const s = a.spells[0], fixed = s && s.t >= k.aim && s.t < k.aim + k.hold + k.burn + k.fade, near = (v, most) => Math.max(-most, Math.min(most, v));
      if (!fixed) { a.x0 += near(Math.max(110, Math.min(530, p.x)) - a.x0, C.pace); a.y0 = a.timer < 3 ? sky.line + C.under : a.y0 + near(sky.line + C.under - a.y0, 2.6); } a.face = Math.sign(p.x - a.x0) || a.face;
      if (a.timer >= 40 && !a.spells.length && p.hp > 0) { a.moves.push({ move: "ray", tick: game.tick, phase: 5 }); a.spells.push(spell("ray", a, game)); game.cue("nehushtar-ray-tell", { x: a.x0 }); }
      if (p.b.grounded && p.feet <= H.summit) { a.phase = 6; a.spells = []; a.cuts = []; a.staggered = true; go(a, "dawn"); game.cue("nehushtar-beat", { x: a.x0 }); }
      return true;
    }
    case "dawn":
      if (a.timer === 14) a.say = SAY[6];
      if (a.timer === 20) [a.x0, a.y0] = H.two.reduce((m, q) => (Math.abs(q[0] - p.x) > Math.abs(m[0] - p.x) ? q : m));
      if (a.timer >= H.dawn) { a.say = null; go(a, "gather"); game.cue("nehushtar-gather", { x: a.x0 }); }
      return true;
    case "hang": case "cast":
      if (a.phase < 6) return false;
      if (a.state === "hang") go(a, "cast");
      if (a.timer >= H.stay) { go(a, "fold"); game.cue("nehushtar-fold", { x: a.x0 }); }
      else if (!a.spells.length && p.hp > 0 && game.tick - (a.coinAt ?? -999) >= H.coin.every) { a.coinAt = game.tick; nehushtarStart(a, "tithe", game); }
      return true;
    case "held":
      // Seven hands hold him still. Nothing hurries the Vessel now; a fall costs nothing.
      a.spells = []; sky.gentle = true; sky.kind = true;
      return true;
    case "let":
      if (a.timer === 60) game.cue("nehushtar-let", { x: a.x0 });
      if (a.timer === H.let) game.endFight?.();
      return true;
    default: return false;
  }
}
// His health never simply runs out. At the end of it he is held; and then one more cut, whatever it is worth.
export function nehushtarHolds(a, game) {
  if (a.phase < 6) { a.hp = a.lastHp = 1; return true; }
  a.hp = a.lastHp = a.seenHp = 1; a.spells = []; a.say = null;
  if (a.state === "held") { a.hp = a.lastHp = a.seenHp = 0.001; go(a, "let"); game.winFight?.(); game.cue("nehushtar-last", { x: a.x0 }); }
  else if (a.state !== "let") { go(a, "held"); game.cue("nehushtar-held", { x: a.x0 }); }
  return true;
}
