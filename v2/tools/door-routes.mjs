// Milestone 4.2 proof, run by the verifier: the Abyssal lift runs from a New Game (down to the Great
// Door hall and back up, the Vessel held still in the cage, the arrival saved and reloaded), and the
// Great Door is drawn from the save: each Relic impaled fills its socket, each broken lock leaves only
// its staple and a fallen chain, each fallen Keeper lights his Sin's medallion, and Up at the Door says
// so plainly. Story Vessels saved to a memory store, so each reload reads what was written.
import assert from "node:assert/strict";
import { RELICS } from "../src/game/armory.js";
import { Practice } from "../src/game/practice.js";
import { LIFT, gateOpen } from "../src/game/lift.js";
import { LOCK_TICKS } from "../src/game/altar.js";
import { DOOR_WATCH, OPENING, doorState, medallionPosition, openingPhase } from "../src/game/door.js";
import { DOOR_INK, paintGreatDoor, stapleFor } from "../src/game/door-art.js";
import { GREAT_DOOR } from "../src/game/door.js";
import { lockPosition, socketPosition } from "../src/game/ring-art.js";
import { paintGreybox } from "../src/game/greybox-art.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";

const still = (g, n, extra = {}) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...extra }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
const first = n => Array.from({ length: n }, (_, i) => i);
const same = (a, b) => a.length === b.length && a.every(v => b.includes(v));

function campaign(room, x, feet, more = {}) {
  const disk = new Saves(memoryStore()), record = newCampaign(), cues = [];
  Object.assign(record, more);
  record.checkpoint = { room, x, feet };
  disk.write(record);
  const g = new Practice((name, detail) => cues.push(name), "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  return { disk, g, cues };
}

// One ride from Up at the cage: the ticks to the room change and to the Vessel's release, with the
// Vessel held (move, jump and attack pressed throughout) and the veil and gate traced.
function ride(g) {
  const from = g.room.id, x = g.player.x, feet = g.player.feet;
  g.step({ move: 0, up: true });
  assert(g.ride?.phase === "leave", `Up at the cage in ${from} starts the ride`);
  // leave counts the press and every tick before the room changes; arrive, the change and after.
  const trace = { leave: 1, arrive: 0, veils: [g.veil], gates: [] };
  for (let i = 0; i < 400 && g.ride; i++) {
    const before = g.room.id;
    g.step({ move: i % 2 ? 1 : -1, jump: i % 3 === 0, command: i % 5 ? null : "attack", up: i % 4 === 0 });
    if (g.room.id === before && g.room.id === from) {
      trace.leave++;
      assert(g.player.x === x && g.player.feet === feet, `Nothing moves the Vessel in the cage (${from})`);
    } else trace.arrive++;
    trace.veils.push(g.veil);
    if (g.ride) trace.gates.push(gateOpen(g.ride));
  }
  trace.to = g.room.id;
  return trace;
}

export function liftChecks() {
  // A New Game record standing at the Undercroft's cage: the lift runs from the start.
  const { g, disk, cues } = campaign("undercroft", 900, 232);
  still(g, 3);
  const down = ride(g);
  assert.equal(down.to, "door-hall", "The lift takes the Vessel down to the Great Door hall");
  assert.equal(down.leave, LIFT.leave, `The cage leaves the Undercroft in ${LIFT.leave} ticks`);
  assert.equal(down.arrive - 1, LIFT.arrive, `and arrives in the Door hall ${LIFT.arrive} ticks after the room changes`);
  const turn = down.leave;
  assert(down.veils.slice(0, turn).every((v, i, a) => !i || v >= a[i - 1]) && down.veils[turn - 1] > 0.95, "The frame fades to black as the cage leaves");
  assert(down.veils.slice(turn).every((v, i, a) => !i || v <= a[i - 1]) && down.veils.at(-1) === 0, "and clears as it arrives");
  assert(down.gates[0] < 1 && down.gates.at(-1) > 0.9 && gateOpen(g.ride) === 1 && down.gates.includes(0), "The gate drops for the ride and lifts at the end");
  assert(g.player.x === 84 && g.player.feet === 280 && g.player.b.facing === 1, "The Vessel steps out of the cage at the hall's landing, facing the bridge");
  assert(cues.filter(c => c === "lift").length === 1 && cues.filter(c => c === "lift-stop").length === 1, "The ride sounds once as it starts and once as the cage lands");
  // The arrival is a checkpoint: a reload finds the Vessel at the hall's cage.
  const saved = disk.load().checkpoint;
  assert(saved.room === "door-hall" && saved.x === 84 && saved.feet === 280, "Arriving in the Door hall is saved");
  const reload = new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  assert(reload.room.id === "door-hall" && reload.player.x === 84, "A reload starts in the Door hall at the cage");
  // While the cage is above the frame (arriving from the shaft) the cage's offset is negative.
  // And back up: the Vessel arrives on the Undercroft quay at the cage.
  still(g, 3);
  const up = ride(g);
  assert(up.to === "undercroft" && up.leave === LIFT.leave && up.arrive - 1 === LIFT.arrive, "The lift takes the Vessel back up to the Undercroft");
  assert(g.player.x === 900 && g.player.feet === 232 && g.player.b.facing === -1, "The Vessel steps out onto the quay, facing west");
  assert.equal(disk.load().checkpoint.room, "undercroft", "Arriving back is saved");
  // Practice runs the lift too (the stripped Vessel, nothing saved).
  const p = new Practice(() => {}, "undercroft");
  p.player.place(900, 232); still(p, 3);
  assert.equal(ride(p).to, "door-hall", "The practice Vessel rides the lift down");
  // Away from the cage, Up does nothing.
  p.player.place(300, 280); still(p, 3); p.step({ move: 0, up: true });
  assert(!p.ride, "Up away from the cage starts no ride");
  return { leave: LIFT.leave, arrive: LIFT.arrive, gate: LIFT.gate };
}

// What the Door's art draws, from a recording rect.
function drawn(g) {
  const rects = [];
  paintGreatDoor((x, y, w, h, c, m) => rects.push({ x, y, w, h, c, m }), g, 0);
  return rects;
}
const at = (rects, x, y, test) => rects.some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h && test(r));

export function doorChecks() {
  const states = [];
  // kills, locks broken, Relics given: a fresh game; one Keeper down; one fallen but his lock not yet
  // seen to break (the break moves to the Door in 4.3); four; six; Relics given with no kills; all seven.
  for (let [k, l, r] of [[0, 0, 0], [1, 1, 1], [1, 0, 1], [4, 4, 4], [6, 6, 6], [0, 0, 3], [7, 7, 7]]) {
    const gates = RELICS.map((relic, i) => i < r ? relic.id : null);
    const { g } = campaign("door-hall", 1000, 240, { kills: first(k), locks: first(l), gates });
    still(g, 2);
    // A Keeper fallen whose lock has not broken: standing before the Door, it breaks now, once.
    if (k > l) {
      assert.equal(g.lockBreak?.wing, l, `Before the Door, the fallen Keeper's lock breaks (${k} kills, ${l} locks)`);
      still(g, LOCK_TICKS + 2);
      l = k;
    }
    const s = doorState(g);
    assert(same([...s.lit], first(k)) && same([...s.locks], first(l)) && same([...s.sockets], gates.filter(Boolean)), `The Door reads the save (${k} kills, ${l} locks, ${r} Relics)`);
    const rects = drawn(g);
    for (let i = 0; i < 7; i++) {
      // The medallion's glyph is drawn lit only for a fallen Keeper.
      const p = medallionPosition(i), lit = i < k;
      const glyph = rects.filter(q => Math.abs(q.x - p.x) <= 3 && Math.abs(q.y - p.y) <= 3 && (q.c === DOOR_INK.glyphLit || q.c === DOOR_INK.glyphDark));
      assert(glyph.length && glyph.every(q => q.c === (lit ? DOOR_INK.glyphLit : DOOR_INK.glyphDark)), `Medallion ${i} is ${lit ? "lit" : "dark"} (${k} kills)`);
      // The lock's body hangs below the rim only while the lock holds.
      const lp = lockPosition(i, GREAT_DOOR.ring), whole = i >= l;
      assert.equal(rects.some(q => q.x === lp.x - 4 && q.y === lp.y - 4 && q.w === 9 && q.h === 8), whole, `Lock ${i} is ${whole ? "whole" : "broken"} (${l} locks)`);
      // An intact lock's chain runs taut to its staple; a broken one has fallen, a short end left hanging from the staple.
      const st = stapleFor(i);
      const link = q => q.c === DOOR_INK.link || q.c === DOOR_INK.linkLight;
      const near = (x, y) => [-1, 0, 1].some(dx => [-1, 0, 1].some(dy => at(rects, x + dx, y + dy, link)));
      const along = [0.35, 0.5, 0.65].filter(u => near(Math.round(st.x + (lp.x - st.x) * u), Math.round(st.y + (lp.y - 8 - st.y) * u))).length;
      assert(whole ? along >= 2 : along === 0, `Lock ${i}'s chain is ${whole ? "taut to its staple" : "no longer taut"} (${along} of 3 points)`);
      if (!whole) assert(near(st.x, st.y + 4), `Lock ${i}'s chain hangs slack from its staple`);
      // The socket's centre glows with the impaled Relic, or is a dark hollow.
      const sp = socketPosition(i, GREAT_DOOR.ring), filled = i < r;
      const centre = rects.filter(q => q.x === sp.x && q.y === sp.y && q.w === 1 && q.h === 1).at(-1);
      assert.equal((centre?.m?.e ?? 0) > 0, filled, `Socket ${i} ${filled ? "holds its Relic" : "is empty"} (${r} Relics)`);
    }
    // The whole hall paints within the light budget, a light for each lit medallion.
    g.player.place(1000, 240); g.camera.reset(g.room, g.player);
    let count = 0;
    const lighting = paintGreybox({ layer() {}, rect(x, y, w, h, c, m) { count++; if (m?.z !== undefined) assert(m.z >= 0 && m.z <= 1, `depth ${m.z}`); } }, g, 640, 360);
    assert(lighting.lights.length <= 32, "The Door hall keeps within 32 lights");
    assert.equal(lighting.lights.filter(x => x.medallion !== undefined).length, k, "A light for each lit medallion");
    // Up at the Door: what it is, said plainly, with the counts from the save.
    // Seven locks broken: the Door opens first (4.4), then reads open.
    if (g.opening) still(g, OPENING.ticks);
    g.player.place(GREAT_DOOR.x, GREAT_DOOR.feet); still(g, 2); press(g, "up");
    if (l === 7) { // open, Up goes through it (5.4, beyond-routes.mjs)
      assert(!g.talk && g.fade?.door.to === "door-passage", "Up at the open Door goes through it");
      states.push({ kills: k, locks: l, relics: r, rects: count, lights: lighting.lights.length });
      continue;
    }
    assert.equal(g.talk?.id, "great-door", "Up at the Door reads it");
    const pages = [g.talk.page, ...g.talk.queue].join(" ");
    assert(pages.includes("seven locks on the Ring chain them shut"), "It says what holds the Door");
    assert(l === 0 ? pages.includes("None of the locks is broken") : pages.includes(`${["None", "One", "Two", "Three", "Four", "Five", "Six"][l]} of the seven locks`), `It counts the broken locks (${l})`);
    assert(k ? pages.includes("burn") : pages.includes("seven medallions are dark"), "It says which medallions burn");
    assert(!/["“”]/.test(pages), "No quotation marks");
    g.talk.closed = true; still(g, 2);
    states.push({ kills: k, locks: l, relics: r, rects: count, lights: lighting.lights.length });
  }
  // Practice: the session's wins light the Door the same way.
  const p = new Practice(() => {}, "door-hall");
  p.practiceKills = new Set([0]); p.practiceLocks = new Set([0]);
  assert(doorState(p).lit.has(0) && doorState(p).locks.has(0), "In practice the session's win lights Wrath's medallion and breaks his lock");
  return { states };
}

// 4.3: older saves. A record from Milestone 3 loads with its lock already broken, and the Door shows
// it so. A record saved during a claim before 4.3 (its checkpoint at the Ring, the lock still to
// break) loads in the Narthex with nothing breaking there; the lock breaks the first time the Vessel
// sees the Door, once, with its light, and the Door is drawn mid-break.
export function oldSaveChecks() {
  const m3 = campaign("ring", 300, 280, { gates: ["censer", null, null, null, null, null, null], kills: [0], locks: [0] });
  still(m3.g, 3);
  assert(m3.g.room.id === "ring" && !m3.g.lockBreak, "A Milestone 3 record loads in the Narthex");
  assert(doorState(m3.g).locks.has(0) && doorState(m3.g).lit.has(0), "Its lock is already broken and Wrath's medallion burns");

  const disk = new Saves(memoryStore()), record = newCampaign();
  Object.assign(record, { gates: ["censer", null, null, null, null, null, null], kills: [0], locks: [], checkpoint: { room: "ring", x: null, feet: null } });
  disk.write(record);
  const g = new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  still(g, 30);
  assert(g.room.id === "ring" && !g.lockBreak, "A claim saved before 4.3 resumes in the Narthex; no lock breaks there");
  g.travel({ to: "door-hall", door: 1 }); still(g, 40);
  assert(!g.lockBreak, "Nor at the lift landing, with the Door off screen");
  let walked = 0;
  for (; walked < 900 && !g.lockBreak; walked++) g.step({ move: 1 });
  assert(g.lockBreak?.wing === 0 && g.camera.x + 640 >= GREAT_DOOR.x + GREAT_DOOR.half, "The lock breaks once the whole Door is in view");
  for (let i = 0; i < 60 && g.lockBreak.age < 40; i++) g.step({ move: 0 });
  const lights = paintGreybox({ layer() {}, rect() {} }, g, 640, 360).lights;
  assert(lights.some(l => l.breaking === 0), "The breaking lock glows on the Door");
  still(g, 80);
  assert(!g.lockBreak && same(disk.load().locks, [0]), "The break is saved");
  g.travel({ to: "undercroft", door: 2 }); g.travel({ to: "door-hall", door: 1 });
  for (let i = 0; i < 900 && !g.lockBreak; i++) g.step({ move: 1 });
  assert(!g.lockBreak, "It never breaks twice");
  return { walked };
}

// 4.4: the Door opening. A save with all seven locks broken, standing before the Door, opens it: the
// medallions blaze, the Ring splits, the leaves swing in. The Vessel is held still throughout, the two
// sounds play once each, the opening is saved at its end and never plays again, and the Door is drawn
// open from the save. Six broken locks never open it; seven kills with the last lock still whole break
// that lock first, then open the Door. Practice opens it too. A record can't claim an open Door with
// fewer than seven locks.
export function openingChecks() {
  const all = { gates: RELICS.map(r => r.id), kills: first(7), locks: first(7) };
  const { g, disk, cues } = campaign("door-hall", DOOR_WATCH.x, DOOR_WATCH.feet, all);
  g.step({ move: 0 });
  assert(g.opening?.age === 1, "Before the Door with seven locks broken, it begins to open");
  const x = g.player.x, trace = [];
  while (g.opening && trace.length < 400) {
    g.step({ move: 1, jump: trace.length % 3 === 0, command: trace.length % 7 ? null : "attack" });
    if (!g.opening) break; // the tick it ends, the Vessel is free again
    trace.push(openingPhase(g.opening.age));
    assert.equal(g.player.x, x, "Nothing moves the Vessel while the Door opens");
    if (trace.length === 100) {
      const lights = paintGreybox({ layer() {}, rect() {} }, g, 640, 360).lights;
      assert(lights.length <= 32 && lights.some(l => l.passage), "Mid-opening: within 32 lights, the passage lit");
    }
  }
  assert.equal(trace.length + 2, OPENING.ticks, `The opening runs ${OPENING.ticks} ticks (its first and last tick outside the trace)`);
  for (const k of ["blaze", "split", "swing"]) assert(trace.every((p, i) => !i || p[k] >= trace[i - 1][k]) && trace.at(-1)[k] === 1, `Its ${k} only moves forward, to the end`);
  assert(trace.findIndex(p => p.split > 0) > trace.findIndex(p => p.blaze === 1) - 1 && trace.findIndex(p => p.swing > 0) >= trace.findIndex(p => p.split === 1), "Blaze, then split, then swing");
  assert(cues.filter(c => c === "door-blaze").length === 1 && cues.filter(c => c === "door-open").length === 1, "Each sound plays once");
  assert(disk.load().opened === true, "The opening is saved");
  still(g, 30);
  assert(!g.opening, "It never plays twice");
  // Reloaded: open from the first frame, with its passage light and account.
  const back = new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  still(back, 3);
  assert(back.room.id === "door-hall" && back.doorOpened && !back.opening, "A reload finds the Door open");
  assert(doorState(back).open, "The Door reads open from the save");
  const lights = paintGreybox({ layer() {}, rect() {} }, back, 640, 360).lights;
  assert(lights.some(l => l.passage) && lights.filter(l => l.medallion !== undefined).length === 7, "Open: the passage lit and all seven medallions burning");
  back.player.place(GREAT_DOOR.x, GREAT_DOOR.feet); still(back, 2); press(back, "up");
  assert(!back.talk && back.fade?.door.to === "door-passage", "Up at the open Door goes through it");

  // Six locks: never opens.
  const six = campaign("door-hall", DOOR_WATCH.x, DOOR_WATCH.feet, { gates: RELICS.map((r, i) => i < 6 ? r.id : null), kills: first(6), locks: first(6) }).g;
  still(six, 300);
  assert(!six.opening && !six.doorOpened, "Six broken locks leave the Door shut");
  // Seven kills, the last lock still whole: that lock breaks first, then the Door opens.
  const late = campaign("door-hall", DOOR_WATCH.x, DOOR_WATCH.feet, { gates: RELICS.map(r => r.id), kills: first(7), locks: first(6) }).g;
  still(late, 1);
  assert(late.lockBreak?.wing === 6 && !late.opening, "The seventh lock breaks before anything opens");
  still(late, LOCK_TICKS + 1);
  assert(late.opening, "then the Door opens");
  // Practice: the session's seven breaks open it.
  const p = new Practice(() => {}, "door-hall");
  p.practiceKills = new Set(first(7)); p.practiceLocks = new Set(first(7));
  p.player.place(DOOR_WATCH.x, DOOR_WATCH.feet); p.camera.reset(p.room, p.player);
  still(p, OPENING.ticks + 2);
  assert(p.doorOpened, "Practice opens the Door too");
  // A record can't hold an open Door with fewer than seven locks.
  const bad = newCampaign(); Object.assign(bad, { gates: RELICS.map(r => r.id), kills: first(7), locks: first(6), opened: true });
  assert.throws(() => new Saves(memoryStore()).write(bad), /door/, "An open Door needs all seven locks");
  return { ticks: OPENING.ticks, phases: { blaze: OPENING.blaze, split: OPENING.split, swing: OPENING.swing } };
}
