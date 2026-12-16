// The Vault of Gilded Sorrow's two regular enemies (Milestone 4.6c), kinds for actors.js. Each has
// one tell and one answer, and each teaches something Midas-Vane's wing asks for:
//   Brass Bailiff  a squat brass guard behind a tall shield, which turns aside strikes from the
//                  front. It heaves its flail overhead, then lurches a step and brings it down over
//                  the shield onto the floor in front: step back out of reach, then strike while the flail is stuck in
//                  the floor and the shield hangs low. Its back is always open, its crown can be
//                  pogoed, and the Chain-Whip pierces the shield.
//   Coin Scarab    a low scarab of tarnished coin. It rears on its back legs, its shell splitting,
//                  then rolls low and fast along its floor: jump it, then strike while it lies
//                  skidding on its back.
// Times are ticks, distances px.
import { hitsBox, rect } from "../engine/physics.js";

export const BAILIFF = {
  w: 18, h: 40, hp: 100, speed: 0.3,
  sense: 84, band: 40, turn: 28, tell: 44,
  reach: 56, height: 26, active: 8, step: 2, steps: 6, recover: 52, rise: 14, cooldown: 30,
};
export const SCARAB = {
  w: 22, h: 14, hp: 40, speed: 0.9,
  sense: 92, band: 24, turn: 18, tell: 30,
  roll: 4.5, far: 80, skid: 60, right: 12, cooldown: 36,
};

function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
const enter = (a, state) => { a.state = state; a.timer = 0; };
const front = a => (a.face > 0 ? a.b.x + a.b.w : a.b.x);
const footing = (a, map, ahead) => solidAt(map, front(a) + a.face * ahead, a.feet + 1) && !map.wallAt(a.b, a.face);
// On its own floor, in front of it and in range.
function sees(a, player, S) {
  const dx = player.x - a.x;
  const near = player.hp > 0 && player.feet >= a.feet - S.band && player.feet <= a.feet + 4 && Math.abs(dx) < S.sense;
  return { dx, near, ahead: Math.sign(dx) === a.face };
}
// Walk the beat, turning at its ends, a wall or the floor's edge; turn to a Vessel behind it.
function beat(a, game, S, near, ahead) {
  const [lo, hi] = a.patrol ?? [-Infinity, Infinity];
  if (near && !ahead) { if (++a.turning >= S.turn) { a.face = -a.face; a.turning = 0; } return; }
  a.turning = 0;
  if (a.b.grounded && (!footing(a, game.room.map, 1) || (a.face > 0 && a.x >= hi) || (a.face < 0 && a.x <= lo))) a.face = -a.face;
  a.b.vx = a.b.grounded ? a.face * S.speed : 0;
}

// ---- Brass Bailiff -------------------------------------------------------------------------------

// The shield turns strikes from the front while it stands guard (patrol and tell); with the flail
// in the floor it hangs low and the Bailiff is open. `seen` is the Vessel's x on the last tick.
export const bailiffShielded = a => a.alive && (a.state === "patrol" || a.state === "tell" || (a.state === "slam" && a.timer < BAILIFF.steps)) && Math.sign((a.seen ?? a.x) - a.x) === a.face;

// The flail's hit box on its live ticks: from the shield's edge out to its reach (never through a
// wall), floor up to 26 px.
export function flailBox(a) {
  // Live from the tick the ball meets the floor (the end of the lurch), as drawn.
  if (a.state !== "slam" || a.timer < BAILIFF.steps || a.timer > BAILIFF.steps + BAILIFF.active || !a.reachNow) return null;
  return rect(a.face > 0 ? front(a) : front(a) - a.reachNow, a.feet - BAILIFF.height, a.reachNow, BAILIFF.height);
}
function flailRoom(a, map) {
  let d = 0;
  while (d < BAILIFF.reach && !solidAt(map, front(a) + a.face * (d + 2), a.feet - 8) && solidAt(map, front(a) + a.face * (d + 2), a.feet + 1)) d += 2;
  return d;
}

export function bailiffThink(a, game) {
  const { player, room } = game, S = BAILIFF;
  a.state ??= "patrol";
  a.turning ??= 0;
  a.ward = Math.max(0, (a.ward ?? 0) - 1);
  a.timer++;
  a.b.vx = 0;
  const { dx, near, ahead } = sees(a, player, S);
  a.seen = player.x;
  // It swings only at a Vessel the lurch and the flail would reach, standing where it is.
  const reaches = Math.abs(dx) < S.w / 2 + S.step * S.steps + S.reach - 2;
  switch (a.state) {
    case "patrol":
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      if (near && ahead && reaches) { a.turning = 0; if (!a.cool) { enter(a, "tell"); game.cue("bailiff-tell", { x: a.x }); } break; }
      beat(a, game, S, near, ahead);
      break;
    case "tell":
      if (a.timer >= S.tell) { a.reachNow = 0; enter(a, "slam"); game.cue("bailiff-slam", { x: a.x }); }
      break;
    case "slam": {
      // A lurch forward on its own beat and floor, then the flail lands as far as it can reach.
      const [lo, hi] = a.patrol ?? [-Infinity, Infinity];
      const room2 = a.face > 0 ? hi + S.step * S.steps - a.x : a.x - lo + S.step * S.steps;
      if (a.timer <= S.steps && room2 > 0 && footing(a, room.map, S.step)) a.b.vx = a.face * S.step;
      if (a.timer >= S.steps - 2) a.reachNow = flailRoom(a, room.map);
      if (a.timer > S.steps + S.active) enter(a, "recover");
      break;
    }
    case "recover":
      if (a.timer >= S.recover) enter(a, "rise");
      break;
    case "rise":
      if (a.timer >= S.rise) { enter(a, "patrol"); a.cool = S.cooldown; }
      break;
  }
  const flail = flailBox(a);
  if (flail && hitsBox(flail, player.b)) player.hurt(8, a.x);
}

// ---- Coin Scarab ---------------------------------------------------------------------------------

export function scarabThink(a, game) {
  const { player, room } = game, S = SCARAB;
  a.state ??= "patrol";
  a.turning ??= 0;
  a.timer++;
  a.b.vx = 0;
  const { near, ahead } = sees(a, player, S);
  switch (a.state) {
    case "patrol":
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      if (near && ahead && !a.cool) { a.turning = 0; enter(a, "tell"); game.cue("scarab-tell", { x: a.x }); break; }
      beat(a, game, S, near, ahead);
      break;
    case "tell":
      if (a.timer >= S.tell) { a.rolled = 0; enter(a, "roll"); game.cue("scarab-roll", { x: a.x }); }
      break;
    case "roll":
      // Low and fast along its own floor, never off the edge: it stops at a wall, the edge or its run.
      if (a.rolled < S.far && footing(a, room.map, S.roll)) { a.b.vx = a.face * S.roll; a.rolled += S.roll; }
      else { enter(a, "skid"); game.cue("scarab-skid", { x: a.x }); }
      break;
    case "skid":
      if (a.timer >= S.skid) enter(a, "right");
      break;
    case "right":
      // On its feet again only once the Vessel is off it: it is never harmful under the Vessel.
      // While the Vessel stands on it, it rocks on its back (the timer held at 0, so the art keeps it on
      // the floor); once the Vessel is off, it takes the whole of `right` to flip.
      if (hitsBox(rect(a.b.x, a.b.y, a.b.w, a.b.h), player.b)) a.timer = 0;
      else if (a.timer >= S.right) { enter(a, "patrol"); a.cool = S.cooldown; a.face = player.x < a.x ? -1 : 1; }
      break;
  }
}
// Rolling or rearing it is dangerous to touch; on its back it is not.
export const scarabHarmless = a => a.state === "skid" || a.state === "right";
