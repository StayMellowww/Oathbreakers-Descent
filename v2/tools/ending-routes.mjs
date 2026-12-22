// Ending A's proof (Milestone 5.6): the choice at the gate, the save at every beat of what follows, its words for
// every count of pages, and the last stretch of the whole-story run (tools/maw-campaign.mjs calls sealCampaign).
import assert from "node:assert/strict";
import { drawEnding, endingLights, vesselHidden } from "../src/game/ending-art.js";
import { SEALING, SHRINE, endingText, endingVeil, epilogue, sealConversation, summary } from "../src/game/ending.js";
import { bossFrame } from "../src/game/malakor.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { V } from "../src/game/vespera.js";
import { Saves, memoryStore, newCampaign, startFromTitle, validate } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { vesperaBot, vesperaOf } from "./vespera-routes.mjs";

const seven = Array.from({ length: 7 }, (_, i) => i), first = n => seven.slice(0, n);
const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
const toMenu = g => { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); };
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label}`); g.talk.pick = i; still(g, 1); };
const record = (more = {}) => Object.assign(newCampaign(), { gates: ["wings", "censer", "chalice", "aegis", "crown", "veil", "lantern"], kills: seven.slice(), locks: seven.slice(), opened: true, checkpoint: { ...SHRINE } }, more);
function story(more) {
  const disk = new Saves(memoryStore()), wrote = disk.write(record(more)); assert(wrote.ok, wrote.reason);
  const store = { fail: false }, persist = r => (store.fail ? { ok: false, reason: "full" } : disk.write(r)), load = () => new Practice(() => {}, "ring", { campaign: disk.load(), persist });
  const atGate = () => { const g = load(); g.travel({ to: "gate-hall", door: 1 }); still(g, 20); g.player.place(556, 312); still(g, 3); return g; };
  return { disk, store, load, atGate };
}
// From the gate, Vespera dead, to the end of the summary; `at(name)` is called at every beat.
export function chooseSeal(g) { press(g, "up"); assert.equal(g.talk?.id, "gate"); toMenu(g); pick(g, "Step into"); toMenu(g); pick(g, "Stay"); }
export function playEnding(g, at = () => {}) {
  at("chosen"); still(g, 1);
  for (const t of [SEALING.walk, SEALING.sins, SEALING.shut]) { while (g.ending.age < t) still(g, 1); at(`sealing ${t}`); }
  while (g.ending.stage === "sealing") still(g, 1);
  for (let i = 0; i < g.ending.panels.length; i++) {
    assert(g.ending.stage === "epilogue" && g.ending.index === i, `Panel ${i + 1}`); at(`panel ${i + 1}`);
    press(g, "jump"); assert.equal(g.ending.index, i, "The first press only finishes the fade"); press(g, "jump");
  }
  assert.equal(g.ending.stage, "summary"); at("summary"); still(g, 32); press(g, "jump");
}

// For the sound check (finale-cue-routes.mjs): the first tick of the sealing.
export function atSealing() { const g = story({ vespera: "dead" }).atGate(); return { g, choose: () => chooseSeal(g) }; }

export function endingChecks() {
  // Not before she is dead and her last scene is over; and leaving changes nothing.
  const s = story({ vespera: "dead", pages: [0, 1], presented: [0] }), g = s.atGate(), was = JSON.stringify(s.disk.load());
  press(g, "up"); toMenu(g); pick(g, "Leave"); still(g, 2); assert(!g.talk && !g.ending, "It can be left");
  press(g, "up"); toMenu(g); pick(g, "Step into"); toMenu(g); assert(!g.ending, "Asked twice"); pick(g, "Leave"); still(g, 2); assert(!g.ending && JSON.stringify(s.disk.load()) === was, "And left again, nothing saved");
  { const alive = story().atGate(); press(alive, "up"); assert(!alive.talk?.topics?.some(t => t[0].startsWith("Step")), "Never offered while she lives"); }
  { const fresh = story({ pages: seven.slice(), presented: seven.slice(), rolandRedeemed: true, vespera: "freed" }).atGate(); press(fresh, "up"); assert(fresh.tearing && !fresh.talk && !fresh.ending, "Never offered once she is freed: the tearing-out has begun (5.9a)"); }
  { const g2 = story().atGate(), a = vesperaOf(g2); a.revealed = 1; a.state = "guard"; a.hp = 0; still(g2, 60); press(g2, "up"); assert(!g2.talk?.topics?.some(t => t[0].startsWith("Step")), "Not while she is dying"); }
  // A save that fails begins nothing.
  { const f = story({ vespera: "dead" }), g3 = f.atGate(); f.store.fail = true; chooseSeal(g3); assert(!g3.ending && g3.campaign.vespera === "dead" && g3.campaign.ending === null, "A failed save leaves the choice to make again"); f.store.fail = false; still(g3, 3); chooseSeal(g3); assert(g3.ending, "And it can be"); }
  // Closed at any beat, it opens on the epilogue; read to its end, at the shrine with Vespera waiting.
  let beats = 0;
  chooseSeal(g);
  const ticks = g.campaign.ending.ticks;
  playEnding(g, name => {
    const saved = s.disk.load(); assert(saved.ending.id === "A" && !saved.ending.seen && saved.vespera === null && saved.ending.ticks === ticks, `Saved at ${name}`);
    const again = s.load(); assert(again.ending?.stage === "epilogue" && again.ending.index === 0, `Closed at ${name}, it opens on the epilogue`);
    again.reset(); assert(again.ending, "R does not leave it"); assert.equal(bossFrame(again), null); beats++;
  });
  const after = s.disk.load(); assert(g.ended && !g.ending && after.ending.seen && after.ending.ticks === ticks, "Read, it goes back to the title, and its time stops at the choice");
  const back = s.load(); assert(!back.ending && back.room.id === SHRINE.room && back.player.x === SHRINE.x && back.player.hp === caps(back.campaign).hp, "Continue wakes the Vessel at the shrine, whole");
  assert.deepEqual([after.pages, after.presented, after.kills], [[0, 1], [0], seven], "Nothing else is lost");
  back.travel({ to: "gate-hall", door: 1 }); still(back, 20); assert(vesperaOf(back)?.state === "dormant" && vesperaOf(back).canTakeHit === false && !back.room.sealed, "She stands at the gate again");
  // And in practice, saved nowhere.
  { const p = new Practice(() => {}, "gate-hall", { slain: true }); p.player.place(556, 312); still(p, 3); chooseSeal(p); playEnding(p); assert(!p.ending && !p.ended && p.room.id === "gate-hall" && p.campaign.vespera === "dead", "Practice starts over"); }
  for (const bad of [{ id: "C" }, { seen: 1 }, { ticks: -1 }, { forged: [9] }]) assert.throws(() => validate(record({ ending: { ...after.ending, ...bad } })), /ending/);
  // Its words: right for every count, plain, and short enough for the box.
  let lines = 0;
  for (let found = 0; found <= 7; found++) for (let signed = 0; signed <= found; signed++) {
    const r = record({ pages: first(found), presented: first(signed) }), c = sealConversation({ campaign: r }), text = [...c.pages, ...epilogue(r).map(p => p.text)];
    for (const t of text) { assert(t.length <= 260 && !/["“”]/.test(t), `Too long or quoted: ${t}`); lines++; }
    assert(!/undefined|NaN/.test(text.join(" ") + JSON.stringify(summary({ ...r, ending: { ...after.ending, pages: found, presented: signed } }))));
  }
  // Every tick of it drawn.
  const d = story({ vespera: "dead" }).atGate(); chooseSeal(d); let drawn = 0, hidden = 0;
  while (d.ending.stage === "sealing") { drawEnding((x, y, w, h, c, m) => { assert([x, y, w, h, ...c, m.z, m.e ?? 0].every(Number.isFinite)); drawn++; }, d); for (const l of endingLights(d)) assert(Number.isFinite(l.intensity)); assert([endingVeil(d.ending), endingText(d.ending)].every(v => v >= 0 && v <= 1)); hidden += vesselHidden(d); still(d, 1); }
  assert(drawn > 5000 && hidden > 50 && hidden < SEALING.ticks / 2);
  return { beats, lines, panels: epilogue(record()).length, seconds: +(SEALING.ticks / 60).toFixed(1) };
}

// The end of the whole-story run: Continue at the Ring, down the lift, through the Door, past her, and into the seal.
export function sealCampaign({ disk, persist, choice }) {
  const g = new Practice(() => {}, "ring"); startFromTitle(g, disk, choice(), persist);
  const d = hubDriver(g, { soulFree: true, worn: 0 }), start = g.tick, { walk, door, enter } = d;
  walk(164); door(enter, "undercroft"); d.descend(560, 288); d.climb(570, 600); d.climb(620, 650); walk(900); d.ride("door-hall");
  walk(1056); door(enter, "door-passage"); walk(712); still(g, 20);
  assert.equal(disk.load().checkpoint.room, "door-passage", "The shrine holds the checkpoint");
  door(() => walk(900), "gate-hall");
  const a = vesperaOf(g), bot = vesperaBot(g, { leash: "always" }), wards = g.player.hp, from = g.tick;
  for (let i = 0; i < 16000 && a.alive; i++) g.step(a.state === "dormant" ? { move: 1 } : bot());
  assert(!a.alive && g.player.hp === wards && disk.load().vespera === "dead", "Vespera falls with no Ward lost, and it is saved");
  const fight = g.tick - from; still(g, V.die.gone + 40); walk(556); still(g, 10); chooseSeal(g); playEnding(g);
  assert(g.ended && disk.load().ending.seen, "The Seal of Ash is saved and read");
  const back = new Practice(() => {}, "ring"); startFromTitle(back, disk, choice(), persist); assert(back.room.id === SHRINE.room && back.campaign.ending.id === "A" && back.campaign.vespera === null, "Continue wakes the Vessel before her");
  return { fight, seconds: +((g.tick - start) / 60).toFixed(1), deaths: disk.load().deaths };
}
