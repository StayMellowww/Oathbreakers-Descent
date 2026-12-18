// Milestone 4.8e proof, run by the verifier: Envy's altar, Syrinx's claim, her Confession and the
// Mirage Twin-Spear, then all of it in one story run. The rules every wing shares are proved once
// on the Wrath wing (altar-routes.mjs, forge-routes.mjs); this proves the Envy wing uses them rightly,
// as sloth-routes.mjs does for the Cloister.
import assert from "node:assert/strict";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { RELICS, WEAPONS } from "../src/game/armory.js";
import { SAINT } from "../src/game/confessions.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { FORGING, FORGED_LINE } from "../src/game/forge.js";
import { entries, owned } from "../src/game/inventory.js";
import { ARENA } from "../src/game/syrinx.js";
import { PANE_INK, drawSyrinx, glassStood, lastGlass } from "../src/game/syrinx-art.js";
import { claimBeats, drawClaim } from "../src/game/altar-art.js";
import { ALOFT_CUT, ENVY as GREEN, SPEAR, eyeCells } from "../src/game/envy-art.js";
import { paintGreybox } from "../src/game/greybox-art.js";
import { ECHO_FRAME } from "../src/game/armory.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { gardensRoute } from "./gardens-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
let heard = "";
function toMenu(g) { heard = ""; for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) { heard += ` ${g.talk.page ?? ""}`; press(g, "jump"); } heard += ` ${g.talk?.page ?? ""}`; assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };
const boss = g => g.room.actors.find(a => a.spec.boss);
const gates = (...ids) => [...ids, ...Array(7 - ids.length).fill(null)];
const ENVY = gates("censer", null, null, null, null, "veil");
const DOWN = { gates: ENVY, kills: [0, 5], locks: [0, 5] };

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
  const { g, disk, load } = campaign("choir-gallery", 748, 184);
  still(g, 3); press(g, "up");
  assert.equal(g.talk?.name, "The Envy Altar", "Up at Envy's barred arch asks its altar");
  assert.equal(g.room.id, "choir-gallery");
  g.talk.closed = true; still(g, 2);
  g.player.place(784, 184); still(g, 3); press(g, "up"); toMenu(g);
  assert.deepEqual(labels(g).slice(0, -1), RELICS.filter(r => r.id !== "censer").map(r => r.name), "The altar offers every Relic but the one already given");
  // Any Relic opens any arch: this one is paid with the Wings.
  pick(g, "Wings of Pride"); toMenu(g); pick(g, "Impale the Wings");
  assert(g.rite && disk.load().gates[5] === "wings" && disk.load().gates[0] === "censer", "Envy's gate is saved before the ritual is seen");
  still(g, RITE.ticks + 1);
  assert.equal(g.player.wornCount, 5, "Two Relics given");
  const r = load(); r.player.place(748, 184); still(r, 3); press(r, "up"); still(r, 40);
  assert.equal(r.room.id, "pale-terrace", "After a reload the paid arch opens");
  assert.equal(entries("relics", r.player.state, r.campaign).find(e => e.id === "wings").status, "Impaled · Envy arch");
  const { g: after } = campaign("choir-gallery", 784, 184, DOWN);
  still(after, 3); press(after, "up");
  let said = ""; for (let i = 0; i < 80 && after.talk && !after.talk.menu; i++) { said += ` ${after.talk.page}`; press(after, "jump"); }
  assert(said.includes("Syrinx has fallen, and her lock"), `The paid altar speaks of her lock: ${said}`);
}

// Into the Shattered Hall and across it: the seal drops behind the Vessel and she steps out of the mirror.
function wake(g) {
  g.travel({ to: "shattered-hall", door: 1 });
  const a = boss(g);
  for (let i = 0; i < 900 && !(g.room.sealed && a.revealed && a.state !== "reveal"); i++) g.step({ move: g.player.x < 180 ? 1 : 0 });
  assert(g.room.sealed && a.revealed, "Crossing into the Shattered Hall seals it and shows her");
  return a;
}

// The claim wherever the last cut lands: the Vessel on the floor, on either ledge, running for the
// door, and dying on the same tick; she on the floor, high over it, or above a ledge. The win is saved
// at the claim's first frame and the Vessel always reaches the Door.
export function claims() {
  let cases = 0, latest = 0;
  const at = (x, feet, run = {}, { hp = null, her = null } = {}) => {
    const { g, disk, load } = campaign("mirror-court", 880, 216, { gates: ENVY });
    const a = wake(g);
    still(g, 30);
    g.player.place(x, feet); g.player.invul = 90;
    if (hp !== null) g.player.hp = hp;
    if (her) a.b.x = her[0] - a.b.w / 2, a.b.y = her[1] - a.b.h;
    a.hp = 0; g.step(run);
    assert(a.state === "defeated" || g.claim, "She falls");
    let ticks = 0;
    while (!g.claim && ticks < 400) { g.step(run); ticks++; }
    assert(g.claim?.wing === 5 && ticks <= CLAIM.delay, "The claim begins, at the latest once her line has shown");
    const saved = disk.load();
    assert(saved.kills.includes(5) && saved.checkpoint.room === "door-hall" && !saved.locks.includes(5), "The victory is saved as the claim begins");
    const stood = g.player.x;
    let rose = null;
    for (let i = 0; i < CLAIM.ticks + 120 && g.room.id !== "door-hall"; i++) {
      g.step({ move: 1 });
      if (g.room.id !== "shattered-hall") continue;
      assert.equal(g.player.x, stood, "Held still through the claim");
      // Her Remembrance rises out of the last glass: by then she is down and the glass stands whole.
      if (rose === null && g.claim && g.claim.age >= claimBeats(g.claim, a).link[0]) { rose = g.claim.age; assert(a.sinkFrom === null && a.feet === ARENA.floor && glassStood(a) >= 0, "The last glass stands before the Remembrance leaves it"); }
    }
    assert(rose !== null && rose <= CLAIM.ticks - 45, `Her Remembrance has time to rise and come down (from ${rose})`);
    latest = Math.max(latest, rose);
    assert(a.drained === 1 && a.cold, "Her Envy is drawn out of her");
    assert(!a.reflections.length && !a.echo, "Nothing of hers is left in the air");
    still(g, 60);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 5, "Then the Great Door, where her lock breaks");
    const r = load(); still(r, LOCK_TICKS + 3);
    assert.deepEqual(disk.load().locks, [0, 5], "A reload during the claim resumes there, and the lock breaks once");
    cases++;
    return ticks;
  };
  const delay = at(300, ARENA.floor);
  assert.equal(delay, CLAIM.delay);
  at(64, ARENA.ledgeFeet);
  at(576, ARENA.ledgeFeet);
  assert(at(60, ARENA.floor, { move: -1 }) < CLAIM.delay, "Running for the door begins the claim at once");
  assert.equal(at(300, ARENA.floor, {}, { hp: 0 }), 0, "Falling with her still wins");
  at(300, ARENA.floor, {}, { her: [400, 210] });
  at(200, ARENA.floor, {}, { her: [80, 200] });
  // The worst pairing: she is struck down high over a ledge, and the Vessel falls on the same tick.
  at(120, ARENA.floor, {}, { hp: 0, her: [580, 200] });
  // R, or the Reset button, in the moment before the claim: the win is still kept, in the story and
  // in practice.
  for (const practice of [false, true]) {
    const g = practice ? new Practice(() => {}, "mirror-court") : campaign("mirror-court", 880, 216, { gates: ENVY }).g;
    wake(g);
    boss(g).hp = 0; still(g, 40); assert(g.unclaimed, "She kneels unclaimed"); g.reset();
    assert(g.claim?.wing === 5 && g.keepersDown.includes(5), `R cannot lose the win (${practice ? "practice" : "story"})`);
    still(g, CLAIM.ticks + LOCK_TICKS + 120);
    assert(g.locksBroken.includes(5) && g.room.id === "door-hall", "and the lock breaks after it");
    cases++;
  }
  // She stays spent: cold, harmless, never sealing the hall or claimed again.
  const { g } = campaign("mirror-court", 880, 216, DOWN);
  g.travel({ to: "shattered-hall", door: 1 });
  const hp = g.player.hp;
  for (let i = 0; i < 500; i++) g.step({ move: 1 });
  assert(boss(g).spent && boss(g).cold && !g.claim && !g.room.sealed && g.player.hp === hp && g.player.x > 500, "She kneels spent; nothing seals, hurts or blocks");
  return { delay, cases, latest };
}

// Syrinx's Confession, behind the saint at the far end of the cell behind the false mirror: walked to
// at zero Relics (one base jump over the bench), saved as it is found, and presented to Roland.
export function confession() {
  const { g, disk } = campaign("behind-the-glass", 220, 288, { gates: RELICS.map(r => r.id) });
  still(g, 3);
  for (let i = 0; i < 400 && Math.abs(g.player.x - 492) > 2; i++) g.step({ move: Math.sign(492 - g.player.x), jump: g.player.b.grounded && g.player.x > 350 && g.player.x < 370, jumpHeld: true });
  still(g, 30);
  press(g, "up");
  assert(!g.player.wornCount && g.saintOpen && disk.load().pages.join() === "5", "Syrinx's Confession is saved as it is found");
  still(g, SAINT.draw + 1);
  assert.equal(g.talk?.page, CONFESSIONS[5].text);
  const { g: r, disk: d2 } = campaign("choir-gallery", 862, 288, { pages: [0, 5], presented: [0] });
  still(r, 3); press(r, "up"); toMenu(r); pick(r, "Present Syrinx's Confession");
  assert.equal(r.talk.page, ROLAND_CONFESSION_RESPONSES[5]); assert.deepEqual(d2.load().presented, [0, 5]);
}

export function forge() {
  const open = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };
  {
    const { g, disk } = campaign("west-walk", 574, 296, DOWN);
    open(g);
    assert(labels(g).includes("Malakor's Fifth Link") && labels(g).includes("Syrinx's Back of the Glass"), `Both are offered: ${labels(g)}`);
    pick(g, "Syrinx's"); toMenu(g);
    assert(heard.includes("Remembrance, the Back of the Glass"), heard);
    pick(g, "Forge the"); toMenu(g);
    assert(heard.includes("from the Back of the Glass"), heard);
    pick(g, "Forge ");
    assert.deepEqual(disk.load().spent, { 5: "weapon" }, "Only the Back of the Glass is spent, before the forging is seen");
    still(g, FORGING.ticks + 1);
    assert.equal(g.talk?.page, FORGED_LINE.weapon(5));
    assert(g.talk.page.includes("Mirage Twin-Spear, out of the Back of the Glass"), g.talk.page);
  }
  assert(FORGED_LINE.ember(5).startsWith("There. The Back of the Glass is in you now"), FORGED_LINE.ember(5));
  const { g, disk } = campaign("west-walk", 574, 296, { ...DOWN, spent: { 0: "weapon", 5: "ember" } });
  assert(!owned(g.player.state, 6) && caps(disk.load()).soul > caps({ ...disk.load(), spent: { 0: "weapon" } }).soul, "Burned for an Ember, it adds Soul and no spear");
}

// The Twin-Spear in the hand: one thrust lands once, then its shadow repeats it from where the Vessel
// struck, 21 ticks on, wherever the Vessel has gone; the technique leaves the shadow alone, at full power.
export function spear() {
  const ready = () => {
    const { g } = campaign("choir-landing", 460, 272, { ...DOWN, spent: { 5: "weapon" }, slots: [0, 6], active: 1 });
    g.travel({ to: "choir-landing", door: 1 });
    const foe = g.room.actors[0];
    g.player.place(foe.x - 30, foe.feet); g.player.b.facing = 1; g.player.soul = 50; still(g, 2); foe.hp = foe.lastHp = 500;
    return { g, foe };
  };
  const play = (command, away) => {
    const { g, foe } = ready(), hits = [];
    let last = foe.hp, cast = null, struck = null;
    const from = g.player.x;
    g.step({ move: 0, command });
    for (let i = 0; i < 60; i++) {
      g.step({ move: away && i > 14 ? -1 : 0 });
      const e = g.player.effects.find(e => e.kind === "echo");
      if (e && cast === null) { cast = g.tick; assert.equal(e.x, from, "The shadow is cast where the Vessel stands"); }
      if (e && e.age === ECHO_FRAME) { struck = g.tick; assert.equal(e.x, from, "and strikes from there"); }
      foe.b.x = from + 30 - foe.b.w / 2; // held in place, so both thrusts are measured on the same target
      if (foe.hp < last) hits.push(last - foe.hp); last = foe.hp;
    }
    return { hits, wait: struck - cast, moved: Math.abs(g.player.x - from) };
  };
  assert.equal(WEAPONS[6].name, "Mirage Twin-Spear");
  const near = play("attack", false), gone = play("attack", true), alone = play("technique", true);
  assert.equal(near.hits.length, 2, `A thrust and its shadow: ${near.hits}`);
  assert(near.hits[1] < near.hits[0] && near.wait === 21, `The shadow strikes softer, 21 ticks on (${near.wait})`);
  assert(gone.hits.length === 2 && gone.moved > 20, "It strikes from where the Vessel stood, the Vessel gone");
  assert(alone.hits.length === 1, "The technique is the shadow alone");
  // Left and upward, a target in line is struck and one out of line is not.
  const aim = (dx, dy, face, up) => {
    const { g, foe } = ready(); g.player.b.facing = face;
    const hp = foe.hp; g.step({ move: 0, up, command: "attack" });
    for (let i = 0; i < 12; i++) { foe.b.x = g.player.x + dx - foe.b.w / 2; foe.b.y = g.player.feet - dy - foe.b.h; g.step({ move: 0, up }); }
    return hp - foe.hp;
  };
  assert(aim(-30, 0, -1, false) > 0 && aim(30, 0, -1, false) === 0, "To the left it strikes left");
  assert(aim(0, 34, 1, true) > 0 && aim(40, 34, 1, true) === 0, "Upward it strikes above, not beside");
  return { thrust: near.hits[0], shadow: near.hits[1], technique: alone.hits[0], wait: near.wait };
}

// What is drawn, read off a recording batch: every claim rect finite (she struck down on the floor and
// in the air), the slivers and the Remembrance painted over the last glass and not behind it, the
// Twin-Spear on the anvil and in the hand at every facing, and its planted shadow still while the
// Vessel walks a stair.
export function drawn() {
  const record = g => { const out = []; paintGreybox({ layer() {}, rect(x, y, w, h, c, m) { out.push({ x, y, w, h, c, z: m?.z }); } }, g, 640, 360); return out; };
  const same = (c, d) => c === d || c.length === d.length && c.every((v, i) => v === d[i]);
  const lastOf = (R, c) => R.reduce((n, r, i) => same(r.c, c) ? i : n, -1), count = (R, c, from = 0) => R.filter((r, i) => i >= from && same(r.c, c)).length;
  const out = {};
  // How blue her silver is: the mean of what she is drawn with.
  const blue = a => { let sum = 0, n = 0; drawSyrinx((x, y, w, h, c, m) => { if (m.z === 0.15) { sum += (c[2] - c[0]) * w * h; n += w * h; } }, a, 0); return sum / n; };
  for (const [name, her] of [["floor", null], ["air", [580, 200]], ["high", [400, 210]]]) {
    const { g } = campaign("mirror-court", 880, 216, { gates: ENVY }), a = wake(g);
    still(g, 30); g.player.place(200, ARENA.floor); g.player.invul = 90;
    if (her) a.b.x = her[0] - a.b.w / 2, a.b.y = her[1] - a.b.h;
    if (her) g.player.hp = 0;
    a.hp = 0; g.step({});
    for (let i = 0; i < 400 && !g.claim; i++) g.step({});
    let slivers = 0, leaving = 0, shard = 0, started = null;
    const before = blue(a);
    for (let i = 0; i < CLAIM.ticks - 2 && g.claim; i++) {
      drawClaim((...r) => assert(r.slice(0, 4).every(Number.isFinite), `${name}: a claim rect is not finite at ${g.claim.age}`), g);
      if (started === null && g.claim.age >= claimBeats(g.claim, a).link[0]) {
        const at = record(g).filter(r => same(r.c, ALOFT_CUT)); started = at.length;
        assert(started > 12 && at.every(r => Math.abs(r.x - lastGlass(a).x) < 12 && Math.abs(r.y - lastGlass(a).y) < 14), `${name}: the Remembrance starts at the middle of the glass`);
      }
      if (g.claim.age % 4 === 0) {
        const R = record(g), pane = lastOf(R, PANE_INK), beats = claimBeats(g.claim, a);
        leaving = Math.max(leaving, R.filter(r => same(r.c, GREEN) && r.z === 0.14 && Math.abs(r.x - a.x) < 14).length);
        const fresh = g.claim.age > beats.link[0] + 4 && g.claim.age < beats.link[0] + 12;
        if (pane >= 0) slivers = Math.max(slivers, R.filter((r, i) => i > pane && same(r.c, GREEN) && Math.abs(r.x - lastGlass(a).x) < 18).length);
        if (fresh) { assert(pane >= 0, `${name}: the last glass is painted`); shard = Math.max(shard, count(R, ALOFT_CUT, pane)); assert.equal(count(R.slice(0, pane), ALOFT_CUT), 0, `${name}: the Remembrance is painted behind the glass`); }
      }
      g.step({});
    }
    assert(leaving > 8, `${name}: her Envy leaves her (${leaving})`);
    assert(slivers > 8 && shard > 12, `${name}: her Envy and her Remembrance show in front of the glass (${slivers}, ${shard})`);
    const dulled = blue(a) / before;
    assert(dulled < 0.8, `${name}: her silver dulls as her Envy leaves (${dulled.toFixed(2)})`);
    out[name] = { slivers, shard, dulled: +dulled.toFixed(2) };
  }
  {
    const { g } = campaign("west-walk", 574, 296, DOWN);
    still(g, 3); assert(g.forge(5, "weapon"), "The forge takes it"); still(g, 20);
    assert(count(record(g), [0.62, 0.66, 0.78]) > 40, "The glass is carried to the anvil");
    still(g, FORGING.rise + 10);
    const R = record(g); assert(count(R, SPEAR.ash) > 10 && count(R, SPEAR.black) > 10, "The spear and its shadow rise off the anvil");
  }
  const armed = (room, x, feet, face) => { const { g } = campaign(room, x, feet, { ...DOWN, spent: { 5: "weapon" }, slots: [0, 6], active: 1 }); still(g, 4); g.player.b.facing = face; return g; };
  // The steel's extent at full reach, against the reach it hits at.
  for (const [name, face, up] of [["right", 1, false], ["left", -1, false], ["up", 1, true]]) {
    const g = armed("mirror-court", 160, 264, face), x = g.player.x, feet = g.player.feet;
    g.step({ move: 0, up, command: "attack" }); for (let i = 1; i < 8; i++) g.step({ move: 0, up });
    assert(record(g).filter(r => r.c === SPEAR.black && r.z === undefined).length > 20, `${name}: the spear's shadow goes with it in the hand`);
    const camX = g.camera.x, R = record(g).filter(r => r.c === SPEAR.steelLit);
    assert(R.length > 6, `${name}: the point is drawn`);
    const far = up ? feet - 8 - Math.min(...R.map(r => r.y)) : face > 0 ? Math.max(...R.map(r => r.x + camX)) - x : x - Math.min(...R.map(r => r.x + camX));
    assert(Math.abs(far - WEAPONS[6].range) <= 2, `${name}: the point is drawn ${far} out; it hits to ${WEAPONS[6].range}`);
    // Then the shadow: it comes in by degrees, stands as the Vessel stood, and strikes the same way to the same reach.
    const cells = {};
    for (let i = 0; i < 30; i++) {
      const e = g.player.effects.find(e => e.kind === "echo"); if (!e) break;
      const R = record(g), spear = R.filter(r => r.z === 0.157); cells[e.age] = spear.length;
      if (e.age === ECHO_FRAME) {
        const out = up ? e.y - Math.min(...spear.map(r => r.y)) : face > 0 ? Math.max(...spear.map(r => r.x + camX)) - e.x : e.x - Math.min(...spear.map(r => r.x + camX));
        assert(Math.abs(out - 40) <= 2.5, `${name}: the shadow strikes ${out} out`);
        assert(R.filter(r => r.z === 0.158 || r.z === 0.1585).length > 80, `${name}: the shadow has the Vessel's shape`);
      }
      g.step({ move: 0 });
    }
    assert(cells[9] > 0 && cells[9] < 0.6 * cells[16], `${name}: the shadow comes in by degrees (${cells[9]} of ${cells[16]})`);
  }
  // Walking on along the East Walk's stair after the thrust.
  const g = armed("east-walk", 126, 224, 1), tops = new Set(); let shifted = 0;
  const lift = p => g.room.map.smoothGround(p.x, p.feet) - p.feet, cast = lift(g.player);
  assert(Math.abs(cast) > 1, "The Vessel strikes from between two steps");
  g.step({ move: 0, command: "attack" });
  for (let i = 0; i < 27; i++) {
    g.step({ move: i > 10 ? 1 : 0 });
    const e = g.player.effects.find(e => e.kind === "echo"), R = record(g);
    if (e && e.age >= 14 && e.age < ECHO_FRAME - 3) { const ys = R.filter(r => r.z === 0.157).map(r => r.y), mid = (Math.min(...ys) + Math.max(...ys)) / 2; tops.add(Math.min(...ys)); assert(Math.abs(mid - e.y - cast) <= 1.5, `The shadow stands where the Vessel was drawn (${mid}, ${e.y + cast})`); shifted = Math.max(shifted, Math.abs(g.room.map.smoothGround(g.player.x, g.player.feet) - g.player.feet)); }
  }
  assert(shifted > 2, `The Vessel is on the stair (${shifted})`);
  assert.equal(tops.size, 1, `The planted shadow stands still while the Vessel climbs: ${[...tops]}`);
  {
    const { g } = campaign("choir-gallery", 800, 184, DOWN); still(g, 3);
    assert(record(g).filter(r => r.z === 0.25 && same(r.c, GREEN)).length >= eyeCells.length, "The paid altar's eye is lit");
  }
  // Every other Keeper's claim is still painted where it was (quarry-art.js): Syrinx's alone is moved.
  for (const room of ROOM_IDS.filter(id => buildRoom(id).actorSpecs?.some(a => ["malakor", "aurelia", "midas", "obediah"].includes(a.kind)))) {
    const g = new Practice(() => {}, room), b = boss(g); if (!b) continue;
    b.hp = 0; g.step({ move: 0 }); if (!g.claim) g.beginClaim(b);
    still(g, 100); const on = record(g).length, c = g.claim; assert(c, `${room}: claimed`); g.claim = null; const off = record(g).length; g.claim = c;
    assert(on - off > 20, `${room}: its claim is painted (${on - off})`);
    (out.others ??= {})[b.kind] = on - off;
  }
  assert.equal(Object.keys(out.others).length, 4, "All four other Keepers");
  return out;
}

// The Envy wing in one story run: Envy's altar, the Gardens, the live fight, the claim, home.
export function run() {
  const { g, disk } = campaign("choir-gallery", 784, 184);
  press(g, "up"); toMenu(g); pick(g, "Veil of Envy"); toMenu(g); pick(g, "Impale the Veil"); still(g, RITE.ticks + 2);
  const wing = gardensRoute({ game: g }), h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  const saved = disk.load();
  assert(saved.kills.join() === "0,5" && saved.locks.join() === "0,5" && saved.gates[5] === "veil" && !saved.deaths && saved.checkpoint.room === "ring", "All of it is saved");
  assert.equal(entries("records", g.player.state, g.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for the forge");
  return { checkpoints: wing.checkpoints.length, seconds: +(g.tick / 60).toFixed(1), fight: wing.duels.syrinx };
}

export function envyChecks() {
  altar();
  const claim = claims();
  confession(); forge();
  return { claim, drawn: drawn(), spear: spear(), run: run() };
}
