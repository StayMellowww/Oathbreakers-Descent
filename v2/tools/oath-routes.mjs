// Ending B's proof (Milestone 5.10): kept at the last cut itself, reopened at every beat, its words, everything drawn, and
// one story run from the shrine with seven signed Confessions, through Vespera freed and both halves of Nehushtar, to Continue.
import assert from "node:assert/strict";
import { RELICS } from "../src/game/armory.js";
import { doorState } from "../src/game/door.js";
import { SHRINE, endingText, endingVeil, summary } from "../src/game/ending.js";
import { COMPANIONS, LAST_WORDS, RING_FALL, RING_WORDS, ROAD, roadWords } from "../src/game/ending-road.js";
import { vesselHidden } from "../src/game/ending-art.js";
import { paintGreybox } from "../src/game/greybox-art.js";
import { bossFrame } from "../src/game/malakor.js";
import { H } from "../src/game/nehushtar-heights.js";
import { Practice } from "../src/game/practice.js";
import { buildRoom } from "../src/game/rooms.js";
import { canFree } from "../src/game/vespera.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { ascentRoute } from "./ascent-routes.mjs";
import { heightsBot } from "./nehushtar-heights-routes.mjs";
import { nehushtarBot, nehushtarOf } from "./nehushtar-routes.mjs";
import { vesperaBot, vesperaOf } from "./vespera-routes.mjs";

const seven = [0, 1, 2, 3, 4, 5, 6], ids = RELICS.map(r => r.id);
const still = (g, n, input = { move: 0 }) => { for (let i = 0; i < n; i++) g.step(input); };
function story(more = {}) {
  const disk = new Saves(memoryStore()), store = { fail: false };
  const wrote = disk.write(Object.assign(newCampaign(), { gates: ids.slice(), kills: seven.slice(), locks: seven.slice(), opened: true, pages: seven.slice(), presented: seven.slice(), rolandRedeemed: true, shrines: ["door-passage"], checkpoint: { ...SHRINE }, elapsedTicks: 5000, deaths: 2, ...more }));
  assert(wrote.ok, wrote.reason);
  return { disk, store, load: () => new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => (store.fail ? { ok: false, reason: "full" } : disk.write(r)) }) };
}
const above = { vespera: "freed", torn: true, regained: ids.slice(), shrines: ["door-passage", "ascent"], checkpoint: { room: "ascent", x: 1180, feet: 200 }, hp: 8 };
// Nehushtar held at the summit, one cut from the end.
function atLast(s) {
  const g = s.load(); g.travel({ to: "last-climb", door: g.room.doors[0]?.door ?? 1 }); still(g, 3);
  const a = nehushtarOf(g); a.phase = 6; a.state = "held"; a.timer = 0; a.hp = a.lastHp = a.seenHp = 0.001; return { g, a };
}
const cut = (g, a) => { a.hp -= 5; g.step({ move: 0 }); assert.equal(a.state, "let"); };
// From the fade to the title; `at(name)` at every beat.
export function walkOut(g, at = () => {}) {
  for (let i = 0; i < 900 && !g.ending; i++) g.step({ move: 0 });
  assert(g.ending?.id === "B" && g.ending.stage === "ring" && g.player.wornCount === 7, "The Ring, and the Vessel whole");
  for (const t of [5, RING_FALL.crack + 5, RING_FALL.shatter + 20, RING_FALL.sins + 80]) { while (g.ending.age < t) still(g, 1); at(`ring ${t}`); }
  while (g.ending.stage === "ring") still(g, 1);
  at("the door"); still(g, 200); assert(g.ending.stage === "walk" && g.ending.met === 0 && g.player.x === ROAD.from, "The road waits for the player");
  const from = g.tick;
  for (const [i, c] of COMPANIONS.entries()) { while (g.ending.met <= i) { still(g, 1, { move: 1 }); assert(g.tick - from < 4000); } at(c.id); assert.equal(roadWords(g.ending).text, c.text); }
  const spoken = g.tick; while (g.ending.stage === "walk") still(g, 1, { move: 1 }); at("the road's end");
  assert(g.room.npcs.every((n, i, all) => n.x < g.player.x && n.x > g.player.x - 150 && (!i || n.x > all[i - 1].x)), "The four are with the Vessel, in the order they were met");
  const walked = g.tick - from; still(g, 400); assert(g.ending.stage === "leave" && g.player.x < ROAD.width, "Nothing hurries the last words");
  g.step({ move: 0, jump: true }); assert.equal(g.ending.stage, "summary"); at("summary"); still(g, 32); g.step({ move: 0, jump: true }); g.step({ move: 0 });
  return { walked, reading: Math.round((spoken - from) / 4) };
}

// For the sound check (finale-cue-routes.mjs): the last cut made, up to the Ring; and the hall with her freed.
export function atRing(listen) { const { g, a } = atLast(story(above)); listen(g); cut(g, a); for (let i = 0; i < 900 && !g.ending; i++) g.step({ move: 0 }); return g; }
export function freedHall() { const g = story({ vespera: "freed" }).load(); g.travel({ to: "gate-hall", door: 1 }); return g; }

export function oathChecks() {
  // Kept at the last cut, whatever happens after it.
  const s = story(above), { g, a } = atLast(s); assert(!s.disk.load().ending); cut(g, a);
  const kept = s.disk.load(); assert(kept.ending.id === "B" && !kept.ending.seen && kept.vespera === null && !kept.regained.length && !kept.shrines.includes("ascent") && kept.checkpoint.room === SHRINE.room && kept.hp === 3, "Saved at the last cut");
  g.reset(); assert(g.room.id === "last-climb" && g.player.wornCount === 7, "R does not leave his last breath");
  let beats = 0; const again = name => { const b = s.load(); assert(b.ending?.id === "B" && b.ending.stage === "ring" && b.player.wornCount === 7, `Closed at ${name}, it opens on the Ring`); b.reset(); assert(b.ending && bossFrame(b) === null); beats++; };
  again("the last cut"); still(g, H.let - 20); again("his last breath");
  const { walked, reading } = walkOut(g, again), after = s.disk.load();
  assert(g.ended && !g.ending && after.ending.seen && after.ending.ticks === kept.ending.ticks && after.ending.deaths === 2, "Read, it goes back to the title");
  const back = s.load(); assert(!back.ending && back.room.id === SHRINE.room && back.player.x === SHRINE.x && back.player.hp === 3 && back.player.wornCount === 0 && back.campaign.presented.length === 7, "Continue wakes the Vessel at the shrine, as it was before her");
  back.travel({ to: "gate-hall", door: 1 }); still(back, 20); assert(vesperaOf(back)?.state === "dormant", "Vespera is at the gate again");
  // A disk that refuses at the last cut: the ending plays all the same, and is kept once it can be.
  { const f = story(above), t = atLast(f); f.store.fail = true; cut(t.g, t.a); assert(!f.disk.load().ending); walkOut(t.g, name => { if (name === "summary") f.store.fail = false; }); assert(f.disk.load().ending?.seen && f.disk.load().vespera === null, "Kept at the end instead"); }
  // The Ring's words cannot be cut short by a blow still being struck, but once they have been read they can; the road cannot be pressed past, only walked, and walked back.
  { const p = new Practice(() => {}, "outside"); assert(p.ending?.stage === "ring"); let n = 0; while (p.ending.stage === "ring") { p.step({ move: 0, jump: n % 10 === 0 }); n++; } assert(n > RING_FALL.read && n < RING_FALL.read + 60, `The Ring pressed through in ${n}`); for (let i = 0; i < 300; i++) p.step({ move: 0, jump: i % 9 === 0, command: "attack" }); assert(p.ending.stage === "walk" && p.player.x === ROAD.from && p.player.b.grounded); still(p, 100, { move: 1 }); const x = p.player.x; still(p, 60, { move: -1 }); assert(p.player.x < x - 40); still(p, 600, { move: -1 }); assert(p.player.x > 118); }
  // Practice is saved nowhere, and starts over.
  { const p = new Practice(() => {}, "outside"); walkOut(p); assert(p.ending?.stage === "ring" && !p.ended); }
  // Never without her freed: the road and the sky are no place to wake.
  for (const more of [{ checkpoint: { room: "outside", x: 200, feet: 288 } }, { shrines: ["outside"] }]) assert.throws(() => validate(Object.assign(newCampaign(), { gates: ids.slice(), kills: seven.slice(), locks: seven.slice(), opened: true, ...more })), /could not be validated/);
  assert(!buildRoom("outside").doors.length);
  // Words: plain, short enough for the box under the road.
  for (const t of [RING_WORDS, LAST_WORDS, ...COMPANIONS.map(c => c.text)]) assert(t.length <= 170 && !/["“”]/.test(t), `Too long or quoted: ${t}`);
  const sum = summary(after); assert(sum.title === "Oathbreaker" && sum.rows.length === 4 && sum.relics.length === 7 && !/undefined|NaN/.test(JSON.stringify(sum)));
  // Drawn, every fifth tick, through the game's own painter.
  const d = new Practice(() => {}, "outside"); let rects = 0, most = 0; const seen = { dark: new Set() };
  const batch = { layer() {}, rect(x, y, w, h, c, m) { rects++; assert([x, y, w, h, ...c, m?.z ?? 0, m?.e ?? 0].every(Number.isFinite) && w >= 0 && h >= 0, `A bad rectangle: ${[x, y, w, h, c]}`); } };
  for (let i = 0; i < 3400 && d.ending.stage !== "summary"; i++) {
    d.step({ move: 1, jump: d.ending.stage === "leave" && d.ending.age > 160 });
    assert([endingVeil(d.ending), endingText(d.ending)].every(v => v >= 0 && v <= 1)); assert.equal(vesselHidden(d), d.ending.stage === "ring");
    if (d.ending.stage === "ring") { const st = doorState(d); seen.dark.add(st.lit.size); assert(!st.sockets.size && st.open); }
    if (i % 5) continue; const was = rects, light = paintGreybox(batch, d, 640, 360); most = Math.max(most, rects - was); assert(light.lights.length <= 32);
  }
  assert(d.ending.stage === "summary" && seen.dark.size === 8, `The Sins go out one by one: ${[...seen.dark]}`);
  return { beats, walk: +(walked / 60).toFixed(1), line: +(reading / 60).toFixed(1), most };
}

// The whole last act on one save.
export function oathRun() {
  const s = story(); let g = s.load(); const wards = {}, start = g.tick;
  g.travel({ to: "gate-hall", door: 1 });
  const her = vesperaOf(g), bot = vesperaBot(g, { leash: "always" });
  for (let i = 0; i < 16000 && !["freeing", "freed"].includes(her.state); i++) g.step(her.state === "dormant" ? { move: 1 } : canFree(her, g.player) ? { move: 0, up: true } : bot());
  assert(["freeing", "freed"].includes(her.state), "Vespera is freed"); wards.vespera = g.player.hp;
  for (let i = 0; i < 6000 && !g.tearing; i++) g.step({ move: her.state === "freed" && her.timer > 300 && g.player.x < 470 ? 1 : 0 });
  assert(g.tearing && s.disk.load().vespera === "freed"); while (g.tearing) g.step({ move: 0 });
  assert.equal(g.room.id, "ascent"); g = s.load(); // closed here, and opened again
  ascentRoute(g); assert(s.disk.load().regained.length === 7 && s.disk.load().checkpoint.x === 1180);
  let a = nehushtarOf(g); const low = nehushtarBot(g); for (let i = 0; i < 16000 && a.state !== "broken"; i++) g.step(low(i));
  assert.equal(a.state, "broken"); wards.stage = g.player.hp; while (g.room.id === "last-stage") g.step({ move: 0 }); while (g.fade) g.step({ move: 0 });
  a = nehushtarOf(g); const high = heightsBot(g); for (let i = 0; i < 16000 && a.state !== "let"; i++) g.step(high(i));
  assert(a.state === "let" && s.disk.load().ending?.id === "B"); wards.last = g.player.hp;
  walkOut(g); const end = s.disk.load(); assert(g.ended && end.ending.seen && end.ending.presented === 7 && end.deaths === 2, "Oathbreaker, with no death on the way");
  const c = s.load(); assert(c.room.id === SHRINE.room && c.player.wornCount === 0 && !c.ending, "Continue");
  return { minutes: +((g.tick - start) / 3600).toFixed(1), wards };
}
