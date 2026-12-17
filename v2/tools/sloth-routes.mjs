// Milestone 4.7e proof, run by the verifier: Sloth's altar, Obediah's claim, his Last Drawing and the
// Sanctuary Bell-Staff, then all of it in one story run. The rules every wing shares are proved once
// on the Wrath wing (altar-routes.mjs, forge-routes.mjs); this proves the Sloth wing uses them rightly,
// as greed-routes.mjs does for the Vault.
import assert from "node:assert/strict";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { RELICS, WEAPONS } from "../src/game/armory.js";
import { SAINT } from "../src/game/confessions.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { FORGING, FORGED_LINE } from "../src/game/forge.js";
import { entries, owned } from "../src/game/inventory.js";
import { ARENA } from "../src/game/obediah.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { cloisterRoute } from "./cloister-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
let heard = "";
function toMenu(g) { heard = ""; for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) { heard += ` ${g.talk.page ?? ""}`; press(g, "jump"); } heard += ` ${g.talk?.page ?? ""}`; assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };
const boss = g => g.room.actors.find(a => a.spec.boss);
const gates = (...ids) => [...ids, ...Array(7 - ids.length).fill(null)];
const SLOTH = gates("censer", null, null, "aegis");
const DOWN = { gates: SLOTH, kills: [0, 3], locks: [0, 3] };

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
  const { g, disk, load } = campaign("undercroft", 756, 232);
  still(g, 3); press(g, "up");
  assert.equal(g.talk?.name, "The Sloth Altar", "Up at Sloth's barred arch asks its altar");
  assert.equal(g.room.id, "undercroft");
  g.talk.closed = true; still(g, 2);
  g.player.place(788, 232); still(g, 3); press(g, "up"); toMenu(g);
  assert.deepEqual(labels(g).slice(0, -1), RELICS.filter(r => r.id !== "censer").map(r => r.name), "The altar offers every Relic but the one already given");
  // Any Relic opens any arch: this one is paid with the Wings.
  pick(g, "Wings of Pride"); toMenu(g); pick(g, "Impale the Wings");
  assert(g.rite && disk.load().gates[3] === "wings" && disk.load().gates[0] === "censer", "Sloth's gate is saved before the ritual is seen");
  still(g, RITE.ticks + 1);
  assert.equal(g.player.wornCount, 5, "Two Relics given");
  const r = load(); r.player.place(756, 232); still(r, 3); press(r, "up"); still(r, 40);
  assert.equal(r.room.id, "sundial-court", "After a reload the paid arch opens");
  assert.equal(entries("relics", r.player.state, r.campaign).find(e => e.id === "wings").status, "Impaled · Sloth arch");
  const { g: after } = campaign("undercroft", 788, 232, DOWN);
  still(after, 3); press(after, "up");
  let said = ""; for (let i = 0; i < 80 && after.talk && !after.talk.menu; i++) { said += ` ${after.talk.page}`; press(after, "jump"); }
  assert(said.includes("Obediah has fallen, and his lock"), `The paid altar speaks of his lock: ${said}`);
}

// Into the Dormitory and down onto the floor: the seal drops behind the Vessel and he wakes.
function wake(g) {
  g.travel({ to: "dormitory", door: 1 });
  const a = boss(g);
  for (let i = 0; i < 600 && !(g.room.sealed && a.revealed); i++) g.step({ move: g.player.x < 180 ? 1 : 0 });
  assert(g.room.sealed && a.revealed, "Stepping down into the Dormitory seals it and wakes him");
  return a;
}

// The claim wherever the last cut lands: on the floor, on either ledge, running for the door, and
// dying on the same tick. The win is saved at the claim's first frame and the Vessel always reaches
// the Door.
export function claims() {
  let cases = 0;
  const at = (x, feet, run = {}, hp = null) => {
    const { g, disk, load } = campaign("sleeping-gallery", 900, 256, { gates: SLOTH });
    const a = wake(g);
    still(g, 30);
    g.player.place(x, feet); g.player.invul = 90;
    if (hp !== null) g.player.hp = hp;
    a.hp = 0; g.step(run);
    assert(a.state === "defeated" || g.claim, "He falls");
    let ticks = 0;
    while (!g.claim && ticks < 400) { g.step(run); ticks++; }
    assert(g.claim?.wing === 3 && ticks <= CLAIM.delay, "The claim begins, at the latest once his line has shown");
    const saved = disk.load();
    assert(saved.kills.includes(3) && saved.checkpoint.room === "door-hall" && !saved.locks.includes(3), "The victory is saved as the claim begins");
    const stood = g.player.x;
    for (let i = 0; i < CLAIM.ticks + 120 && g.room.id !== "door-hall"; i++) { g.step({ move: 1 }); if (g.room.id === "dormitory") assert.equal(g.player.x, stood, "Held still through the claim"); }
    assert(a.drained === 1 && a.cold, "His Sloth is drawn out of him");
    assert(!a.weight && !a.handLen, "Nothing of his is left in the air");
    still(g, 60);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 3, "Then the Great Door, where his lock breaks");
    const r = load(); still(r, LOCK_TICKS + 3);
    assert.deepEqual(disk.load().locks, [0, 3], "A reload during the claim resumes there, and the lock breaks once");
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
    const g = practice ? new Practice(() => {}, "sleeping-gallery") : campaign("sleeping-gallery", 900, 256, { gates: SLOTH }).g;
    wake(g);
    boss(g).hp = 0; still(g, 40); assert(g.unclaimed, "He kneels unclaimed"); g.reset();
    assert(g.claim?.wing === 3 && g.keepersDown.includes(3), `R cannot lose the win (${practice ? "practice" : "story"})`);
    still(g, CLAIM.ticks + LOCK_TICKS + 120);
    assert(g.locksBroken.includes(3) && g.room.id === "door-hall", "and the lock breaks after it");
    cases++;
  }
  // He stays spent: cold, harmless, never sealing the Dormitory or claimed again; the clock stays stopped.
  const { g } = campaign("sleeping-gallery", 900, 256, DOWN);
  g.travel({ to: "dormitory", door: 1 });
  const hp = g.player.hp;
  for (let i = 0; i < 500; i++) g.step({ move: 1 });
  assert(boss(g).spent && boss(g).cold && !g.claim && !g.room.sealed && g.player.hp === hp && g.player.x > 500, "He lies spent; nothing seals, hurts or blocks");
  return { delay, cases };
}

// Obediah's Last Drawing, behind the saint under his pinned drawing in the Keeper's Workshop: found
// at zero Relics, saved as it is found, and presented to Roland.
export function drawing() {
  const { g, disk } = campaign("keepers-workshop", 100, 288, { gates: RELICS.map(r => r.id) });
  still(g, 3);
  for (let i = 0; i < 300 && Math.abs(g.player.x - 204) > 2; i++) g.step({ move: Math.sign(204 - g.player.x) });
  still(g, 30);
  press(g, "up");
  assert(!g.player.wornCount && g.saintOpen && disk.load().pages.join() === "3", "Obediah's Last Drawing is saved as it is found");
  still(g, SAINT.draw + 1);
  assert.equal(g.talk?.page, CONFESSIONS[3].text);
  const { g: r, disk: d2 } = campaign("choir-gallery", 862, 288, { pages: [0, 3], presented: [0] });
  still(r, 3); press(r, "up"); toMenu(r); pick(r, "Present Obediah's Last Drawing");
  assert.equal(r.talk.page, ROLAND_CONFESSION_RESPONSES[3]); assert.deepEqual(d2.load().presented, [0, 3]);
}

export function forge() {
  const open = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };
  {
    const { g, disk } = campaign("west-walk", 574, 296, DOWN);
    open(g);
    assert(labels(g).includes("Malakor's Fifth Link") && labels(g).includes("Obediah's Quiet Clapper"), `Both are offered: ${labels(g)}`);
    pick(g, "Obediah's"); toMenu(g);
    assert(heard.includes("Remembrance, the Quiet Clapper"), heard);
    pick(g, "Forge the"); toMenu(g);
    assert(heard.includes("from the Quiet Clapper"), heard);
    pick(g, "Forge ");
    assert.deepEqual(disk.load().spent, { 3: "weapon" }, "Only the Quiet Clapper is spent, before the forging is seen");
    still(g, FORGING.ticks + 1);
    assert.equal(g.talk?.page, FORGED_LINE.weapon(3));
    assert(g.talk.page.includes("Sanctuary Bell-Staff, out of the Quiet Clapper"), g.talk.page);
  }
  assert(FORGED_LINE.ember(3).startsWith("There. The Quiet Clapper is in you now"), FORGED_LINE.ember(3));
  const { g, disk } = campaign("west-walk", 574, 296, { ...DOWN, spent: { 0: "weapon", 3: "ember" } });
  assert(!owned(g.player.state, 4) && caps(disk.load()).soul > caps({ ...disk.load(), spent: { 0: "weapon" } }).soul, "Burned for an Ember, it adds Soul and no staff");
}

// The Bell-Staff in the hand: one swing lands once; the technique's chime slides out along the floor
// and strikes, and runs out at a ledge's edge.
export function staff() {
  const ready = () => {
    const { g } = campaign("choir-landing", 460, 272, { ...DOWN, spent: { 3: "weapon" }, slots: [0, 4], active: 1 });
    g.travel({ to: "choir-landing", door: 1 });
    return g;
  };
  const g = ready(), foe = g.room.actors[0];
  assert.equal(WEAPONS[g.player.state.slots[1]].name, "Sanctuary Bell-Staff");
  g.player.place(foe.x - 24, foe.feet); g.player.b.facing = 1;
  let last = foe.hp, drops = 0;
  g.step({ move: 0, command: "attack" });
  for (let i = 0; i < 24; i++) { g.step({ move: 0 }); if (foe.hp < last) drops++; last = foe.hp; }
  assert.equal(drops, 1, "One swing strikes once");
  const t = ready(), target = t.room.actors[0];
  t.player.place(target.x - 40, target.feet); t.player.b.facing = 1; t.player.soul = 50; still(t, 2);
  let hits = 0, lastHp = target.hp, rang = false, chimeTicks = 0;
  t.step({ move: 0, command: "technique" });
  for (let i = 0; i < 80; i++) {
    t.step({ move: 0 });
    if (target.hp < lastHp) hits++; lastHp = target.hp;
    const c = t.player.effects.find(e => e.kind === "chime" && !e.done);
    if (c) { chimeTicks++; rang ||= c.age >= 12; }
  }
  assert(rang && hits >= 1 && chimeTicks >= 20, `The chime slides out, rings and strikes (${hits} hits over ${chimeTicks} ticks)`);
  return { hits, chimeTicks };
}

// The Sloth wing in one story run: Sloth's altar, the Cloister, the live fight, the claim, home.
export function run() {
  const { g, disk } = campaign("undercroft", 788, 232);
  press(g, "up"); toMenu(g); pick(g, "Aegis of Sloth"); toMenu(g); pick(g, "Impale the Aegis"); still(g, RITE.ticks + 2);
  const wing = cloisterRoute({ game: g }), h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  const saved = disk.load();
  assert(saved.kills.join() === "0,3" && saved.locks.join() === "0,3" && saved.gates[3] === "aegis" && !saved.deaths && saved.checkpoint.room === "ring", "All of it is saved");
  assert.equal(entries("records", g.player.state, g.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for the forge");
  return { checkpoints: wing.checkpoints.length, seconds: +(g.tick / 60).toFixed(1), fight: wing.duels.obediah };
}

export function slothChecks() {
  altar();
  const claim = claims();
  drawing(); forge();
  return { claim, staff: staff(), run: run() };
}
