// Milestone 3.7: the Relic altar by a paid arch, the committed ritual, the Remembrance claim after
// a Keeper kneels, and the lock on the Ring breaking (docs/design/M3-BUILD.md, STORY "Where Relics
// are given"). A gate accepts any Relic still worn (PORTING); what it takes is gone for good.
// Times are ticks at 60 Hz.
import { CONFIG } from "../config.js";
import { RELICS } from "./armory.js";
import { LEAVE } from "./npcs.js";
import { caps } from "./progression.js";

export const ALTAR_REACH = 14;
// The ritual, once confirmed: the Relic rises out of the Vessel, hangs over the spike, is driven
// down onto it, and the chains across the arch break and fall. Nothing can interrupt it.
export const RITE = { ticks: 150, rise: 34, hang: 56, drive: 64, chains: 84 };
// The claim: from the Keeper's kneel, his line shows (LINE_DELAY), then the claim runs 2,500 ms
// (150 ticks): his Sin is drawn into the Vessel and his Remembrance rises to it.
export const CLAIM = { delay: 130, ticks: 150 };
// Back at the Ring, the Keeper's lock on it cracks, holds, and falls away.
export const LOCK_TICKS = 100;
// Its sound starts LOCK_CUE ticks in: the recording's creak, then its crack 0.69 s (41 ticks) later,
// on the lock's snap (ring-art LOCK.shake, 52).
export const LOCK_CUE = 11, LOCK_CRACK = 41;

export const KEEPER_NAMES = ["Malakor", "Aurelia", "Vorag", "Obediah", "Midas-Vane", "Syrinx", "Ignis"];
export const SIN_NAMES = ["Wrath", "Pride", "Gluttony", "Sloth", "Greed", "Envy", "Lust"];
// The Keeper's own word: Aurelia, Syrinx and Ignis are women (STORY).
export const keeperHis = wing => [1, 5, 6].includes(wing) ? "her" : "his";
// The Remembrance each Keeper leaves (inventory.js holds the full cards).
export const REMEMBRANCE_NAMES = ["The Fifth Link", "The Low Note", "Supper Token", "Quiet Clapper", "Bent Penny", "Back of the Glass", "Wick End"];

// What each Relic gives, in plain words for the altar's confirmation (armory.js keeps the
// measured figures for the inventory).
const GIFT = {
  censer: "the ember burst on every third hit", wings: "the second jump", chalice: "the second Ward that each Focus mends",
  aegis: "the timed guard in front of you", crown: "the extra Soul each strike brings", veil: "the shadow dash", lantern: "the light you carry",
};

// The altar the Vessel stands at, grounded on its floor.
export function altarAt(room, player) {
  if (!player.b.grounded) return null;
  return room.altars?.find(a => Math.abs(player.feet - a.feet) < 2 && Math.abs(player.x - a.x) <= ALTAR_REACH) ?? null;
}

// A barred arch: a door that names a gate (`wing`) the story has not paid. Practice never bars it.
// A paid arch is barred in the story until a Relic opens it; a paired passage's far hatch is
// barred until the Vessel comes through from its latch side (4.6b). Neither end opens into a wing whose
// own arch is unpaid (4.10b): a passage joins two wings, it never stands in for a gate.
// The Great Door's threshold (5.4) is barred until the Door has opened, in practice too.
export const gateBarred = (game, door) => Boolean(door?.great ? !game.doorOpened : game.story && (
  (Number.isInteger(door?.wing) && !game.story.gates[door.wing]) ||
  (door?.latch && Number.isInteger(door.into) && !game.story.gates[door.into]) ||
  (door?.latch && !door.latchSide && !(game.story.latches ??= []).includes(door.latch))));

// The altar's conversation, in the shape npcs.js Talk takes. Plain words, no quotation marks.
export function altarConversation(game, altar) {
  const wing = altar.wing, sin = SIN_NAMES[wing], keeper = KEEPER_NAMES[wing];
  const base = { name: `The ${sin} Altar`, title: "A Relic opens the arch", silent: true };
  if (!game.story) {
    return { ...base, pages: [
      `In the story, chains bar the ${sin} arch until a Relic is driven onto this altar's spike.`,
      "The practice Vessel carries no Relics, so here the arch stands open.",
    ], topics: [] };
  }
  const record = game.story, paid = record.gates[wing];
  if (CONFIG.IS_DEMO && wing !== 0) {
    return { ...base, title: "Sealed in the demo", pages: [`The ${sin} arch stays chained in this demo. Wrath's arch, past Cassian's forge, is the one that opens.`, "The full game opens all seven."], topics: [] };
  }
  if (paid) {
    const relic = RELICS.find(r => r.id === paid), fixed = `The ${relic.name} ${relic.id === "wings" ? "are" : "is"} fixed on the spike.`;
    return { ...base, pages: [record.kills.includes(wing)
      ? `${fixed} ${keeper} has fallen, and ${keeperHis(wing)} lock on the Ring is broken.`
      : `${fixed} The ${sin} arch stands open.`], topics: [] };
  }
  const worn = RELICS.filter(r => !record.gates.includes(r.id));
  const intro = [
    `Chains bar the ${sin} arch. Beside it an iron spike stands out of the altar stone.`,
    `Drive one of your Relics onto the spike and the chains will fall. The Relic stays in the altar, and what it gave you is gone for good.`,
  ];
  const list = talk => { talk.queue = ["Which Relic will you give?"]; talk.topics = [...worn.map(choice), [LEAVE, null]]; talk.next(); };
  const choice = relic => [relic.name, talk => {
    const now = caps(record), loss = record.gates.filter(Boolean).length;
    talk.queue = [`The ${relic.name}. Lost for good: ${GIFT[relic.id]}. Wards ${now.hp} to ${CONFIG.masksByLoss[loss + 1]}. Soul ${now.soul} to ${now.soul - 10}.`];
    // The safe answer is the one already chosen: a slip of the confirm key gives nothing.
    talk.topics = [
      ["Choose another", list],
      [`Impale the ${relic.name}`, t => {
        if (game.impale(altar, relic.id)) { t.closed = true; return; }
        t.queue = ["The altar would not take it: the game could not be saved. Nothing was given."];
        t.topics = [[LEAVE, null]];
        t.next();
      }],
      [LEAVE, null],
    ];
    talk.next();
  }];
  return { ...base, pages: intro, topics: worn.map(choice) };
}
