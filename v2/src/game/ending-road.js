// Ending B, Oathbreaker (Milestone 5.10; docs/design/STORY.md, The finale). Nehushtar is dead. On the Great Door the Ring
// breaks and the seven Sins go out; then the Vessel walks out of the Church into the rain, and the four who helped it fall
// in behind, one by one. The walk is the player's own, at a walk. Closed at any beat, it opens again on the Ring (ending.js).
import { caps } from "./progression.js";

export const ROAD = { width: 2240, feet: 288, from: 196, end: 1990, pace: 0.54, gap: 27, reach: 34 };
// The Ring's words stay for fifteen seconds; from `read`, once the Sins are out, a press goes on. A cut still being struck
// when the fight ends must not skip them (the owner's playtest).
export const RING_FALL = { crack: 80, shatter: 150, sins: 220, step: 22, ticks: 1080, read: 420 };
const COLS = ROAD.width / 8, WALL = "#".repeat(15);
export const ROAD_GRID = `\n${Array.from({ length: 45 }, (_, r) => (r >= ROAD.feet / 8 ? "#".repeat(COLS) : r === ROAD.feet / 8 - 1 ? WALL + "." .repeat(9) + "S" + ".".repeat(COLS - 25) : WALL + ".".repeat(COLS - 15))).join("\n")}\n`;

export const RING_WORDS = "Under the Church, the Ring breaks. It was made to hold what the Church took from the Vessel. On the Door, the lights of the seven Sins go out, one after another.";
// Who waits where along the road, and what each one says as the Vessel comes up.
export const COMPANIONS = [
  { id: "cassian", x: 450, name: "Brother Cassian", text: "It's raining. I'd forgotten it did that. I made you to do as you were told. I'm glad I made you badly." },
  { id: "maelis", x: 830, name: "Sister Maelis", text: "The hum has stopped, child. I have all seven Confessions here. They will be read aloud, in every town on this road." },
  { id: "roland", x: 1210, name: "Sir Roland", text: "I have written every one of them back into the roll. Your warrant I burned. Nobody holds one for you now." },
  { id: "vespera", x: 1590, name: "Vespera", text: "He took my wings, little one, and I am still here. So I will walk. Stay by me. I want to see where this goes." },
];
export const LAST_WORDS = "The Vessel was made to obey, and it swore to.\nIt broke that oath, as seven did before it, and it does not go back.";

const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t);
// What is written over the scene now: { name, text, final }, or null.
export function roadWords(e) {
  if (e.stage === "ring") return e.age > 30 ? { text: RING_WORDS } : null;
  if (e.stage === "walk") return e.met ? COMPANIONS[e.met - 1] : null;
  if (e.stage === "leave") return { text: LAST_WORDS, final: true };
  return null;
}
export function ringAt(age) {
  const R = RING_FALL;
  return { shake: age >= R.crack && age < R.shatter ? 1 + (age - R.crack) / 40 : 0, crack: clamp((age - R.crack) / (R.shatter - R.crack)), fall: age < R.shatter ? null : age - R.shatter };
}

export function startRing(game) {
  game.enter("door-hall"); game.room.actors = []; game.room.npcs = [];
  // The Vessel goes home whole, whatever the record says now.
  const p = game.player; p.state = structuredClone(p.state); p.state.regained = p.state.gates.filter(Boolean);
  p.hp = caps(p.state).hp;
  p.place(980, 240); p.action = null; p.b.vx = p.b.vy = 0;
  game.camera.reset(game.room, { x: 1056, feet: 240, b: { grounded: true } });
  game.ending = { id: "B", stage: "ring", age: 0, index: 0, dark: 0, met: 0, panels: [], press: false, veil: 1, ink: 0, outside: false };
}
function startWalk(game) {
  const e = game.ending;
  game.enter("outside");
  const p = game.player; p.place(ROAD.from, ROAD.feet); p.action = null; p.b.vx = 0; p.b.facing = 1;
  game.camera.reset(game.room, p);
  game.room.npcs = COMPANIONS.map(({ id, x }) => ({ id, x, feet: ROAD.feet, free: true, bare: id === "vespera", look: -1, step: 0 }));
  Object.assign(e, { stage: "walk", age: 0, met: 0, veil: 1, ink: 0, outside: true, inkAt: 0 });
  game.cue("door");
}
// Those met walk behind, the last met nearest; each only ever goes on, never back.
function follow(game) {
  const { npcs } = game.room, { met } = game.ending, p = game.player;
  for (const [i, n] of npcs.entries()) {
    n.going = false;
    if (i >= met) { n.look = p.x >= n.x ? 1 : -1; continue; }
    const to = p.x - ROAD.gap * (met - i), d = to - n.x;
    if (d > (n.wait ? 8 : 0.5)) { const v = Math.min(1.45, d, 0.5 + d * 0.06); n.x += v; n.step += v; n.look = 1; n.going = true; n.wait = false; n.gait = Math.min(1, (n.gait ?? 0) + 0.12); } else { n.gait = Math.max(0, (n.gait ?? 0) - 0.1); n.wait = true; n.look = p.x >= n.x ? 1 : -1; }
  }
}
export function stepRoad(game, input, press) {
  const e = game.ending, p = game.player, R = RING_FALL;
  if (e.stage === "ring") {
    e.veil = Math.max(1 - clamp((e.age - 8) / 40), clamp((e.age - R.ticks + 40) / 36)); e.ink = clamp((e.age - 30) / 40);
    if (e.age === R.crack) game.cue("ring-crack", { x: 1056 });
    if (e.age === R.shatter) { game.cue("ring-break", { x: 1056 }); game.camera.jolt(6); }
    e.dark = Math.max(0, Math.min(7, Math.floor((e.age - R.sins) / R.step) + 1));
    if (e.age >= R.sins && e.dark < 8 && (e.age - R.sins) % R.step === 0 && e.age < R.sins + 7 * R.step) game.cue("nehushtar-sin", { x: 1056, i: e.dark - 1 });
    if (press && e.age > R.read && e.age < R.ticks - 40) e.age = R.ticks - 40;
    if (e.age >= R.ticks) startWalk(game);
    return;
  }
  const leaving = e.stage === "leave", move = leaving ? 1 : Math.sign(input.move || 0);
  e.veil = leaving ? 0 : 1 - ease(clamp((e.age - 10) / 70));
  if (e.age > 30 && p.x < ROAD.width - 24 || !leaving) p.step({ move: (e.age > 30 ? move : 0) * ROAD.pace }, game.room, []);
  else p.step({ move: 0 }, game.room, []);
  if (!leaving && e.met < COMPANIONS.length && p.x >= COMPANIONS[e.met].x - ROAD.reach) { e.met++; e.inkAt = e.age; }
  follow(game);
  e.ink = clamp((e.age - (e.inkAt ?? 0)) / 30);
  game.camera.follow(game.room, p);
  if (!leaving && p.x >= ROAD.end) Object.assign(e, { stage: "leave", age: 0, inkAt: 20 });
  else if (leaving && press && e.age > 70) Object.assign(e, { stage: "summary", age: 0 });
}
