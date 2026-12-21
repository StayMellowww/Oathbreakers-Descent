// Milestone 4.10e proof, run by the verifier: Gluttony's altar, Vorag's claim, Brann's Count and the Lamprey
// Greatsword, then all of it in one story run. The rules every wing shares are proved once on the Wrath wing
// (altar-routes.mjs, forge-routes.mjs); this proves the Gluttony wing uses them rightly, as lust-routes.mjs does
// for the Sanctum.
import assert from "node:assert/strict";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { claimBeats, claimLights, drawClaim } from "../src/game/altar-art.js";
import { hitsBox, rect as box } from "../src/engine/physics.js";
import { FULL_GROOVE, RELICS, WEAPONS, grooveFull } from "../src/game/armory.js";
import { SAINT } from "../src/game/confessions.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { FORGING, FORGED_LINE } from "../src/game/forge.js";
import { GLUT, GLUT_DEEP, GLUT_HOT, LAMPREY, TOKEN_FACE, chaliceCells } from "../src/game/gluttony-art.js";
import { paintGreybox } from "../src/game/greybox-art.js";
import { entries, owned } from "../src/game/inventory.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { Practice } from "../src/game/practice.js";
import { STAFF } from "../src/game/vessel-rig.js";
import { directedStrike } from "../src/game/weapons.js";
import { caps } from "../src/game/progression.js";
import { ARENA, V, reachOf } from "../src/game/vorag.js";
import { drawVorag, voragGround, voragMouth, voragPose, waterLine } from "../src/game/vorag-art.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { mawRoute } from "./maw-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
let heard = "";
function toMenu(g) { heard = ""; for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) { heard += ` ${g.talk.page ?? ""}`; press(g, "jump"); } heard += ` ${g.talk?.page ?? ""}`; assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };
const boss = g => g.room.actors.find(a => a.spec.boss);
const GATES = ["censer", null, "chalice", null, null, null, null];
const DOWN = { gates: GATES, kills: [0, 2], locks: [0, 2] };

// A story Vessel past the Wrath wing (the Censer given, Malakor down), standing at room (x, feet).
function campaign(room, x, feet, more = {}) {
  const disk = new Saves(memoryStore()), record = newCampaign();
  Object.assign(record, { gates: ["censer", ...Array(6).fill(null)], kills: [0], locks: [0] }, structuredClone(more));
  record.checkpoint = { room, x, feet };
  disk.write(record);
  const load = () => new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  return { disk, load, g: load() };
}

export function altar() {
  const { g, disk, load } = campaign("undercroft", 524, 288);
  still(g, 3); press(g, "up");
  assert.equal(g.talk?.name, "The Gluttony Altar", "Up at Gluttony's barred arch asks its altar");
  assert.equal(g.room.id, "undercroft");
  g.talk.closed = true; still(g, 2);
  g.player.place(562, 288); still(g, 3); press(g, "up"); toMenu(g);
  assert.deepEqual(labels(g).slice(0, -1), RELICS.filter(r => r.id !== "censer").map(r => r.name), "The altar offers every Relic but the one already given");
  // Any Relic opens any arch: this one is paid with the Wings.
  pick(g, "Wings of Pride"); toMenu(g); pick(g, "Impale the Wings");
  assert(g.rite && disk.load().gates[2] === "wings" && disk.load().gates[0] === "censer", "Gluttony's gate is saved before the ritual is seen");
  still(g, RITE.ticks + 1);
  assert.equal(g.player.wornCount, 5, "Two Relics given");
  const r = load(); r.player.place(524, 288); still(r, 3); press(r, "up"); still(r, 40);
  assert.equal(r.room.id, "rib-walk", "After a reload the paid arch opens");
  assert.equal(entries("relics", r.player.state, r.campaign).find(e => e.id === "wings").status, "Impaled · Gluttony arch");
  // Sloth's altar, in the same room, is not paid by it.
  const other = load(); other.player.place(788, 232); still(other, 3); press(other, "up");
  assert.equal(other.talk?.name, "The Sloth Altar"); toMenu(other);
  assert(labels(other).includes("Chalice of Gluttony"), "and still asks for its own");
  const { g: after } = campaign("undercroft", 562, 288, DOWN);
  still(after, 3); press(after, "up");
  let said = ""; for (let i = 0; i < 80 && after.talk && !after.talk.menu; i++) { said += ` ${after.talk.page}`; press(after, "jump"); }
  assert(said.includes("Vorag has fallen, and his lock"), `The paid altar speaks of his lock: ${said}`);
}

// Onto the bank of the Gullet-Vault: the seal drops behind the Vessel and he shows himself.
function wake(g) {
  g.travel({ to: "gullet-vault", door: 1 });
  const a = boss(g);
  for (let i = 0; i < 900 && !(g.room.sealed && a.revealed && a.state === "under"); i++) { g.player.invul = 5; g.step({ move: g.player.x < V.reveal.trigger + 10 ? 1 : 0 }); }
  assert(g.room.sealed && a.revealed && a.state === "under", "Coming to the bank seals the hall and wakes him");
  return a;
}
// What he is in the middle of when he is struck down.
const FALLS = {
  under: {}, tide: { state: "tide", timer: 30 }, stranded: { state: "stranded", timer: 20, reach: 80 }, short: { state: "stranded", timer: 4, reach: 6 }, far: { state: "stranded", timer: 20, reach: 128 }, bite: { state: "bite", timer: 3, reach: 70 },
  lash: { state: "lash", timer: 6, lashFrom: 0, lashFeet: ARENA.floor, lashes: 1 }, retch: { state: "retchTell", timer: 20, marks: [] }, draught: { state: "draught", timer: 40 },
  breach: { state: "breach", timer: 6, reach: 60, from: 320, lowFeet: ARENA.bed, high: 90 }, fallen: { state: "fallen", timer: 20, reach: 60, from: 330, lowFeet: ARENA.bed },
  full: { state: "lie", timer: 60, level: -1, dry: true }, wading: { state: "stranded", timer: 10, reach: 60, from: 300, lowFeet: ARENA.bed, level: -1, dry: true },
};
function fell(g, a, name, side = -1) {
  const lip = side < 0 ? ARENA.west : ARENA.east, { dry, ...s } = FALLS[name];
  Object.assign(a, { phase: 2, face: side, lip, from: lip, cx: lip - side * V.inset, wx: 320, lowFeet: ARENA.floor, base: lip, dir: side, end: side < 0 ? ARENA.left : ARENA.right }, s);
  if (dry) a.dryUntil = g.tick + 300;
  a.hp = 0;
}

// The claim wherever the last cut lands and whatever he was doing: the win is saved at the claim's first
// frame, he lies on the stone before anything comes out of him, and the Vessel always reaches the Door.
export function claims() {
  let cases = 0, latest = 0;
  const at = (x, feet, run = {}, { hp = null, how = "stranded", side = -1 } = {}) => {
    const name = `${how} ${side}, the Vessel at ${x}`, { g, disk, load } = campaign("offering-table", 900, 232, { gates: GATES });
    const a = wake(g);
    g.player.place(x, feet); g.player.invul = 90; if (hp !== null) g.player.hp = hp;
    fell(g, a, how, side); g.step(run);
    assert(a.state === "defeated" || g.claim, `${name}: he falls`);
    let ticks = 0;
    while (!g.claim && ticks < 400) { g.step(run); ticks++; }
    assert(g.claim?.wing === 2 && ticks <= CLAIM.delay, `${name}: the claim begins, at the latest once his line has shown`);
    const saved = disk.load();
    assert(saved.kills.includes(2) && saved.checkpoint.room === "door-hall" && !saved.locks.includes(2), `${name}: the victory is saved as the claim begins`);
    const stood = g.player.x; let left = null, ran = false;
    for (let i = 0; i < CLAIM.ticks + 120 && g.room.id !== "door-hall"; i++) {
      g.step({ move: 1 });
      if (g.room.id !== "gullet-vault") continue;
      assert.equal(g.player.x, stood, `${name}: held still through the claim`);
      if (!g.claim) continue;
      const b = claimBeats(g.claim, a), m = voragMouth(a);
      assert(m.x > ARENA.left && m.x < ARENA.right && m.y < voragGround(a, m.x), `${name}: his mouth is over the stone or the water`);
      if (!ran && g.claim.age >= b.sin[0] + 26) { ran = true; assert(voragPose(a, 0).spine[5][1] < 30 && reachOf(a) > 3, `${name}: he is down before it runs out of him`); }
      if (left === null && g.claim.age >= b.link[0]) left = g.claim.age;
    }
    assert(left !== null && left <= CLAIM.ticks - 50, `${name}: his Remembrance has time to rise and come down (from ${left})`);
    latest = Math.max(latest, left);
    assert(a.drained === 1 && a.cold, `${name}: his Gluttony is drawn out of him`);
    still(g, 60);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 2, `${name}: then the Great Door, where his lock breaks`);
    const r = load(); still(r, LOCK_TICKS + 3);
    assert.deepEqual(disk.load().locks, [0, 2], `${name}: a reload during the claim resumes there, and the lock breaks once`);
    cases++;
    return ticks;
  };
  const delay = at(112, ARENA.floor);
  assert.equal(delay, CLAIM.delay);
  for (const l of ARENA.ledges) at((l.x0 + l.x1) / 2, l.feet, {}, { side: l.x0 < 320 ? -1 : 1 });
  assert(at(60, ARENA.floor, { move: -1 }) < CLAIM.delay, "Running for the door begins the claim at once");
  // Every move, on both sides; then with the Vessel dying on the same blow, when the claim waits for nothing.
  for (const how of Object.keys(FALLS)) for (const side of [-1, 1]) { const x = side < 0 ? 100 : 540; at(x, ARENA.floor, {}, { how, side }); assert.equal(at(x, ARENA.floor, {}, { how, side, hp: 0 }), 0, "Falling with him still wins"); }
  at(320, ARENA.bed, {}, { how: "fallen", hp: 0 }); at(320, ARENA.bed, {}, { how: "full" }); at(560, ARENA.floor, {}, { how: "stranded", side: -1 });
  // Struck down with the Vessel in his mouth: they are out of him.
  { const { g } = campaign("offering-table", 900, 232, { gates: GATES }), a = wake(g); g.player.place(200, ARENA.floor); g.player.swallowed = true; fell(g, a, "draught"); g.step({}); assert(!g.player.swallowed, "His fall lets go of the Vessel"); cases++; }
  // R, or the Reset button, in the moment before the claim: the win is still kept, in the story and in practice.
  for (const practice of [false, true]) {
    const g = practice ? new Practice(() => {}, "offering-table") : campaign("offering-table", 900, 232, { gates: GATES }).g;
    const a = wake(g); fell(g, a, "stranded"); still(g, 40); assert(g.unclaimed, "He lies unclaimed"); g.reset();
    assert(g.claim?.wing === 2 && g.keepersDown.includes(2), `R cannot lose the win (${practice ? "practice" : "story"})`);
    still(g, CLAIM.ticks + LOCK_TICKS + 120);
    assert(g.locksBroken.includes(2) && g.room.id === "door-hall", "and the lock breaks after it");
    cases++;
  }
  // He stays spent: cold, harmless, never sealing the hall or claimed again, and the Vessel walks past him.
  const { g } = campaign("offering-table", 900, 232, DOWN);
  g.travel({ to: "gullet-vault", door: 1 });
  const hp = g.player.hp; let far = 0;
  for (let i = 0; i < 700; i++) { g.step({ move: 1, jump: i % 40 < 12, command: i % 60 === 5 ? "attack" : null }); far = Math.max(far, g.player.x); }
  assert(boss(g).spent && boss(g).cold && !g.claim && !g.room.sealed && g.player.hp === hp && far > 560, `He lies spent; nothing seals, hurts or blocks (${far})`);
  return { delay, cases, latest };
}

// Brann's Count, behind the saint at the low channel's dry end: from the lever at zero Relics, saved as it is
// found, and presented to Roland. (mawRoute walks the whole way there, past the Leech.)
export function confession() {
  const { g, disk } = campaign("cistern-steps-foot", 492, 152, { gates: RELICS.map(r => r.id) });
  still(g, 3); press(g, "up"); still(g, 400);
  g.room.actors = []; g.player.place(480, 320);
  for (let i = 0; i < 900 && g.room.id !== "low-channel"; i++) g.step({ move: 1 });
  assert.equal(g.room.id, "low-channel", "The drained channel leads to it");
  for (let i = 0; i < 900 && Math.abs(g.player.x - 550) > 2; i++) g.step({ move: Math.sign(550 - g.player.x) });
  still(g, 10); press(g, "up");
  assert(!g.player.wornCount && g.saintOpen && disk.load().pages.join() === "2", "Brann's Count is saved as it is found");
  still(g, SAINT.draw + 1);
  assert.equal(g.talk?.page, CONFESSIONS[2].text);
  const { g: r, disk: d2 } = campaign("choir-gallery", 862, 288, { pages: [0, 2], presented: [0] });
  still(r, 3); press(r, "up"); toMenu(r); pick(r, "Present Brann's Count");
  assert.equal(r.talk.page, ROLAND_CONFESSION_RESPONSES[2]); assert.deepEqual(d2.load().presented, [0, 2]);
}

export function forge() {
  const open = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };
  {
    const { g, disk } = campaign("west-walk", 574, 296, DOWN);
    open(g);
    assert(labels(g).includes("Malakor's Fifth Link") && labels(g).includes("Vorag's Supper Token"), `Both are offered: ${labels(g)}`);
    pick(g, "Vorag's"); toMenu(g);
    assert(heard.includes("Remembrance, the Supper Token"), heard);
    pick(g, "Forge the"); toMenu(g);
    assert(heard.includes("from the Supper Token"), heard);
    pick(g, "Forge ");
    assert.deepEqual(disk.load().spent, { 2: "weapon" }, "Only the Supper Token is spent, before the forging is seen");
    still(g, FORGING.ticks + 1);
    assert.equal(g.talk?.page, FORGED_LINE.weapon(2));
    assert(g.talk.page.includes("Lamprey Greatsword, out of the Supper Token"), g.talk.page);
  }
  assert(FORGED_LINE.ember(2).startsWith("There. The Supper Token is in you now"), FORGED_LINE.ember(2));
  const { g, disk } = campaign("west-walk", 574, 296, { ...DOWN, spent: { 0: "weapon", 2: "ember" } });
  assert(!owned(g.player.state, 3) && caps(disk.load()).soul > caps({ ...disk.load(), spent: { 0: "weapon" } }).soul, "Burned for an Ember, it adds Soul and no greatsword");
}

const armed = (room, x, feet, face = 1) => { const { g } = campaign(room, x, feet, { ...DOWN, spent: { 2: "weapon" }, slots: [0, 3], active: 1 }); still(g, 4); g.player.b.facing = face; g.player.soul = 50; return g; };

// The Greatsword in the hand: one heavy blow lands once, over the head and down in front; its bite strikes once
// before the Vessel, and gives back a Ward only when its mouth is empty.
export function greatsword() {
  assert.equal(WEAPONS[3].name, "Lamprey Greatsword");
  const ready = face => {
    const g = armed("choir-landing", 460, 272, face); g.travel({ to: "choir-landing", door: 1 });
    const foe = g.room.actors[0]; g.player.place(foe.x - 30, foe.feet); g.player.soul = 50; still(g, 2); g.player.b.facing = face; foe.hp = foe.lastHp = 5000;
    return { g, foe };
  };
  // dx, dy: the foe's middle and feet from the Vessel, held there for the whole of it.
  const play = (command, dx, dy = 0, { face = 1, up = false, w = 12, h = 24, hp = 3, times = [0], ticks = 70, fed = FULL_GROOVE, follow = false } = {}) => {
    const { g, foe } = ready(face), hits = [], from = g.player.x, feet = g.player.feet, wards = [];
    foe.b.w = w; foe.b.h = h; Object.defineProperty(foe, "box", { get: () => box(foe.b.x, foe.b.y, foe.b.w, foe.b.h) }); g.player.hp = hp; g.player.fed = fed;
    let last = foe.hp;
    for (let i = 0; i < ticks; i++) {
      foe.b.x = (follow ? g.player.x : from) + dx - foe.b.w / 2; foe.b.y = feet - dy - foe.b.h; foe.b.vx = foe.b.vy = 0; g.player.invul = 5; if (times.includes(i)) g.player.soul = 50;
      const was = g.player.hp; g.step({ move: 0, up, command: times.includes(i) ? command : undefined });
      if (foe.hp < last) hits.push([last - foe.hp, i]); last = foe.hp; if (g.player.hp > was) wards.push(i);
    }
    return { hits, wards, g };
  };
  const n = (...a) => play(...a).hits.length, [wind, active] = WEAPONS[3].frames;
  for (const face of [1, -1]) {
    assert.equal(n("attack", 30 * face, 0, { face }), 1, `Facing ${face}, a blow lands once`);
    assert.equal(n("attack", 56 * face, 0, { face }), 0, "and not past its reach");
    assert.equal(n("attack", -30 * face, 0, { face, h: 16 }), 0, "nor on the floor behind it");
    // Its arc in fixed angles from the hand, 32 px out: from just behind the head (-100) down through 65.
    for (const [deg, want] of [[-150, 0], [-88, 1], [-45, 1], [0, 1], [50, 1], [61, 1], [100, 0]]) { const r = deg * Math.PI / 180, dx = 32 * Math.cos(r), dy = 6 - 32 * Math.sin(r); assert.equal(n("attack", dx * face, dy, { face, w: 4, h: 4 }), want, `Facing ${face}, a small foe at ${deg} is struck ${want} times`); }
  }
  assert.equal(n("attack", 0, 30, { up: true }), 1, "Upward it strikes overhead");
  const cut = play("attack", 30).hits[0]; assert(cut[1] >= wind && cut[1] <= wind + active, `Its blow comes after its whole wind-up (${cut})`);
  assert.equal(cut[0], 32, "The blow: 20 at 1.6");
  // The bite: 17 to 46 px before the Vessel, a hand's breadth high, once.
  for (const face of [1, -1]) for (const [dx, want] of [[12, 0], [20, 1], [44, 1], [52, 0], [-24, 0]]) assert.equal(n("technique", dx * face, 0, { face, w: 4, h: 14 }), want, `Facing ${face}, a foe ${dx} px off is bitten ${want} times`);
  assert.equal(n("technique", 30, 18, { w: 8, h: 8 }), 0, "Nothing over it is bitten");
  const bite = play("technique", 30, 0, { hp: 1 });
  assert.equal(bite.hits[0][0], 22, "The bite: 20 at 1.1"); assert.deepEqual(bite.wards, [bite.hits[0][1] + 12], "It gives back one Ward, twelve ticks after it bites");
  assert.deepEqual(play("technique", 90, 0, { hp: 1 }).wards, [], "A bite on nothing gives nothing");
  // Nine blows that land fill its groove; no fewer, none that miss, and no other weapon's. A bite then empties it, and
  // the next gives nothing.
  assert.equal(FULL_GROOVE, 9);
  const blows = k => Array.from({ length: k }, (_, i) => i * 50), after = (k, dx = 30) => play("attack", dx, 0, { fed: 0, follow: true, times: blows(k), ticks: k * 50 }).g.player;
  for (const [k, want] of [[1, 1], [8, 8], [9, 9], [11, 9]]) assert.equal(after(k).fed, want, `${k} blows fill it to ${want}`);
  assert(!grooveFull(after(8)) && grooveFull(after(9)) && after(3, 90).fed === 0, "Eight are not enough, and a miss fills nothing");
  { const { g, foe } = ready(1); g.player.active = 0; g.player.fed = 0; const hp = foe.hp; for (let i = 0; i < 60; i++) { g.player.invul = 5; foe.b.x = g.player.x + 14; g.step({ move: 0, command: i ? undefined : "attack" }); } assert(foe.hp < hp && g.player.fed === 0, "The Oathblade's blows do not fill it"); }
  assert.deepEqual(play("technique", 30, 0, { hp: 1, fed: 8 }).wards, [], "Not yet full, its bite gives nothing");
  const many = play("technique", 30, 0, { hp: 1, times: blows(5), ticks: 250 });
  assert(many.hits.length === 5 && many.wards.length === 1 && many.g.player.fed === 0, "Every bite hurts; one gives a Ward, and empties it");
  // Being struck spills it, whichever weapon is in hand.
  for (const active of [1, 0]) { const { g } = ready(1); g.room.actors = []; g.player.active = active; g.player.fed = 7; g.player.invul = 0; g.player.hurt(8, g.player.x + 10); assert(g.player.fed === 0 && g.player.spiltAt === g.player.tick, "Struck, it spills"); g.player.fed = 7; g.player.hurt(8, g.player.x + 10); assert.equal(g.player.fed, 7, "but not by a blow that does not land"); }
  { const { g } = ready(1), p = g.player; p.fed = 7; p.invul = 0; p.start("guard", 25); p.action.age = 5; assert.equal(p.hurt(8, p.x + 10 * p.b.facing), "parry"); assert.equal(p.fed, 7, "A blow turned aside spills nothing"); }
  // One swing through two foes feeds it once; a pogo feeds it too.
  { const { g, foe } = ready(1), twin = Object.assign(Object.create(Object.getPrototypeOf(foe)), foe, { b: { ...foe.b } }); g.room.actors.push(twin); g.player.fed = 0; const hp = [foe.hp, twin.hp]; for (let i = 0; i < 30; i++) { g.player.invul = 5; for (const f of [foe, twin]) f.b.x = g.player.x + 20; g.step({ move: 0, command: i ? undefined : "attack" }); } assert(foe.hp < hp[0] && twin.hp < hp[1] && g.player.fed === 1, `Two foes in one swing feed it once (${g.player.fed})`); }
  { const { g, foe } = ready(1); g.player.fed = 0; g.player.place(foe.x, foe.feet - 70); g.player.fed = 0; for (let i = 0; i < 60 && !g.player.fed; i++) { g.player.invul = 5; foe.b.x = g.player.x - foe.b.w / 2; g.step({ move: 0, down: true, command: i === 2 ? "attack" : undefined }); } assert.equal(g.player.fed, 1, "A blow downward in the air feeds it"); }
  // The bite ends if the sword is let go of.
  { const { g } = ready(1); g.room.actors = []; g.step({ move: 0, command: "technique" }); for (let i = 0; i < 30 && !g.player.effects.some(e => e.kind === "bite"); i++) still(g, 1); assert(g.player.effects.some(e => e.kind === "bite")); g.player.action = null; still(g, 1); assert(!g.player.effects.some(e => e.kind === "bite"), "Let go of, it bites no more"); }
  { const card = entries("armory", armed("choir-landing", 460, 272).player.state, newCampaign())[3].effect; assert(card.includes(`At ${FULL_GROOVE} `) && card.includes("struck spills it"), `The card tells the rule: ${card}`); }
  // At full Wards it takes nothing and stays full. A door empties it.
  { const { g, wards } = play("technique", 30, 0, { hp: caps({ ...newCampaign(), ...DOWN }).hp }); assert(!wards.length && grooveFull(g.player) && g.player.hp === caps(g.player.state).hp, "At full Wards it stays full"); g.travel({ to: "ring", door: 1 }); assert.equal(g.player.fed, 0, "A door empties it"); }
  return { cut: cut[0], bite: bite.hits[0][0], blows: FULL_GROOVE };
}

// Nobody wins by the bite without looking: Vessels that run in, hop to a rhythm and cut, wearing no Relics and reading
// no tell, are set on every Keeper three ways: never healing, biting when hurt and the groove is full, and Focusing when
// hurt. The bite may win them no more fights than Focus does with the same sword, give or take one, and next to none
// but against Midas, who loses some to hopping alone. (With the bite as V1 had it, a Ward each time, running in and
// cutting beat Malakor, Midas, Obediah and Ignis every time.)
export function careless(kinds = ["malakor", "aurelia", "midas", "obediah", "syrinx", "ignis", "vorag"], seeds = 8) {
  const out = {}; let wards = 0;
  for (const kind of kinds) {
    const room = ROOM_IDS.find(r => buildRoom(r).actorSpecs?.some(a => a.kind === kind)), wins = { none: 0, bite: 0, focus: 0 };
    for (const how of Object.keys(wins)) for (const [every, hold] of [[0, 0], [24, 10], [30, 14], [40, 16], [60, 14]]) for (let s = 0; s < seeds; s++) {
      const g = new Practice(() => {}, "ring"); Object.assign(g.player.state, { gates: RELICS.map(r => r.id), spent: { 2: "weapon" }, slots: [0, 3] }); g.player.active = 1; g.travel({ to: room, door: 1 });
      const p = g.player, a = boss(g); assert(p.weapon === 3 && p.wornCount === 0, "It holds the Greatsword, and wears no Relics"); let hp = p.hp;
      for (let i = 0; i < 9000; i++) {
        if (p.hp <= 0 || g.player !== p || g.room.id !== room || boss(g) !== a) break; if (a.state === "defeated") { wins[how]++; break; }
        const dx = a.x - p.x, dir = Math.sign(dx) || 1, near = Math.abs(dx) < a.b.w / 2 + 30, hurt = p.hp < 3, focus = how === "focus" && hurt && p.soul >= 18;
        const jump = every ? (i + s * 7) % every < hold : (i + s * 7) % 53 === 0 && !near;
        g.step({ move: p.action?.kind === "focus" ? 0 : near ? (p.b.facing !== dir ? dir : 0) : (i + s * 37) % 211 < 12 ? 0 : dir, jump: jump && !focus, focus, command: p.action ? null : focus && p.b.grounded ? null : near ? (how === "bite" && hurt && p.soul >= 10 && grooveFull(p) ? "technique" : "attack") : null });
        if (p.hp > hp && how === "bite") wards++; hp = p.hp;
      }
    }
    assert(wins.bite <= wins.focus + 1, `Careless, the bite beats ${kind} more often than Focus does (${JSON.stringify(wins)})`);
    assert(wins.bite <= seeds * 5 * (kind === "midas" ? 0.375 : 0.15), `Careless, the bite beats ${kind} (${JSON.stringify(wins)})`);
    out[kind] = wins;
  }
  if (kinds.length > 6) assert(wards > 20, `and the bite did give them Wards (${wards})`);
  return out;
}

// What is drawn, read off a recording batch, in the room's own coordinates wherever the camera stands.
const record = g => { const out = [], cx = Math.round(g.camera.x); paintGreybox({ layer() {}, rect(x, y, w, h, c, m) { out.push({ x: x + cx, y, w, h, c, z: m?.z, e: m?.e ?? 0 }); } }, g, 640, 360); return out; };
const same = (c, d) => c === d || c.length === d.length && c.every((v, i) => v === d[i]), of = (R, ...cs) => R.filter(r => cs.some(c => same(r.c, c)));

export function drawnClaim() {
  const out = {};
  // How warm he is: the spread of his colours, by area. Drained, he is near grey. And how much of him is lit green.
  const colour = a => { let sum = 0, n = 0; drawVorag((x, y, w, h, c) => { sum += (Math.max(...c) - Math.min(...c)) * w * h; n += w * h; }, a, 0); return sum / n; };
  const sick = a => { let n = 0; drawVorag((x, y, w, h, c, m) => { if (m.e >= 0.16 && c[1] > c[2] * 1.12) n += w * h; }, a, 0); return n; };
  for (const [name, x, feet, how, side, hp] of [["bank", 84, 312, "stranded", -1, null], ["close", 112, 312, "stranded", -1, null], ["across", 560, 312, "stranded", -1, null], ["ledge", 70, 216, "stranded", -1, null], ["east", 580, 240, "short", 1, null], ["pool", 120, 312, "fallen", -1, null], ["at once", 100, 312, "under", -1, 0]]) {
    const { g } = campaign("offering-table", 900, 232, { gates: GATES }), a = wake(g);
    g.player.place(x, feet); g.player.invul = 90; if (hp !== null) g.player.hp = hp; fell(g, a, how, side); g.step({});
    for (let i = 0; i < 400 && !g.claim; i++) g.step({});
    const before = name === "at once" ? null : colour(a); let lit = 0, reached = 0, left = Infinity, right = -Infinity, wide = 0, token = null, lifted = false, on = 0, last = null, gulps = 0, thin = 99, was = false, wide0 = null, glow = 0, dim = 0; const girth = () => voragPose(a, 0).spine.reduce((n, q) => n + q[2], 0), slim = girth(); let swell = 0; const L = ARENA.ledges.find(l => feet === l.feet);
    for (let i = 0; i < CLAIM.ticks - 2 && g.claim; i++) {
      drawClaim((...r) => assert(r.slice(0, 4).every(Number.isFinite), `${name}: a claim rect is not finite at ${g.claim.age}`), g);
      const t = g.claim.age, link = claimBeats(g.claim, a).link[0], m = voragMouth(a);
      lit = Math.max(lit, sick(a)); wide = Math.max(wide, a.drained > 0 ? voragPose(a, 0).gape : 0);
      if (a.drained > 0 && t < link) swell = Math.max(swell, girth() - slim);
      { const l = claimLights(g).filter(l => l.radius === 60)[0]?.intensity ?? 0; if (t > 2) dim = Math.max(dim, glow - l); glow = l; if (t === Math.round(claimBeats(g.claim, a).sin[0]) + 32) assert(l > 0.9, `${name}: the Vessel is lit by it (${l})`); }
      if (t % 3 === 0 || t >= link - 2 || name === "bank") {
        const R = record(g), T = of(R, GLUT, GLUT_HOT, GLUT_DEEP).filter(r => r.z === 0.14 && r.w === 1 && r.h === 1);
        { const now = T.some(r => Math.abs(r.x - (m.x + x) / 2) < 2); if (now && !was) gulps++; was = now; }
        if (L) for (const r of T) if (Math.hypot(r.x - x, r.y - feet + 10) >= 14) { assert(!(r.x >= L.x0 && r.x < L.x1 && r.y >= L.feet && r.y < L.feet + 8), `${name}: it runs through the ledge (${r.x}, ${r.y} at ${t})`); if (r.x >= L.x0 + 14 && r.x < L.x1 - 14 && r.y < L.feet) assert(r.y > L.feet - 22, `${name}: it runs along the ledge (${r.x}, ${r.y})`); }
        for (const r of T) assert(r.y < voragGround(a, r.x) || Math.hypot(r.x - x, r.y - feet + 10) < 14, `${name}: what he swallowed runs through the floor (${r.x}, ${r.y} at ${t})`);
        if (T.length) { left = Math.min(left, ...T.map(r => r.x)); right = Math.max(right, ...T.map(r => r.x)); on++; }
        if (T.some(r => Math.abs(r.x - x) < 14 && Math.abs(r.y - feet + 10) < 14)) reached++;
        const at = of(R, TOKEN_FACE).filter(r => r.z === 0.139);
        if (t < link) assert(!at.length, `${name}: no token before ${link} (${t})`);
        if (t >= link + 3 && t < 140) assert(at.length > 0, `${name}: the token is seen at ${t}`);
        if (t === link + 4) assert(voragPose(a, 0).gape > 0.4, `${name}: his jaw is wide for it (${voragPose(a, 0).gape})`); if (t === link - 1) assert(voragPose(a, 0).gape > 0.3, `${name}: and open before it comes`);
        if (at.length) {
          if (t > link + 22 && t < 142) thin = Math.min(thin, Math.max(...at.map(r => r.x)) - Math.min(...at.map(r => r.x)) + 1);
          const mx = at.reduce((s, r) => s + r.x, 0) / at.length, my = at.reduce((s, r) => s + r.y, 0) / at.length;
          const w = Math.max(...at.map(r => r.x)) - Math.min(...at.map(r => r.x)) + 1;
          if (t >= link + 8 && t < link + 22) assert(w >= 10, `${name}: it comes out face on (${w} wide at ${t})`); if (t > link + 8 && t < 140 && wide0 !== null) assert(Math.abs(w - wide0) <= 4, `${name}: and turns slowly (${wide0} to ${w})`); wide0 = w;
          if (!token) { token = [mx, my]; assert(Math.abs(mx - m.x) < 18 && Math.abs(my - m.y) < 16, `${name}: the token comes out at his mouth (${token} from ${m.x}, ${m.y})`); assert(voragPose(a, 0).gape > 0.2, `${name}: and his mouth is open for it`); }
          lifted ||= my < Math.min(m.y, feet) - 40; last = [mx, my];
        }
      }
      g.step({});
    }
    assert(thin < 6, `${name}: the token turns (${thin})`);
    const m = voragMouth(a); if (name === "bank") { assert.equal(gulps, 4, "Four gulps leave him"); assert(claimBeats({ age: 100 }, a).link[0] >= 96, "and the token waits for the last to run"); } assert(before === null || swell > 3, `${name}: he swells as each passes (${swell})`); assert(dim < 0.2, `${name}: its light on the Vessel fades (${dim})`);
    assert(lit > 60, `${name}: the light of a gulp is seen in him (${lit})`); assert(wide > 0.3, `${name}: his jaw opens (${wide})`);
    assert(on > 8 && reached > 4, `${name}: it runs, and reaches the Vessel (${on}, ${reached})`); assert(right - left > Math.abs(m.x - x) * 0.8, `${name}: from his mouth all the way (${left} to ${right})`);
    assert(token && lifted && Math.hypot(last[0] - x, last[1] - feet + 14) < 18, `${name}: the token rises and comes down to the Vessel (${last})`);
    assert.equal(voragPose(a, 0).gape, 0, `${name}: his mouth is shut at the end`); assert.equal(sick(a), 0, `${name}: and no light is left in him`);
    const after = before === null ? null : colour(a) / before; if (after !== null) assert(after < 0.72, `${name}: he goes grey (${after.toFixed(2)})`);
    out[name] = { on, reached, grey: after && +after.toFixed(2) };
  }
  const { g } = campaign("offering-table", 900, 232, DOWN); g.travel({ to: "gullet-vault", door: 1 }); still(g, 5); const a = boss(g);
  assert(a.spent && voragPose(a, 0).gape === 0 && sick(a) === 0 && waterLine(a) === ARENA.water, "Come back to later, he lies grey, his mouth shut, the water still");
  return out;
}

export function drawnSword() {
  const out = {};
  {
    const { g } = campaign("west-walk", 574, 296, DOWN);
    still(g, 3); assert(g.forge(2, "weapon"), "The forge takes it"); still(g, 20);
    assert(of(record(g), TOKEN_FACE).length > 15, "The token is carried to the anvil");
    still(g, FORGING.rise + 10);
    const R = record(g); assert(of(R, LAMPREY.hide).length > 60 && of(R, LAMPREY.tooth).length > 10 && of(R, LAMPREY.lit).length > 15, "The greatsword rises off the anvil");
  }
  // The blade in each blow: where the blow is on each tick, out to the reach it hits at, the eye never covered.
  const reach = WEAPONS[3].range, [wind, active, recover] = WEAPONS[3].frames, skin = Object.values(LAMPREY).filter(c => c !== LAMPREY.ink), play = r => r.z === undefined || r.z === 0;
  const eye = (r, x, feet, face) => { const u = (r.x + 0.5 - x) * face, v = r.y - feet; return u > 2 && u < 6 && v > -11 && v < -7; };
  for (const [name, face, up] of [["right", 1, false], ["left", -1, false], ["up", 1, true], ["up left", -1, true]]) {
    const g = armed("gullet-vault", 130, 312, face), x = g.player.x, feet = g.player.feet; let far = 0, wound = 0, rest = 0, early = 0; g.player.fed = 0;
    g.step({ move: 0, up, command: "attack" });
    for (let i = 1; i < wind + active + recover; i++) {
      g.step({ move: 0, up });
      const R = record(g), frame = (g.player.action?.age ?? 99) - wind, blade = of(R, ...skin).filter(r => play(r) && Math.hypot(r.x - x, r.y - feet + 8) < 60);
      assert(!blade.some(r => eye(r, x, feet, face)), `${name}: the eye is never covered (${frame})`); assert(blade.every(r => r.y < feet), `${name}: nothing of it is under the floor (${frame})`);
      for (const r of blade) { const d = Math.hypot(r.x + 0.5 - x, r.y + 0.5 - (feet - 8)); assert(d <= reach + 6.5, `${name}: it is drawn ${d.toFixed(1)} out, past its blow`); }
      if (frame === -5) early = blade.length;
      if (frame >= -4 && frame <= 0) { assert(of(R, LAMPREY.rib).filter(play).length > 5, `${name}: its guard is drawn (${frame})`); assert(of(R, STAFF.hand).filter(r => play(r) && Math.hypot(r.x - x, r.y - feet + 8) < 9).length >= 4, `${name}: and the hands on it (${frame})`); }
      if (frame >= 1 && frame <= active) {
        // Its mouth is at the blow's own angle on each tick (on the floor, no lower than it can lie).
        const M = of(R, LAMPREY.gum, LAMPREY.pit).filter(r => play(r) && Math.hypot(r.x - x, r.y - feet + 8) > 26 && Math.hypot(r.x - x, r.y - feet + 8) < 44), mx = M.reduce((n, r) => n + r.x + 0.5, 0) / M.length - x, my = M.reduce((n, r) => n + r.y + 0.5, 0) / M.length - feet + 8;
        const [a0, a1] = WEAPONS[3].angles, want = Math.min(up ? a1 : 9, a0 + (a1 - a0) * frame / active) - (up ? 90 : 0); let off = Math.atan2(my, mx * face) * 180 / Math.PI - want; off = ((off + 540) % 360) - 180;
        assert(Math.abs(off) < 9, `${name}: its mouth is ${off.toFixed(0)} degrees off its blow on tick ${frame}`);
      }
      if (frame === 4) assert(of(R, GLUT_HOT, GLUT_DEEP).filter(play).length > 25, `${name}: the wet arc trails it`);
      if (frame === active + 2 && !up) { const n = of(R, GLUT, GLUT_HOT).filter(r => play(r) && (r.x - x) * face > 12 && r.y < feet - 9 && r.y > feet - 30 && Math.hypot(r.x - x, r.y - feet + 8) < 34).length; assert(n > 3, `${name}: it strikes chips and wet off the floor (${n})`); }
      if (frame >= -4 && frame <= 0) wound = Math.max(wound, blade.length);
      if (frame >= 1 && frame <= active) {
        const blow = directedStrike(3, frame, x, feet - 8, face, up), inIt = blade.filter(r => hitsBox(blow, box(r.x, r.y, 1, 1))).length;
        if (up || frame < 4) assert(inIt > 40, `${name}: the blade is in its blow on tick ${frame} (${inIt})`);
        far = Math.max(far, ...blade.map(r => up ? feet - 8 - r.y : (r.x - x) * face));
      }
      if (frame === active + 6 && !up) rest = blade.filter(r => r.y > feet - 14).length / Math.max(1, blade.length);
    }
    assert(early > 150, `${name}: it is whole early in its wind-up (${early})`); assert(wound > 120, `${name}: it is seen hauled up through its wind-up (${wound})`); assert(far > reach - 3, `${name}: it comes out to ${far.toFixed(1)} of ${reach}`); if (!up) assert(rest > 0.95, `${name}: and rests on the floor after (${rest})`);
    out[name] = +far.toFixed(1);
  }
  // The bite: levelled first; its mouth wide, across the whole of what it hurts on every tick it hurts and no further;
  // shut on it, its teeth still seen; brought home; and in the hand all the way, however the Vessel falls or walks.
  for (const [how, face, at, move] of [["right", 1, 312, 0], ["left", -1, 312, 0], ["falling", 1, 200, 0], ["walking back", 1, 312, -1]]) {
    const g = armed("gullet-vault", 130, 312, face); if (at !== 312) g.player.place(130, at); g.player.b.facing = face; g.player.soul = 50; g.player.fed = FULL_GROOVE; let aimed = 0, bites = 0, gone = false, tipMax = 0, homeAt = null, first = true;
    g.step({ move: 0, command: "technique" });
    for (let i = 1; i < 34; i++) {
      g.step({ move: i > 12 ? move : 0 }); const x = Math.round(g.player.x), feet = Math.round(g.player.feet), R = record(g), e = g.player.effects.find(e => e.kind === "bite"), eel = of(R, ...skin).filter(r => play(r) && Math.hypot(r.x - x, r.y - feet + 8) < 70), tip = Math.max(0, ...eel.map(r => (r.x + 0.5 - x) * face));
      assert(!eel.some(r => eye(r, x, feet, face)), `${how}: the bite covers the eye (${i})`);
      if (i < 24 && eel.length > 100) { const my = eel.reduce((n, r) => n + r.y, 0) / eel.length - feet; if (i > 6) assert(Math.abs(my + 8) < 3, `${how}: the sword stays at the hand (${my.toFixed(1)} at ${i})`); assert(of(R, STAFF.hand).filter(r => play(r) && Math.abs(r.x - x) < 14 && Math.abs(r.y - feet + 7) < 4).length >= 4 && of(R, LAMPREY.rib).filter(play).length > 5, `${how}: held, with its guard (${i})`); }
      if (!e && !bites) aimed = Math.max(aimed, eel.length);
      if (e) {
        bites++; const h1 = (e.x - g.player.x) * face + 14.7, y0 = Math.min(...eel.map(r => r.y)), y1 = Math.max(...eel.map(r => r.y + 1));
        assert(Math.abs(tip - h1) < 3, `${how}: its mouth reaches as far as it bites (${tip} of ${h1})`); assert(y0 <= e.y - 4 && y1 >= e.y + 4 && y1 - y0 < 24, `${how}: and is as tall (${y0}-${y1} about ${e.y})`);
        if (first) { first = false; const pit = of(R, LAMPREY.pit).filter(r => play(r) && (r.x - x) * face > 34).length; assert(pit > 20, `${how}: it bites with its mouth open (${pit})`); }
        tipMax = Math.max(tipMax, tip);
      }
      if (i === 16) assert(of(R, LAMPREY.tooth, LAMPREY.gum).filter(r => play(r) && (r.x - x) * face > 34).length > 25, `${how}: it shuts to a ring of teeth`);
      if (i === 22) homeAt = eel.length > 100 ? tip : null;
      gone = eel.length === 0;
    }
    assert(aimed > 200 && bites >= 3 && gone, `${how}: levelled, it bites, and is put away (${aimed}, ${bites}, ${gone})`); assert(homeAt !== null && homeAt < tipMax - 2, `${how}: it is brought home whole (${homeAt} from ${tipMax})`);
  }
  // What it drank runs back to the Vessel, with a ring as the Ward is made whole. The groove is lit as far as it is
  // filled, its mouth only when full; and the hand shows it when no sword is seen.
  const drink = fed => {
    const g = armed("choir-landing", 460, 272); g.travel({ to: "choir-landing", door: 1 }); const foe = g.room.actors[0]; g.player.place(foe.x - 30, foe.feet); still(g, 2); g.player.b.facing = 1; g.player.soul = 50; g.player.hp = 1; g.player.fed = fed; g.player.fedAt = -99; foe.hp = 5000;
    let run = 0, ring = 0, groove = 0; g.step({ move: 0, command: "technique" });
    for (let i = 0; i < 40; i++) { g.player.invul = 4; g.step({ move: 0 }); const R = record(g), since = g.player.leech ? g.tick - g.player.leech : -99; if (since > -12 && since <= 0) run += of(R, GLUT_HOT).filter(r => r.z < 0.1393 && r.z > 0.139).length; if (since > 0 && since < 13) ring += of(R, GLUT, GLUT_HOT).filter(r => r.z === 0.1392).length; if (i === 7) groove = of(R, GLUT, GLUT_HOT).filter(play).length; }
    return { run, ring, groove, hp: g.player.hp };
  };
  const [full, some, none] = [9, 5, 0].map(drink); assert(full.run > 10 && full.ring > 100 && full.hp === 2 && some.hp === 1 && !some.run && !none.run && full.groove > some.groove + 10 && some.groove > 4 && none.groove === 0, `Lit as far as it is filled, and drinks when full: ${JSON.stringify([full, some, none])}`);
  {
    const g = armed("gullet-vault", 130, 312), sparks = () => of(record(g), GLUT, GLUT_HOT).filter(r => r.z >= 0.1391 && r.z <= 0.1392 && Math.hypot(r.x - g.player.x, r.y - g.player.feet + 8) < 20).length; still(g, 60); assert.equal(sparks(), 0, "Not full, the hand is dark");
    g.player.fed = FULL_GROOVE; g.player.fedAt = g.tick; still(g, 3); assert(sparks() >= 8, "The ninth blow lights a ring at the hand"); still(g, 24); for (let i = 0; i < 50; i++) { still(g, 1); assert(sparks() > 0, "and a glint stays there while it is full"); }
    g.step({ move: 0, command: "technique" }); still(g, 5); assert.equal(sparks(), 0, "The sword itself shows it when it is out"); still(g, 60); g.player.active = 0; still(g, 2); assert.equal(sparks(), 0, "Another weapon in hand shows nothing");
    g.player.active = 1; g.player.invul = 0; g.player.hurt(8, 200); for (let i = 0; i < 10; i++) { still(g, 1); const thrown = of(record(g), GLUT, GLUT_HOT).filter(r => r.z === 0.1392).length; if (i) assert(thrown > 5, `Struck, what it held is seen thrown out, the Vessel blinking or not (${thrown} at ${i})`); }
  }
  const { g } = campaign("undercroft", 590, 288, DOWN); still(g, 3);
  assert(of(record(g), GLUT).filter(r => r.z === 0.25).length >= chaliceCells.length, "The paid altar's chalice is lit");
  // The bridge's balustrade stops short of the altar.
  assert(!record(g).some(r => r.z === 0.21 && r.w > 8 && r.y > 270 && r.y < 287 && r.x < 582 && r.x + r.w > 545), "Nothing runs across the altar");
  return out;
}

// The Gluttony wing in one story run: Gluttony's altar, the Maw, the live fight, the claim, home.
export function run() {
  // The Wings paid for Wrath's arch: the route is walked without them.
  const { g, disk } = campaign("undercroft", 562, 288, { gates: ["wings", ...Array(6).fill(null)] });
  press(g, "up"); toMenu(g); pick(g, "Chalice of Gluttony"); toMenu(g); pick(g, "Impale the Chalice"); still(g, RITE.ticks + 2);
  const wing = mawRoute({ game: g }), h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  const saved = disk.load();
  assert(saved.kills.join() === "0,2" && saved.locks.join() === "0,2" && saved.gates[2] === "chalice" && !saved.deaths && saved.checkpoint.room === "ring", "All of it is saved");
  assert.equal(entries("records", g.player.state, g.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for the forge");
  return { checkpoints: wing.checkpoints.length, seconds: +(g.tick / 60).toFixed(1), fight: wing.duels.vorag };
}

export function gluttonyChecks() {
  altar();
  const claim = claims();
  confession(); forge();
  return { claim, drawn: { claim: drawnClaim(), sword: drawnSword() }, sword: greatsword() };
}
