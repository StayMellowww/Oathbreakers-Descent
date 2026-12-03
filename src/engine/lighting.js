export const MAX_LIGHTS = 32;
export const MAX_OCCLUDERS = 12;

// Painterly depth planes retain the room's haze as their silhouettes overlap.
export function abbeyAtmosphere(camera, tick, wing = -1) {
  const drift = Math.sin(tick / 190) * 2;
  const sun = 341 - camera * 0.32;
  const rays = [0,1].map(i => [((sun + i * 251) % 520 + 520) % 520 - 30, -9, -83 + drift, 224]);
  const color = wing < 0 ? [1,0.77,0.47] : [1,0.52 + (wing%3)*0.10,0.44];
  const lights = rays.map(([x,y]) => ({x,y:y+54,radius:156,z:76,color,intensity:0.55}));
  return {lights,rays};
}

export function packLights(lights, width, height, tick) {
  const visible = lights.filter(l => l.x + l.radius >= 0 && l.y + l.radius >= 0 &&
    l.x - l.radius <= width && l.y - l.radius <= height)
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) ||
      Math.hypot(a.x - width / 2, a.y - height / 2) - Math.hypot(b.x - width / 2, b.y - height / 2))
    .slice(0, MAX_LIGHTS);
  const data = new Float32Array(MAX_LIGHTS * 8);
  visible.forEach((light, i) => {
    const phase = tick * 0.19 + (light.seed ?? 0);
    const tremor = light.flicker ? Math.sin(phase) + 0.4 * Math.sin(phase * 2.7) : 0;
    data.set([light.x + tremor * 1.5, light.y + tremor, light.radius, light.z ?? 28], i * 4);
    data.set([...light.color, light.intensity * (1 + tremor * 0.14) * (light.shadow ? -1 : 1)], (MAX_LIGHTS + i) * 4);
  });
  return { data, count: visible.length };
}

export const LIGHTING_GLSL = `
layout(std140) uniform Lights {
  vec4 positions[32];
  vec4 colors[32];
};
uniform int u_lightCount;
uniform int u_blockCount;
uniform vec4 u_blocks[12];
uniform int u_rayCount;
uniform vec4 u_rays[2];

float shadow(vec2 from, vec2 to) {
  vec2 delta = to - from;
  vec2 direction = mix(vec2(-1.0), vec2(1.0), step(vec2(0.0), delta));
  vec2 safe = direction * max(abs(delta), vec2(0.00001));
  for (int i = 0; i < u_blockCount; ++i) {
    vec4 b = u_blocks[i];
    vec2 lo = b.xy;
    vec2 hi = b.xy + b.zw;
    if (all(greaterThanEqual(to, lo)) && all(lessThanEqual(to, hi))) continue;
    vec2 a = (lo - from) / safe;
    vec2 z = (hi - from) / safe;
    vec2 nearHit = min(a, z);
    vec2 farHit = max(a, z);
    float enter = max(nearHit.x, nearHit.y);
    float exit = min(farHit.x, farHit.y);
    if (enter > 0.0 && enter < 0.991 && exit >= enter) return 0.19;
  }
  return 1.0;
}

vec3 shade(vec2 point, vec3 n) {
  vec3 lit = vec3(0.30, 0.32, 0.42);
  for (int i = 0; i < u_lightCount; ++i) {
    vec4 p = positions[i];
    vec2 delta = p.xy - point;
    float falloff = 1.0 - dot(delta, delta) / (p.z * p.z);
    if (falloff <= 0.0) continue;
    vec4 c = colors[i];
    vec3 direction = normalize(vec3(delta.x, -delta.y, p.w));
    float visibility = c.w < 0.0 ? shadow(p.xy, point) : 1.0;
    lit += c.rgb * abs(c.w) * max(0.0, dot(n, direction)) * falloff * falloff * visibility;
  }
  for (int i = 0; i < u_rayCount; ++i) {
    vec4 r = u_rays[i];
    float depth = (point.y - r.y) / r.w;
    if (depth <= 0.0 || depth >= 1.0) continue;
    float pane = (point.x - r.x - r.z * depth) / (7.0 + 14.0 * depth);
    if (abs(pane) >= 1.0) continue;
    float lead = abs(fract((pane + 1.0) * 1.5) - 0.5);
    vec3 glass = pane < -0.33 ? vec3(0.31,0.08,0.20) :
      pane < 0.33 ? vec3(0.10,0.29,0.38) : vec3(0.36,0.19,0.08);
    float bevel = max(0.0, dot(n, normalize(vec3(-r.z, r.w, 48.0))));
    lit += glass * bevel * (1.0 - depth) * smoothstep(0.0, 0.15, lead);
  }
  return lit;
}
`;
