// The finale in grey (Milestone 5.4c), proved with the production controller: every hop of the Ascent and the climb
// found and then played in one run; the falls, the void, the curtains, the blades, the Relics' return, the shrine that
// makes the Ascent a thing done once, and the rule that no save stands there yet.
import assert from "node:assert/strict";
import { RELICS } from "../src/game/armory.js";
import { ASCENT_ROOMS, BEAT, BLADE, THICK, beatAt, returnRelic } from "../src/game/ascent.js";
import { Practice } from "../src/game/practice.js";
import { SKY_ROOMS, buildRoom } from "../src/game/rooms.js";
import { newCampaign, validate } from "../src/engine/storage.js";

const ALL = RELICS.map(r => r.id);
const still = (g, n, extra = {}) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...extra }); };
// Put the Vessel on a stone that has already taken shape.
function stand(g, x, feet) {
  const s = g.room.sky.stones.find(s => s.feet === feet && x >= s.x && x < s.x + s.w); s.form = 1; s.shelf.absent = 0;
  g.player.place(x, feet); g.safe = { x, feet }; still(g, 40); assert.equal(g.player.feet, feet, `Standing at ${x},${feet}`);
}
const find = (g, x, feet) => g.room.sky.stones.find(s => s.x === x && s.feet === feet);

// Stand at x on the footing the Vessel is on.
function walk(g, x) {
  for (let i = 0; i < 900; i++) {
    const dx = x - g.player.x, v = g.player.b.vx;
    if (Math.abs(dx) < 1.2 && Math.abs(v) < 0.4) { still(g, 4); return; }
    g.step({ move: Math.abs(dx) < v * v / 0.78 + 0.5 && Math.sign(v) === Math.sign(dx) ? 0 : Math.sign(dx) });
  }
  throw new Error(`walk(${x}) stuck at ${g.player.x},${g.player.feet}`);
}
// One hop, from standing: run to the edge, jump, a second jump, a dash, and steer onto the ledge. `h`: { dir, take, again, dash }.
function hop(g, to, h, limit = 110) {
  const { player: p } = g, start = g.tick, hp = p.hp;
  for (let i = 0; i < 90 && h.dir * (h.take - p.x) > 0; i++) g.step({ move: h.dir });
  g.step({ move: h.dir, jump: true });
  for (let t = 1; t < limit; t++) {
    const aim = Math.max(to.x + 6, Math.min(to.x + to.w - 6, p.x)), over = Math.abs(aim - p.x) < 0.5, move = over ? 0 : Math.sign(aim - p.x);
    g.step({ move: t < 8 ? h.dir : move, jump: t === h.again, command: t === h.dash ? "dash" : undefined });
    if (p.hp < hp) return null;
    if (p.b.grounded) return Math.abs(p.feet - to.feet) < 1 && p.x > to.x - 4 && p.x < to.x + to.w + 4 ? g.tick - start : null;
  }
  return null;
}
// Wait until a beat ledge will be there on arrival and for a while after.
function ready(g, from, to, flight = 45) {
  for (let i = 0; i < 400; i++) {
    const sky = g.room.sky, late = s => { if (s?.kind !== "beat") return true; const t = (beatAt(sky, s) + flight) % BEAT.period; return t > 16 && t < 50; }; // with the side gone it may arrive sooner
    if (late(to)) return;
    g.step({ move: 0 });
  }
}
const cache = new Map();
// The first way across that works from a fresh game standing at `from`, with a margin: the take-off may be 3 px early too.
function solve(id, from, to, relics) {
  const key = [id, from.x, from.feet, to.x, to.feet, relics.length].join();
  if (cache.has(key)) return cache.get(key);
  const right = to.x + to.w / 2 > from.x + from.w / 2, dir = right ? 1 : -1, wings = relics.includes("wings");
  const edge = right ? Math.min(from.x + from.w - 2, to.x - 6) : Math.max(from.x + 2, to.x + to.w + 6), run = right ? Math.max(from.x + 6, edge - 40) : Math.min(from.x + from.w - 6, edge + 40);
  const attempt = (h, bare = false) => {
    const g = new Practice(() => {}, id);
    for (const r of relics) returnRelic(g, r);
    g.room.sky.curtains.length = 0; g.room.actors.length = 0;
    if (g.room.sky.stones.includes(to)) throw new Error("live stone passed");
    const live = s => g.room.sky.stones.find(q => q.x === s.x && q.feet === s.feet);
    for (const s of [from, to]) if (live(s)) { live(s).form = 1; live(s).kind = "still"; live(s).shelf.absent = 0; if (bare) live(s).shelf.deep = 0; }
    g.player.place(run, from.feet); g.safe = { x: run, feet: from.feet }; g.camera.reset(g.room, g.player);
    still(g, 24);
    return hop(g, to, h);
  };
  for (const dash of [undefined, 14, 20, 26, 32, 38]) for (const again of wings ? [undefined, 18, 22, 26, 12, 30] : [undefined]) {
    const h = { dir, take: edge, again, dash }, ticks = attempt(h);
    // A beating stone may not be there yet as the Vessel passes its side.
    if (ticks && attempt({ ...h, take: edge - dir * 3 }) && (to.kind !== "beat" || attempt(h, true))) { const way = { ...h, run, ticks }; cache.set(key, way); return way; }
  }
  return null;
}
const plain = s => ({ x: s.x, feet: s.feet, w: s.w, kind: s.kind });
function go(g, id, from, to, relics) {
  const h = solve(id, plain(from), plain(to), relics);
  assert(h, `${id}: no way from ${from.x},${from.feet} to ${to.x},${to.feet} with ${relics.join(", ") || "no Relics"}`);
  walk(g, h.run);
  ready(g, from, to, h.ticks);
  assert(hop(g, to, h), `${id}: the hop from ${from.x},${from.feet} to ${to.x},${to.feet} fails in the run (${g.player.x.toFixed(0)},${g.player.feet.toFixed(0)}, ${g.player.hp} Wards)`);
  return h;
}

export function ascentRoute(g = new Practice(() => {}, "ascent")) {
  const have = [], marks = [], hops = { jump: 0, second: 0, dash: 0 };
  const S = g.room.sky.stones, firm = (x, feet, w) => ({ x, feet, w, kind: "stone" });
  const mark = label => marks.push({ label, x: Math.round(g.player.x), feet: g.player.feet, wards: g.player.hp, tick: g.tick });
  let at = firm(40, 1080, 128);
  const to = s => { const h = go(g, "ascent", at, s, have); hops[h.dash ? "dash" : h.again ? "second" : "jump"]++; at = s; };
  const take = (id, x) => { walk(g, x); assert(g.player.has(id), `${id} returns at ${x}`); have.push(id); mark(id); };
  // Standing before a curtain, through it by a shadow dash.
  const pass = (dir, stand) => { walk(g, stand); g.player.b.facing = dir; const hp = g.player.hp; g.step({ move: dir, command: "dash" }); for (let i = 0; i < 20; i++) g.step({ move: dir }); still(g, 10); assert(g.player.hp === hp, "A shadow dash passes the curtain"); };
  still(g, 30); mark("wakes");
  for (const i of [0, 1, 2]) to(S[i]); take("lantern", 460);
  for (const i of [3, 4, 5, 6, 7]) to(S[i]); take("wings", 780);
  for (const i of [8, 9, 10, 11, 12]) to(S[i]); take("veil", 1330);
  to(S[13]); pass(1, 1492); assert(g.player.x > 1520, "Past the first curtain");
  for (const i of [14, 15, 16]) to(S[i]);
  // Off the third fading stone and through the second curtain in the air.
  walk(g, 1476); { const hp = g.player.hp; g.step({ move: -1, jump: true }); for (let t = 1; t < 90 && !g.player.b.grounded; t++) g.step({ move: g.player.x > 1370 ? -1 : 0, jump: t === 20, command: t === 24 ? "dash" : undefined }); assert(g.player.hp === hp && g.player.feet === 520, `Through the second curtain in the air: ${g.player.x},${g.player.feet}`); }
  at = S[17]; take("aegis", 1336);
  while (g.room.sky.age % BLADE.every !== 20) still(g, 1); // let the blade go by first
  to(firm(1040, 520, 216));
  // The passage: turn a blade aside, then on through.
  let turned = false;
  for (let i = 0; i < 700 && !turned; i++) {
    const f = g.room.sky.blades[0].flying.find(f => f.dir === 1), near = f && g.player.x - f.x < 34 && f.x < g.player.x;
    g.player.b.facing = -1; g.step({ move: 0, command: near ? "guard" : undefined }); turned = g.room.sky.turned > 0;
  }
  assert(turned && g.player.hp === 6, `The Aegis turns the blade (${g.player.hp} Wards)`); mark("a blade turned");
  still(g, 40);
  for (let i = 0; i < 400 && g.player.x > 1062; i++) { const f = g.room.sky.blades[0].flying.find(f => f.dir === 1 && g.player.x - f.x < 34 && f.x < g.player.x); g.step({ move: f || g.player.action?.kind === "guard" ? (g.player.b.facing = -1, 0) : -1, command: f ? "guard" : undefined }); }
  for (const a of g.room.actors) { a.hp = 0; } still(g, 60); // the shapes are the owner's to fight, not the driver's
  g.room.actors.length = 0;
  to(firm(800, 504, 200));
  take("censer", 960); take("chalice", 900); take("crown", 840);
  assert(g.player.hp === 8 && g.player.soul === 100, "Whole again: 8 Wards and 100 Soul");
  for (const i of [18, 19, 20, 21, 22]) to(S[i]);
  to(firm(1080, 200, 256)); walk(g, 1180); assert(g.shrineLit("ascent"), "The shrine at the top is lit"); mark("the shrine");
  walk(g, 1308); still(g, 1, { up: true }); still(g, 60); assert.equal(g.room.id, "last-stage"); mark("his stage");
  const cameras = { up: g.camera.y };
  return { marks, hops, ticks: g.tick, cameras };
}

export function climbRoute() {
  const g = new Practice(() => {}, "last-climb"); g.room.actors.length = 0; // the hops alone; the fight is nehushtar-heights-routes.mjs
  const S = g.room.sky.stones, by = (x, feet) => find(g, x, feet), ys = new Set(), lines = [];
  const base = g.step.bind(g); g.step = i => { const r = base(i); ys.add(Math.round(g.camera.y)); lines.push(g.room.sky.line); return r; };
  let at = by(288, 1352); const hp = g.player.hp;
  const to = s => { go(g, "last-climb", at, s, ALL); at = s; };
  // The six, each reachable and left again, with the frame held still.
  for (const [x, f] of [[168, 1288], [48, 1336], [168, 1288], [296, 1224], [412, 1288], [536, 1232], [412, 1288], [296, 1224]]) to(by(x, f));
  assert.deepEqual([...ys], [1080], "The frame holds still over the six platforms");
  const began = g.tick;
  for (const s of S.slice(6, 21)) to(s);
  assert(g.room.sky.begun, "The climb has begun");
  to(S[21]); const climbTicks = g.tick - began;
  to({ ...S[20] }); to(S[22]);
  still(g, 700);
  assert(g.player.hp === hp && g.player.feet === 276, "The summit holds and the void stops below it");
  assert.equal(Math.round(g.room.sky.line), 336); assert(S.slice(0, 21).every(s => s.shelf.absent), "The void has everything below");
  const across = solve("last-climb", plain(S[22]), plain(S[21]), ALL); assert(across, "One summit stone to the other");
  assert(lines.every((l, i) => !i || l <= lines[i - 1]), "The void only rises");
  return { climbTicks, frames: ys.size, across: across.ticks };
}

export function ascentChecks() {
  assert.deepEqual(SKY_ROOMS, Object.keys(ASCENT_ROOMS));
  // The Wings' stretch needs them; its second stone can also be caught by its side, with a dash, now that stones have sides.
  const S = buildRoom("ascent").sky.stones.map(plain);
  for (const [a, b] of [[7, 8], [9, 10], [10, 11]]) assert.equal(solve("ascent", S[a], S[b], ["lantern"]), null, `Stone ${b} cannot be reached without the second jump`);
  // A stone's side holds the Vessel and throws it off; from under it the Vessel still rises through (the owner's playtest).
  for (const [room, i] of [["ascent", 1], ["last-climb", 3], ["last-climb", 4]]) for (const side of [-1, 1]) {
    const g = new Practice(() => {}, room), s = g.room.sky.stones[i], p = g.player; g.room.actors.length = 0; returnRelic(g, "wings"); for (const q of g.room.sky.stones) if (q === s) { q.form = 1; q.kind = "still"; q.shelf.absent = 0; }
    p.place(side > 0 ? s.x - 6 : s.x + s.w + 6, s.feet + 4); p.b.grounded = false; let held = 0; for (let k = 0; k < 14; k++) { g.step({ move: side }); if (p.b.sliding) held++; } assert(held >= 8, `${room} ${i}: held for ${held}`);
    g.step({ move: side, jump: true }); assert(p.b.kicked === side && !p.b.usedWings, "Kicked off"); let on = false; for (let k = 0; k < 90 && !on; k++) { g.step({ move: side }); on = p.b.grounded; } assert(on && p.feet === s.feet, `${room} ${i}: and up onto it, ${p.feet}`);
    p.place(s.x + s.w / 2, s.feet + 30); p.b.grounded = false; p.b.vy = -4.5; for (let k = 0; k < 60; k++) g.step({ move: 0 }); assert(p.feet === s.feet, `${room} ${i}: up through it`);
  }
  // The second jump beats the wings once, and only it does.
  { const g = new Practice(() => {}, "ascent"); returnRelic(g, "wings"); still(g, 20); const p = g.player; g.step({ move: 0, jump: true }); still(g, 12); assert(!p.flapAt); g.step({ move: 0, jump: true }); const at = p.flapAt; assert(at > 0); still(g, 10); assert(p.flapAt === at); }
  // A fall: one Ward, back to the last firm footing; never the last Ward on the Ascent, but it can kill on his stage.
  const g = new Practice(() => {}, "ascent");
  still(g, 20); for (let k = 0; k < 4; k++) { for (let i = 0; i < 200 && !(g.lastDrown?.tick > g.tick - 2); i++) g.step({ move: 1 }); assert(g.player.b.x > 40 && g.player.feet <= 1080, "Back on the stone"); still(g, 90); walk(g, 120); }
  assert.equal(g.player.hp, 1, "Falls on the Ascent leave the last Ward");
  // The Lantern's stones are not there without it; a curtain turns back a plain walk.
  const dark = new Practice(() => {}, "ascent"); stand(dark, 480, 1048);
  assert(dark.room.sky.stones[3].shelf.absent, "No light, no stone"); returnRelic(dark, "lantern"); still(dark, 60); assert(!dark.room.sky.stones[3].shelf.absent, "The Lantern shows it");
  const wall = new Practice(() => {}, "ascent"); for (const r of ALL.slice(0, 7)) returnRelic(wall, r);
  stand(wall, 1470, 700); const w0 = wall.player.hp; for (let i = 0; i < 60 && wall.player.hp === w0; i++) wall.step({ move: 1 });
  assert(wall.player.hp === w0 - 1 && wall.player.x < 1512, `A curtain walked into costs a Ward and does not let the Vessel by: ${w0} to ${wall.player.hp} Wards at ${wall.player.x}`);
  assert(wall.player.x <= 1481, "It returns the Vessel a step back from the light");
  // Once the shrine is lit the Ascent is done with: a death on his stage wakes at the shrine, whole.
  const up = new Practice(() => {}, "ascent"); for (const r of ALL) returnRelic(up, r);
  up.player.place(1180, 200); still(up, 5); assert(up.shrineLit("ascent"));
  up.travel(up.room.doors[0]); still(up, 10); assert.equal(up.room.id, "last-stage");
  up.room.actors.length = 0; // the falls alone; Nehushtar's own proof is nehushtar-routes.mjs
  let fell = 0; for (let i = 0; i < 4000 && up.room.id === "last-stage"; i++) { const hp = up.player.hp; up.step({ move: -1 }); if (up.player.hp < hp) fell++; }
  assert(up.room.id === "ascent" && up.player.x === 1180 && up.player.hp === 8 && up.player.soul === 100 && ALL.every(r => up.player.has(r)), "Dead on his stage: at the shrine, at full strength");
  let back = 0; for (; back < 600 && up.room.id === "ascent"; back++) up.step({ move: up.player.x < 1306 ? 1 : 0, up: up.player.x >= 1302 && back % 6 === 0 });
  assert(back < 200, `${back} ticks from the shrine to his stage`);
  // Straight to his stage: at full strength.
  for (const id of ["last-stage", "last-climb"]) { const s = new Practice(() => {}, id); assert(s.player.hp === 8 && s.player.wornCount === 7, `${id} is met whole`); }
  // No save may stand here that did not come by the tearing-out (5.9a).
  for (const more of [{ checkpoint: { room: "ascent", x: 1180, feet: 200 } }, { shrines: ["ascent"] }]) assert.throws(() => validate(Object.assign(newCampaign(), more)), /above the gate/);
  return { back, fell };
}
