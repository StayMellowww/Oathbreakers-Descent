// Milestone 3.8 proof, run by the verifier: Cassian's forge (both choices, each persisted), the
// Armory equip (persisted, then swung), Yseld's Tally found behind the saint's face (saved as it is
// found, read in the inventory) and presented to Roland (persisted). Story Vessels saved to a memory
// store, so each reload reads exactly what was written.
import assert from "node:assert/strict";
import { FORGING } from "../src/game/forge.js";
import { SAINT } from "../src/game/confessions.js";
import { Inventory, entries, owned } from "../src/game/inventory.js";
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES, ROLAND_COUNTERSIGN, ROLAND_REDEEMED_LINE } from "../src/game/narrative.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";

const story = (record, disk) => new Practice(() => {}, "ring", { campaign: record, persist: r => disk.write(r) });
const still = (g, n, extra = {}) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...extra }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const labels = g => g.talk.topics.map(t => t[0]);
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${labels(g).join(", ")})`); g.talk.pick = i; still(g, 2); };

// A story Vessel with Malakor fallen, standing at `room` (x, feet).
function campaign(room, x, feet, more = {}) {
  const disk = new Saves(memoryStore()), record = newCampaign();
  Object.assign(record, { gates: ["censer", null, null, null, null, null, null], kills: [0], locks: [0], ...more });
  record.checkpoint = { room, x, feet };
  disk.write(record);
  return { disk, g: story(disk.load(), disk) };
}
const atCassian = () => campaign("west-walk", 574, 296);
const openForge = g => { still(g, 3); press(g, "up"); toMenu(g); pick(g, "Open the forge"); toMenu(g); };

export function forgeChecks() {
  const out = {};

  // No Remembrance, no forge: the topic waits for a fallen Keeper.
  {
    const disk = new Saves(memoryStore()), record = newCampaign();
    record.checkpoint = { room: "west-walk", x: 574, feet: 296 };
    disk.write(record);
    const g = story(disk.load(), disk);
    still(g, 3); press(g, "up"); toMenu(g);
    assert(!labels(g).includes("Open the forge"), "Before a Keeper falls Cassian offers no forge");
  }

  // The weapon: the safe answers first, nothing spent until the second confirmation, then saved
  // before the forging is seen; the Vessel held still through it; Cassian's word after.
  {
    const { g, disk } = atCassian();
    openForge(g);
    assert.equal(labels(g)[g.talk.choice], "Keep it for now", "The forge starts on keeping the Remembrance");
    assert(labels(g).some(l => l.startsWith("Forge the")) && labels(g).includes("Burn it for an Ember"), "Both uses are offered");
    pick(g, "Forge the"); toMenu(g);
    assert.equal(labels(g)[g.talk.choice], "Keep the Remembrance", "The confirmation starts on keeping it");
    assert(g.talk.last.includes("spent for good"), "The confirmation says it is spent for good");
    assert.deepEqual(disk.load().spent, {}, "Nothing is spent before the confirmation");
    press(g, "jump"); toMenu(g);
    assert(labels(g).includes("Keep it for now"), "Keeping it goes back to the choice");
    pick(g, "Forge the"); toMenu(g); pick(g, "Forge it");
    assert(!g.talk && g.forging, "Confirming closes the talk and begins the forging");
    assert.equal(disk.load().spent[0], "weapon", "The choice is saved before the forging is seen");
    const x = g.player.x;
    for (let i = 0; i < FORGING.ticks - 2; i++) g.step({ move: 1, jump: i % 2 === 0, command: i % 7 ? null : "attack" });
    assert(g.forging && g.player.x === x, "Nothing moves the Vessel during the forging");
    still(g, 3);
    assert(!g.forging && g.talk?.page?.includes("Chain-Whip"), `The forging lasts ${FORGING.ticks} ticks, then Cassian names the weapon`);
    g.talk.closed = true; still(g, 2);
    // Spent once: the forge has nothing left to work.
    openForge(g);
    assert(g.talk.last.includes("Nothing on my anvil"), "A spent Remembrance cannot be spent again");
    g.talk.closed = true; still(g, 2);

    // Reload: the weapon is owned. The Armory equips it to slot II, saved; a reload keeps it; the
    // swap key takes it up and the strike is the Chain-Whip's.
    const r = story(disk.load(), disk);
    assert(owned(r.player.state, 1) && entries("armory", r.player.state, r.campaign)[1].status === "Owned", "After a reload the Chain-Whip is owned");
    const inv = new Inventory(1, [0, 1, 0]), armory = { ownedAt: i => owned(r.player.state, i) ? i : null, slots: () => r.player.state.slots, equip: (s, id) => r.equip(s, id) };
    const count = id => entries(id, r.player.state, r.campaign).length;
    inv.selection[1] = 2; inv.step({ confirm: true }, count, armory);
    assert(!inv.equip, "An unforged weapon cannot be equipped");
    inv.selection[1] = 1; inv.step({ confirm: true }, count, armory);
    assert(inv.equip?.choice === 1, "Equipping the Chain-Whip offers slot II, which is empty");
    inv.step({ close: true }, count, armory);
    assert(!inv.equip && !inv.closed, "Closing the slot choice keeps the inventory open");
    inv.step({ confirm: true }, count, armory); inv.step({ down: true }, count, armory); inv.step({ confirm: true }, count, armory);
    assert.deepEqual(r.player.state.slots, [0, null], "Cancel equips nothing");
    inv.step({ confirm: true }, count, armory); inv.step({ confirm: true }, count, armory);
    assert(inv.equipped?.ok && disk.load().slots.join() === "0,1", "The Chain-Whip is equipped in slot II and saved");
    const r2 = story(disk.load(), disk);
    assert.deepEqual(r2.player.state.slots, [0, 1], "A reload keeps the slots");
    still(r2, 3); r2.step({ move: 0, command: "swap" }); still(r2, 6);
    r2.step({ move: 0, command: "attack" }); still(r2, 1);
    assert.equal(r2.player.action?.id, 1, "The swap takes up the Chain-Whip and it strikes");
    out.weapon = { ticks: FORGING.ticks, slots: r2.player.state.slots };
  }

  // The Ember: +2 maximum Soul for good, no weapon; persisted.
  {
    const { g, disk } = atCassian();
    const before = caps(disk.load()).soul;
    openForge(g); pick(g, "Burn it for an Ember"); toMenu(g);
    assert(g.talk.last.includes(`from ${before} to ${before + 2}`), "The Ember's confirmation states the Soul it adds");
    pick(g, "Burn it");
    assert.equal(disk.load().spent[0], "ember", "The Ember is saved before the forging is seen");
    still(g, FORGING.ticks + 2);
    const r = story(disk.load(), disk);
    assert(caps(r.story).soul === before + 2 && !owned(r.player.state, 1), "After a reload the Soul cap has risen by 2 and no weapon was forged");
    assert.equal(entries("records", r.player.state, r.campaign).find(e => e.icon === "remembrance").status, "Consumed", "The records show the Remembrance consumed");
    out.ember = { soul: caps(r.story).soul };
  }

  // A failed save spends nothing.
  {
    const record = newCampaign();
    Object.assign(record, { gates: ["censer", null, null, null, null, null, null], kills: [0], locks: [0] });
    record.checkpoint = { room: "west-walk", x: 574, feet: 296 };
    const g = new Practice(() => {}, "ring", { campaign: record, persist: () => ({ ok: false, reason: "full" }) });
    openForge(g); pick(g, "Forge the"); toMenu(g); pick(g, "Forge it");
    assert(!g.forging && !record.spent[0] && g.talk?.page?.includes("could not be saved"), "If the save fails nothing is spent, and the forge says so");
  }

  // Yseld's Tally: behind the saint's face in the Assayer's Loft, kept as it is found.
  {
    const { g, disk } = campaign("assayers-loft", 380, 320);
    const saint = g.room.saints[0];
    assert.equal(saint.page, 0, "The loft's saint hides the first Confession");
    g.player.place(saint.x - 4, saint.feet); still(g, 3); press(g, "up");
    assert(g.saintOpen, "Up at the face swings it aside");
    assert.deepEqual(disk.load().pages, [0], "The page is saved the moment it is found");
    const reload = story(disk.load(), disk);
    assert(reload.campaign.pages.includes(0), "A reload while the face swings finds the page kept");
    still(g, SAINT.draw + 1);
    assert(g.talk?.page === CONFESSIONS[0].text, "Then the page is read");
    toMenu(g); g.talk.closed = true; still(g, 2);
    press(g, "up");
    assert(g.talk?.page?.includes("stands open") && disk.load().pages.length === 1, "The empty niche says so, and nothing is kept twice");
    const record = entries("records", g.player.state, g.campaign)[0];
    assert(record.title === "Yseld's Tally" && record.lore === CONFESSIONS[0].text && record.status === "Unpresented", "The inventory reads the page in full");
    out.page = { draw: SAINT.draw };
  }
  {
    const record = newCampaign(); record.checkpoint = { room: "assayers-loft", x: 412, feet: 320 };
    const g = new Practice(() => {}, "ring", { campaign: record, persist: () => ({ ok: false, reason: "full" }) });
    still(g, 3); press(g, "up");
    assert(!g.saintOpen && !record.pages.length, "If the save fails the face stays shut");
  }

  // Presented to Roland: saved before his reply, and gone from his topics after.
  {
    const { g, disk } = campaign("choir-gallery", 862, 288, { pages: [0] });
    still(g, 3); press(g, "up"); toMenu(g);
    pick(g, "Present Yseld's Tally");
    assert.deepEqual(disk.load().presented, [0], "Presenting is saved before his reply");
    assert.equal(g.talk.page, ROLAND_CONFESSION_RESPONSES[0], "Roland answers the page");
    toMenu(g);
    assert(!labels(g).some(l => l.startsWith("Present")), "A presented page is not offered again");
    const r = story(disk.load(), disk);
    assert(r.campaign.presented.includes(0) && !r.campaign.rolandRedeemed, "A reload keeps it presented; one page does not redeem him");
    assert.equal(entries("records", r.player.state, r.campaign)[0].status, "Presented to Roland");
    out.present = { reply: ROLAND_CONFESSION_RESPONSES[0].length };
  }
  {
    const { g } = campaign("choir-gallery", 862, 288);
    still(g, 3); press(g, "up"); toMenu(g);
    assert(!labels(g).some(l => l.startsWith("Present")), "Roland has nothing to be shown before a page is found");
  }
  // All seven, in three orders: only the seventh brings his countersignature, whichever page it is, and a reload
  // between any two changes nothing. Ending B rests on it.
  for (const order of [[0, 1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1, 0], [3, 0, 6, 2, 5, 1, 4]]) for (const reloads of [false, true]) {
    let { g, disk } = campaign("choir-gallery", 862, 288, { pages: [0, 1, 2, 3, 4, 5, 6] });
    still(g, 3); press(g, "up"); toMenu(g);
    order.forEach((page, n) => {
      pick(g, `Present ${CONFESSIONS[page].title}`);
      const said = [];
      for (let i = 0; i < 80 && !g.talk.menu; i++) { if (said.at(-1) !== g.talk.page) said.push(g.talk.page); press(g, "jump"); }
      const last = n === 6, want = [ROLAND_CONFESSION_RESPONSES[page], ...(last ? [ROLAND_COUNTERSIGN] : [])];
      assert.deepEqual(said.filter(s => want.includes(s) || s === ROLAND_COUNTERSIGN), want, `Page ${n + 1} of 7 (${page}): his reply${last ? ", then his countersignature" : " alone"}`);
      assert.equal(disk.load().rolandRedeemed, last, "The save says he has signed only after the seventh");
      if (reloads && !last) { g = story(disk.load(), disk); g.player.place(862, 288); still(g, 3); press(g, "up"); toMenu(g); }
    });
    const after = story(disk.load(), disk); after.player.place(862, 288); still(after, 3); press(after, "up");
    let heard = ""; for (let i = 0; i < 80 && !after.talk.menu; i++) { heard += after.talk.page; press(after, "jump"); }
    assert(heard.includes(ROLAND_REDEEMED_LINE) && after.talk.title === "Penitent Ally", "After a reload he greets the Vessel as an ally");
    out.countersigned = (out.countersigned ?? 0) + 1;
  }
  return out;
}
