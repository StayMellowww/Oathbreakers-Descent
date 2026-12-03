import { CONFIG } from "../config.js";
import { LIGHTING_GLSL, MAX_OCCLUDERS, packLights } from "./lighting.js";

const { width: W, height: H } = CONFIG;
import { WORLD_WIDTH, WORLD_HEIGHT } from "../game/world.js";
const CAPACITY = 2048;
const FLOATS = 16;

const SPRITE_VERT = `#version 300 es
layout(location=0) in vec4 a_rect;
uniform float u_cameraLift;
layout(location=1) in vec4 a_uv;
layout(location=2) in vec4 a_tint;
layout(location=3) in vec4 a_style;
out vec2 v_uv;
out vec2 v_point;
flat out vec4 v_tint;
flat out vec4 v_style;
void main() {
  const vec2 corners[4] = vec2[4](vec2(0,0), vec2(1,0), vec2(0,1), vec2(1,1));
  vec2 q = corners[gl_VertexID];
  vec2 local = (q - 0.5) * a_rect.zw;
  float c = cos(a_style.z);
  float s = sin(a_style.z);
  v_point = a_rect.xy + a_rect.zw * 0.5 + mat2(c,s,-s,c) * local;
  gl_Position = vec4(v_point.x / ${WORLD_WIDTH/2}.0 - 1.0, 1.0 - (v_point.y-u_cameraLift) / ${WORLD_HEIGHT/2}.0, 0, 1);
  v_uv = mix(a_uv.xy, a_uv.zw, vec2(a_style.x < 0.0 ? 1.0-q.x : q.x, q.y));
  v_tint = a_tint;
  v_style = a_style;
}
`;
const SPRITE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_diffuse;
uniform sampler2D u_normal;
uniform sampler2D u_ink;
in vec2 v_uv;
in vec2 v_point;
flat in vec4 v_tint;
flat in vec4 v_style;
out vec4 pixel;
${LIGHTING_GLSL}
vec3 linearize(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
void main() {
  vec4 base = texture(u_diffuse, v_uv);
  // Negative style values carry the fraction of the effigy already turned to ash.
  if (v_style.w < 0.0) {
    vec2 cell = floor(v_uv * vec2(textureSize(u_diffuse, 0)) * 0.5);
    float grain = fract(sin(dot(cell, vec2(12.9898,78.233))) * 43758.5453);
    if (grain < -v_style.w) discard;
    if (grain < -v_style.w + 0.06) base.rgb = vec3(1.0,0.77,0.48);
  }
  float coverage = v_style.w > 0.5 ? base.a : step(0.5, base.a);
  float opacity = coverage * v_tint.a;
  if (opacity <= 0.0) discard;
  vec4 packedNormal = texture(u_normal, v_uv);
  vec3 n = packedNormal.rgb * 2.0 - 1.0;
  n.x *= v_style.x;
  float c = cos(v_style.z);
  float s = sin(v_style.z);
  n.xy = mat2(c,-s,s,c) * n.xy;
  n = normalize(n);
  float edge = texture(u_ink, v_uv).r;
  float rim = edge * v_style.y * (0.07 + 0.77 * pow(1.0 - max(0.0, n.z), 2.0));
  vec3 albedo = linearize(base.rgb) * v_tint.rgb;
  vec3 color = albedo * (shade(v_point, n) + packedNormal.a * 1.15) + rim * vec3(0.45, 0.64, 0.77);
  pixel = vec4(min(color, vec3(1.0)) * opacity, opacity);
}
`;

const PASS_VERT = `#version 300 es
out vec2 v_uv;
void main() {
  const vec2 p[4] = vec2[4](vec2(0,0), vec2(1,0), vec2(0,1), vec2(1,1));
  v_uv = p[gl_VertexID];
  gl_Position = vec4(v_uv * 2.0 - 1.0, 0, 1);
}`;

const POST_FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_scene;
uniform vec2 u_shake;
uniform float u_hit;
out vec4 pixel;
void main() {
  vec2 uv = v_uv + u_shake / vec2(480,270);
  float offset = floor(2.0 * u_hit + 0.5) / 480.0;
  vec3 scene = vec3(texture(u_scene, uv + vec2(offset,0)).r, texture(u_scene, uv).g,
    texture(u_scene, uv - vec2(offset,0)).b);
  float vignette = 1.0 - 0.22 * dot(v_uv - 0.5, v_uv - 0.5);
  pixel = vec4(mix(scene * vignette, vec3(0.9,0.67,0.45), u_hit * 0.10),1);
}`;

const PRESENT_FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_scene;
out vec4 pixel;
void main() {
  vec3 c = texture(u_scene,v_uv).rgb;
  pixel = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308),c)),1);
}`;

function link(gl, vert, frag) {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

export function fitViewport(width, height) {
  const fit = Math.min(width / W, height / H);
  const scale = fit >= 1 ? Math.floor(fit) : fit;
  const w = Math.max(1, Math.floor(W * scale + 1e-8));
  const h = Math.max(1, Math.floor(H * scale + 1e-8));
  return { x: Math.floor((width - w) / 2), y: Math.floor((height - h) / 2), w, h, scale };
}

export class Renderer {
  constructor(canvas, atlas, onContextChange = () => {}) {
    this.canvas = canvas;
    this.atlas = atlas;
    this.gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false });
    if (!this.gl) throw new Error("WebGL2 is unavailable in this browser.");
    this.instances = new Float32Array(CAPACITY * FLOATS);
    this.ready = false;
    this.init();
    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      this.ready = false;
      onContextChange(false);
    });
    canvas.addEventListener("webglcontextrestored", () => {
      try { this.init(); onContextChange(true); }
      catch (error) { onContextChange(false, error.message); }
    });
  }

  texture(w, h, data = null, single = false) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, single ? gl.R8 : gl.RGBA8, w, h, 0,
      single ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, data);
    return texture;
  }

  target() {
    const gl = this.gl;
    const texture = this.texture(W, H);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("Native framebuffer is incomplete.");
    return { fbo, texture };
  }

  init() {
    const gl = this.gl;
    const { side, diffuse, normals, edge } = this.atlas;
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < side || gl.getParameter(gl.MAX_UNIFORM_BLOCK_SIZE) < 1024) {
      throw new Error("The GPU cannot allocate the sprite atlas or light block.");
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.maps = [this.texture(side, side, diffuse), this.texture(side, side, normals), this.texture(side, side, edge, true)];
    this.scene = this.target();
    this.composition = this.target();
    this.sprite = link(gl, SPRITE_VERT, SPRITE_FRAG);
    this.post = link(gl, PASS_VERT, POST_FRAG);
    this.present = link(gl, PASS_VERT, PRESENT_FRAG);
    this.vao = gl.createVertexArray();
    this.passVao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.stream = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.stream);
    gl.bufferData(gl.ARRAY_BUFFER, this.instances.byteLength, gl.DYNAMIC_DRAW);
    let offset = 0;
    [4,4,4,4].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, FLOATS * 4, offset * 4);
      gl.vertexAttribDivisor(i, 1);
      offset += size;
    });
    this.lightBuffer = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.lightBuffer);
    gl.bufferData(gl.UNIFORM_BUFFER, 1024, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.lightBuffer);
    gl.uniformBlockBinding(this.sprite, gl.getUniformBlockIndex(this.sprite, "Lights"), 0);
    gl.useProgram(this.sprite);
    ["u_diffuse","u_normal","u_ink"].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(this.sprite, name), unit));
    this.cameraLift = gl.getUniformLocation(this.sprite, "u_cameraLift");
    this.lightCount = gl.getUniformLocation(this.sprite, "u_lightCount");
    this.blockCount = gl.getUniformLocation(this.sprite, "u_blockCount");
    this.blocks = gl.getUniformLocation(this.sprite, "u_blocks[0]");
    this.rayCount = gl.getUniformLocation(this.sprite, "u_rayCount");
    this.rays = gl.getUniformLocation(this.sprite, "u_rays[0]");
    this.hit = gl.getUniformLocation(this.post, "u_hit");
    this.shake = gl.getUniformLocation(this.post, "u_shake");
    this.ready = true;
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(bounds.width * dpr));
    const h = Math.max(1, Math.round(bounds.height * dpr));
    if (w !== this.canvas.width) this.canvas.width = w;
    if (h !== this.canvas.height) this.canvas.height = h;
    this.viewport = fitViewport(w, h);
  }

  pointer(clientX, clientY) {
    const b = this.canvas.getBoundingClientRect();
    if (!b.width || !b.height || !this.viewport) return null;
    const v = this.viewport;
    const x = ((clientX - b.left) * this.canvas.width / b.width - v.x) / v.w;
    const y = ((clientY - b.top) * this.canvas.height / b.height - v.y) / v.h;
    return x >= 0 && x < 1 && y >= 0 && y < 1 ? { x: x * WORLD_WIDTH, y: y * WORLD_HEIGHT } : null;
  }

  begin(lights, blocks, tick, rays = [], lift = 0) {
    if (!this.ready) return false;
    const gl = this.gl;
    this.resize();
    this.count = 0;
    this.drawCalls = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fbo);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0.003, 0.004, 0.009, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.sprite);
    gl.bindVertexArray(this.vao);
    gl.uniform1f(this.cameraLift, Math.round(lift));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.maps.forEach((map, index) => this.bindTexture(map, index));
    const packed = packLights(lights, WORLD_WIDTH, WORLD_HEIGHT, tick);
    this.visibleLights = packed.count;
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.lightBuffer);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, packed.data);
    gl.uniform1i(this.lightCount, packed.count);
    const occluders = blocks.slice(0, MAX_OCCLUDERS);
    gl.uniform1i(this.blockCount, occluders.length);
    if (occluders.length) gl.uniform4fv(this.blocks, occluders.flatMap(b => [b.x,b.y,b.w,b.h]));
    const windows = rays.slice(0, 2);
    gl.uniform1i(this.rayCount, windows.length);
    if (windows.length) gl.uniform4fv(this.rays, windows.flat());
    return true;
  }

  draw(id, x, y, { w, h, flip = false, tint = [1,1,1,1], rim = 0, angle = 0, dissolve = 0 } = {}) {
    const { side, regions } = this.atlas;
    const s = regions[id];
    if (!s) throw new Error("Unknown sprite " + id);
    if (this.count === CAPACITY) this.flush();
    this.instances.set([
      Math.round(x*2)/2, Math.round(y*2)/2, w ?? s.w, h ?? s.h,
      s.x / side, s.y / side, (s.x + s.w) / side, (s.y + s.h) / side,
      ...tint, flip ? -1 : 1, rim, angle, dissolve>0?-dissolve:(s.soft ? 1 : 0),
    ], this.count++ * FLOATS);
  }

  flush() {
    if (!this.count) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.stream);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instances, 0, this.count * FLOATS);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.count);
    this.drawCalls++;
    this.count = 0;
  }

  bindTexture(texture, unit) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  end({ impact = 0, punchX = 0, punchY = 0, tick = 0, reduced = false } = {}) {
    this.flush();
    const gl = this.gl;
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.passVao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.composition.fbo);
    gl.viewport(0, 0, W, H);
    gl.useProgram(this.post);
    gl.uniform1f(this.hit, reduced ? 0 : impact);
    const shakeX=Math.sin(tick*2.7)*impact*1.25+punchX*impact*1.1;
    const shakeY=Math.cos(tick*1.9)*impact*1.25+punchY*impact*1.1;
    gl.uniform2f(this.shake,reduced?0:Math.max(-2,Math.min(2,Math.round(shakeX))),
      reduced?0:Math.max(-2,Math.min(2,Math.round(shakeY))));
    this.bindTexture(this.scene.texture, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const v = this.viewport;
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(v.x, this.canvas.height - v.y - v.h, v.w, v.h);
    gl.useProgram(this.present);
    this.bindTexture(this.composition.texture, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.drawCalls += 2;
  }
}
