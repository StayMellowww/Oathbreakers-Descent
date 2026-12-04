export const CONFIG = Object.freeze({
  IS_DEMO: false,
  width: 640,
  height: 360,
  tileSize: 8,
  masksByLoss: Object.freeze([8, 7, 7, 6, 5, 4, 4, 3]),
  hurtTicks: 66,
  dashCooldown: 21, // 0.35 s, the measured Emberwick dash cooldown
  crowdTicks: 73,
});
