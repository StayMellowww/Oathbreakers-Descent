// Milestone 4.9e proof, run by the verifier: Lust's altar, Ignis's claim, Perrin's Last Watch and the
// Cinder-Thorn Scythe, then all of it in one story run. The rules every wing shares are proved once on
// the Wrath wing (altar-routes.mjs, forge-routes.mjs); this proves the Lust wing uses them rightly, as
// envy-routes.mjs does for the Gardens.
import assert from "node:assert/strict";
import { CLAIM, LOCK_TICKS, RITE } from "../src/game/altar.js";
import { claimBeats, drawClaim } from "../src/game/altar-art.js";
import { hitsBox, rect as box } from "../src/engine/physics.js";
import { RELICS, WEAPONS } from "../src/game/armory.js";
import { SAINT } from "../src/game/confessions.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { FORGING, FORGED_LINE } from "../src/game/forge.js";
import { paintGreybox } from "../src/game/greybox-art.js";
import { ARENA, V } from "../src/game/ignis.js";
import { candlesLit, drawIgnis, ignisLights, lastWick } from "../src/game/ignis-art.js";
import { entries, owned } from "../src/game/inventory.js";
import { BURNS, LUST, LUST_HOT, SCYTHE, WICK_BODY, heartCells } from "../src/game/lust-art.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { Practice } from "../src/game/practice.js";
import { directedStrike } from "../src/game/weapons.js";
import { VESSEL_PALETTE } from "../src/game/vessel-rig.js";
import { caps } from "../src/game/progression.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { sanctumRoute } from "./sanctum-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
let heard = "";
function toMenu(g) { heard = ""; for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) { heard += ` ${g.talk.page ?? ""}`; press(g, "jump"); } heard += ` ${g.talk?.page ?? ""}`; assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };
const boss = g => g.room.actors.find(a => a.spec.boss);
const GATES = ["censer", null, null, null, null, null, "lantern"];
const DOWN = { gates: GATES, kills: [0, 6], locks: [0, 6] };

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
  const { g, disk, load } = campaign("east-walk", 476, 288);
  still(g, 3); press(g, "up");
  assert.equal(g.talk?.name, "The Lust Altar", "Up at Lust's barred arch asks its altar");
  assert.equal(g.room.id, "east-walk");
  g.talk.closed = true; still(g, 2);
  g.player.place(512, 288); still(g, 3); press(g, "up"); toMenu(g);
  assert.deepEqual(labels(g).slice(0, -1), RELICS.filter(r => r.id !== "censer").map(r => r.name), "The altar offers every Relic but the one already given");
  // Any Relic opens any arch: this one is paid with the Wings.
  pick(g, "Wings of Pride"); toMenu(g); pick(g, "Impale the Wings");
  assert(g.rite && disk.load().gates[6] === "wings" && disk.load().gates[0] === "censer", "Lust's gate is saved before the ritual is seen");
  still(g, RITE.ticks + 1);
  assert.equal(g.player.wornCount, 5, "Two Relics given");
  const r = load(); r.player.place(476, 288); still(r, 3); press(r, "up"); still(r, 40);
  assert.equal(r.room.id, "votive-aisle", "After a reload the paid arch opens");
  assert.equal(entries("relics", r.player.state, r.campaign).find(e => e.id === "wings").status, "Impaled · Lust arch");
  // Greed's altar, in the same room, is not paid by it.
  const other = load(); other.player.place(888, 152); still(other, 3); press(other, "up");
  assert.equal(other.talk?.name, "The Greed Altar"); toMenu(other);
  assert(labels(other).includes("Lantern of Lust"), "and still asks for its own");
  const { g: after } = campaign("east-walk", 512, 288, DOWN);
  still(after, 3); press(after, "up");
  let said = ""; for (let i = 0; i < 80 && after.talk && !after.talk.menu; i++) { said += ` ${after.talk.page}`; press(after, "jump"); }
  assert(said.includes("Ignis has fallen, and her lock"), `The paid altar speaks of her lock: ${said}`);
}

// Into the Heart-Forge and across it: the seal drops behind the Vessel and she turns from the great heart.
function wake(g) {
  g.travel({ to: "heart-forge", door: 1 });
  const a = boss(g);
  for (let i = 0; i < 900 && !(g.room.sealed && a.revealed && a.state !== "reveal"); i++) g.step({ move: g.player.x < V.reveal.trigger + 10 ? 1 : 0 });
  assert(g.room.sealed && a.revealed, "Crossing into the Heart-Forge seals it and turns her");
  return a;
}

// The claim wherever the last cut lands: the Vessel on the floor, on either ledge, running for the door,
// close beside her, and dying on the same tick; she at either wall, and struck down in the middle of a
// move. The win is saved at the claim's first frame and the Vessel always reaches the Door.
export function claims() {
  let cases = 0, latest = 0;
  const at = (x, feet, run = {}, { hp = null, her = null, state = null } = {}) => {
    const { g, disk, load } = campaign("pyre-altar", 916, 304, { gates: GATES });
    const a = wake(g);
    still(g, 10);
    g.player.place(x, feet); g.player.invul = 90;
    if (hp !== null) g.player.hp = hp;
    if (her !== null) a.b.x = her - a.b.w / 2;
    if (state) { a.state = state; a.timer = 2; a.aim = { x, feet, ledge: null }; a.fires = [{ x0: x - 20, x1: x + 20, feet: ARENA.floor, left: 80 }]; }
    a.hp = 0; g.step(run);
    assert(a.state === "defeated" || g.claim, "She falls");
    let ticks = 0;
    while (!g.claim && ticks < 400) { g.step(run); ticks++; }
    assert(g.claim?.wing === 6 && ticks <= CLAIM.delay, "The claim begins, at the latest once her line has shown");
    const saved = disk.load();
    assert(saved.kills.includes(6) && saved.checkpoint.room === "door-hall" && !saved.locks.includes(6), "The victory is saved as the claim begins");
    const stood = g.player.x;
    let left = null;
    for (let i = 0; i < CLAIM.ticks + 120 && g.room.id !== "door-hall"; i++) {
      g.step({ move: 1 });
      if (g.room.id !== "heart-forge") continue;
      assert.equal(g.player.x, stood, "Held still through the claim");
      // The last wick leaves her hands only once every candle on her head is out.
      if (left === null && g.claim && g.claim.age >= claimBeats(g.claim, a).link[0]) { left = g.claim.age; assert.equal(candlesLit(a), 0, "Her candles are out before the last wick leaves her"); }
    }
    assert(left !== null && left <= CLAIM.ticks - 60, `Her Remembrance has time to rise and come down (from ${left})`);
    latest = Math.max(latest, left);
    assert(a.drained === 1 && a.cold && !a.fires.length && !a.note, "Her Lust is drawn out of her, and nothing of hers still burns");
    const last = lastWick(a); assert(last.x > ARENA.left && last.x < ARENA.right, "The last wick was held inside the hall");
    still(g, 60);
    assert(g.room.id === "door-hall" && g.player.x === DOOR_WATCH.x && g.lockBreak?.wing === 6, "Then the Great Door, where her lock breaks");
    const r = load(); still(r, LOCK_TICKS + 3);
    assert.deepEqual(disk.load().locks, [0, 6], "A reload during the claim resumes there, and the lock breaks once");
    cases++;
    return ticks;
  };
  const delay = at(300, ARENA.floor);
  assert.equal(delay, CLAIM.delay);
  for (const l of ARENA.ledges) at((l.x0 + l.x1) / 2, l.feet);
  assert(at(60, ARENA.floor, { move: -1 }) < CLAIM.delay, "Running for the door begins the claim at once");
  assert.equal(at(300, ARENA.floor, {}, { hp: 0 }), 0, "Falling with her still wins");
  at(60, ARENA.floor, {}, { her: 46 }); at(580, ARENA.floor, {}, { her: 594, hp: 0 }); at(330, ARENA.floor, {}, { her: 320 });
  for (const state of ["light", "burst", "hush", "weep", "cry", "open"]) at(240, ARENA.floor, {}, { her: 400, state });
  // R, or the Reset button, in the moment before the claim: the win is still kept, in the story and in practice.
  for (const practice of [false, true]) {
    const g = practice ? new Practice(() => {}, "pyre-altar") : campaign("pyre-altar", 916, 304, { gates: GATES }).g;
    wake(g);
    boss(g).hp = 0; still(g, 40); assert(g.unclaimed, "She kneels unclaimed"); g.reset();
    assert(g.claim?.wing === 6 && g.keepersDown.includes(6), `R cannot lose the win (${practice ? "practice" : "story"})`);
    still(g, CLAIM.ticks + LOCK_TICKS + 120);
    assert(g.locksBroken.includes(6) && g.room.id === "door-hall", "and the lock breaks after it");
    cases++;
  }
  // She stays spent: cold, harmless, never sealing the hall or claimed again, and no noise wakes her.
  const { g } = campaign("pyre-altar", 916, 304, DOWN);
  g.travel({ to: "heart-forge", door: 1 });
  const hp = g.player.hp;
  for (let i = 0; i < 600; i++) g.step({ move: 1, command: i % 60 === 5 ? "attack" : null });
  assert(boss(g).spent && boss(g).cold && !g.claim && !g.room.sealed && g.player.hp === hp && g.player.x > 500, "She kneels spent; nothing seals, hurts or blocks");
  return { delay, cases, latest };
}

// Perrin's Last Watch, behind the saint at the raised end of the Votive Niche: walked to at zero Relics,
// saved as it is found, and presented to Roland.
export function confession() {
  const { g, disk } = campaign("votive-niche", 196, 288, { gates: RELICS.map(r => r.id) });
  still(g, 3);
  for (let i = 0; i < 400 && Math.abs(g.player.x - 490) > 2; i++) g.step({ move: Math.sign(490 - g.player.x) });
  still(g, 10);
  press(g, "up");
  assert(!g.player.wornCount && g.saintOpen && disk.load().pages.join() === "6", "Perrin's Last Watch is saved as it is found");
  still(g, SAINT.draw + 1);
  assert.equal(g.talk?.page, CONFESSIONS[6].text);
  const { g: r, disk: d2 } = campaign("choir-gallery", 862, 288, { pages: [0, 6], presented: [0] });
  still(r, 3); press(r, "up"); toMenu(r); pick(r, "Present Perrin's Last Watch");
  assert.equal(r.talk.page, ROLAND_CONFESSION_RESPONSES[6]); assert.deepEqual(d2.load().presented, [0, 6]);
}

export function forge() {
  const open = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };
  {
    const { g, disk } = campaign("west-walk", 574, 296, DOWN);
    open(g);
    assert(labels(g).includes("Malakor's Fifth Link") && labels(g).includes("Ignis's Wick End"), `Both are offered: ${labels(g)}`);
    pick(g, "Ignis's"); toMenu(g);
    assert(heard.includes("Remembrance, the Wick End"), heard);
    pick(g, "Forge the"); toMenu(g);
    assert(heard.includes("from the Wick End"), heard);
    pick(g, "Forge ");
    assert.deepEqual(disk.load().spent, { 6: "weapon" }, "Only the Wick End is spent, before the forging is seen");
    still(g, FORGING.ticks + 1);
    assert.equal(g.talk?.page, FORGED_LINE.weapon(6));
    assert(g.talk.page.includes("Cinder-Thorn Scythe, out of the Wick End"), g.talk.page);
  }
  assert(FORGED_LINE.ember(6).startsWith("There. The Wick End is in you now"), FORGED_LINE.ember(6));
  const { g, disk } = campaign("west-walk", 574, 296, { ...DOWN, spent: { 0: "weapon", 6: "ember" } });
  assert(!owned(g.player.state, 7) && caps(disk.load()).soul > caps({ ...disk.load(), spent: { 0: "weapon" } }).soul, "Burned for an Ember, it adds Soul and no scythe");
}

const armed = (room, x, feet, face = 1) => { const { g } = campaign(room, x, feet, { ...DOWN, spent: { 6: "weapon" }, slots: [0, 7], active: 1 }); still(g, 4); g.player.b.facing = face; g.player.soul = 50; return g; };

// The Scythe in the hand: one sweep lands once, before the Vessel, behind its shoulder and over its head;
// its ring of fire burns three times where it was lit, never in its bare middle, never after.
export function scythe() {
  assert.equal(WEAPONS[7].name, "Cinder-Thorn Scythe");
  const ready = face => {
    const g = armed("choir-landing", 460, 272, face);
    g.travel({ to: "choir-landing", door: 1 });
    const foe = g.room.actors[0];
    g.player.place(foe.x - 30, foe.feet); g.player.b.facing = face; g.player.soul = 50; still(g, 2); g.player.b.facing = face; foe.hp = foe.lastHp = 500;
    return { g, foe };
  };
  // dx, dy: the foe's middle and feet from the Vessel, held there for the whole of it.
  const play = (command, dx, dy = 0, { face = 1, up = false, w = null, h = null } = {}) => {
    const { g, foe } = ready(face), hits = [], from = g.player.x, feet = g.player.feet;
    if (w) foe.b.w = w; if (h) { foe.b.h = h; Object.defineProperty(foe, "box", { get: () => box(foe.b.x, foe.b.y, foe.b.w, foe.b.h) }); }
    let last = foe.hp, lit = null;
    g.step({ move: 0, up, command });
    for (let i = 0; i < 70; i++) {
      foe.b.x = from + dx - foe.b.w / 2; foe.b.y = feet - dy - foe.b.h; foe.b.vx = foe.b.vy = 0; g.player.invul = 5;
      g.step({ move: 0, up });
      const ring = g.player.effects.find(e => e.kind === "fireRing"); if (ring && lit === null) lit = g.tick - ring.age;
      if (foe.hp < last) hits.push([last - foe.hp, lit === null ? null : g.tick - lit]); last = foe.hp;
    }
    return hits;
  };
  for (const face of [1, -1]) {
    assert.equal(play("attack", 26 * face, 0, { face }).length, 1, `Facing ${face}, a sweep lands once`);
    assert.equal(play("attack", 60 * face, 0, { face }).length, 0, "and not past its reach");
    assert.equal(play("attack", -34 * face, 0, { face }).length, 0, "nor behind it");
  }
  assert.equal(play("attack", 0, 26, { up: true }).length, 1, "Upward it strikes overhead");
  // Its arc in fixed angles: from behind the shoulder (-110) to low in front (70), and in to 6 px from the hand.
  const small = { w: 4, h: 4 }, polar = deg => [35 * Math.cos(deg * Math.PI / 180), 6 - 35 * Math.sin(deg * Math.PI / 180)];
  for (const face of [1, -1]) {
    for (const deg of [-104, -60, 0, 62]) { const [dx, dy] = polar(deg); assert.equal(play("attack", dx * face, dy, { face, ...small }).length, 1, `Facing ${face}, the sweep takes a small foe at ${deg}`); }
    for (const deg of [-135, 95]) { const [dx, dy] = polar(deg); assert.equal(play("attack", dx * face, dy, { face, ...small }).length, 0, `Facing ${face}, and misses one at ${deg}`); }
    assert.equal(play("attack", 12 * face, 0, { face, w: 8, h: 16 }).length, 1, "and one close in");
  }
  const at = 24;   // how far before the Vessel the ring is lit
  assert.equal(play("technique", at, 0, { w: 8, h: 8 }).length, 0, "Nothing in the ring's bare middle is burned");
  assert.equal(play("technique", at + 10, 0, { w: 4, h: 8 }).length, 3, "One just outside it is");
  const cut = play("attack", 26)[0][0], burns = play("technique", 44);
  assert.deepEqual(burns.map(b => b[1]), BURNS, "The ring burns three times, on its own ticks, and never after");
  assert.equal(cut, 25, "The sweep's blow"); assert(burns.every(b => b[0] === 7), `Each burn's: ${burns}`);
  assert.equal(play("technique", -44, 0, { face: -1 }).length, 3, "To the left as to the right");
  assert.equal(play("technique", 24, 0, { w: 8 }).filter(() => true).length > 0, true, "A foe standing in it is struck by the fire over it");
  assert.equal(play("technique", 74).length, 0, "Nothing past the ring is struck");
  // Off the floor, with none near enough below, it withers: no fire, no harm, and the Soul it cost is spent as before.
  const g = armed("heart-forge", 300, 200); g.player.b.grounded = false; g.player.soul = 50;
  let fire = false, withered = false; g.step({ move: 0, command: "technique" });
  for (let i = 0; i < 20; i++) { g.player.b.y = 160; g.player.b.vy = 0; g.player.b.grounded = false; g.step({ move: 0 }); fire ||= g.player.effects.some(e => e.kind === "fireRing"); withered ||= g.player.effects.some(e => e.kind === "wither"); }
  assert(withered && !fire, "High over the floor it lights nothing");
  // The flames left to see after the third burn never hold up the next ring.
  const h = armed("heart-forge", 300, 312); h.player.soul = 90; let rings = 0, seen = null;
  for (let i = 0; i < 50; i++) { h.step({ move: 0, command: "technique" }); const e = h.player.effects.findLast(e => e.kind === "fireRing"); if (e && e !== seen) { seen = e; rings++; } }
  assert(rings >= 2, `A second ring can be lit inside 50 ticks (${rings})`);
  return { cut, burn: burns[0][0], burns: burns.length };
}

// What is drawn, read off a recording batch: every claim rect finite; the red thread joining her and the
// Vessel; the wick starting in her hands, in front of her, and her hands empty after; her robe gone to
// ash; the wick and the scythe at the anvil; the scythe reaching as far as it hits at every facing; and
// the ring of fire filling the ring it hurts in.
export function drawn() {
  // In the room's own coordinates, wherever the camera stands.
  const record = g => { const out = [], cx = Math.round(g.camera.x); paintGreybox({ layer() {}, rect(x, y, w, h, c, m) { out.push({ x: x + cx, y, w, h, c, z: m?.z, e: m?.e ?? 0 }); } }, g, 640, 360); return out; };
  const same = (c, d) => c === d || c.length === d.length && c.every((v, i) => v === d[i]), of = (R, ...cs) => R.filter(r => cs.some(c => same(r.c, c)));
  const out = {}; let alive = 0;
  // How red her robe is: the mean of what she is drawn with below the shoulders.
  const red = a => { let sum = 0, n = 0; drawIgnis((x, y, w, h, c, m) => { if (m.z === 0.15) { sum += (c[0] - (c[1] + c[2]) / 2) * w * h; n += w * h; } }, a, 0); return sum / n; };
  for (const [name, x, her, hp] of [["far", 200, 420, null], ["near", 384, 420, null], ["left", 560, 300, null], ["at once", 200, 420, 0]]) {
    const { g } = campaign("pyre-altar", 916, 304, { gates: GATES }), a = wake(g);
    g.player.place(x, ARENA.floor); g.player.invul = 90; a.b.x = her - a.b.w / 2; a.face = Math.sign(x - her);
    if (hp !== null) g.player.hp = hp;
    a.hp = 0; g.step({});
    for (let i = 0; i < 400 && !g.claim; i++) g.step({});
    const before = red(a); alive = before; const hands = lastWick(a); let thread = 0, span = 0, started = false, lifted = false, small = 0, grown = 0;
    const held = () => { let n = 0; drawIgnis((x, y, w, h, c, m) => { if (m.z === 0.1445) n++; }, a, g.tick); return n; };
    assert(held() > 0, `${name}: she holds the last wick as the claim begins`);
    for (let i = 0; i < CLAIM.ticks - 2 && g.claim; i++) {
      drawClaim((...r) => assert(r.slice(0, 4).every(Number.isFinite), `${name}: a claim rect is not finite at ${g.claim.age}`), g);
      const link = claimBeats(g.claim, a).link[0];
      if (g.claim.age % 4 === 0 || g.claim.age === link) {
        const R = record(g), T = of(R, LUST, LUST_HOT).filter(r => r.z === 0.14), between = T.filter(r => r.x > Math.min(x, her) + 12 && r.x + r.w < Math.max(x, her) - 12);
        thread = Math.max(thread, between.reduce((n, r) => n + r.w, 0));
        { const low = T.find(r => r.y + r.h > ARENA.floor && Math.abs(r.x - x) > 9); assert(!low, `${name}: no thread runs through the floor (${JSON.stringify(low)} at ${g.claim.age})`); }
        grown = Math.max(grown, of(R, WICK_BODY).filter(r => r.z === 0.139).length); if (g.claim.age === link) small = grown;
        if (T.length) span = Math.max(span, Math.max(...T.map(r => r.x + r.w)) - Math.min(...T.map(r => r.x)));
        if (!started && g.claim.age >= link) {
          const at = of(R, WICK_BODY).filter(r => r.z === 0.139); started = true;
          assert(at.length > 2 && at.every(r => Math.abs(r.x - hands.x) < 8 && Math.abs(r.y - hands.y) < 14), `${name}: the wick starts in her hands`);
          const robe = R.findLastIndex(r => r.z === 0.15 && Math.abs(r.x - a.x) < 30 && r.y > a.feet - 40 && r.y < a.feet), stub = R.findIndex(r => same(r.c, WICK_BODY) && r.z === 0.139);
          assert(stub > R.findIndex(r => r.z === 0.15) && robe > 0, `${name}: the wick is painted in front of her`);
          assert.equal(held(), 0, `${name}: and is no longer in her hands`);
        }
        lifted ||= of(R, WICK_BODY).some(r => r.z === 0.139 && r.y < a.feet - 56);
      }
      g.step({});
    }
    assert(small < grown / 2, `${name}: the wick grows as it leaves her hands (${small} to ${grown})`);
    assert(started && lifted, `${name}: the Wick End leaves her and rises`);
    assert(thread > Math.min(40, Math.abs(x - her) - 24) && span > Math.abs(x - her) * 0.8, `${name}: the thread joins her and the Vessel (${thread}, ${span})`);
    const hand = ignisLights(a).filter(l => Math.abs(l.x - hands.x) < 16 && l.y > 280 && l.color[0] > l.color[2]);
    assert(!hand.some(l => l.intensity > 0.05), `${name}: and its light is gone from her`);
    a.spent = true; assert(red(a) / before < 0.3 && held() === 0, `${name}: spent, she is still ash and her hands empty`); a.spent = false;
    const left = red(a) / before; assert(left < 0.3, `${name}: her robe goes to ash (${left.toFixed(2)})`);
    out[name] = { thread, span, red: +left.toFixed(2) };
  }
  {
    // Come back to later, from the save: still ash, her hands empty and unlit.
    const { g } = campaign("pyre-altar", 916, 304, DOWN); g.travel({ to: "heart-forge", door: 1 }); still(g, 5); const a = boss(g); let wick = 0;
    drawIgnis((x, y, w, h, c, m) => { if (m.z === 0.1445 || m.z === 0.144) wick++; }, a, g.tick);
    assert(a.spent && red(a) < alive * 0.3 && !wick && !ignisLights(a).some(l => Math.abs(l.x - a.x) < 20 && l.y > 280 && l.color[0] > l.color[2]), `Spent, she is ash and holds no light (${red(a)}, ${wick})`);
  }
  {
    const { g } = campaign("west-walk", 574, 296, DOWN);
    still(g, 3); assert(g.forge(6, "weapon"), "The forge takes it"); still(g, 20);
    assert(of(record(g), WICK_BODY).length > 20, "The wick is carried to the anvil");
    still(g, FORGING.rise + 10);
    const R = record(g); assert(of(R, SCYTHE.woodLit).length > 20 && of(R, SCYTHE.edge).length > 10 && of(R, SCYTHE.thorn).length > 4, "The scythe rises off the anvil");
  }
  // The blade in each sweep: its far edge on the reach it hits at, on the side it hits, and the eye never covered.
  const reach = WEAPONS[7].range, wind = WEAPONS[7].frames[0];
  for (const [name, face, up] of [["right", 1, false], ["left", -1, false], ["up", 1, true], ["up left", -1, true]]) {
    const g = armed("heart-forge", 250, 312, face), x = g.player.x, feet = g.player.feet; let far = 0, over = 0, behind = 0;
    g.step({ move: 0, up, command: "attack" });
    for (let i = 1; i < wind + 8; i++) {
      g.step({ move: 0, up });
      const R = record(g), frame = i - wind;
      if (frame >= 1 && frame <= WEAPONS[7].frames[1]) {
        // Tick by tick the blade is where the blow is (on the floor it lies still while the blow ends), its haft is drawn, and neither covers the eye.
        const cells = of(R, SCYTHE.ironLit, SCYTHE.iron, SCYTHE.edge).filter(r => r.z === undefined || r.z === 0), blow = directedStrike(7, frame, x, feet - 8, face, up);
        if (up || frame < 5) assert(cells.filter(r => hitsBox(blow, box(r.x, r.y, 1, 1))).length > 8, `${name}: the blade is in its blow on tick ${frame}`);
        assert(of(R, SCYTHE.woodLit).length > 12, `${name}: its haft is drawn on tick ${frame}`);
        assert(!of(R, SCYTHE.woodLit, SCYTHE.wood, SCYTHE.thorn).some(r => { const u = (r.x + 0.5 - x) * face, v = r.y - feet; return u > 2 && u < 6 && v > -11 && v < -7; }), `${name}: the eye is never covered`);
      }
      const blade = of(R, SCYTHE.ironLit, SCYTHE.iron).filter(r => r.z === undefined || r.z === 0); if (!blade.length) continue;
      for (const r of blade) { const d = Math.hypot(r.x + 0.5 - x, r.y + 0.5 - (feet - 8)); assert(d <= reach + 2 && r.y < feet, `${name}: the blade is drawn ${d.toFixed(1)} out, past its reach of ${reach}`); far = Math.max(far, up ? feet - 8 - r.y : (r.x - x) * face); over = Math.max(over, feet - 8 - r.y); behind = Math.max(behind, (x - r.x) * face); }
    }
    assert(far > reach - 4, `${name}: the blade comes out to ${far.toFixed(1)} of ${reach}`); assert(over > reach - 6, `${name}: and passes overhead`); assert(up ? behind > reach - 6 : behind < reach / 2, `${name}: it is swung the way it strikes (${behind.toFixed(1)} behind)`);
    out[name] = +far.toFixed(1);
  }
  {
    // The blade laid on the floor sheds sparks while its blow ends, and the cut burns behind it.
    const g = armed("heart-forge", 250, 312), seen = []; g.step({ move: 0, command: "attack" });
    for (let i = 1; i <= wind + WEAPONS[7].frames[1]; i++) { g.step({ move: 0 }); const R = record(g); if (i === wind + 4) assert(of(R, [0.88, 0.34, 0.14]).length > 8, "The cut burns behind the blade"); if (i > wind + 5) seen.push(of(R, [0.58, 0.38, 0.93]).filter(r => r.y >= 307 && r.y < 312 && r.x > 264 && r.x < 292).map(r => `${r.x},${r.y}`).join()); }
    assert(seen.length && seen.every(Boolean) && new Set(seen).size === seen.length, "Sparks run off the resting blade");
  }
  {
    // The ritual's beam stops under the platform over the altar.
    const { g } = campaign("east-walk", 512, 288); g.player.place(512, 288); still(g, 3); press(g, "up"); toMenu(g); pick(g, "Lantern of Lust"); toMenu(g); pick(g, "Impale the Lantern");
    while (g.rite && g.rite.age < RITE.drive + 3) still(g, 1);
    const over = g.room.map.shelves.filter(s => s.x < 512 && s.x + s.w > 512 && s.y < 240), under = Math.max(...over.map(s => s.y)) + 8, beam = record(g).filter(r => r.z === 0.14 && r.h === 4 && Math.abs(r.x - 512) < 6);
    assert(over.length && beam.length > 20 && beam.every(r => r.y >= under), `The beam stops under the platform at ${under} (${Math.min(...beam.map(r => r.y))})`);
  }
  // The ring: on each burn it fills out to the ring it hurts in, all of it over the floor; between burns it lies low; it is gone by 38.
  const g = armed("heart-forge", 250, 312), tall = {}, flames = {};
  g.step({ move: 0, command: "technique" });
  for (let i = 0; i < 60; i++) {
    g.step({ move: 0 });
    const e = g.player.effects.find(e => e.kind === "fireRing") ?? g.player.effects.find(e => e.kind === "cinders"); if (!e) { if (Object.keys(tall).length) break; continue; }
    const all = record(g), fire = r => r.z >= 0.1404 && r.z <= 0.141 && Math.abs(r.x - e.x) < 60 && r.y > 240, body = all.findIndex(r => (r.z === undefined || r.z === 0) && Math.abs(r.x - g.player.x) < 8 && Object.values(VESSEL_PALETTE).some(c => same(r.c, c)));
    assert(body > 0 && all.findLastIndex(fire) < body, `The fire is painted behind the Vessel (${all.findLastIndex(fire)}, ${body})`);
    const R = all.filter(r => r.z >= 0.1404 && r.z <= 0.141 && Math.abs(r.x - e.x) < 60 && r.y > 240); if (!R.length) { tall[e.age] = 0; continue; }
    const left = Math.min(...R.map(r => r.x)), right = Math.max(...R.map(r => r.x + r.w)), top = Math.min(...R.map(r => r.y)); tall[e.age] = Math.round(e.y - top); flames[e.age] = R.length;
    assert(R.every(r => r.y + r.h <= 312), "The fire stands on the floor");
    assert(e.x - left <= e.r + 2 && right - e.x <= e.r + 2 && e.y - top <= e.r + 2, `The fire is drawn no wider than it hurts at ${e.age}`);
    if (BURNS.includes(e.age)) assert(e.x - left > e.r - 3 && right - e.x > e.r - 3 && e.y - top > e.r - 4, `On its burn the fire fills its ring (${e.age}: ${e.y - top} of ${e.r})`);
  }
  assert(BURNS.every(b => tall[b] > 2 * Math.max(...[6, 7, 8, 9, 10, 11, 12, 18, 19, 20, 21, 22, 23, 24, 30, 31].map(k => tall[k]))), `It flares on its three burns and lies low between: ${JSON.stringify(tall)}`);
  assert([1, 2, 3].every(k => BURNS.every(b => tall[b + k] > 15)), `Each burn is seen for four ticks, the third as well: ${JSON.stringify(tall)}`);
  assert([30, 32, 34].every(k => flames[k] > 4), `The last flames are seen dying: ${JSON.stringify(flames)}`);
  assert(!g.player.effects.length, "and burns out");
  let steps = 0;
  // It stands only on floor: past a ledge's end its foot does not burn on air, and nothing burns inside a wall.
  // Nor in a low ceiling over it.
  for (const [room, x, feet, face] of [["heart-forge", 60, ARENA.ledges[0].feet, 1], ["heart-forge", 600, 312, 1], ["hoard-chamber", 76, 312, 1], ["candle-tiers", 388, 208, -1]]) {
    const g = armed(room, x, feet, face); g.player.place(x, feet); still(g, 2); g.player.b.facing = face; g.player.soul = 50; g.step({ move: 0, command: "technique" }); let seen = 0;
    for (let i = 0; i < 45; i++) {
      g.step({ move: 0 }); const R = record(g).filter(r => [0.141, 0.1408, 0.1406, 0.1404].includes(r.z) && Math.abs(r.x - x) < 70); seen += R.length;
      const ring = g.player.effects.find(e => e.ground), base = ring ? Math.round(ring.y + 16 / 3) : feet;
      for (const r of R) {
        assert(![...g.room.map.query(r.x + 0.5, r.y + 0.5, 0, 0)].length, `A flame is inside the wall at ${r.x}, ${r.y}`);
        if (r.y + r.h > base - 2) assert(g.room.map.floorBelow(r.x + 0.5, base - 4, 14) < base + 9, `A flame stands on air at ${r.x}, ${r.y}`);
      }
    }
    assert(seen > 100, "It burns there all the same");
  }
  // Up a stair and down it, it burns on every step its ring reaches, and nothing burns inside the steps.
  for (const [room, x0, x1] of [["west-walk", 660, 840], ["votive-niche", 330, 420], ["candle-tiers", 140, 260], ["candle-tiers-foot", 172, 356]]) for (const face of [1, -1]) for (let x = x0; x <= x1; x += 9) {
    const g = armed(room, x, 100, face); g.player.place(x, g.room.map.floorBelow(x, 150, 200)); still(g, 30); g.player.b.facing = face; g.player.soul = 50;
    g.step({ move: 0, command: "technique" }); let e = null;
    for (let i = 0; i < 30 && e?.age !== 1; i++) { g.step({ move: 0 }); e = g.player.effects.find(e => e.kind === "fireRing"); }
    if (!e) continue;
    const R = record(g).filter(r => [0.141, 0.1408, 0.1406, 0.1404].includes(r.z) && Math.abs(r.x - e.x) < 40 && Math.abs(r.y - e.y) < 60), mid = Math.round(e.x);
    let want = 0, lit = 0;
    for (let d = -22; d <= 22; d++) {
      if (Math.abs(d) < 13) continue; // Its surface read from the map itself: the first solid going down from the ring's top.
      let s = Math.floor(e.y - e.r); const solid = y => [...g.room.map.query(mid + d + 0.5, y + 0.5, 0, 0)].length > 0; if (solid(s)) continue; while (s < e.y + 14 && !solid(s)) s++;
      if (s >= e.y + 14 || Math.hypot(d, e.y - (s - 3)) > e.r - 3) continue;
      want++; if (R.some(r => r.x <= mid + d && r.x + r.w > mid + d && r.y >= s - 24 && r.y < s)) lit++;
    }
    assert(lit >= want * 0.85, `${room} at ${x}, facing ${face}: the fire is seen where it burns (${lit} of ${want} columns)`); steps += want > 6;
    assert(!R.some(r => [...g.room.map.query(r.x + 0.5, r.y + 0.5, 0, 0)].length), `${room} at ${x}: no flame is inside a step`);
  }
  assert(steps > 40, `It was lit on the stairs (${steps})`);
  { const g = armed("heart-forge", 300, 200); let n = 0; g.step({ move: 0, command: "technique" }); for (let i = 0; i < 20; i++) { g.player.b.y = 160; g.player.b.vy = 0; g.player.b.grounded = false; g.step({ move: 0 }); if (g.player.effects.some(e => e.kind === "wither")) n = Math.max(n, record(g).filter(r => r.z === 0.141).length); } assert(n >= 6, `The withered pinch is drawn (${n})`); }
  {
    const { g } = campaign("east-walk", 540, 288, DOWN); still(g, 3);
    assert(of(record(g), LUST).filter(r => r.z === 0.25).length >= heartCells.length, "The paid altar's heart is lit");
  }
  // Every other Keeper's claim is still painted.
  for (const room of ROOM_IDS.filter(id => buildRoom(id).actorSpecs?.some(a => ["malakor", "aurelia", "midas", "obediah", "syrinx"].includes(a.kind)))) {
    const g = new Practice(() => {}, room), b = boss(g); if (!b) continue;
    b.hp = 0; g.step({ move: 0 }); if (!g.claim) g.beginClaim(b);
    still(g, 100); const on = record(g).length, c = g.claim; assert(c, `${room}: claimed`); g.claim = null; const off = record(g).length; g.claim = c;
    assert(on - off > 20, `${room}: its claim is painted (${on - off})`);
    (out.others ??= {})[b.kind] = on - off;
  }
  assert.equal(Object.keys(out.others).length, 5, "All five other Keepers");
  return out;
}

// No weapon's attack or technique, forward or up, near or far, stops the game where a shield is raised: a
// technique has ticks on which it strikes nothing. And upward, every weapon strikes to the left as it does to the right.
export function shields() {
  let cases = 0;
  for (const [room, kind] of [["counting-hall", "bailiff"], ["pale-terrace", "glass-sentry"]]) for (const id of WEAPONS.map((_, i) => i)) for (const near of [true, false]) {
    const { g } = campaign(room, 0, 0, { gates: RELICS.map(r => r.id), spent: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(n => [n, "weapon"])), kills: [0, 1, 2, 3, 4, 5, 6], locks: [0, 1, 2, 3, 4, 5, 6], slots: id ? [0, id] : [0, null], active: id ? 1 : 0 });
    g.travel({ to: room, door: 1 }); still(g, 3); let foe = g.room.actors.find(a => a.kind === kind), up = false, shut = 0;
    for (let i = 0; i < 360; i++) {
      if (near) { g.player.place(foe.x + foe.face * 30, foe.feet); g.player.b.facing = -foe.face; }
      g.player.invul = 5; g.player.soul = 60; foe.hp = foe.maxHp ?? foe.hp; if (foe.shielded) shut++;
      if (i % 90 === 0) up = !up;
      g.step({ move: 0, up, command: i % 30 ? null : i % 60 ? "attack" : "technique" });
    }
    assert(shut > 60, `${room}: the shield is up (${shut})`); cases++;
  }
  for (const w of WEAPONS) for (let f = 1; f <= w.frames[1]; f++) {
    const id = WEAPONS.indexOf(w), hits = (face, dx, dy) => { const s = directedStrike(id, f, 0, 0, face, true); return Boolean(s) && hitsBox(s, box(dx - 2, dy - 2, 4, 4)); };
    for (let dx = -48; dx <= 48; dx += 6) for (let dy = -48; dy <= 24; dy += 6) assert.equal(hits(-1, -dx, dy), hits(1, dx, dy), `${w.name}: upward it strikes to the left as to the right (tick ${f}, ${dx}, ${dy})`);
  }
  return cases;
}

// The Lust wing in one story run: Lust's altar, the Sanctum, the live fight, the claim, home.
export function run() {
  const { g, disk } = campaign("east-walk", 512, 288);
  press(g, "up"); toMenu(g); pick(g, "Lantern of Lust"); toMenu(g); pick(g, "Impale the Lantern"); still(g, RITE.ticks + 2);
  const wing = sanctumRoute({ game: g }), h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  const saved = disk.load();
  assert(saved.kills.join() === "0,6" && saved.locks.join() === "0,6" && saved.gates[6] === "lantern" && !saved.deaths && saved.checkpoint.room === "ring", "All of it is saved");
  assert.equal(entries("records", g.player.state, g.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for the forge");
  return { checkpoints: wing.checkpoints.length, seconds: +(g.tick / 60).toFixed(1), fight: wing.duels.ignis };
}

export function lustChecks() {
  altar();
  const claim = claims();
  confession(); forge();
  return { claim, drawn: drawn(), scythe: scythe(), shields: shields(), run: run() };
}
