// Milestone 4.6e proof, run by the verifier: Greed's altar, Midas-Vane's claim, Odile's Ledger and
// the Aureate Chakram, then all of it in one story run. The rules every wing shares are proved once
// on the Wrath wing (altar-routes.mjs, forge-routes.mjs); this proves the third wing uses them rightly.
import assert from "node:assert/strict";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { RELICS, WEAPONS } from "../src/game/armory.js";
import { SAINT } from "../src/game/confessions.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { FORGING, FORGED_LINE } from "../src/game/forge.js";
import { entries, owned } from "../src/game/inventory.js";
import { ARENA } from "../src/game/midas.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { vaultRoute } from "./vault-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
let heard = "";
function toMenu(g) { heard = ""; for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) { heard += ` ${g.talk.page ?? ""}`; press(g, "jump"); } heard += ` ${g.talk?.page ?? ""}`; assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };
const boss = g => g.room.actors.find(a => a.spec.boss);
const gates = (...ids) => [...ids, ...Array(7 - ids.length).fill(null)];
const GREED = gates("censer", null, null, null, "crown");

// A story Vessel past the Wrath wing (the Censer given, Malakor down), standing at room (x, feet).
function campaign(room, x, feet, more = {}) {
  const disk = new Saves(memoryStore()), record = newCampaign();
  Object.assign(record, { gates: gates("censer"), kills: [0], locks: [0], ...more });
  record.checkpoint = { room, x, feet };
  disk.write(record);
  const load = () => new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  return { disk, load, g: load() };
}

export function altar() {
  const { g, disk, load } = campaign("east-walk", 924, 152);
  still(g, 3); press(g, "up");
  assert.equal(g.talk?.name, "The Greed Altar", "Up at Greed's barred arch asks its altar");
  assert.equal(g.room.id, "east-walk");
  g.talk.closed = true; still(g, 2);
  g.player.place(888, 152); still(g, 3); press(g, "up"); toMenu(g);
  assert.deepEqual(labels(g).slice(0, -1), RELICS.filter(r => r.id !== "censer").map(r => r.name), "The altar offers every Relic but the one already given");
  // Any Relic opens any arch: this one is paid with the Wings.
  pick(g, "Wings of Pride"); toMenu(g); pick(g, "Impale the Wings");
  assert(g.rite && disk.load().gates[4] === "wings" && disk.load().gates[0] === "censer", "Greed's gate is saved before the ritual is seen");
  still(g, RITE.ticks + 1);
  assert.equal(g.player.wornCount, 5, "Two Relics given");
  const r = load(); r.player.place(924, 152); still(r, 3); press(r, "up"); still(r, 40);
  assert.equal(r.room.id, "counting-hall", "After a reload the paid arch opens");
  assert.equal(entries("relics", r.player.state, r.campaign).find(e => e.id === "wings").status, "Impaled · Greed arch");
  // The paid altar speaks of his lock.
  const { g: after } = campaign("east-walk", 888, 152, { gates: GREED, kills: [0, 4], locks: [0, 4] });
  still(after, 3); press(after, "up");
  let said = ""; for (let i = 0; i < 80 && after.talk && !after.talk.menu; i++) { said += ` ${after.talk.page}`; press(after, "jump"); }
  assert(said.includes("Midas-Vane has fallen, and his lock"), `The paid altar speaks of his lock: ${said}`);
}

// Into the Hoard Chamber far enough to wake him: the seal drops behind the Vessel.
function wake(g) {
  g.travel({ to: "hoard-chamber", door: 1 });
  const a = boss(g);
  for (let i = 0; i < 400 && !(g.room.sealed && a.revealed); i++) g.step({ move: g.player.x < 180 ? 1 : 0 });
  assert(g.room.sealed && a.revealed, "Stepping down into the chamber seals it and wakes him");
  return a;
}

// The claim wherever the last cut lands: on the floor, up on a ledge, beside the door, and dying on
// the same tick. The win is saved at the claim's first frame and the Vessel always reaches the Door.
export function claims() {
  let cases = 0;
  const at = (x, feet, run = {}, hp = null) => {
    const { g, disk, load } = campaign("hoard-descent-foot", 600, 320, { gates: GREED });
    const a = wake(g);
    still(g, 30);
    g.player.place(x, feet); g.player.invul = 60;
    if (hp !== null) g.player.hp = hp;
    a.hp = 0; g.step(run);
    assert(a.state === "defeated" || g.claim, "He falls");
    let ticks = 0;
    while (!g.claim && ticks < 400) { g.step(run); ticks++; }
    assert(g.claim?.wing === 4 && ticks <= CLAIM.delay, "The claim begins, at the latest once his line has shown");
    const saved = disk.load();
    assert(saved.kills.includes(4) && saved.checkpoint.room === "door-hall" && !saved.locks.includes(4), "The victory is saved as the claim begins");
    const stood = g.player.x;
    for (let i = 0; i < CLAIM.ticks + 120 && g.room.id !== "door-hall"; i++) { g.step({ move: 1 }); if (g.room.id === "hoard-chamber") assert.equal(g.player.x, stood, "Held still through the claim"); }
    assert(a.drained === 1 && a.cold, "His Greed is drawn out of him");
    assert(!a.coins?.some(c => c.state === "roll"), "No coin of his is left moving");
    still(g, 60);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 4, "Then the Great Door, where his lock breaks");
    const r = load(); still(r, LOCK_TICKS + 3);
    assert.deepEqual(disk.load().locks, [0, 4], "A reload during the claim resumes there, and the lock breaks once");
    cases++;
    return ticks;
  };
  const delay = at(300, ARENA.floor);
  assert.equal(delay, CLAIM.delay);
  at(64, ARENA.ledgeFeet);
  at(576, ARENA.ledgeFeet);
  assert(at(60, ARENA.floor, { move: -1 }) < CLAIM.delay, "Running for the door begins the claim at once");
  assert.equal(at(300, ARENA.floor, {}, 0), 0, "Falling with him still wins");
  // R, or the Reset button, in the moment before the claim: the win is still kept, in the story and
  // in practice.
  for (const practice of [false, true]) {
    const g = practice ? new Practice(() => {}, "hoard-descent-foot") : campaign("hoard-descent-foot", 600, 320, { gates: GREED }).g;
    wake(g);
    boss(g).hp = 0; still(g, 40); assert(g.unclaimed, "He kneels unclaimed"); g.reset();
    assert(g.claim?.wing === 4 && g.keepersDown.includes(4), `R cannot lose the win (${practice ? "practice" : "story"})`);
    still(g, CLAIM.ticks + LOCK_TICKS + 120);
    assert(g.locksBroken.includes(4) && g.room.id === "door-hall", "and the lock breaks after it");
    cases++;
  }
  // He stays spent: cold, harmless, never sealing the chamber or claimed again.
  const { g } = campaign("hoard-descent-foot", 600, 320, { gates: GREED, kills: [0, 4], locks: [0, 4] });
  g.travel({ to: "hoard-chamber", door: 1 });
  const hp = g.player.hp;
  for (let i = 0; i < 400; i++) g.step({ move: 1 });
  assert(boss(g).spent && boss(g).cold && !g.claim && !g.room.sealed && g.player.hp === hp && g.player.x > 400, "He kneels spent; nothing seals, hurts or blocks");
  return { delay, cases };
}

// Odile's Ledger, behind the saint on the Ledger Room's reading loft: reached from the floor by
// the press shelf at zero Relics, saved as it is found, and presented to Roland.
export function ledger() {
  const { g, disk } = campaign("ledger-room", 100, 288, { gates: RELICS.map(r => r.id) });
  still(g, 3);
  const go = (x, jump = false) => {
    for (let i = 0, jumped = false; i < 300 && Math.abs(g.player.x - x) > 2; i++) {
      const j = jump && !jumped && g.player.b.grounded && Math.abs(g.player.x - x) < 48; jumped ||= j;
      g.step({ move: Math.sign(x - g.player.x), ...(j ? { jump: true } : {}) });
    }
    still(g, 30);
  };
  go(200); go(240, true);
  assert.equal(g.player.feet, 256, `One jump onto the press shelf (at ${g.player.x}, ${g.player.feet})`);
  go(334, true); go(334);
  assert(g.player.feet === 224 && Math.abs(g.player.x - 334) < 4, `A second onto the loft, at the saint (${g.player.x}, ${g.player.feet})`);
  press(g, "up");
  assert(!g.player.wornCount && g.saintOpen && disk.load().pages.join() === "4", "Odile's Ledger is saved as it is found");
  still(g, SAINT.draw + 1);
  assert.equal(g.talk?.page, CONFESSIONS[4].text);
  const { g: r, disk: d2 } = campaign("choir-gallery", 862, 288, { pages: [0, 4], presented: [0] });
  still(r, 3); press(r, "up"); toMenu(r); pick(r, "Present Odile's Ledger");
  assert.equal(r.talk.page, ROLAND_CONFESSION_RESPONSES[4]); assert.deepEqual(d2.load().presented, [0, 4]);
}

export function forge() {
  const down = { gates: GREED, kills: [0, 4], locks: [0, 4] };
  const open = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };
  {
    const { g, disk } = campaign("west-walk", 574, 296, down);
    open(g);
    assert(labels(g).includes("Malakor's Fifth Link") && labels(g).includes("Midas-Vane's Bent Penny"), `Both are offered: ${labels(g)}`);
    pick(g, "Midas-Vane's"); toMenu(g);
    assert(heard.includes("Remembrance, the Bent Penny"), heard);
    pick(g, "Forge the"); toMenu(g);
    assert(heard.includes("from the Bent Penny"), heard);
    pick(g, "Forge ");
    assert.deepEqual(disk.load().spent, { 4: "weapon" }, "Only the Bent Penny is spent, before the forging is seen");
    still(g, FORGING.ticks + 1);
    assert.equal(g.talk?.page, FORGED_LINE.weapon(4));
    assert(g.talk.page.includes("Aureate Chakram, out of the Bent Penny"), g.talk.page);
  }
  assert(FORGED_LINE.ember(4).startsWith("There. The Bent Penny is in you now"), FORGED_LINE.ember(4));
  const { g, disk } = campaign("west-walk", 574, 296, { ...down, spent: { 0: "weapon", 4: "ember" } });
  assert(!owned(g.player.state, 5) && caps(disk.load()).soul > caps({ ...disk.load(), spent: { 0: "weapon" } }).soul, "Burned for an Ember, it adds Soul and no chakram");
}

// The Chakram in the hand: one strike lands once; the technique's chakram strikes going out and
// again coming back, and returns to the hand.
export function chakram() {
  const ready = () => {
    const { g } = campaign("choir-landing", 460, 272, { gates: GREED, kills: [0, 4], locks: [0, 4], spent: { 4: "weapon" }, slots: [0, 5], active: 1 });
    g.travel({ to: "choir-landing", door: 1 });
    return g;
  };
  const g = ready(), foe = g.room.actors[0];
  assert.equal(WEAPONS[g.player.state.slots[1]].name, "Aureate Chakram");
  g.player.place(foe.x - 18, foe.feet); g.player.b.facing = 1;
  let last = foe.hp, drops = 0;
  g.step({ move: 0, command: "attack" });
  for (let i = 0; i < 20; i++) { g.step({ move: 0 }); if (foe.hp < last) drops++; last = foe.hp; }
  assert.equal(drops, 1, "One strike cuts once");
  const t = ready(), target = t.room.actors[0];
  t.player.place(target.x - 22, target.feet); t.player.b.facing = 1; t.player.soul = 50; still(t, 2);
  let hits = 0, lastHp = target.hp, flew = false;
  t.step({ move: 0, command: "technique" });
  for (let i = 0; i < 90; i++) {
    t.step({ move: 0 });
    if (target.hp < lastHp) hits++; lastHp = target.hp;
    flew ||= t.player.effects.some(e => e.kind === "chakram");
    if (flew && !t.player.effects.some(e => e.kind === "chakram" && !e.done)) break;
  }
  assert(flew && hits === 2, `The thrown chakram strikes out and back (${hits} hits)`);
  assert(!t.player.effects.some(e => e.kind === "chakram" && !e.done), "and comes back to the hand");
  // Thrown point-blank at a wall, it turns at the stone before its full flight and still comes home.
  const w = ready(); w.player.place(20, 272); w.player.b.facing = -1; w.player.soul = 50; still(w, 2);
  w.step({ move: 0, command: "technique" });
  let turnedAt = null, home = false;
  for (let i = 0; i < 120; i++) {
    w.step({ move: 0 });
    const c = w.player.effects.find(e => e.kind === "chakram");
    if (c?.returning && turnedAt === null) turnedAt = c.age;
    if (turnedAt !== null && !w.player.effects.some(e => e.kind === "chakram" && !e.done)) { home = true; break; }
  }
  assert(turnedAt !== null && turnedAt < 12 && home, `Thrown at a wall it turns early (age ${turnedAt}) and comes home`);
  return { hits, wallTurn: turnedAt };
}

// The whole third boss in one story run: Greed's altar, the wing, the live fight, the claim, home.
export function run() {
  const { g, disk } = campaign("east-walk", 888, 152);
  press(g, "up"); toMenu(g); pick(g, "Gilded Crown"); toMenu(g); pick(g, "Impale the Gilded Crown"); still(g, RITE.ticks + 2);
  const wing = vaultRoute({ game: g }), h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  const saved = disk.load();
  assert(saved.kills.join() === "0,4" && saved.locks.join() === "0,4" && saved.gates[4] === "crown" && !saved.deaths && saved.checkpoint.room === "ring", "All of it is saved");
  assert.equal(entries("records", g.player.state, g.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for the forge");
  return { checkpoints: wing.checkpoints.length, seconds: +(g.tick / 60).toFixed(1), fight: wing.duels.midas };
}

export function greedChecks() {
  altar();
  const claim = claims();
  ledger(); forge();
  return { claim, chakram: chakram(), run: run() };
}
