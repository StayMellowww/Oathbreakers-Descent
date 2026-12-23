// How the test player uses the wings' machines (docs/design/WINGS-REBUILD.md): scales, gold lifts, bells and clockwork steps.
import assert from "node:assert/strict";
import { onDeck } from "../src/game/decks.js";
import { Practice } from "../src/game/practice.js";

export function machineMoves(d) {
  const p = () => d.game.player, room = () => d.game.room, deck = id => room().decks.find(k => k.id === id);
  // Over a scale from one bank to the other: on to the near pan, straight across to the far one, and off.
  function scale(id, dir, off) {
    for (const end of dir > 0 ? ["west", "east"] : ["east", "west"]) {
      const k = deck(`${id}-${end}`);
      d.leap(k.x + k.w / 2);
      assert.equal(onDeck(room(), p())?.id, k.id, `The Vessel stands on ${k.id}, not at ${p().x},${p().feet}`);
      d.walk(k.x + k.w / 2 + dir * (k.w / 2 - 6));
    }
    d.leap(off); d.settle();
    assert(!onDeck(room(), p()), `The Vessel is off the ${id}`);
  }
  // Up on a gold lift: strike its sack, step on to the pan while the gold pours, ride to the top.
  function lift(id, from, off) {
    const k = deck(id);
    d.walk(from); d.settle();
    for (let i = 0; i < 40 && p().b.facing !== Math.sign(k.sack.x - p().x); i++) d.input(1, Math.sign(k.sack.x - p().x));
    d.input(1, 0, { command: "attack" });
    for (let i = 0; i < 30 && k.state === "rest"; i++) d.input(1, 0);
    assert.notEqual(k.state, "rest", `The blade opens the sack of ${id}`);
    for (let i = 0; i < 900 && k.state !== "rest"; i++) d.input(1, 0);
    assert.equal(k.y, k.low, `${id} comes back down by itself`);
    d.input(1, 0, { command: "attack" });
    for (let i = 0; i < 30 && k.state === "rest"; i++) d.input(1, 0);
    d.leap(k.x + k.w / 2);
    for (let i = 0; i < 300 && k.state !== "hold"; i++) d.input(1, 0);
    assert.equal(onDeck(room(), p())?.id, id, `${id} carries the Vessel up`);
    assert.equal(p().feet, k.top);
    d.leap(off); d.settle();
  }
  // From bell to bell: when each swings nearest, jump for where it will be.
  function bells(ids, off) {
    let at = null;
    for (const id of ids) {
      const k = deck(id), near = Math.sign((at ? at.mid : p().x) - k.mid), want = k.mid + near * k.swing;
      let i = 0;
      for (; i < 600 && Math.abs(k.at(room().age + 26).x + k.w / 2 - want) > 1; i++) d.input(1, 0);
      for (let n = 0; n < 1; n++) d.leap(want);
      assert.equal(onDeck(room(), p())?.id, id, `The Vessel stands on ${id}, not at ${p().x},${p().feet}`);
      at = k;
    }
    const far = Math.sign(off - at.mid);
    for (let i = 0; i < 600 && (at.x + at.w / 2 - at.mid) * far < at.swing - 1; i++) d.input(1, 0);
    d.leap(off); d.settle();
    assert(!onDeck(room(), p()), "The Vessel is off the bells");
  }
  // On to a clockwork step at one end, and still to its other. Boards only with time to spare.
  function step(id, end) {
    const k = deck(id), far = end === "from" ? "to" : "from";
    for (let i = 0; i < 700 && !(k.stop(room().age).at === end && k.stop(room().age).left > 46); i++) d.input(1, 0);
    d.leap(k.x + k.w / 2);
    assert.equal(onDeck(room(), p())?.id, id, `The Vessel stands on ${id}, not at ${p().x},${p().feet}`);
    for (let i = 0; i < 300 && k.stop(room().age).at !== far; i++) d.input(1, 0);
    assert.equal(onDeck(room(), p())?.id, id, `${id} carries the Vessel to its other end`);
  }
  const steps = (ids, off) => { ids.forEach(([id, end]) => step(id, end)); d.leap(off); d.settle(); assert(!onDeck(room(), p()), "The Vessel is off the steps"); };
  return { scale, lift, deck, bells, steps };
}

// Every bed and belt of thorns: a fall into it costs one Ward and puts the Vessel back on the ground it left; a blow
// just before costs no second; arrivals, shrines and every enemy keep off them; and nothing climbs past them.
export function thornChecks(ids) {
  const out = [];
  for (const id of ids) {
    const room = new Practice(() => {}, id).room, beds = room.pools.filter(p => p.thorns);
    assert(beds.length, `${id} has thorns`);
    for (const p of beds) {
      const mid = (p.x0 + p.x1) / 2, inside = (x, feet) => x > p.x0 - 12 && x < p.x1 + 12 && feet > p.line - 24 && !(feet > (p.foot ?? Infinity));
      for (const d of room.doors) assert(!inside(d.x, d.feet), `${id}: door ${d.id} opens on to thorns`);
      if (room.rest) assert(!inside(room.rest.x, room.rest.feet), `${id}: the shrine stands in thorns`);
      for (const d of room.decks) for (let y = d.y, i = 0; i < 700; i++) { if (d.at) y = d.at(i).y; else if (d.beam) y = d.level + d.beam.range; assert(p.foot || !inside(d.x + d.w / 2, y - 24) || y <= p.line + 6, `${id}: ${d.id} dips into the thorns`); }
      for (const struck of [false, true]) {
        const g = new Practice(() => {}, id), v = g.player; g.room.actors.forEach(a => { a.hp = 0; a.alive = false; });
        for (let i = 0; i < 20; i++) g.step({ move: 0 });
        const from = { ...g.safe };         v.place(mid, p.line + 2); v.b.grounded = false; if (struck) v.invul = 60;
        for (let i = 0; i < 40 && !g.lastDrown; i++) g.step({ move: 0 });
        assert(g.lastDrown, `${id}: a fall at ${mid} meets the thorns`);
        assert.equal(v.hp, struck ? 3 : 2, `${id}: thorns cost one Ward, and none just after a blow`);
        assert(Math.abs(v.x - from.x) < 1 && v.feet === from.feet, `${id}: back on the ground it left`);
      }
      out.push(`${id} ${p.x0}-${p.x1}`);
    }
  }
  return out;
}
