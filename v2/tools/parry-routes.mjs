// The Aegis's parry (4.10's wing review), run by the verifier. A foe's blow stays on the Vessel for many ticks,
// and a parry used to turn only the first of them, so every parry was followed by the wound it had stopped.
// Every foe with a blockable blow is met here at eight distances, its first tick of contact parried, and the
// rest of that blow must cost nothing. Shortcuts: the Vessel is placed, and the guard started on the tick of
// contact, so this proves the rule and not a player's timing.
import assert from "node:assert/strict";
import { PARRY_TICKS } from "../src/game/player.js";
import { Practice } from "../src/game/practice.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";

const PLACES = [-70, -50, -36, -24, 24, 36, 50, 70];
function meet(id, spec, off, hook) {
  const g = new Practice(() => {}, "ring");
  (g.practiceLevers ??= new Set()).add("cistern"); // the Leech shows only in a dry cistern
  g.travel({ to: id, door: buildRoom(id).doors[0].id });
  const a = g.room.actors.find(q => q.kind === spec.kind), p = g.player, ticks = a.spec.boss ? 1500 : 700, noise = spec.kind.includes("penitent"); // the Wax Penitent strikes only at sounds
  p.place(a.x + off, spec.feet ?? p.feet);
  const hurt = p.hurt.bind(p);
  p.hurt = (amount, from, blockable = true) => (blockable ? hook(p, from, () => hurt(amount, from)) : false);
  for (let i = 0; i < ticks && g.room.id === id; i++) { p.hp = 3; g.step({ move: 0, command: noise && i % 70 === 0 ? "attack" : null }); }
}

export function parryChecks() {
  const rows = [], seen = new Set();
  for (const id of ROOM_IDS) for (const spec of buildRoom(id).actorSpecs) {
    if (!spec.kind || seen.has(spec.kind)) continue;
    seen.add(spec.kind);
    let contact = 0, parries = 0;
    for (const off of PLACES) {
      let run = 0, last = -9;
      meet(id, spec, off, p => { run = p.tick - last <= 1 ? run + 1 : 1; last = p.tick; contact = Math.max(contact, run); return false; });
      let at = -99, blow = -99, side = 0, whole = false;
      meet(id, spec, off, (p, from, land) => {
        const fresh = p.tick - blow > 1; blow = p.tick;
        if (fresh && p.tick - at >= PARRY_TICKS) {
          p.b.facing = Math.sign(from - p.x) || 1; p.invul = 0; p.start("guard", 25); p.action.age = 5;
          if (Math.sign(from - p.x) !== p.b.facing) return false; // struck from its own middle: no side to face
          assert.equal(land(), "parry", `${spec.kind}: the blow is parried`); at = p.tick; side = p.b.facing; whole = true; parries++; return "parry";
        }
        if (fresh) whole = false;
        // A blow no parry met, or a second one from the other side (Malakor's next wave): not this check's business.
        if (p.tick - at >= PARRY_TICKS || (!whole && Math.sign(from - p.x) !== side)) return false;
        const hp = p.hp; p.invul = 0; land();
        assert.equal(p.hp, hp, `${spec.kind}: tick ${p.tick - at} after its blow was parried from ${off} still hurt`);
        return false;
      });
    }
    if (contact) {
      assert(contact < PARRY_TICKS, `${spec.kind}'s blow stays ${contact} ticks, longer than a parry turns`);
      assert(parries, `${spec.kind}'s blow was never parried`);
      rows.push({ kind: spec.kind, contact, parries });
    }
  }
  assert(rows.length >= 12, `Only ${rows.length} foes with a blockable blow were met`);
  // What a parry does not do: turn a blow from behind, one that cannot be blocked, or one after its time.
  const ready = () => { const g = new Practice(() => {}, "ring"), p = g.player; p.invul = 0; p.start("guard", 25); p.action.age = 5; const f = p.b.facing; assert.equal(p.hurt(8, p.x + 10 * f), "parry"); assert.equal(p.hurt(8, p.x + 10 * f), false); return { p, f }; };
  { const { p, f } = ready(); p.tick += 3; assert.equal(p.hurt(8, p.x - 10 * f), true, "A blow from behind still lands"); }
  { const { p, f } = ready(); assert.equal(p.hurt(8, p.x + 10 * f, false), true, "An unblockable blow still lands"); }
  { const { p, f } = ready(); p.tick += PARRY_TICKS; assert.equal(p.hurt(8, p.x + 10 * f), true, "The next blow, after the parry's time, lands"); }
  return rows;
}
