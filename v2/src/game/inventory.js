// The inventory shell (Milestone 2b): three tabs that read the Vessel's state and the campaign.
// The Armory equips owned weapons to slot I or II (3.8); the forge and presenting Confessions
// happen at Cassian and Roland. Item text ports V1's catalogue (src/game/lore.js) and may be cryptic
// (docs/design/STORY.md, dialogue rules); mechanics come from the V2 constants.
import { RELICS, WEAPONS } from "./armory.js";
import { CONFESSIONS } from "./narrative.js";
import { caps, lostRelics } from "./progression.js";

export const TABS = [
  { id: "relics", label: "Relics" },
  { id: "armory", label: "Armory" },
  { id: "records", label: "Records" },
];

// Wing order: relic i opens Keeper i's seal, and Keeper i's Remembrance forges weapon i + 1.
export const KEEPERS = [
  { name: "Malakor", sin: "Wrath" }, { name: "Aurelia", sin: "Pride" }, { name: "Vorag", sin: "Gluttony" },
  { name: "Obediah", sin: "Sloth" }, { name: "Midas-Vane", sin: "Greed" }, { name: "Syrinx", sin: "Envy" },
  { name: "Ignis", sin: "Lust" },
];

const RELIC_LORE = [
  "A small tooth rattles among the coals. The censer was already old when the tooth was new.",
  "Each feather bears the initials of the novice who combed it. The last row was finished in a child's hand.",
  "The inner lip is marked in spoonfuls. Someone blew on each measure before bringing it to the mouth.",
  "Under the velvet grip the armorer found a shopping list. Eggs, lye, something sweet for the invalid upstairs.",
  "Seven rents were raised to pay for the gilding. The gold leaf left over would scarcely cover a thumbnail.",
  "At her fitting the bride asked for a mirror. Six women held their breath while the seventh looked.",
  "A curl of hair lies under the wick. Whenever it caught, an old woman three streets away would wake.",
];

const ARCHETYPES = ["Oathblade", "Chain-Whip", "Dual Blades", "Greatsword", "Bell-Staff", "Chakram", "Twin-Spear", "Scythe"];
const WEAPON_TEXT = [
  ["Balanced slash, 6 Soul on primary contact. Technique fires a seal splinter.", "The blade was measured from a sleeping child's elbow to its fingertip. For many winters the sword was longer than the arm."],
  ["Long jointed sweep, 5 Soul. Technique lashes the chain out and draws it back.", "Five links are smooth from handling. The butcher counted them whenever somebody asked him to begin."],
  ["Paired cuts, 4 Soul once per primary. Technique throws two angled feathers.", "Aurelia trimmed the quills herself. An uneven pair had once made a choirboy fly in circles till dusk."],
  ["Heavy cleave, 9 Soul. Blows that land fill the groove along the blade; being struck spills it. At 9 the mouth lights, and the Technique's bite restores 1 Ward.", "Along the fuller run the little grooves of milk teeth. The beast below never chewed. It only swallowed, and kept count."],
  ["Narrow thrust, 7 Soul. Technique sends a wave along a continuous floor.", "The bell was dug from a plague field. Its clapper is wrapped in the hem of a dress to let the burial parties sleep."],
  ["Close circular sweep, 6 Soul. Technique throws the chakram, which strikes going out and coming back.", "A widow worked a file through the coin's soft center. She posted the shavings to the mint in lieu of tax."],
  ["Pierce forward for 6 Soul. A shadow repeats the thrust 0.35 seconds later from its original position.", "Syrinx kept the shadow of her first spear when the shaft was broken. In damp weather it still smells of ash wood."],
  ["Hooked sweep, 7 Soul. Technique lights a ring of fire on nearby floor that burns three times.", "The blade comes away warm from the grindstone. Ignis used to wrap it in a towel and leave it at the foot of a sickbed."],
];

const REMEMBRANCES = [
  ["The Fifth Link", "On the fifth link a strip of leather kept the iron from his wrist. That, he said, was kindness."],
  ["The Low Note", "At the height of the hymn she heard one boy singing in his speaking voice. She carried the note away with her."],
  ["Supper Token", "One side says ADMIT ONE. A greasy thumb has worn the other clean."],
  ["Quiet Clapper", "He held it still with both palms while the last cart cleared the gate. The church called the delay negligence."],
  ["Bent Penny", "The auditor could make every coin lie flat except the one his mother gave him."],
  ["Back of the Glass", "On the silvered back is a self-portrait scratched with a pin. No two sittings produced the same mouth."],
  ["Wick End", "It went out in the morning. The woman beside the bed had held her hand there through the night."],
];

// Weapon 0 is the Vessel's own; the others are forged from Remembrances at Cassian's anvil.
export const owned = (state, id) => id === 0 || state.spent?.[id - 1] === "weapon";

const speed = w => 60 / (w.frames[0] + w.frames[1] + w.frames[2]);
const best = f => Math.max(...WEAPONS.map(f));
function measures(w) {
  return [
    { label: "Reach", value: w.range / best(x => x.range), text: `${Math.round(w.range)} px` },
    { label: "Speed", value: speed(w) / best(speed), text: `${speed(w).toFixed(1)} strikes/s` },
    { label: "Pogo lift", value: w.pogo / best(x => x.pogo), text: `×${w.pogo.toFixed(2)}` },
    { label: "Soul gain", value: w.soul / best(x => x.soul), text: `${w.soul} Soul` },
  ];
}

// Where each thing hangs on its page, in the page's own pixels (320 x 216): the Relics in a rose window, the weapons in two
// rows of four under the two slots, the Remembrances over the Confessions, a column to a wing. The directions follow these.
export const BOARD = { w: 320, h: 216 };
export const PLACES = {
  relics: RELICS.map((_, i) => { const a = (-90 + i * 360 / 7) * Math.PI / 180; return { x: 160 + Math.cos(a) * 118, y: 103 + Math.sin(a) * 74 }; }),
  armory: WEAPONS.map((_, i) => ({ x: 46 + (i % 4) * 76, y: 112 + (i >> 2) * 66 })),
  records: Array.from({ length: 14 }, (_, i) => ({ x: 25 + (i % 7) * 45, y: i < 7 ? 58 : 164 })),
};
// The nearest thing in a direction, or null at the page's edge.
export function toward(tab, from, dx, dy, n = PLACES[tab].length) {
  const at = PLACES[tab], a = at[from]; let best = null, score = Infinity;
  for (let j = 0; j < Math.min(n, at.length); j++) {
    const x = at[j].x - a.x, y = at[j].y - a.y, on = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx);
    if (on > 4 && off < on * 3 && on + off * 1.6 < score) { score = on + off * 1.6; best = j; }
  }
  return best;
}

// A page as it is seen: everything it can hold, in its place, whether or not the Vessel has it. `lit` is what it has.
export function board(tab, state, campaign) {
  const found = entries(tab, state, campaign);
  if (tab === "relics") return found.map((entry, i) => ({ entry, icon: entry.icon, sin: i, wing: entry.status.startsWith("Impaled") ? campaign.gates.indexOf(entry.id) : null, lit: entry.status === "Worn", label: ["Censer", "Wings", "Chalice", "Aegis", "Crown", "Veil", "Lantern"][i] }));
  if (tab === "armory") return found.map((entry, i) => ({ entry, icon: entry.icon, sin: i - 1, wing: i ? i - 1 : null, lit: owned(state, i), slot: state.slots.indexOf(i), label: ARCHETYPES[i] }));
  const empty = (i, kind, effect) => ({ id: `${kind}-${i}`, title: "Not yet found", kind, status: `The ${KEEPERS[i].sin} wing`, effect, lore: null, note: null });
  return [
    ...KEEPERS.map((k, i) => { const entry = found.find(e => e.id === `R${i + 1}`); return { entry: entry ?? empty(i, "Remembrance", "A Keeper leaves a Remembrance when they fall. Cassian can forge it into a weapon."), icon: entry ? "remembrance" : null, sin: i, wing: i, lit: entry?.status === "Unspent", had: Boolean(entry) }; }),
    ...KEEPERS.map((k, i) => { const entry = found.find(e => e.id === CONFESSIONS[i].id); return { entry: entry ?? empty(i, "Confession", "One is hidden in each wing, behind a carved saint's face."), icon: entry ? "confession" : null, sin: i, wing: i, lit: entry?.status === "Unpresented", had: Boolean(entry) }; }),
  ];
}

// The entries for one tab. state: the Vessel's (gates, spent, slots); campaign: gates, pages,
// presented, kills. A Relic is given in the story when the campaign says so; the practice build
// also strips Relics from the Vessel's body (Practice.reset) without giving them, shown as such.
export function entries(tab, state, campaign) {
  if (tab === "relics") return RELICS.map((relic, i) => {
    const given = campaign.gates.includes(relic.id) && !campaign.regained?.includes(relic.id), stripped = !given && lostRelics(state).includes(relic.id), gate = KEEPERS[campaign.gates.indexOf(relic.id)];
    return {
      id: relic.id, icon: `relic-${relic.id}`, title: relic.name, kind: "Sacred Relic",
      status: given ? `Impaled · ${gate.sin} arch` : stripped ? "Stripped (practice)" : "Worn",
      effect: given ? `Lost: ${relic.loss}.`
        : `Grants: ${relic.loss}. Impaled at an arch's altar, it rings that Keeper's seal open and the gift is lost.`,
      note: stripped ? "The practice build takes it off the Vessel to train the routes without it. In the story it is still unspent." : null,
      lore: RELIC_LORE[i],
    };
  });
  if (tab === "armory") return WEAPONS.map((weapon, id) => {
    const slot = state.slots.indexOf(id);
    return {
      id, icon: `weapon-${id}`, title: weapon.name, kind: ARCHETYPES[id],
      status: slot >= 0 ? `Equipped · Slot ${slot ? "II" : "I"}` : owned(state, id) ? "Owned" : "Unforged",
      effect: WEAPON_TEXT[id][0], lore: WEAPON_TEXT[id][1], measures: measures(weapon),
      note: owned(state, id) ? null : `Forged by Cassian from ${KEEPERS[id - 1].name}'s Remembrance.`,
    };
  });
  return [
    ...campaign.pages.map(i => ({
      id: CONFESSIONS[i].id, icon: "confession", title: CONFESSIONS[i].title, kind: "Confession",
      status: campaign.presented.includes(i) ? "Presented to Roland" : "Unpresented",
      effect: `Hidden in the ${KEEPERS[i].sin} wing by ${CONFESSIONS[i].author}.`, lore: CONFESSIONS[i].text,
      note: campaign.presented.includes(i) ? null : "Sir Roland asked for any papers in a soldier's hand. Show it to him at his desk in the Choir Gallery.",
    })),
    ...campaign.kills.map(i => ({
      id: `R${i + 1}`, icon: "remembrance", title: REMEMBRANCES[i][0], kind: `${KEEPERS[i].name}'s Remembrance`,
      status: state.spent?.[i] === "weapon" ? "Forged" : state.spent?.[i] === "ember" ? "Consumed" : "Unspent",
      effect: `Cassian can forge it into the ${WEAPONS[i + 1].name}, or it can be consumed for +2 maximum Soul.`, lore: REMEMBRANCES[i][1],
    })),
  ];
}

export function stats(player) {
  const c = caps(player.state);
  return [
    { label: "Wards", text: `${player.hp} / ${c.hp}` },
    { label: "Soul", text: `${player.soul} / ${c.soul}` },
    { label: "Power", text: String(c.power) },
    { label: "Relics worn", text: `${player.wornCount} / 7` },
  ];
}

// The slot choice for equipping: Slot I, Slot II, then Cancel.
export const EQUIP_CHOICES = ["Slot I", "Slot II", "Cancel"];

// The open inventory. Input per step, as fresh presses: { prev, next, left, right, up, down, close, confirm }: prev and
// next turn the page, and so does going past its edge.
// `armory` (optional) gives the weapon id an Armory row may equip (owned) and applies an equip:
// { ownedAt(i) -> id | null, slots() -> [a, b], equip(slot, id) -> bool }.
export class Inventory {
  constructor(tab = 0, selection = TABS.map(() => 0)) {
    this.tab = tab;
    this.selection = [...selection];
    this.closed = false;
    this.pick = null;     // a clicked entry index
    this.pickTab = null;  // a clicked tab index
    this.pickSlot = null; // a clicked slot choice
    this.equip = null;    // { id, choice } while choosing a slot for an Armory weapon
    this.equipped = null; // the last equip made: { id, slot, ok }
  }

  get tabId() { return TABS[this.tab].id; }

  step(input, count, armory = null) {
    if (this.closed) return;
    if (this.equip) return this.stepEquip(input, armory);
    if (input.close) { this.closed = true; return; }
    if (this.pickTab !== null) { this.tab = this.pickTab; this.pickTab = null; }
    if (input.prev) this.tab = (this.tab + TABS.length - 1) % TABS.length;
    if (input.next) this.tab = (this.tab + 1) % TABS.length;
    const n = count(this.tabId);
    let i = Math.min(this.selection[this.tab], Math.max(0, n - 1));
    if (this.pick !== null) { if (this.pick >= 0 && this.pick < n) i = this.pick; this.pick = null; }
    const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (dx || dy) {
      const to = n ? toward(this.tabId, i, dy ? 0 : dx, dy, n) : null;
      if (to !== null) i = to;
      else if (dx && !dy) { this.selection[this.tab] = i; this.tab = (this.tab + TABS.length + dx) % TABS.length; return; }
    }
    this.selection[this.tab] = i;
    if (input.confirm && armory && this.tabId === "armory") {
      const id = armory.ownedAt(i);
      if (id === null) return;
      const slots = armory.slots();
      this.equip = { id, choice: slots[1] === null && slots[0] !== id ? 1 : slots[0] === id ? 1 : 0 };
    }
  }

  stepEquip(input, armory) {
    const e = this.equip;
    if (input.close) { this.equip = null; return; }
    if (this.pickSlot !== null) { e.choice = this.pickSlot; this.pickSlot = null; input = { ...input, confirm: true }; }
    if (input.up || input.left) e.choice = (e.choice + EQUIP_CHOICES.length - 1) % EQUIP_CHOICES.length;
    if (input.down || input.right) e.choice = (e.choice + 1) % EQUIP_CHOICES.length;
    if (!input.confirm) return;
    this.equip = null;
    if (e.choice === 2 || !armory) return;
    this.equipped = { id: e.id, slot: e.choice, ok: armory.equip(e.choice, e.id) };
  }
}
