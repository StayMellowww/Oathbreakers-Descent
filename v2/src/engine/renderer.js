import { CONFIG } from "../config.js";
import { paintGreybox } from "../game/greybox-art.js";

// Pipeline at the native 640×360 pixel grid:
//   geometry  coded rectangles → G-buffer (albedo + emissive, normal + depth + occluder)
//   lighting  point lights with occluder shadows on background layers, ambient, depth fog,
//             light shafts and ordered dither → lit colour and a light-only buffer
//   bloom     bright and emissive pixels at half resolution, separable blur (two draws)
//   present   composite lit + bloom per native pixel, or a debug view, nearest upscale
// Rooms without a lighting record skip the lit work and present their albedo unchanged.
const { width, height } = CONFIG;
const floatsPerVertex = 10;
const MAX_LIGHTS = 32;
export const VIEWS = ["final", "albedo", "normal", "depth", "occluder", "light", "bloom"];

const geometryVertex = `#version 300 es
layout(location=0) in vec2 position;
layout(location=1) in vec3 ink;
layout(location=2) in vec4 surface;   // emissive, normal x, normal y, depth
layout(location=3) in float occluder;
uniform vec2 resolution;
out mediump vec3 pixelInk;
out mediump vec4 pixelSurface;
out mediump float pixelOccluder;
void main() {
  vec2 clip = position / resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  pixelInk = ink;
  pixelSurface = surface;
  pixelOccluder = occluder;
}`;
const geometryFragment = `#version 300 es
precision mediump float;
in vec3 pixelInk;
in vec4 pixelSurface;
in float pixelOccluder;
layout(location=0) out vec4 albedo;
layout(location=1) out vec4 surface;
void main() {
  albedo = vec4(pixelInk, pixelSurface.x);
  surface = vec4(pixelSurface.yz * 0.5 + 0.5, pixelSurface.w, pixelOccluder);
}`;
const fullscreenVertex = `#version 300 es
void main() {
  vec2 uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;
const lightingFragment = `#version 300 es
precision highp float;
uniform sampler2D albedoTex;
uniform sampler2D surfaceTex;
uniform vec2 resolution;
uniform int count;
uniform vec4 lightA[${MAX_LIGHTS}]; // x, y (top-down px), radius, flags: 1 casts shadow, 2 skips the Vessel layer
uniform vec4 lightB[${MAX_LIGHTS}]; // r, g, b, intensity
uniform vec3 ambient;
uniform vec3 fogTop;
uniform vec3 fogBottom;
uniform vec3 fogCentre;
uniform vec2 fogFocus;
uniform float fogStrength;
uniform vec4 shaft;      // direction x, direction y, spacing, strength
uniform float mist;      // low mist over the bottom of the screen
layout(location=0) out vec4 lit;
layout(location=1) out vec4 lightOut;

float occluded(vec2 from, vec2 to) {
  // March from the pixel toward the light through the occluder mask. Stop short of the light.
  vec2 delta = to - from;
  float steps = clamp(length(delta) / 6.0, 4.0, 14.0);
  for (float i = 1.0; i < 14.0; i++) {
    if (i >= steps) break;
    vec2 p = from + delta * (i / steps) * 0.94;
    ivec2 texel = ivec2(p.x, resolution.y - 1.0 - p.y);
    if (texelFetch(surfaceTex, texel, 0).a > 0.5) return 1.0;
  }
  return 0.0;
}

void main() {
  ivec2 texel = ivec2(gl_FragCoord.xy);
  vec4 a = texelFetch(albedoTex, texel, 0);
  vec4 s = texelFetch(surfaceTex, texel, 0);
  vec2 p = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
  vec2 nxy = s.xy * 2.0 - 1.0;
  vec3 n = vec3(nxy, sqrt(max(0.0, 1.0 - dot(nxy, nxy))));
  float depth = s.z;
  vec3 light = ambient * mix(1.0, 0.65, depth);
  vec3 scatter = vec3(0.0); // light scattered by the haze around each source
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= count) break;
    vec2 d = lightA[i].xy - p;
    float dist = length(d);
    float radius = lightA[i].z;
    if (dist >= radius) continue;
    if (lightA[i].w > 1.5 && abs(depth - 0.15) < 0.01) continue; // a personal light never lights its bearer
    float fall = 1.0 - dist / radius;
    fall *= fall;
    float lambert = max(dot(n, normalize(vec3(d, 20.0))), 0.0);
    float reach = 1.0 - depth * 0.4;
    float shadow = 1.0;
    if (lightA[i].w > 0.5 && lightA[i].w < 1.5 && depth > 0.3 && s.a < 0.5) shadow = 1.0 - 0.8 * occluded(p, lightA[i].xy);
    light += lightB[i].rgb * lightB[i].w * fall * lambert * reach * shadow;
    scatter += lightB[i].rgb * lightB[i].w * pow(fall, 1.5);
  }
  vec3 colour = a.rgb * light + a.rgb * a.a;
  vec2 q = p / resolution;
  vec3 fog = mix(fogTop, fogBottom, q.y);
  float centre = 1.0 - smoothstep(0.0, 0.6, length((q - fogFocus) * vec2(1.0, 1.5)));
  fog = mix(fog, fogCentre, centre * centre);
  // Fine beams under a slow envelope: two or three shafts from the upper centre, not a repeating comb.
  float along = dot(p, shaft.xy);
  float envelope = pow(max(0.0, sin(along / (shaft.z * 6.5) + 0.9)), 3.0);
  float beam = pow(max(0.0, sin(along / shaft.z)), 6.0) * envelope * (1.0 - q.y * 0.85);
  fog += fogCentre * beam * shaft.w;
  float f = clamp(pow(depth, 2.2) * fogStrength, 0.0, 1.0);
  colour = mix(colour, fog, f);
  colour += scatter * 0.16 * (0.35 + f);
  colour += fogCentre * beam * shaft.w * 0.18 * (1.0 - f);
  colour = mix(colour, fogBottom * 1.3, smoothstep(0.72, 1.0, q.y) * mist * (0.4 + depth * 0.6));
  // 4×4 ordered dither keeps the gradients pixel-stepped instead of banded.
  int bayer[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  float dither = (float(bayer[(texel.y & 3) * 4 + (texel.x & 3)]) / 16.0 - 0.47) / 48.0;
  lit = vec4(colour + dither, 1.0);
  lightOut = vec4(light / (1.0 + light), 1.0);
}`;
const bloomFragment = `#version 300 es
precision mediump float;
uniform sampler2D source;
uniform sampler2D albedoTex;
uniform sampler2D surfaceTex;
uniform vec2 texel;      // source texel size
uniform vec2 direction;  // (0,0) extracts; otherwise a blur axis
uniform float threshold;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy * texel * (direction == vec2(0.0) ? 2.0 : 1.0);
  if (direction == vec2(0.0)) {
    vec3 sum = vec3(0.0);
    for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
      vec2 at = (floor(gl_FragCoord.xy) * 2.0 + vec2(x, y) + 0.5) * texel;
      vec3 c = texture(source, at).rgb;
      float e = texture(albedoTex, at).a;
      float near = 1.0 - step(0.5, texture(surfaceTex, at).b); // haze, shafts and distant glass never bloom
      float lum = dot(c, vec3(0.3, 0.5, 0.2));
      sum += c * near * max(e, smoothstep(threshold, threshold + 0.25, lum));
    }
    outColor = vec4(sum * 0.25, 1.0);
    return;
  }
  float w[5] = float[5](0.227, 0.194, 0.121, 0.054, 0.016);
  vec3 c = texture(source, uv).rgb * w[0];
  for (int i = 1; i < 5; i++) {
    c += texture(source, uv + direction * texel * float(i) * 1.5).rgb * w[i];
    c += texture(source, uv - direction * texel * float(i) * 1.5).rgb * w[i];
  }
  outColor = vec4(c, 1.0);
}`;
const presentFragment = `#version 300 es
precision mediump float;
uniform sampler2D litTex;
uniform sampler2D albedoTex;
uniform sampler2D surfaceTex;
uniform sampler2D lightTex;
uniform sampler2D bloomTex;
uniform vec4 view;   // x, y, w, h of the presentation rectangle in device pixels
uniform vec2 resolution;
uniform int mode;
uniform int unlit;
uniform float bloomStrength;
out vec4 outColor;
void main() {
  vec2 local = (gl_FragCoord.xy - view.xy) / view.zw;
  ivec2 texel = ivec2(clamp(floor(local * resolution), vec2(0.0), resolution - 1.0));
  vec2 snapped = (vec2(texel) + 0.5) / resolution;   // bloom is constant per native pixel
  vec4 a = texelFetch(albedoTex, texel, 0);
  vec4 s = texelFetch(surfaceTex, texel, 0);
  vec3 c;
  if (mode == 0) c = unlit == 1 ? a.rgb : texelFetch(litTex, texel, 0).rgb + texture(bloomTex, snapped).rgb * bloomStrength;
  else if (mode == 1) c = a.rgb;
  else if (mode == 2) c = vec3(s.xy, 1.0 - length(s.xy * 2.0 - 1.0) * 0.5);
  else if (mode == 3) c = vec3(1.0 - s.z);
  else if (mode == 4) c = mix(a.rgb * 0.25, vec3(1.0, 0.35, 0.2), s.a);
  else if (mode == 5) c = texelFetch(lightTex, texel, 0).rgb;
  else c = texture(bloomTex, snapped).rgb * 2.0 + vec3(a.a) * 0.15;
  outColor = vec4(c, 1.0);
}`;

export function fitViewport(bufferWidth, bufferHeight) {
  const available = Math.min(bufferWidth / width, bufferHeight / height);
  const scale = available >= 1 ? Math.floor(available) : available;
  const displayWidth = Math.max(1, Math.floor(width * scale));
  const displayHeight = Math.max(1, Math.floor(height * scale));
  return {
    x: Math.floor((bufferWidth - displayWidth) / 2),
    y: Math.floor((bufferHeight - displayHeight) / 2),
    width: displayWidth,
    height: displayHeight,
    scale,
  };
}

function shader(gl, type, source) {
  const result = gl.createShader(type);
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(result);
    gl.deleteShader(result);
    throw new Error(message || "WebGL2 shader could not compile.");
  }
  return result;
}

function program(gl, vertex, fragment) {
  const vertexShader = shader(gl, gl.VERTEX_SHADER, vertex);
  const fragmentShader = shader(gl, gl.FRAGMENT_SHADER, fragment);
  const result = gl.createProgram();
  gl.attachShader(result, vertexShader);
  gl.attachShader(result, fragmentShader);
  gl.linkProgram(result);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(result);
    gl.deleteProgram(result);
    throw new Error(message || "WebGL2 program could not link.");
  }
  const uniforms = {};
  for (let i = 0, n = gl.getProgramParameter(result, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const name = gl.getActiveUniform(result, i).name.replace(/\[0\]$/, "");
    uniforms[name] = gl.getUniformLocation(result, name);
  }
  return { id: result, uniforms };
}

// Opaque coded rectangles. Each carries a material: emissive, a 2D surface normal, a layer depth
// (0 near, 1 far sky) and whether it occludes light. Unset fields use the batch's current layer.
class RectangleBatch {
  constructor() {
    this.vertices = new Float32Array(4096 * 6 * floatsPerVertex);
    this.used = 0;
    this.layer(0.2, 0);
  }

  layer(depth, occluder = 0) {
    this.depth = depth;
    this.occluder = occluder;
  }

  rect(x, y, w, h, color, material) {
    if (w <= 0 || h <= 0) return;
    if (this.used + 6 * floatsPerVertex > this.vertices.length) {
      const expanded = new Float32Array(this.vertices.length * 2);
      expanded.set(this.vertices);
      this.vertices = expanded;
    }
    const e = material?.e ?? 0, nx = material?.nx ?? 0, ny = material?.ny ?? 0;
    const z = material?.z ?? this.depth, o = material?.o ?? this.occluder;
    const v = this.vertices;
    const corner = (px, py) => {
      let i = this.used;
      v[i++] = px; v[i++] = py; v[i++] = color[0]; v[i++] = color[1]; v[i++] = color[2];
      v[i++] = e; v[i++] = nx; v[i++] = ny; v[i++] = z; v[i++] = o;
      this.used = i;
    };
    corner(x, y); corner(x + w, y); corner(x, y + h);
    corner(x, y + h); corner(x + w, y); corner(x + w, y + h);
  }
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
    if (!this.gl) throw new Error("WebGL2 is required to display the game.");
    this.batch = new RectangleBatch();
    this.frame = 0;
    this.initialize();
    canvas.addEventListener("webglcontextlost", event => event.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => this.initialize());
  }

  get lost() {
    return this.gl.isContextLost();
  }

  target(w, h, filter, count = 1) {
    const gl = this.gl;
    const textures = [];
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    for (let i = 0; i < count; i++) {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
      textures.push(texture);
    }
    gl.drawBuffers(textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error("A render target is incomplete.");
    }
    return { framebuffer, textures, w, h };
  }

  initialize() {
    const gl = this.gl;
    this.geometryProgram = program(gl, geometryVertex, geometryFragment);
    this.lightingProgram = program(gl, fullscreenVertex, lightingFragment);
    this.bloomProgram = program(gl, fullscreenVertex, bloomFragment);
    this.presentProgram = program(gl, fullscreenVertex, presentFragment);
    this.geometryArray = gl.createVertexArray();
    this.emptyArray = gl.createVertexArray();
    this.buffer = gl.createBuffer();
    gl.bindVertexArray(this.geometryArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    const stride = floatsPerVertex * 4;
    [[0, 2, 0], [1, 3, 8], [2, 4, 20], [3, 1, 36]].forEach(([at, size, offset]) => {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
    });
    gl.useProgram(this.geometryProgram.id);
    gl.uniform2f(this.geometryProgram.uniforms.resolution, width, height);

    this.gbuffer = this.target(width, height, gl.NEAREST, 2);
    this.lit = this.target(width, height, gl.NEAREST, 2);
    this.bloomA = this.target(width / 2, height / 2, gl.LINEAR);
    this.bloomB = this.target(width / 2, height / 2, gl.LINEAR);
    // Kept for readPixels and older callers: the albedo target is the native colour grid.
    this.scene = this.gbuffer.framebuffer;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.timing = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    this.pendingGpu = [];
    this.gpuSamples = new Map();
    this.resize();
  }

  resize() {
    const dpr = globalThis.devicePixelRatio || 1;
    const bufferWidth = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const bufferHeight = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== bufferWidth) this.canvas.width = bufferWidth;
    if (this.canvas.height !== bufferHeight) this.canvas.height = bufferHeight;
    this.viewport = fitViewport(bufferWidth, bufferHeight);
  }

  screenToLogical(clientX, clientY) {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const view = this.viewport;
    const x = (clientX - bounds.left) * this.canvas.width / bounds.width - view.x;
    const y = (clientY - bounds.top) * this.canvas.height / bounds.height - view.y;
    if (x < 0 || y < 0 || x >= view.width || y >= view.height) return null;
    return { x: x * width / view.width, y: y * height / view.height };
  }

  get gpuTimingAvailable() {
    return Boolean(this.timing);
  }

  get graphics() {
    const gl = this.gl;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      vendor: gl.getParameter(debug?.UNMASKED_VENDOR_WEBGL ?? gl.VENDOR),
      renderer: gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
    };
  }

  collectGpuSamples() {
    const gl = this.gl;
    if (!this.timing || this.lost) return;
    if (gl.getParameter(this.timing.GPU_DISJOINT_EXT)) {
      for (const item of this.pendingGpu) gl.deleteQuery(item.query);
      this.pendingGpu.length = 0;
      for (const [frame, sample] of this.gpuSamples) {
        if (sample.passes.length < 2) this.gpuSamples.delete(frame);
      }
      return;
    }
    while (this.pendingGpu.length &&
      gl.getQueryParameter(this.pendingGpu[0].query, gl.QUERY_RESULT_AVAILABLE)) {
      const { frame, name, query } = this.pendingGpu.shift();
      const gpuMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(query);
      const sample = this.gpuSamples.get(frame) ?? { frame, gpuMs: 0, passes: [] };
      sample.gpuMs += gpuMs;
      sample.passes.push({ name, gpuMs });
      this.gpuSamples.set(frame, sample);
    }
    while (this.gpuSamples.size > 900) this.gpuSamples.delete(this.gpuSamples.keys().next().value);
  }

  takeGpuSamples() {
    this.collectGpuSamples();
    const samples = [];
    for (const [frame, sample] of this.gpuSamples) {
      if (sample.passes.length < 2) continue;
      samples.push(sample);
      this.gpuSamples.delete(frame);
    }
    return samples;
  }

  pass(name, profile, submit, drawCalls = 1) {
    const gl = this.gl;
    const start = performance.now();
    const query = profile ? gl.createQuery() : null;
    if (query) gl.beginQuery(this.timing.TIME_ELAPSED_EXT, query);
    submit();
    if (query) {
      gl.endQuery(this.timing.TIME_ELAPSED_EXT);
      this.pendingGpu.push({ frame: this.frame, name, query });
    }
    return { name, drawCalls, cpuMs: performance.now() - start };
  }

  fullscreen(target) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, target.w, target.h);
    gl.bindVertexArray(this.emptyArray);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  bind(unit, texture, location) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(location, unit);
  }

  draw(game, { profile = false } = {}) {
    if (this.lost) return null;
    const gl = this.gl;
    this.frame++;
    const begin = performance.now();
    this.resize();
    this.batch.used = 0;
    this.batch.layer(0.2, 0);
    const lighting = paintGreybox(this.batch, game, width, height) ?? null;
    const prepCpuMs = performance.now() - begin;
    if (profile || this.pendingGpu.length) this.collectGpuSamples();
    const timeGpu = profile && this.timing && this.pendingGpu.length <= 60;
    const mode = Math.max(0, VIEWS.indexOf(game.view ?? "final"));
    const passes = [];

    passes.push(this.pass("geometry", timeGpu, () => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.gbuffer.framebuffer);
      gl.viewport(0, 0, width, height);
      gl.useProgram(this.geometryProgram.id);
      gl.bindVertexArray(this.geometryArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.batch.vertices.subarray(0, this.batch.used), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, this.batch.used / floatsPerVertex);
    }));

    if (lighting) {
      const { uniforms: u, id } = this.lightingProgram;
      passes.push(this.pass("lighting", timeGpu, () => {
        gl.useProgram(id);
        this.bind(0, this.gbuffer.textures[0], u.albedoTex);
        this.bind(1, this.gbuffer.textures[1], u.surfaceTex);
        const lights = lighting.lights.slice(0, MAX_LIGHTS);
        const a = new Float32Array(MAX_LIGHTS * 4), b = new Float32Array(MAX_LIGHTS * 4);
        lights.forEach((light, i) => {
          a.set([light.x, light.y, light.radius, light.personal ? 2 : light.shadow ? 1 : 0], i * 4);
          b.set([...light.color, light.intensity ?? 1], i * 4);
        });
        gl.uniform2f(u.resolution, width, height);
        gl.uniform1i(u.count, lights.length);
        gl.uniform4fv(u.lightA, a);
        gl.uniform4fv(u.lightB, b);
        gl.uniform3fv(u.ambient, lighting.ambient);
        gl.uniform3fv(u.fogTop, lighting.fogTop);
        gl.uniform3fv(u.fogBottom, lighting.fogBottom);
        gl.uniform3fv(u.fogCentre, lighting.fogCentre);
        gl.uniform2fv(u.fogFocus, lighting.fogFocus ?? [0.5, 0.4]);
        gl.uniform1f(u.fogStrength, lighting.fogStrength ?? 0.9);
        gl.uniform4fv(u.shaft, lighting.shaft ?? [0.6, 0.8, 30, 0]);
        gl.uniform1f(u.mist, lighting.mist ?? 0);
        this.fullscreen(this.lit);
      }));
      const { uniforms: bu, id: bloomId } = this.bloomProgram;
      passes.push(this.pass("bloom", timeGpu, () => {
        gl.useProgram(bloomId);
        gl.uniform1f(bu.threshold, lighting.bloomThreshold ?? 0.72);
        this.bind(1, this.gbuffer.textures[0], bu.albedoTex);
        this.bind(2, this.gbuffer.textures[1], bu.surfaceTex);
        this.bind(0, this.lit.textures[0], bu.source);
        gl.uniform2f(bu.texel, 1 / width, 1 / height);
        gl.uniform2f(bu.direction, 0, 0);
        this.fullscreen(this.bloomA);
        gl.uniform2f(bu.texel, 2 / width, 2 / height);
        this.bind(0, this.bloomA.textures[0], bu.source);
        gl.uniform2f(bu.direction, 1, 0);
        this.fullscreen(this.bloomB);
        this.bind(0, this.bloomB.textures[0], bu.source);
        gl.uniform2f(bu.direction, 0, 1);
        this.fullscreen(this.bloomA);
      }, 3));
    }

    const { uniforms: pu, id: presentId } = this.presentProgram;
    passes.push(this.pass("present", timeGpu, () => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const view = this.viewport;
      const y = this.canvas.height - view.y - view.height;
      gl.viewport(view.x, y, view.width, view.height);
      gl.useProgram(presentId);
      this.bind(0, this.lit.textures[0], pu.litTex);
      this.bind(1, this.gbuffer.textures[0], pu.albedoTex);
      this.bind(2, this.gbuffer.textures[1], pu.surfaceTex);
      this.bind(3, this.lit.textures[1], pu.lightTex);
      this.bind(4, this.bloomA.textures[0], pu.bloomTex);
      gl.uniform4f(pu.view, view.x, y, view.width, view.height);
      gl.uniform2f(pu.resolution, width, height);
      gl.uniform1i(pu.mode, lighting || mode <= 4 ? mode : 1);
      gl.uniform1i(pu.unlit, lighting ? 0 : 1);
      gl.uniform1f(pu.bloomStrength, lighting?.bloom ?? 0);
      gl.bindVertexArray(this.emptyArray);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }));
    return {
      frame: this.frame, width, height, viewport: this.viewport, view: VIEWS[mode], lit: Boolean(lighting),
      lights: lighting?.lights.length ?? 0, rects: this.batch.used / floatsPerVertex / 6,
      drawCalls: passes.reduce((sum, pass) => sum + pass.drawCalls, 0),
      passes, prepCpuMs, cpuMs: performance.now() - begin,
    };
  }

  // Native-resolution pixels of the albedo grid (unlit rooms) or the lit result (lit rooms).
  readPixels() {
    if (this.lost) return null;
    const gl = this.gl;
    const stride = width * 4;
    const raw = new Uint8Array(stride * height);
    const ordered = new Uint8Array(raw.length);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.gbuffer.framebuffer);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (let y = 0; y < height; y++) {
      const source = (height - y - 1) * stride;
      ordered.set(raw.subarray(source, source + stride), y * stride);
    }
    return ordered;
  }
}
