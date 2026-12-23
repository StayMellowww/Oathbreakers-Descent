// Beyond the Great Door (Milestone 5.4): what the Vessel can read there with Up. Plain words, no quotation marks.
import { endingReady, sealConversation } from "./ending.js";

export const SIGN_REACH = 14, PAGES = 7;

export const signAt = (room, player) => player.b.grounded
  ? room.signs.find(s => Math.abs(player.feet - s.feet) < 2 && Math.abs(player.x - s.x) <= SIGN_REACH) ?? null : null;

// What the pages in hand mean for Vespera, said before the fight: pages Roland has not signed do not free her.
const NUMBER = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven"], word = n => NUMBER[n].toLowerCase();
export function testimony(record) {
  const found = record.pages.length, unsigned = found - record.presented.length, missing = PAGES - found;
  if (record.presented.length === PAGES) return "You carry all seven Confessions, and Roland has signed every one.";
  const lines = [found ? `You carry ${missing ? `${word(found)} of the` : "all"} seven Confessions.` : "You carry none of the seven Confessions."];
  if (missing) lines.push(`${found ? NUMBER[missing] : "All"} ${missing === 1 ? "is" : "are"} still hidden in the Keepers' halls.`);
  if (found) lines.push(!unsigned ? `Roland has signed ${found === 1 ? "it" : "each one you carry"}.` : `Roland has not signed ${found === 1 ? "it" : unsigned === found ? "any of them" : `${word(unsigned)} of them`}.`);
  lines.push("He is at his desk in the Choir Gallery, back up the lift.".replace("He", found ? "He" : "Roland"));
  return lines.join(" ");
}

export function signConversation(game, sign) {
  if (sign.id === "gate" && endingReady(game)) return sealConversation(game); // Ending A (5.6)
  if (sign.id === "gate") return { name: "The sealed gate", title: "Shut", silent: true, topics: [], pages: [
    "A gate of black iron bars. There is no lock on it and no handle. A round seal holds it shut, and the seal gives off a pale, cold light.",
    "Behind the bars it is dark. Something very large is breathing in there.",
  ] };
  return { name: "Words scratched in the wall", title: "Vespera's hand", silent: true, topics: [], pages: [
    "He is pulling me down to the gate, and I must fight whoever comes. My collar will only break for the soldiers' own testimony: all seven Confessions, each one signed by Roland. Pages he has not signed will not free me.",
    "If you come without them, one of us will die at that gate. I do not want it to be you, little one.",
    ...(game.campaign.vespera ? [] : [testimony(game.campaign)]), // over once her fight is (5.5)
  ] };
}
