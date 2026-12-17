// The Clockwork Cloister's regular enemy (Milestone 4.7c), a kind for actors.js. The Bell Moth
// returns from the Spire (spire-actors.js) and needs nothing new here.
//   Clockwork Custodian  a faceless bell-domed caretaker on a chain drum, walking its beat in a
//                        clockwork gait: a step, a pause, a step. It winds its drum and swings its
//                        bell-weight up high behind, then over its head to land on the floor in
//                        front, beyond its own toes, and skids on out to the end of its chain,
//                        sparks along the floor. The weight never falls close in: step in under
//                        the arc (or back out of its reach), strike while the chain lies slack,
//                        and jump the weight as the drum drags it home along the floor. It teaches what Obediah's wing asks: read the rhythm,
//                        and stand where the blow is not.
// Times are ticks, distances px.
import { hitsBox, rect } from "../engine/physics.js";

export const CUSTODIAN = {
  w: 16, h: 32, hp: 100, speed: 0.5,
  stride: 8, pause: 14,               // the gait: walking ticks, then still ticks
  sense: 96, band: 40, turn: 30,
  tell: 48, arc: 10, active: 8,        // winding, the weight's flight over its head, its live ticks
  inner: 28, reach: 76, height: 22,    // the weight lands from `inner` to `reach` past its front edge
  slack: 40, warn: 10, rewind: 28, cooldown: 24,  // `warn`: the slack's last ticks, the chain taut
};

function solidAt(map, x, y) {
  for (const t of map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return false;
}
const enter = (a, state) => { a.state = state; a.timer = 0; };
const front = a => (a.face > 0 ? a.b.x + a.b.w : a.b.x);
const footing = (a, map, ahead) => solidAt(map, front(a) + a.face * ahead, a.feet + 1) && !map.wallAt(a.b, a.face);

// How far the weight can land in front: its floor must run on and no wall may stand in the way.
function landing(a, map) {
  let d = 0;
  while (d < CUSTODIAN.reach && !solidAt(map, front(a) + a.face * (d + 2), a.feet - 8) && solidAt(map, front(a) + a.face * (d + 2), a.feet + 1)) d += 2;
  return d;
}

// The bell-weight's centre, px ahead of the Custodian's front edge and up from its feet, on the
// ticks it is on the floor: it lands at `inner`, skids out to where it lands for good over the live
// ticks, lies there while slack, and is dragged home along the floor through the rewind.
const BELL = 7;                                      // half its width
export function bellOnFloor(a) {
  const S = CUSTODIAN, far = Math.max(S.inner, (a.lands ?? S.reach) - BELL), near = S.inner + BELL;
  if (a.state === "swing" && a.timer >= S.arc) return Math.min(far, near + (far - near) * Math.min(1, (a.timer - S.arc) / S.active));
  // In its last `warn` ticks the chain snaps taut and the bell twitches toward the drum.
  if (a.state === "slack") return a.timer >= S.slack - S.warn ? far - (a.timer % 4 < 2 ? 2 : 0) : far;
  const drag = S.rewind * 0.7;
  if (a.state === "rewind" && a.timer < drag) return far + (-S.w - 12 - far) * (a.timer / drag);
  return null;
}
// The weight's hit box: in the swing's live ticks, the strip it has swept from `inner` to its lip;
// in the rewind, the bell itself as it is dragged home (jump it). Never through the slack.
export function weightBox(a) {
  const S = CUSTODIAN, at = bellOnFloor(a);
  if (at === null || a.lands <= S.inner) return null;
  if (a.state === "swing") {
    if (a.timer > S.arc + S.active) return null;
    const w = at + BELL - S.inner;
    return rect(a.face > 0 ? front(a) + S.inner : front(a) - S.inner - w, a.feet - S.height, w, S.height);
  }
  // Only once it is well under way (5 ticks in), and only in front of its body: never behind its back.
  if (a.state === "rewind" && a.timer >= 5 && at >= 0) return rect((a.face > 0 ? front(a) + at : front(a) - at) - BELL, a.feet - 8, BELL * 2, 8);
  return null;
}

export function custodianThink(a, game) {
  const { player, room } = game, S = CUSTODIAN;
  a.state ??= "patrol";
  a.turning ??= 0;
  a.gait ??= 0;
  a.timer++;
  a.b.vx = 0;
  const dx = player.x - a.x, ahead = Math.sign(dx) === a.face;
  const near = player.hp > 0 && player.feet >= a.feet - S.band && player.feet <= a.feet + 4 && Math.abs(dx) < S.sense;
  // It winds only at a Vessel the weight would land on, standing where it is.
  const gap = Math.abs(dx) - S.w / 2;
  const inZone = near && ahead && gap > S.inner - 4 && gap < Math.min(S.reach, landing(a, room.map)) + 4;
  switch (a.state) {
    case "patrol": {
      a.cool = Math.max(0, (a.cool ?? 0) - 1);
      if (inZone && !a.cool) { a.turning = 0; enter(a, "tell"); game.cue("custodian-tell", { x: a.x }); break; }
      if (near && !ahead) { if (++a.turning >= S.turn) { a.face = -a.face; a.turning = 0; } break; }
      a.turning = 0;
      // The clockwork gait: it walks `stride` ticks, then stands `pause` ticks.
      a.gait = (a.gait + 1) % (S.stride + S.pause);
      const [lo, hi] = a.patrol ?? [-Infinity, Infinity];
      if (a.b.grounded && (!footing(a, room.map, 1) || (a.face > 0 && a.x >= hi) || (a.face < 0 && a.x <= lo))) a.face = -a.face;
      if (a.gait < S.stride && a.b.grounded) a.b.vx = a.face * S.speed;
      break;
    }
    case "tell":
      if (a.timer >= S.tell) { a.lands = landing(a, room.map); enter(a, "swing"); game.cue("custodian-swing", { x: a.x }); }
      break;
    case "swing":
      if (a.timer === S.arc) game.cue("custodian-land", { x: a.x + a.face * (S.w / 2 + a.lands) });
      if (a.timer > S.arc + S.active) enter(a, "slack");
      break;
    case "slack":
      if (a.timer === S.slack - S.warn) game.cue("custodian-rewind", { x: a.x });
      if (a.timer >= S.slack) enter(a, "rewind");
      break;
    case "rewind":
      if (a.timer >= S.rewind) { enter(a, "patrol"); a.cool = S.cooldown; }
      break;
  }
  const box = weightBox(a);
  if (box && hitsBox(box, player.b)) player.hurt(8, a.state === "rewind" ? a.x + a.face * (S.w / 2 + bellOnFloor(a) + 20) : a.x + a.face * (S.w / 2 + S.inner));
}
