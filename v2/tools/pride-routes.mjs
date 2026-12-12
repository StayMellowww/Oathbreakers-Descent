// Milestone 4.5e proof, run by the verifier: Pride's altar, Aurelia's claim, Ansel's Hymnal and the
// Wing-Blades, then all of it in one story run. The rules every wing shares are proved once, on the
// Wrath wing (altar-routes.mjs, forge-routes.mjs); this proves the second wing uses them rightly.
import assert from "node:assert/strict";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { RELICS } from "../src/game/armory.js";
import { A } from "../src/game/aurelia.js";
import { SAINT } from "../src/game/confessions.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { FORGING } from "../src/game/forge.js";
import { entries, owned } from "../src/game/inventory.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { spireRoute } from "./spire-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };
const boss = g => g.room.actors.find(a => a.spec.boss);

// A story Vessel past the Wrath wing (the Censer given, Malakor down), standing at room (x, feet).
function campaign(room, x, feet, more = {}, persist = null) {
  const disk = new Saves(memoryStore()), record = newCampaign();
  Object.assign(record, { gates: ["censer", null, null, null, null, null, null], kills: [0], locks: [0], ...more });
  record.checkpoint = { room, x, feet };
  disk.write(record);
  const load = () => new Practice(() => {}, "ring", { campaign: disk.load(), persist: persist ?? (r => disk.write(r)) });
  return { disk, load, g: load() };
}
const gates = (...ids) => [...ids, ...Array(7 - ids.length).fill(null)];

function altar() {
  const { g, disk, load } = campaign("choir-gallery", 164, 160);
  still(g, 3); press(g, "up");
  assert.equal(g.talk?.name, "The Pride Altar", "Up at Pride's barred arch asks its altar");
  assert.equal(g.room.id, "choir-gallery");
  g.talk.closed = true; still(g, 2);
  g.player.place(200, 160); still(g, 3); press(g, "up"); toMenu(g);
  assert.deepEqual(labels(g).slice(0, -1), RELICS.filter(r => r.id !== "censer").map(r => r.name), "The altar offers every Relic but the one already given");
  // Any Relic opens any arch: this one is paid with the Crown.
  pick(g, "Gilded Crown"); toMenu(g); pick(g, "Impale the Gilded Crown");
  assert(g.rite && disk.load().gates[1] === "crown" && disk.load().gates[0] === "censer", "Pride's gate is saved before the ritual is seen");
  still(g, RITE.ticks + 1);
  assert.equal(g.player.wornCount, 5, "Two Relics given");
  const r = load(); r.player.place(164, 160); still(r, 3); press(r, "up"); still(r, 40);
  assert.equal(r.room.id, "pilgrim-landing", "After a reload the paid arch opens");
  // The inventory names the arch each Relic was given at, not the arch it is named for.
  assert.equal(entries("relics", r.player.state, r.campaign).find(e => e.id === "crown").status, "Impaled · Pride arch");
  // Every Keeper can be named in the paid altar's words; hers is her lock.
  const { g: after } = campaign("choir-gallery", 200, 160, { gates: gates("censer", "crown"), kills: [0, 1], locks: [0, 1] });
  still(after, 3); press(after, "up");
  let said = ""; for (let i = 0; i < 80 && after.talk && !after.talk.menu; i++) { said += ` ${after.talk.page}`; press(after, "jump"); }
  assert(said.includes("her lock") && !said.includes("his lock"), `The paid altar speaks of her lock: ${said}`);
}

// The claim wherever the last cut lands: standing, high on a corbel, beside the door, and dying on the
// same tick. The win is saved at the claim's first frame and the Vessel always reaches the Door.
function claims() {
  let delay = 0, cases = 0;
  const at = (x, feet, from, run = {}, hp = null) => {
    const { g, disk, load } = campaign("choir-landing", 100, 272, { gates: gates("censer", "wings") });
    g.travel({ to: "spire-trial", door: 1 });
    const a = boss(g);
    for (let i = 0; i < 400 && !(g.room.sealed && a.state !== "dormant" && a.revealed); i++) g.step({ move: g.player.x < 120 ? 1 : 0 });
    assert(g.room.sealed, "Stepping in seals the belfry");
    if (from) { a.b.x = from[0] - a.b.w / 2; a.b.y = from[1] - a.b.h; } // where her flight had her
    g.player.place(x, feet);
    if (hp !== null) g.player.hp = hp;
    a.hp = 0; g.step(run);
    assert(a.state === "defeated" || g.claim, "She falls");
    let ticks = 0;
    while (!g.claim && ticks < 400) { g.step(run); ticks++; }
    assert(g.claim?.wing === 1 && ticks <= CLAIM.delay, "The claim begins, at the latest once her line has shown");
    const saved = disk.load();
    assert(saved.kills.includes(1) && saved.checkpoint.room === "door-hall" && !saved.locks.includes(1), "The victory is saved as the claim begins");
    const stood = g.player.x; let run2 = 0;
    for (; run2 < CLAIM.ticks + 120 && g.room.id !== "door-hall"; run2++) { g.step({ move: 1 }); if (g.room.id === "spire-trial") assert.equal(g.player.x, stood, "Held still through the claim"); }
    assert(a.drained === 1 && a.cold, "Her Pride is drawn out of her"); assert.equal(a.feet, A.floor, "She is down on the stone before the claim ends");
    still(g, 60);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 1, "Then the Great Door, where her lock breaks");
    const r = load(); still(r, LOCK_TICKS + 3);
    assert.deepEqual(disk.load().locks, [0, 1], "A reload during the claim resumes there, and the lock breaks once");
    cases++;
    return ticks;
  };
  delay = at(200, 312, null);
  assert.equal(delay, CLAIM.delay);
  at(40, 72, [320, 90]);
  at(600, 152, [560, 200]);
  assert(at(60, 312, null, { move: -1 }) < CLAIM.delay, "Running for the door begins the claim at once");
  assert.equal(at(300, 312, null, {}, 0), 0, "Falling with her still wins");
  // R, or the Reset button, in the moment before the claim: both Keepers are still won, in the story
  // and in practice.
  for (const [id, from, wing] of [["cinder-anvil", "offering-floor", 0], ["spire-trial", "choir-landing", 1]]) for (const practice of [false, true]) {
    const g = practice ? new Practice(() => {}, from) : campaign(from, 100, wing ? 272 : 312, { gates: gates("censer", "wings"), kills: wing ? [0] : [], locks: wing ? [0] : [] }).g;
    g.travel({ to: id, door: 1 });
    for (let i = 0; i < 300; i++) g.step({ move: i < 60 ? 1 : 0 });
    boss(g).hp = 0; still(g, 40); assert(g.unclaimed); g.reset();
    assert(g.claim?.wing === wing && g.keepersDown.includes(wing), `${id}: R cannot lose the win`);
    still(g, CLAIM.ticks + LOCK_TICKS + 120);
    assert(g.locksBroken.includes(wing) && g.room.id === "door-hall", "and the lock breaks after it");
    cases++;
  }
  // She stays spent: cold, silent, harmless, and never claimed again.
  const { g } = campaign("choir-landing", 100, 272, { gates: gates("censer", "wings"), kills: [0, 1], locks: [0, 1] });
  g.travel({ to: "spire-trial", door: 1 });
  const hp = g.player.hp;
  for (let i = 0; i < 400; i++) g.step({ move: 1 });
  assert(boss(g).spent && boss(g).cold && !g.claim && !g.room.sealed && g.player.hp === hp && g.player.x > 500, "She kneels spent; nothing seals, hurts or blocks");
  return { delay, cases };
}

function hymnal() {
  // Each Confession lies behind one saint only.
  const pages = ROOM_IDS.flatMap(id => buildRoom(id).saints ?? []).map(s => s.page);
  assert.equal(new Set(pages).size, pages.length); assert(pages.includes(1));
  const { g, disk } = campaign("choir-archive", 196, 320, { gates: RELICS.map(r => r.id) });
  // Reached on foot from the archive's floor at zero Relics' moves: jump the opening from its east lip.
  g.player.place(340, 320); still(g, 3);
  for (let i = 0, jumped = false; i < 400 && Math.abs(g.player.x - 200) > 8; i++) { const j = !jumped && g.player.x < 328; jumped ||= j; g.step({ move: -1, ...(j ? { jump: true } : {}) }); }
  still(g, 30);
  assert(g.player.feet === 320 && g.player.x < 240, `One jump from the archive floor reaches the saint's corner (at ${g.player.x}, ${g.player.feet})`);
  g.player.place(200, 320); still(g, 3); press(g, "up");
  assert(!g.player.wornCount && g.saintOpen && disk.load().pages.join() === "1", "Ansel's Hymnal is saved as it is found");
  still(g, SAINT.draw + 1);
  assert.equal(g.talk?.page, CONFESSIONS[1].text);
  const { g: r, disk: d2 } = campaign("choir-gallery", 862, 288, { pages: [0, 1], presented: [0] });
  still(r, 3); press(r, "up"); toMenu(r); pick(r, "Present Ansel's Hymnal");
  assert.equal(r.talk.page, ROLAND_CONFESSION_RESPONSES[1]); assert.deepEqual(d2.load().presented, [0, 1]);
}

function forge() {
  const down = { gates: gates("censer", "wings"), kills: [0, 1], locks: [0, 1] };
  const open = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };
  // Two Remembrances at once: the forge asks which, and spends only that one.
  {
    const { g, disk } = campaign("west-walk", 574, 296, down);
    open(g);
    assert(labels(g).includes("Malakor's Fifth Link") && labels(g).includes("Aurelia's Low Note"), `Both are offered: ${labels(g)}`);
    pick(g, "Aurelia's"); toMenu(g);
    assert.equal(labels(g)[g.talk.choice], "Keep it for now");
    pick(g, "Forge the"); toMenu(g); pick(g, "Forge ");
    assert.deepEqual(disk.load().spent, { 1: "weapon" }, "Only the Low Note is spent, before the forging is seen");
    still(g, FORGING.ticks + 1);
    assert(g.talk?.page?.includes("Wing-Blades") && g.talk.page.includes("Equip them"), g.talk?.page);
  }
  const { g, disk } = campaign("west-walk", 574, 296, { ...down, spent: { 0: "weapon", 1: "ember" } });
  assert(!owned(g.player.state, 2) && caps(disk.load()).soul > caps({ ...disk.load(), spent: { 0: "weapon" } }).soul, "Burned for an Ember, it adds Soul and no blades");
}

// The Wing-Blades in the hand: two beats a strike, each landing once; two feathers from the technique.
function blades() {
  const ready = () => {
    const { g } = campaign("choir-landing", 460, 272, { gates: gates("censer", "wings"), kills: [0, 1], locks: [0, 1], spent: { 1: "weapon" }, slots: [0, 2], active: 1 });
    g.travel({ to: "choir-landing", door: 1 });
    return g;
  };
  const g = ready(), foe = g.room.actors[0];
  g.player.place(foe.x - 18, foe.feet); g.player.b.facing = 1;
  const hp = foe.hp; let drops = 0, last = hp;
  g.step({ move: 0, command: "attack" });
  for (let i = 0; i < 12; i++) { g.step({ move: 0 }); if (foe.hp < last) drops++; last = foe.hp; }
  assert.equal(drops, 2, "One strike cuts twice");
  const f = ready(); f.player.place(300, 272); f.player.soul = 50; f.player.b.facing = 1; still(f, 2);
  f.step({ move: 0, command: "technique" }); let most = 0;
  for (let i = 0; i < 20; i++) { f.step({ move: 0 }); most = Math.max(most, f.player.effects.filter(e => e.kind === "feather").length); }
  assert.equal(most, 2, "The technique throws two feathers");
  return { damage: hp - last };
}

// The whole second boss in one story run: the altar, the wing, the live duel, the claim, the lift home,
// Cassian's forge.
function run() {
  const { g, disk } = campaign("choir-gallery", 200, 160);
  press(g, "up"); toMenu(g); pick(g, "Wings of Pride"); toMenu(g); pick(g, "Impale the Wings"); still(g, RITE.ticks + 2);
  const wing = spireRoute({ game: g }), h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  const saved = disk.load();
  assert(saved.kills.join() === "0,1" && saved.locks.join() === "0,1" && saved.gates[1] === "wings" && !saved.deaths && saved.checkpoint.room === "ring", "All of it is saved");
  assert.equal(entries("records", g.player.state, g.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for the forge");
  return { checkpoints: wing.checkpoints.length, seconds: +(g.tick / 60).toFixed(1) };
}

export function prideChecks() {
  altar();
  const claim = claims();
  hymnal(); forge();
  return { claim, blades: blades(), run: run() };
}
