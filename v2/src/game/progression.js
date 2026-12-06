import { CONFIG } from "../config.js";

export function caps(state) {
  const loss = state.gates.filter(Boolean).length;
  const embers = Object.values(state.spent).filter(value => value === "ember").length;
  return {
    hp: CONFIG.masksByLoss[loss],
    soul: 100 - loss * 10 + 2 * embers,
    power: 20, // weapon damage never drops as Relics are given (owner, 2026-12-06)
  };
}
