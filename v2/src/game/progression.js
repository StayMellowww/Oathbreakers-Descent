import { CONFIG } from "../config.js";

// The Relics given and not yet come home: Nehushtar's tearing-out sets them free (5.9a, `regained`).
export const lostRelics = state => state.gates.filter(id => id && !state.regained?.includes(id));

export function caps(state) {
  const loss = lostRelics(state).length;
  const embers = Object.values(state.spent).filter(value => value === "ember").length;
  return {
    hp: CONFIG.masksByLoss[loss],
    soul: 100 - loss * 10 + 2 * embers,
    power: 20, // weapon damage never drops as Relics are given (owner, 2026-12-06)
  };
}
