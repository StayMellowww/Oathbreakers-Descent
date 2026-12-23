// How the test player uses the wings' machines (docs/design/WINGS-REBUILD.md): scales, gold lifts, bells and clockwork steps.
import assert from "node:assert/strict";
import { onDeck } from "../src/game/decks.js";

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
    d.descend(from, p().feet);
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
