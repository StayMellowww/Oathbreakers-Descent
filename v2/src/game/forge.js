// Milestone 3.8: Cassian's forge. A fallen Keeper's Remembrance is spent once, for good, on one of
// two things (PORTING): its paired weapon (Keeper i forges weapon i + 1), or an Ember (+2 maximum
// Soul). The choice runs in the dialogue box, as the altar's does: the safe answer is the default,
// and a second confirmation names what is lost. The record is saved before the forging is seen; a
// failed save spends nothing. Plain words, no quotation marks.
import { WEAPONS } from "./armory.js";
import { KEEPER_NAMES, REMEMBRANCE_NAMES } from "./altar.js";
import { LEAVE } from "./npcs.js";
import { caps } from "./progression.js";

// The forging, once confirmed: the Remembrance laid on the anvil, three blows, then the weapon (or
// the Ember) rising from it to the Vessel. Ticks at 60 Hz.
export const FORGING = { ticks: 170, blows: [34, 62, 90], rise: 104 };

// Remembrances the story holds and has not spent, by wing.
export const unspent = record => record.kills.filter(w => !record.spent[w]);
export const weaponOf = wing => WEAPONS[wing + 1];
// A Remembrance's name inside a sentence (the Fifth Link, not The Fifth Link).
// Every Remembrance takes "the" in a sentence, named with it or not (the Bent Penny, 4.6e). A
// future name that is a possessive (Someone's Thing) would need its own form here.
const named = wing => `the ${REMEMBRANCE_NAMES[wing].replace(/^The /, "")}`;
const pair = wing => /Blades$/.test(weaponOf(wing).name); // the one weapon that is two

// Cassian's forge topic (story only, once a Keeper has fallen): the choice and its confirmations,
// built on the Talk as the altar's are.
export function forgeTopic(game) {
  const record = game.story;
  if (!record || !record.kills.length) return null;
  return ["Open the forge", talk => {
    const held = unspent(record);
    if (!held.length) {
      talk.queue = ["Nothing on my anvil to work. Every Remembrance you brought me is spent. Lay another Keeper to rest and bring me what's left."];
      talk.topics = [[LEAVE, null]];
      return talk.next();
    }
    if (held.length === 1) return offer(game, talk, held[0]);
    talk.queue = ["Which Remembrance shall I work?"];
    talk.topics = [...held.map(w => [`${KEEPER_NAMES[w]}'s ${REMEMBRANCE_NAMES[w].replace(/^The /, "")}`, t => offer(game, t, w)]), [LEAVE, null]];
    talk.next();
  }];
}

// One Remembrance: what each use gives, the safe answer first. Three choices, no Leave: keeping
// the Remembrance already walks away (and Esc closes the talk), and a fourth row would scroll.
function offer(game, talk, wing) {
  const name = named(wing), weapon = weaponOf(wing).name;
  talk.queue = [`${KEEPER_NAMES[wing]}'s Remembrance, ${name}. I can forge it into the ${weapon}, or burn it down to an Ember, and you'll carry a little more Soul for it. Either way it's spent for good. Choose.`];
  talk.topics = [
    ["Keep it for now", t => { t.queue = ["Suit yourself. It'll keep."]; t.topics = [[LEAVE, null]]; t.next(); }],
    [`Forge the ${weapon}`, t => confirm(game, t, wing, "weapon")],
    ["Burn it for an Ember", t => confirm(game, t, wing, "ember")],
  ];
  talk.next();
}

function confirm(game, talk, wing, choice) {
  const name = named(wing), weapon = weaponOf(wing).name, soul = caps(game.story).soul;
  talk.queue = [choice === "weapon"
    ? `Forge the ${weapon} from ${name}? The Remembrance is spent for good. ${pair(wing) ? "The blades are" : "The weapon is"} yours to equip from the Armoury.`
    : `Burn ${name} for an Ember? Your maximum Soul rises from ${soul} to ${soul + 2}, for good, and no weapon will ever be forged from it.`];
  talk.topics = [
    ["Keep the Remembrance", t => offer(game, t, wing)],
    [choice === "weapon" ? "Forge it" : "Burn it", t => {
      if (game.forge(wing, choice)) { t.closed = true; return; }
      t.queue = ["The forge would not take it: the game could not be saved. Nothing was spent."];
      t.topics = [[LEAVE, null]];
      t.next();
    }],
  ];
  talk.next();
}

// What Cassian says once the forging is done.
export const FORGED_LINE = {
  weapon: wing => `There. The ${weaponOf(wing).name}, out of ${named(wing)}. Equip ${pair(wing) ? "them" : "it"} from your Armoury, and mind you don't swing ${pair(wing) ? "them" : "it"} at my bellows.`,
  ember: wing => `There. ${named(wing).replace(/^t/, "T")} is in you now, burning low. You'll carry a little more Soul for it. ${wing === 0 ? "A waste of good iron, if you ask me." : "A waste of good work, if you ask me."}`,
};
