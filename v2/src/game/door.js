// The Great Door (Milestone 4.2; owner decisions 2026-12-07 in docs/design/M4-BUILD.md). Two
// leaves stand on the dais at the east end of the Door hall. The Reliquary Ring is set across their
// seam, and its seven locks chain them shut, one for each Keeper. The seven Sin medallions arch above
// the door, each lit when its Keeper has fallen. Everything is drawn from the save: a socket holds
// the Relic impaled for it, a lock is broken once the Vessel has seen it break, a medallion burns once
// its Keeper is dead. The opening (all seven locks broken) is step 4.4.
import { RELICS } from "./armory.js";
import { KEEPER_NAMES, SIN_NAMES } from "./altar.js";

// World px. The leaves are 2 × half wide; the pointed head's apex is `height` above the threshold.
export const GREAT_DOOR = {
  x: 1056, feet: 240, half: 64, height: 172, spring: 112,
  ring: { x: 1056, y: 166 },             // the Ring's centre, on the seam
  arc: { x: 1056, y: 150, r: 114, step: 38, size: 15 }, // the medallions' arc
  reach: 14,                            // Up within this of the seam reads the Door
};

// The opening (4.4), in ticks from its start: the medallions blaze to full, the Ring cracks and
// splits at the seam, the leaves swing in on their hinges carrying a half of the Ring each, and the
// threshold stands open. `rumble` is when the leaves start to move (the sound and the shake).
export const OPENING = { blaze: 40, split: 72, swing: 168, ticks: 200, rumble: 72, leaf: 0.35 };

// How far the opening has gone at age a: blaze 0..1, split 0..1, swing 0..1 (eased).
export function openingPhase(age) {
  const { blaze, split, swing } = OPENING, clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => t * t * (3 - 2 * t);
  return {
    blaze: clamp(age / blaze),
    split: ease(clamp((age - blaze) / (split - blaze))),
    swing: ease(clamp((age - split) / (swing - split))),
  };
}

// Where the Vessel stands to watch a lock break after a claim: on the dais, west of the Door's jamb
// and clear of its chains.
export const DOOR_WATCH = { x: 956, feet: 240 };

// Whether the whole Door (leaves and Ring) is on screen for a camera.
export function doorInView(camera) {
  const { x, half } = GREAT_DOOR;
  return camera.x <= x - half - 8 && camera.x + 640 >= x + half + 8;
}

// Medallion i (a Sin, in wing order) on the arc, in the same order as the Ring's locks: Wrath at the
// apex, then clockwise down the east side (1-3) and back up the west side (4-6).
export function medallionPosition(i) {
  const { x, y, r, step } = GREAT_DOOR.arc, t = (i < 4 ? i : i - 7) * step * Math.PI / 180;
  return { x: Math.round(x + Math.sin(t) * r), y: Math.round(y - Math.cos(t) * r) };
}

// What the save says the Door shows: sockets filled (Relic ids), locks broken and medallions lit
// (wings). Practice reads its session's wins.
export function doorState(game) {
  // Ending B (5.10): the Relics have come home, and the Sins go out one by one.
  const out = game.ending?.id === "B" ? game.ending.dark ?? 0 : null;
  return {
    sockets: new Set(out === null ? game.player.state.gates.filter(Boolean) : []),
    locks: new Set(out === null ? game.locksBroken : [0, 1, 2, 3, 4, 5, 6]),
    lit: new Set(out === null ? game.keepersDown : [0, 1, 2, 3, 4, 5, 6].slice(out)),
    open: out !== null || Boolean(game.doorOpened),
  };
}

// The Vessel standing at the leaves' seam on the dais.
export function greatDoorAt(room, player) {
  if (!room.greatDoor || !player.b.grounded) return null;
  const d = room.greatDoor;
  return Math.abs(player.feet - d.feet) < 2 && Math.abs(player.x - d.x) <= GREAT_DOOR.reach ? d : null;
}

const list = names => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

// Up at the shut Door (open, Up goes through it: rooms.js): what it is and how far the Vessel has come, said plainly.
const NUMBER = ["None", "One", "Two", "Three", "Four", "Five", "Six", "All"];
export function doorConversation(game) {
  const { sockets, locks, lit } = doorState(game);
  const broken = locks.size, held = RELICS.filter(r => sockets.has(r.id)).length;
  const pages = ["The Great Door. The Reliquary Ring is set across the seam of its two leaves, and seven locks on the Ring chain them shut, one for each Keeper."];
  if (!broken) pages.push("None of the locks is broken yet. A lock breaks when its Keeper dies.");
  else if (broken < 7) pages.push(`${NUMBER[broken]} of the seven locks ${broken === 1 ? "is" : "are"} broken: ${list([...locks].sort().map(w => `${KEEPER_NAMES[w]}'s`))}. ${NUMBER[7 - broken]} still ${broken === 6 ? "holds" : "hold"}.`);
  else pages.push("All seven locks are broken.");
  pages.push(lit.size
    ? `Over the door, the medallion${lit.size === 1 ? "" : "s"} of ${list([...lit].sort().map(w => SIN_NAMES[w]))} burn${lit.size === 1 ? "s" : ""}. The others are dark.`
    : "Over the door, seven medallions are dark, one for each Sin.");
  pages.push(held ? `${NUMBER[held]} of the Ring's seven sockets ${held === 1 ? "holds" : "hold"} a Relic.` : "The Ring's seven sockets are empty.");
  return { name: "The Great Door", title: "Seven locks", silent: true, pages, topics: [] };
}
