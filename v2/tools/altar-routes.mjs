// Milestone 3.7 proof, run by the verifier: the paid arch and its Relic altar, the committed
// ritual, paid-gate resume and retry, the Remembrance claim (and a reload during it), the lock on
// the Ring breaking once, and the fallen Keeper staying down. Story Vessels throughout, saved to a
// memory store so each reload reads exactly what was written.
import { DOOR_WATCH } from "../src/game/door.js";
import assert from "node:assert/strict";
import { CONFIG } from "../src/config.js";
import { RELICS } from "../src/game/armory.js";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { bossFrame } from "../src/game/malakor.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";

const story = (record, disk) => new Practice(() => {}, "ring", { campaign: record, persist: r => disk.write(r) });
const still = (g, n, extra = {}) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...extra }); };
// A fresh press: one tick with the key down, one with it up.
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
// Read the altar through its pages until its choices show.
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The altar reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0] === label); assert(i >= 0, `The altar offers ${label}`); g.talk.pick = i; still(g, 2); };

function westWalk(gates = []) {
  const disk = new Saves(memoryStore()), record = newCampaign();
  gates.forEach((id, i) => { record.gates[i] = id; });
  record.checkpoint = { room: "west-walk", x: 430, feet: 296 };
  disk.write(record);
  return { disk, g: story(disk.load(), disk) };
}
const atArch = g => { g.player.place(412, 296); still(g, 3); };

export function altarChecks() {
  const out = {};

  // The barred arch: Up at it asks the altar and never opens the door; the practice build's arch is open.
  {
    const { g } = westWalk();
    atArch(g);
    press(g, "up");
    assert(g.talk && g.talk.name === "The Wrath Altar", "Up at the barred arch asks the altar");
    assert.equal(g.room.id, "west-walk", "The barred arch does not open");
    g.talk.closed = true; still(g, 30);
    for (let i = 0; i < 6; i++) press(g, "up");
    still(g, 40);
    assert.equal(g.room.id, "west-walk", "Pressing Up again still does not open it");
    const p = new Practice(() => {}, "west-walk");
    atArch(p); press(p, "up"); still(p, 40);
    assert.equal(p.room.id, "furnace-walk", "The practice build's arch stands open");
    const q = new Practice(() => {}, "west-walk");
    q.player.place(466, 296); still(q, 3); press(q, "up");
    assert(q.talk && q.talk.topics.length === 1, "In practice the altar only explains itself");
  }

  // The choice: every worn Relic, then what it costs; the safe answer is the one already chosen.
  {
    const { g, disk } = westWalk();
    g.player.place(466, 296); still(g, 3); press(g, "up");
    toMenu(g);
    assert.deepEqual(g.talk.topics.map(t => t[0]).slice(0, -1), RELICS.map(r => r.name), "The altar offers every Relic still worn");
    pick(g, "Wings of Pride");
    toMenu(g);
    assert(g.talk.last.includes(`Wards ${CONFIG.masksByLoss[0]} to ${CONFIG.masksByLoss[1]}`) && g.talk.last.includes("Soul 100 to 90"), "The confirmation states the cost");
    assert.equal(g.talk.topics[g.talk.choice][0], "Choose another", "The confirmation starts on the safe answer");
    press(g, "jump");
    toMenu(g);
    assert.equal(g.talk.topics.length, RELICS.length + 1, "Choose another returns to the Relics");
    assert.equal(disk.load().gates[0], null, "Nothing is given until the impale is chosen");
    pick(g, "Wings of Pride"); toMenu(g);

    // The impale: saved before the ritual's first frame; the ritual cannot be cut short.
    pick(g, "Impale the Wings of Pride");
    assert(!g.talk && g.rite, "Choosing the impale closes the altar and begins the ritual");
    assert.equal(disk.load().gates[0], "wings", "The gate is saved before the ritual is seen");
    assert(!g.player.has("wings") && caps(g.player.state).hp === CONFIG.masksByLoss[1], "The Relic and its Ward are gone at once");
    const x = g.player.x;
    for (let i = 0; i < RITE.ticks - 4; i++) g.step({ move: 1, jump: i % 2 === 0, up: i % 3 === 0, command: i % 5 ? null : "attack" });
    assert(g.rite && g.player.x === x && g.room.id === "west-walk", "Nothing moves the Vessel or opens a door during the ritual");
    // A reload in the middle of the ritual finds the gate paid and the arch open.
    const reload = story(disk.load(), disk);
    still(g, 6);
    assert(!g.rite, `The ritual lasts ${RITE.ticks} ticks`);
    assert.equal(reload.room.id, "west-walk", "A reload during the ritual resumes beside the altar");
    atArch(reload); press(reload, "up"); still(reload, 40);
    assert.equal(reload.room.id, "furnace-walk", "Paid, the arch opens");
    out.rite = { ticks: RITE.ticks, relic: "wings", hp: caps(reload.player.state).hp };
  }

  // A failed save gives nothing.
  {
    const record = newCampaign(); record.checkpoint = { room: "west-walk", x: 466, feet: 296 };
    const g = new Practice(() => {}, "ring", { campaign: record, persist: () => ({ ok: false, reason: "full" }) });
    still(g, 3); press(g, "up"); toMenu(g); pick(g, "Censer of Wrath"); toMenu(g); pick(g, "Impale the Censer of Wrath");
    assert(!g.rite && record.gates[0] === null && g.player.has("censer"), "If the save fails, nothing is given");
    assert(g.talk?.page?.includes("could not be saved") || g.talk?.last?.includes("could not be saved"), "The altar says the save failed");
  }

  // Paid-gate resume and retry: a death in the fight returns to the shrine with the gate still
  // paid and Malakor dormant again.
  {
    const disk = new Saves(memoryStore()), record = newCampaign();
    record.gates[0] = "lantern"; record.shrines = ["offering-floor"]; record.checkpoint = { room: "offering-floor", x: 100, feet: 312 };
    disk.write(record);
    const g = story(disk.load(), disk);
    g.travel({ to: "cinder-anvil", door: 1 });
    for (let i = 0; i < 140; i++) g.step({ move: 1 });
    assert(g.room.sealed, "Stepping in seals the arena");
    g.player.hp = 0; still(g, 1);
    assert.equal(g.room.id, "offering-floor", "A death in the fight returns to the shrine");
    assert.equal(disk.load().gates[0], "lantern", "The gate stays paid through a death");
    g.travel({ to: "cinder-anvil", door: 1 });
    assert.equal(g.room.actors.find(a => a.kind === "malakor")?.state, "dormant", "The retry finds Malakor at his anvil again");
    out.retry = { deaths: disk.load().deaths };
  }

  // The claim: from the kneel his line, then 2,500 ms in which the Vessel is held still; the
  // victory and a Ring checkpoint are saved at its first frame; then the Ring, where his lock breaks.
  {
    const disk = new Saves(memoryStore()), record = newCampaign();
    record.gates[0] = "veil"; record.checkpoint = { room: "offering-floor", x: 100, feet: 312 };
    disk.write(record);
    const g = story(disk.load(), disk);
    g.travel({ to: "cinder-anvil", door: 1 });
    for (let i = 0; i < 140; i++) g.step({ move: 1 });
    still(g, 140);
    const m = g.room.actors.find(a => a.kind === "malakor");
    m.hp = 0; still(g, 1);
    assert.equal(m.state, "defeated", "Malakor kneels");
    let ticks = 0;
    while (!g.claim && ticks < 400) { still(g, 1); ticks++; }
    assert.equal(ticks, CLAIM.delay, `The claim begins ${CLAIM.delay} ticks after the kneel, once his line has shown`);
    const saved = disk.load();
    assert(saved.kills.includes(0) && saved.checkpoint.room === "door-hall" && saved.checkpoint.x === DOOR_WATCH.x && saved.locks.length === 0, "The victory and a checkpoint before the Great Door are saved as the claim begins");
    assert.equal(bossFrame(g)?.mode, "line", "His line shows over the claim");

    // A reload during the claim: before the Great Door, the lock still to break, and it breaks once.
    const reload = story(disk.load(), disk);
    still(reload, 1);
    assert(reload.room.id === "door-hall" && reload.player.x === DOOR_WATCH.x && reload.lockBreak?.wing === 0, "A reload during the claim resumes before the Great Door, his lock breaking");
    still(reload, LOCK_TICKS + 2);
    assert.deepEqual(disk.load().locks, [0], "The lock break is saved once seen");
    reload.travel({ to: "undercroft", door: 2 }); reload.travel({ to: "door-hall", door: 1 });
    reload.player.place(DOOR_WATCH.x, DOOR_WATCH.feet); reload.camera.reset(reload.room, reload.player); still(reload, 3);
    assert(!reload.lockBreak, "A broken lock does not break again");

    // The claim itself, run out in the first session (its saves now conflict with the reload's,
    // as two tabs would; the checks read the session).
    const x = g.player.x;
    let claimTicks = 0;
    // Its 2,500 ms, then the fade to black on the way down to the Great Door.
    while (g.fade?.kind !== "out" && claimTicks < 400) { g.step({ move: 1, jump: true }); claimTicks++; }
    assert.equal(g.claim.age, CLAIM.ticks, "The claim runs 2,500 ms");
    assert.equal(g.player.x, x, "The Vessel stands still through the claim");
    for (let i = 0; i < 80 && (g.room.id !== "door-hall" || g.fade); i++) still(g, 1);
    still(g, 1);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 0, "After the claim the Vessel is before the Great Door and the lock breaks");
    // The Door shows it: taut until the snap, then the chain falls and the lock is gone.
    still(g, LOCK_TICKS + 2);
    assert(!g.lockBreak && g.locksBroken.includes(0), "The lock is broken");
    out.claim = { delay: CLAIM.delay, ticks: CLAIM.ticks, lock: LOCK_TICKS };
  }

  // The fallen Keeper stays down: kneeling, cold and out of reach; no seal, no frame, no contact,
  // the anvil-altar broken.
  {
    const disk = new Saves(memoryStore()), record = newCampaign();
    record.gates[0] = "crown"; record.kills = [0]; record.locks = [0]; record.checkpoint = { room: "offering-floor", x: 100, feet: 312 };
    disk.write(record);
    const g = story(disk.load(), disk);
    g.travel({ to: "cinder-anvil", door: 1 });
    const m = g.room.actors.find(a => a.kind === "malakor");
    assert(m?.spent && !m.alive && m.state === "defeated" && m.cold, "Malakor kneels, cold, where the fight left him");
    for (let i = 0; i < 400; i++) g.step({ move: 1 });
    assert(!g.room.sealed && bossFrame(g) === null && g.player.hp === caps(g.player.state).hp, "No seal, no frame and no contact from a fallen Keeper");
    assert(g.player.x > 340, "The broken anvil-altar no longer blocks the bridge");
    assert(!g.claim, "No second claim");
  }

  // The record: locks are fallen Keepers' only; a record from before 3.7 loads with none.
  {
    const bad = newCampaign(); bad.locks = [0];
    assert.throws(() => validate(bad), /locks/, "A lock can only break for a fallen Keeper");
    const old = newCampaign(); delete old.locks;
    assert.deepEqual(validate(old).locks, [], "A record saved before 3.7 loads with no lock broken");
  }
  return out;
}
