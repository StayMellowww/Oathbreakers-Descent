// The Vessel's Wards and Soul, drawn over the game's top left corner in its own pixels (5.13). One shield a Ward,
// hollow once lost; a violet bar for Soul, notched at each Focus it can pay for. A blow of two Wards cracks it white.
export const HUD = { w: 92, h: 24, step: 10 };
const SHIELD = ["0111110", "1222231", "1222231", "1222331", "1223331", "0123310", "0012100", "0001000"];
const FULL = { 1: "#0b0912", 2: "#e9e2f4", 3: "#a797c8" }, LOST = { 1: "#5b5270", 2: "#0b0912", 3: "#0b0912" };

export function drawHud(g, { hp, most, soul, soulMost, cost, cracked = false }) {
  g.clearRect(0, 0, HUD.w, HUD.h);
  for (let i = 0; i < most; i++) SHIELD.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === "0") return;
    g.fillStyle = (i < hp ? FULL : LOST)[c];
    g.fillRect(1 + i * HUD.step + x, 1 + y, 1, 1);
  }));
  const w = Math.round(soulMost * 0.7), y = 13;
  g.fillStyle = "#0b0912"; g.fillRect(0, y, w + 2, 5);
  g.fillStyle = "#2a2140"; g.fillRect(1, y + 1, w, 3);
  const full = Math.round(w * Math.min(1, soul / soulMost));
  g.fillStyle = "#8f6fe0"; g.fillRect(1, y + 1, full, 3);
  g.fillStyle = "#d9c9ff"; g.fillRect(1, y + 1, full, 1);
  g.fillStyle = "#0b0912"; for (let s = cost; s < soulMost; s += cost) g.fillRect(1 + Math.round(w * s / soulMost), y + 2, 1, 2);
  if (!cracked) return;
  g.fillStyle = "#ffffff";
  const width = most * HUD.step;
  for (let x = 0; x < width; x++) g.fillRect(x, 4 + [0, 1, 2, 3, 2, 1, 0, -1, -2, -1][x % 10], 1, 2);
}
