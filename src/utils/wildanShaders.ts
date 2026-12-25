// Reverse-engineered WebGL2 shaders and atmospheric backdrop engine matching wildanniam.dev.
// Uses a single shared offscreen WebGL2 context for all 3D raymarched scenes (0..5) and a dedicated
// WebGL2 canvas for the animated sky, water horizon, and 18-strand silk-ribbon current.

export type BackdropPresetKey =
  | "afterglow"
  | "gallery"
  | "shelf"
  | "deepfield"
  | "record"
  | "portrait"
  | "pass"
  | "calm"
  | "dawn";

export type Art3DSceneId = 0 | 1 | 2 | 3 | 4 | 5;

interface LightGlow {
  x: number;
  y: number;
  rx: number;
  ry: number;
  color: string;
  a: number;
}

interface CurrentTarget {
  x?: number | "anchor";
  y?: number;
  angle?: number;
  amp?: number;
  width?: number;
  a?: number;
  pinch?: number;
}

interface CurrentConfig {
  x: number | "anchor";
  y: number;
  angle: number;
  amp: number;
  width: number;
  a: number;
  pinch?: number;
  to?: CurrentTarget;
}

export interface SkyPreset {
  ramp: [string, string, string];
  key: LightGlow;
  floor: LightGlow;
  horizon: { y: number; a: number };
  veil: number;
  zoom?: [number, number];
  current: CurrentConfig;
}

const C0 = { x: 0.62, y: 0.74, angle: 4 };
const C1 = { x: 0.6, y: 0.7, angle: 12 };
const C2 = { x: 0.57, y: 0.6, angle: 26 };
const C3 = { x: 0.52, y: 0.5, angle: 46 };
const C4 = { x: "anchor" as const, y: 0.45, angle: 90 };
const C5 = { x: 0.45, y: 0.82, angle: 168 };

const H_LOW = { y: 1.04, a: 0 };
const H_MID = { y: 0.58, a: 0 };

export const SKY_PRESETS: Record<BackdropPresetKey, SkyPreset> = {
  afterglow: {
    ramp: ["#0c0830", "#0c0830", "#1d1062"],
    key: { x: 0.5, y: -0.15, rx: 0.7, ry: 0.45, color: "#6d34ee", a: 0.2 },
    floor: { x: 0.78, y: 1.12, rx: 0.55, ry: 0.4, color: "#3b1ca8", a: 0.2 },
    horizon: { y: 1.04, a: 0.1 },
    veil: 0.6,
    current: { ...C0, amp: 0.06, width: 0.08, a: 0 },
  },
  gallery: {
    ramp: ["#05031a", "#0c0830", "#0c0830"],
    key: { x: 0.82, y: -0.08, rx: 0.5, ry: 0.4, color: "#6d34ee", a: 0.2 },
    floor: { x: 0.1, y: 1.08, rx: 0.5, ry: 0.4, color: "#3b1ca8", a: 0.32 },
    horizon: H_LOW,
    veil: 0.5,
    current: { ...C0, amp: 0.08, width: 0.1, a: 0 },
  },
  shelf: {
    ramp: ["#05031a", "#0c0830", "#0c0830"],
    key: { x: 0.8, y: -0.1, rx: 0.5, ry: 0.4, color: "#6d34ee", a: 0.16 },
    floor: { x: 0.2, y: 1.1, rx: 0.55, ry: 0.4, color: "#3b1ca8", a: 0.3 },
    horizon: H_LOW,
    veil: 0.5,
    current: { ...C0, amp: 0.08, width: 0.1, a: 0.85, to: C1 },
  },
  deepfield: {
    ramp: ["#05031a", "#05031a", "#0c0830"],
    key: { x: 0.5, y: -0.14, rx: 0.6, ry: 0.4, color: "#6d34ee", a: 0.14 },
    floor: { x: 0.5, y: 1.14, rx: 0.6, ry: 0.45, color: "#8b4dff", a: 0.16 },
    horizon: { y: 0.58, a: 0.12 },
    veil: 1,
    zoom: [1, 1.3],
    current: { ...C1, amp: 0.05, width: 0.06, a: 0.4, to: C2 },
  },
  record: {
    ramp: ["#05031a", "#0c0830", "#1d1062"],
    key: { x: 0.14, y: 0.08, rx: 0.45, ry: 0.4, color: "#8b4dff", a: 0.16 },
    floor: { x: 0.9, y: 1.12, rx: 0.5, ry: 0.4, color: "#3b1ca8", a: 0.26 },
    horizon: H_MID,
    veil: 0.4,
    current: { ...C2, amp: 0.08, width: 0.1, a: 0.6, to: C3 },
  },
  portrait: {
    ramp: ["#0c0830", "#0c0830", "#05031a"],
    key: { x: 0.5, y: 0.32, rx: 0.34, ry: 0.36, color: "#8b4dff", a: 0.16 },
    floor: { x: 0.7, y: 1.15, rx: 0.5, ry: 0.4, color: "#3b1ca8", a: 0.25 },
    horizon: H_MID,
    veil: 0.4,
    current: { ...C3, amp: 0.07, width: 0.12, a: 0.85, to: C4 },
  },
  pass: {
    ramp: ["#0c0830", "#0c0830", "#05031a"],
    key: { x: 0.3, y: 0.3, rx: 0.34, ry: 0.42, color: "#8b4dff", a: 0.14 },
    floor: { x: 0.7, y: 1.15, rx: 0.5, ry: 0.4, color: "#3b1ca8", a: 0.22 },
    horizon: H_MID,
    veil: 0.35,
    current: { ...C4, amp: 0.05, width: 0.08, a: 0.85, pinch: 1 },
  },
  calm: {
    ramp: ["#05031a", "#05031a", "#1d1062"],
    key: { x: 0.5, y: -0.2, rx: 0.5, ry: 0.4, color: "#6d34ee", a: 0 },
    floor: { x: 0.5, y: 1.18, rx: 0.7, ry: 0.45, color: "#3b1ca8", a: 0.34 },
    horizon: H_MID,
    veil: 0.3,
    current: { ...C4, amp: 0.05, width: 0.08, a: 0.6, to: C5 },
  },
  dawn: {
    ramp: ["#05031a", "#0c0830", "#1d1062"],
    key: { x: 0.3, y: -0.2, rx: 0.5, ry: 0.4, color: "#6d34ee", a: 0.1 },
    floor: { x: 0.5, y: 1.1, rx: 0.7, ry: 0.45, color: "#6d34ee", a: 0.12 },
    horizon: H_MID,
    veil: 0.6,
    current: { ...C5, amp: 0.05, width: 0.08, a: 0 },
  },
};

const UNIFORM_COUNT = 36;

export function isBackdropPreset(v: string | undefined | null): v is BackdropPresetKey {
  return !!v && v in SKY_PRESETS;
}

const easeBezier = (() => {
  const cx = 3 * 0.65;
  const bx = 3 * (0.4 - 0.65) - cx;
  const ax = 1 - cx - bx;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const sampleY = (t: number) => ((1 - 3) * t + 3) * t * t; // y1=0, y2=1 -> (3 - 2t) t^2
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      const d = sampleDerivX(t);
      if (Math.abs(err) < 1e-6) return sampleY(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 30; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) break;
      if (err > 0) hi = t;
      else lo = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
})();

const hexRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

function computeWeights(
  centerY: number,
  rects: Array<{ top: number; bottom: number }>,
  halfVh: number,
): number[] {
  const ramp = (edge: number) =>
    easeBezier(Math.min(1, Math.max(0, (centerY - (edge - halfVh)) / (2 * halfVh))));
  const raw = rects.map(
    (r, i) =>
      (i === 0 ? 1 : ramp(r.top)) * (i === rects.length - 1 ? 1 : 1 - ramp(r.bottom)),
  );
  const sum = raw.reduce((acc, v) => acc + v, 0) || 1;
  return raw.map((v) => v / sum);
}

function packUniforms(
  presets: SkyPreset[],
  weights: number[],
  zoomProg: number[],
  isNarrow: boolean,
  curProg: number[],
  anchorX: number,
): Float32Array {
  const out = new Float32Array(UNIFORM_COUNT);
  presets.forEach((p, idx) => {
    const w = weights[idx];
    if (!w) return;
    let o = 0;
    const add = (val: number) => {
      out[o++] += val * w;
    };
    for (const c of p.ramp) {
      for (const ch of hexRgb(c)) add(ch);
    }
    for (const g of [p.key, p.floor]) {
      add(g.x);
      add(g.y);
      add(g.rx * (isNarrow ? 1.6 : 1));
      add(g.ry);
      for (const ch of hexRgb(g.color)) add(ch);
      add(g.a);
    }
    add(p.horizon.y);
    add(p.horizon.a * w * (isNarrow ? 0.6 : 1));
    add(p.veil);
    add(p.zoom && !isNarrow ? p.zoom[0] + (p.zoom[1] - p.zoom[0]) * zoomProg[idx] : 1);

    const cur = p.current;
    const cp = curProg[idx] ?? 0;
    const resolveX = (v: number | "anchor") => (v === "anchor" ? anchorX : v);
    const lerp = (a: number, b: number | undefined) => a + ((b ?? a) - a) * cp;
    const to = cur.to ?? {};

    add(lerp(resolveX(cur.x), to.x === undefined ? undefined : resolveX(to.x)));
    add(lerp(cur.y, to.y));
    add(lerp(cur.angle, to.angle));
    add(lerp(cur.amp, to.amp));
    add(lerp(cur.width, to.width) * (isNarrow ? 1.4 : 1));
    add(lerp(cur.a, to.a) * (isNarrow ? 0.65 : 1));
    add(lerp(cur.pinch ?? 0, to.pinch));
  });
  return out;
}

const BACKDROP_VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const BACKDROP_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uAspect, uT, uScroll, uVeil, uZoom;
uniform vec3 uRamp[3];
uniform vec4 uKeyGeo, uKeyCol, uFloorGeo, uFloorCol; // geo: x, y, rx, ry · col: rgb, alpha
uniform vec2 uHorizon;                                // y, alpha
uniform vec4 uCur;                                    // current: a point on it (x, y), wave height, half-width
uniform float uCurA, uPhase;                          // current strength; phase driven by scroll and time
uniform vec2 uCurT;                                   // current angle (radians, counterclockwise), pinch
uniform vec2 uClip;                                   // the Builder Pass's clip, where a pinched current ends
out vec4 outColor;

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; }
  return s;
}
float bloom(vec2 uv, vec4 g) { vec2 d = (uv - g.xy) / g.zw; return exp(-3. * dot(d, d)); }
float veil(vec2 uv) {
  vec2 c = vec2(.5, uHorizon.x), q = (uv - c) / uZoom + c;        // Moments: fly into the sky
  q = vec2(q.x * uAspect, q.y + uScroll * .12) * 1.25;             // far away: 0.12x parallax
  float w = fbm(q + vec2(uT * .011, -uT * .007));
  return smoothstep(.45, .85, fbm(q * 1.6 + 2.4 * vec2(w, .6 * w) + vec2(-uT * .006, uT * .004)));
}

// Screen uv to the current's own frame (in viewport heights): x runs along it, y across it, about
// the point uCur.xy, so the ribbon always lies along x however far it has turned.
vec2 currentFrame(vec2 uv) {
  vec2 c = vec2(uCur.x * uAspect, uCur.y);
  vec2 p = vec2(uv.x * uAspect, uv.y) - c;
  float cs = cos(uCurT.x), sn = sin(uCurT.x);
  return vec2(cs * p.x - sn * p.y, sn * p.x + cs * p.y) + c;
}

// Eighteen thin lines that make one silk ribbon. The ribbon waves, twists and sways as you scroll,
// and slow pulses of light run along each line. Pinched, it gathers into a strap that ends at the
// Builder Pass's clip: still waving higher up, calming only in the last stretch above the clip.
// Returns additive light.
vec3 current(vec2 f) {
  float x = f.x, ph = uPhase + uT * .045;
  float wave = .05 * sin(uPhase * 1.3) + uCur.z * (.7 * sin(x * 1.6 + ph) + .3 * sin(x * 3.1 - ph * 1.3 + 1.7));
  float tw = sin(x * 1.25 - ph * .8 + 2.);
  float hw = uCur.w * (.18 + .82 * abs(tw));
  float yc = uCur.y + wave, jit = 1., fade = 1.;
  if (uCurT.y > .001) {
    vec2 k = currentFrame(uClip);
    float d = x - k.x;                                              // > 0: above the clip
    float gather = uCurT.y * (1. - smoothstep(0., .5, d));         // narrows over the last half screen
    float settle = uCurT.y * (1. - smoothstep(0., .16, d));        // the waves calm just above the clip
    hw = mix(hw, .012 * (.8 + .2 * abs(tw)), gather * gather * (3. - 2. * gather));
    yc = mix(yc, k.y + wave * .5, uCurT.y * (1. - smoothstep(0., .45, d)));
    yc = mix(yc, k.y, settle);
    jit = 1. - settle;
    fade = 1. - smoothstep(0., .05, -d) * smoothstep(0., .5, uCurT.y); // it ends behind the clip until let go
  }
  float face = .55 + .45 * abs(tw);                                 // broadside to us: brighter
  vec3 acc = vec3(0.);
  for (int i = 0; i < 18; i++) {
    float fi = float(i), s = fi / 17. - .5;
    float yi = yc + s * 2. * hw + .003 * jit * sin(x * 7. + fi * .9 + ph * 2.);
    float d = abs(f.y - yi) * uRes.y;                               // canvas pixels
    float run = pow(.5 + .5 * sin(x * 3.6 - uT * .5 - fi * .33 + ph * 1.4), 6.);
    float edge = .5 + .5 * smoothstep(.25, .5, abs(s));
    vec3 tint = mix(vec3(.46, .3, .95), vec3(1., .69, 1.), run * .8 + .2 * smoothstep(.3, .5, abs(s)));
    acc += tint * (exp(-d * d / 1.1) * (.22 + .78 * run) + exp(-d / 12.) * .035) * edge;
  }
  return acc * face * fade;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes; // y down, like CSS
  vec3 col = uv.y < .55 ? mix(uRamp[0], uRamp[1], uv.y / .55) : mix(uRamp[1], uRamp[2], (uv.y - .55) / .45);
  float hz = uHorizon.x, sky = 1. - smoothstep(.15, .95, uv.y);
  vec2 m = uv;
  if (uHorizon.y > .001 && uv.y > hz) {                             // still violet water
    m = vec2(uv.x + (vnoise(vec2(uv.x * 48., (uv.y - hz) * 140. - uT * .5)) - .5) * .012, 2. * hz - uv.y);
    sky = .55 * (1. - smoothstep(0., .4, uv.y - hz)) * clamp(uHorizon.y * 10., 0., 1.);
  }
  col = mix(col, vec3(.427, .204, .933), veil(m) * sky * .06 * uVeil);
  vec4 kg = uKeyGeo + vec4(.025 * sin(uT * .2327), .02 * cos(uT * .2027), 0., 0.); // 27 s / 31 s orbits
  col = mix(col, uKeyCol.rgb, uKeyCol.a * bloom(uv, kg));
  col = mix(col, uFloorCol.rgb, uFloorCol.a * (.92 + .08 * sin(uT * .6981)) * bloom(uv, uFloorGeo)); // 9 s breathe
  float d = abs(uv.y - hz);
  col = mix(col, vec3(.812, .471, 1.), uHorizon.y * exp(-d / .012));
  col = mix(col, vec3(.427, .204, .933), uHorizon.y * .8 * exp(-d / .08));
  float L = dot(pow(max(col, 0.), vec3(2.2)), vec3(.2126, .7152, .0722)); // text-safe ceiling (L 0.022)
  if (L > .018) col *= pow((.018 + .004 * (1. - exp((.018 - L) / .004))) / L, 1. / 2.2);
  if (uCurA > .002) {
    vec3 c = current(currentFrame(uv)) * uCurA;
    col += c / (1. + c * 1.6);                                      // soft cap where lines cross
  }
  col += (h21(gl_FragCoord.xy + fract(uT * 7.) * 91.) - .5) / 255.;    // dither before 8-bit output
  outColor = vec4(col, 1.);
}`;

const BACKDROP_UNIFORMS = [
  "uRes",
  "uAspect",
  "uT",
  "uScroll",
  "uVeil",
  "uZoom",
  "uRamp",
  "uKeyGeo",
  "uKeyCol",
  "uFloorGeo",
  "uFloorCol",
  "uHorizon",
  "uCur",
  "uCurA",
  "uPhase",
  "uCurT",
  "uClip",
] as const;

export function runWildanBackdrop(canvas: HTMLCanvasElement): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (reduced || nav.connection?.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)) {
    return () => {};
  }

  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: "low-power",
  });
  if (!gl) return () => {};

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, BACKDROP_VERT);
  const fs = compile(gl.FRAGMENT_SHADER, BACKDROP_FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return () => {};

  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return () => {};
  }

  gl.useProgram(prog);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const locs = Object.fromEntries(
    BACKDROP_UNIFORMS.map((name) => [name, gl.getUniformLocation(prog, name)]),
  ) as Record<(typeof BACKDROP_UNIFORMS)[number], WebGLUniformLocation | null>;

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrowMQ = window.matchMedia("(max-width: 860px)");
  const frameInterval = 1000 / (coarse ? 20 : 24);

  let presets: SkyPreset[] = [];
  let rects: Array<{ top: number; bottom: number }> = [];
  let anchorX = 0.3;
  const clip = { x: 0.3, top: 0 };

  const measure = () => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-backdrop]"));
    presets = els.map((el) =>
      isBackdropPreset(el.dataset.backdrop)
        ? SKY_PRESETS[el.dataset.backdrop]
        : SKY_PRESETS.gallery,
    );
    const anchorRect = document
      .querySelector<HTMLElement>("[data-current-anchor]")
      ?.getBoundingClientRect();
    if (anchorRect) anchorX = (anchorRect.left + anchorRect.width / 2) / Math.max(1, innerWidth);
    const clipRect = document
      .querySelector<HTMLElement>("[data-current-clip]")
      ?.getBoundingClientRect();
    if (clipRect) {
      clip.x = (clipRect.left + clipRect.width / 2) / Math.max(1, innerWidth);
      clip.top = clipRect.top + scrollY;
    }
    rects = els.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY };
    });
    for (let i = 0; i < rects.length - 1; i++) {
      rects[i].bottom = rects[i + 1].top;
    }
  };

  let scale = 0.5;
  let lastW = 0;
  let lastH = 0;
  let needResize = true;
  const smooth = new Float32Array(UNIFORM_COUNT);
  let seeded = false;
  let elapsed = 0;
  let lastDraw = 0;
  let lastScrollAt = -1e9;
  let rafId = 0;
  let alive = true;

  const resizeIfNeeded = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    if (!needResize && w === lastW && lastH && Math.abs(h - lastH) / lastH < 0.15) return;
    lastW = w;
    lastH = h;
    scale = Math.min(0.65, Math.sqrt(640000 / Math.max(1, w * h)));
    canvas.width = Math.max(2, Math.round(w * scale));
    canvas.height = Math.max(2, Math.round(h * scale));
    needResize = false;
  };

  const loop = (now: number) => {
    if (!alive) return;
    rafId = requestAnimationFrame(loop);
    if (document.hidden || !rects.length) return;
    if (now - lastScrollAt >= 200 && now - lastDraw < frameInterval) return;

    const dt = lastDraw ? Math.min(now - lastDraw, 120) : 16;
    lastDraw = now;

    const vh = innerHeight || 1;
    const centerY = scrollY + vh / 2;
    const weights = computeWeights(centerY, rects, vh / 2);
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const zoomProg = rects.map((r) => clamp01((scrollY - r.top) / Math.max(1, r.bottom - r.top - vh)));
    const curProg = rects.map((r) => clamp01((centerY - r.top) / Math.max(1, r.bottom - r.top)));
    const target = packUniforms(presets, weights, zoomProg, narrowMQ.matches, curProg, anchorX);

    if (seeded) {
      const k = 1 - Math.exp(-dt / 220);
      for (let i = 0; i < UNIFORM_COUNT; i++) smooth[i] += (target[i] - smooth[i]) * k;
    } else {
      smooth.set(target);
      seeded = true;
    }

    elapsed += Math.min(dt, 100) / 1000;
    resizeIfNeeded();

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(locs.uRes, canvas.width, canvas.height);
    gl.uniform1f(locs.uAspect, canvas.width / Math.max(1, canvas.height));
    gl.uniform1f(locs.uT, elapsed);
    gl.uniform1f(locs.uScroll, scrollY / vh);
    gl.uniform3fv(locs.uRamp, smooth.subarray(0, 9));
    gl.uniform4fv(locs.uKeyGeo, smooth.subarray(9, 13));
    gl.uniform4fv(locs.uKeyCol, smooth.subarray(13, 17));
    gl.uniform4fv(locs.uFloorGeo, smooth.subarray(17, 21));
    gl.uniform4fv(locs.uFloorCol, smooth.subarray(21, 25));
    gl.uniform2fv(locs.uHorizon, smooth.subarray(25, 27));
    gl.uniform1f(locs.uVeil, smooth[27]);
    gl.uniform1f(locs.uZoom, smooth[28]);
    gl.uniform4f(locs.uCur, smooth[29], smooth[30], smooth[32], smooth[33]);
    gl.uniform1f(locs.uCurA, smooth[34]);
    gl.uniform2f(locs.uCurT, (smooth[31] * Math.PI) / 180, smooth[35]);
    gl.uniform2f(locs.uClip, clip.x, (clip.top - scrollY) / Math.max(1, canvas.clientHeight || vh));
    gl.uniform1f(locs.uPhase, (scrollY / vh) * 0.55);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!("ready" in canvas.dataset)) canvas.dataset.ready = "";
  };

  const onScroll = () => {
    lastScrollAt = performance.now();
  };
  const onMeasure = () => {
    measure();
    needResize = true;
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    alive = false;
    cancelAnimationFrame(rafId);
    delete canvas.dataset.ready;
  };

  measure();
  const ro = new ResizeObserver(onMeasure);
  ro.observe(document.body);
  ro.observe(canvas);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("load", onMeasure);
  document.fonts?.ready.then(onMeasure);
  canvas.addEventListener("webglcontextlost", onLost);
  rafId = requestAnimationFrame(loop);

  return () => {
    alive = false;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    removeEventListener("scroll", onScroll);
    removeEventListener("load", onMeasure);
    canvas.removeEventListener("webglcontextlost", onLost);
    delete canvas.dataset.ready;
    gl.deleteVertexArray(vao);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
}

// =====================================================================
// Shared Offscreen WebGL2 Raymarched 3D Art Engine (Scenes 0..5)
//   0: Stone Gate in still water (doorway light + dust motes)
//   1: Cosmic Sky Globe (Hammer projection, gravitational lens hover)
//   2: Obsidian Crystal (glowing green fractures + scan lens hover)
//   3: Liquid Chrome Sphere (rippling iridescent pool)
//   4: Three Split Stone Pillars (light pouring through seams)
//   5: Smoked Glass Mask (glowing blue eyes + drifting light motes)
// =====================================================================

const ART_VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const ART_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uT;
// One program per scene: the renderer defines SCENE, so the compiler drops the others.
#ifndef SCENE
#define SCENE 0
#endif
const int uScene = SCENE;
uniform sampler2D uSky;
// Always 0 (never set). Loop bounds that include it are unknown to the compiler, so Direct3D's
// compiler on Windows keeps these loops as loops instead of unrolling them into a huge program.
uniform int uZero;
uniform float uGlow;   // PayGate doorway light, 0..1
uniform float uPulse;  // Nova speaking, 0..1
uniform vec4 uFx;      // pointer x, y (screen uv), hover 0..1
uniform vec4 uTap;     // tap x, y (screen uv), seconds since the tap, 1 while it plays
uniform float uShift;  // lens shift, in uv: moves the scene sideways in a wide frame (the closing panel); 0 on cards
out vec4 outColor;

float gScan = 0.;      // Fradium: how much of the scan lens covers this pixel
float tapPart() { return uTap.w * sin(clamp(uTap.z * 2.4, 0., 3.1416)); } // Quorum: part, then close

#define TAU 6.2831853

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h31(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 5 + uZero; i++) { s += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= .5; } return s; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdBox2(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float sdRoundBox(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float sdOcta(vec3 p, float s) {
  p = abs(p); float m = p.x + p.y + p.z - s; vec3 q;
  if (3. * p.x < m) q = p.xyz; else if (3. * p.y < m) q = p.yzx; else if (3. * p.z < m) q = p.zxy; else return m * .57735027;
  float k = clamp(.5 * (q.z - q.y + s), 0., s); return length(vec3(q.x, q.y - s + k, q.z - k));
}
// voronoi: nearest distance, edge distance, cell id
vec3 vor(vec3 p) {
  vec3 i = floor(p), f = fract(p); float d1 = 8., d2 = 8., id = 0.;
  for (int z = -1; z <= 1 + uZero; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 g = vec3(x, y, z); vec3 c = i + g;
    vec3 r = g + vec3(h31(c), h31(c + 17.), h31(c + 31.)) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = h31(c + 5.3); } else if (d < d2) d2 = d;
  }
  return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), id);
}

// ---------- shapes ----------
const vec3 GATE = vec3(0., .70, 0.);
float arch(vec2 q, float w, float base) {
  float spring = .19;
  float b = sdBox2(q - vec2(0., (base + spring) * .5), vec2(w, (spring - base) * .5));
  return min(b, length(q - vec2(0., spring)) - w);
}
float doorway(vec2 q) { return arch(q, .25, -.9); }
float gateSdf(vec3 p) {
  vec3 q = p - GATE;
  float f2 = max(arch(q.xy, .47, -.70), -doorway(q.xy)) + .02;
  float dz = abs(q.z) - .11;
  return length(max(vec2(f2, dz), 0.)) + min(max(f2, dz), 0.) - .02 + (fbm(p * 7.) - .5) * .035;
}
float pillars(vec3 p, out float seam) {
  // the pointer splits the block wider; a tap parts it once and lets it close
  float gap = .018 + .05 * (.5 + .5 * sin(uT * .7)) + .07 * uFx.z + .09 * tapPart(); float d = 1e3;
  for (int i = -1; i <= 1; i++) {
    float fi = float(i); float hgt = fi == 0. ? .98 : .78;
    vec3 r = p - vec3(fi * (.25 + gap), hgt * .5, abs(fi) * .05);
    r.xz *= rot(-fi * (.16 + .1 * uFx.z + .08 * tapPart()));
    d = min(d, sdRoundBox(r, vec3(.115, hgt * .5, .14), .022));
  }
  seam = min(abs(abs(p.x) - (.125 + gap * .5)), 1.);
  return d + (fbm(p * 8.) - .5) * .03;
}
// Backgrounder: its raccoon mask in smoked glass (outline from Backgrounder's own mask icon)
float maskBand(vec2 p) {
  vec2 v[12] = vec2[12](vec2(-0.6983, 0.2300), vec2(-0.3867, 0.5067), vec2(0.0000, 0.6533), vec2(0.3867, 0.5067), vec2(0.6983, 0.2300), vec2(0.6717, 0.1983), vec2(0.3183, 0.1983), vec2(0.1367, 0.3317), vec2(0.0000, 0.3833), vec2(-0.1367, 0.3317), vec2(-0.3183, 0.1983), vec2(-0.6717, 0.1983));
  float d = dot(p - v[0], p - v[0]), s = 1.;
  for (int i = 0, j = 11; i < 12 + uZero; j = i, i++) {
    vec2 e = v[j] - v[i], q = p - v[i], b = q - e * clamp(dot(q, e) / dot(e, e), 0., 1.);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * q.y > e.y * q.x);
    if (all(c) || all(not(c))) s *= -1.;
  }
  return s * sqrt(d);
}
float maskEar(vec2 p) {
  vec2 v[6] = vec2[6](vec2(-0.6117, 0.5800), vec2(-0.7283, 0.9133), vec2(-0.6867, 1.0000), vec2(-0.6017, 1.0400), vec2(-0.4250, 0.9333), vec2(-0.2617, 0.8167));
  float d = dot(p - v[0], p - v[0]), s = 1.;
  for (int i = 0, j = 5; i < 6 + uZero; j = i, i++) {
    vec2 e = v[j] - v[i], q = p - v[i], b = q - e * clamp(dot(q, e) / dot(e, e), 0., 1.);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * q.y > e.y * q.x);
    if (all(c) || all(not(c))) s *= -1.;
  }
  return s * sqrt(d);
}
const vec2 EYE = vec2(-0.2900, 0.3767);
float maskA() { return -.22 + .07 * sin(uT * .35); }
vec3 maskLocal(vec3 p) { p.xz *= rot(maskA()); return p; }
float maskEye(vec2 q) { return length(vec2(-abs(q.x), q.y) - EYE) - 0.0817; }
float mask2D(vec2 q) {
  vec2 m = vec2(-abs(q.x), q.y);
  float db = sdBox2(q - vec2(0., .4255), vec2(.70, .228));
  if (db < .3) db = maskBand(q); // wide enough margin that the soft aura never sees the box
  float de = sdBox2(m - vec2(-.495, .81), vec2(.233, .23));
  if (de < .3) de = maskEar(m);
  float d = min(db, de);
  d = max(d, -maskEye(q));
  return min(d, length(q - vec2(0.0000, 0.0900)) - 0.1100);
}
float maskSdf(vec3 p) {
  vec3 q = maskLocal(p);
  // a cheap box around the whole face first: the outline is only traced near it
  vec3 bq = abs(q - vec3(0., .51, 0.)) - vec3(.74, .56, .12);
  float bd = length(max(bq, 0.)) + min(max(bq.x, max(bq.y, bq.z)), 0.);
  if (bd > .35) return bd; // far enough that the soft aura around the silhouette never sees the box
  vec2 e = vec2(mask2D(q.xy) + .045, abs(q.z) - .045);
  return min(max(e.x, e.y), 0.) + length(max(e, 0.)) - .045;
}
vec2 map(vec3 p) {
  if (uScene == 0) return vec2(gateSdf(p), 1.);
  if (uScene == 1) return vec2(length(p - vec3(0., .78, 0.)) - .72, 2.);
  if (uScene == 2) {
    vec3 q = p - vec3(0., .84, 0.); q.xz *= rot(uT * .22 + .5); q.y /= 1.75;
    return vec2((sdOcta(q, .46) - .01) * .55, 3.);
  }
  if (uScene == 3) {
    vec3 q = p - vec3(0., .86, 0.);
    // a liquid surface: slow swell plus a fine ring that travels down while it "speaks"
    float sp = .022 * sin(4. * q.x + uT * 1.4) * sin(3.5 * q.y + uT * 1.1) * sin(4. * q.z + uT * .9)
             + .012 * uPulse * sin(18. * q.y - uT * 6.);
    return vec2((length(q) - .56 + sp) * .8, 4.);
  }
  if (uScene == 5) return vec2(maskSdf(p), 6.);
  float s; return vec2(pillars(p, s), 5.);
}

// x: hit distance (-1 miss), y: material, z: closest approach (for the halo)
vec3 march(vec3 ro, vec3 rd, float tmax) {
  float t = 0., closest = 1e3;
  for (int i = 0; i < 140 + uZero; i++) {
    vec2 h = map(ro + rd * t); closest = min(closest, h.x / max(t, .3));
    if (h.x < .0006 + .001 * t) return vec3(t, h.y, 0.);
    t += h.x * .9; if (t > tmax) break;
  }
  return vec3(-1., 0., closest);
}
vec3 nrm(vec3 p) { vec2 e = vec2(.001, 0.); return normalize(vec3(map(p + e.xyy).x - map(p - e.xyy).x, map(p + e.yxy).x - map(p - e.yxy).x, map(p + e.yyx).x - map(p - e.yyx).x)); }
float shadow(vec3 ro, vec3 rd) { float r = 1., t = .02; for (int i = 0; i < 36 + uZero; i++) { float h = map(ro + rd * t).x; r = min(r, 10. * h / t); t += clamp(h, .012, .16); if (r < .002 || t > 3.) break; } return clamp(r, 0., 1.); }
float ao(vec3 p, vec3 n) { float o = 0., s = 1.; for (int i = 1; i <= 5 + uZero; i++) { float h = .03 * float(i); o += (h - map(p + n * h).x) * s; s *= .72; } return clamp(1. - 2.6 * o, 0., 1.); }

// ---------- world ----------
vec3 sky(vec3 rd) {
  float y = rd.y;
  vec3 c = mix(vec3(.30, .15, .78), vec3(.07, .03, .21), smoothstep(-.01, .16, y));
  c = mix(c, vec3(.010, .006, .04), smoothstep(.16, .62, y));
  vec2 g = vec2(rd.x * 1.6, (y - .05) * 2.8);
  c += vec3(.66, .38, 1.) * exp(-dot(g, g) * 3.6) * .42 + vec3(1., .66, .92) * exp(-abs(y - .004) * 80.) * .12;
  vec2 sp = vec2(atan(rd.x, -rd.z), y) * 130.; vec2 id = floor(sp);
  float st = step(.991, h21(id)) * smoothstep(.36, 0., length(fract(sp) - .5)) * smoothstep(.12, .5, y);
  return c + st * vec3(.92, .88, 1.) * (.35 + .65 * h21(id + 3.));
}
vec3 env(vec3 rd) {
  vec3 c = rd.y < 0. ? mix(vec3(.02, .01, .055), vec3(.46, .26, .98), exp(rd.y * 6.)) + vec3(1., .62, .9) * exp(-abs(rd.y) * 22.) * .35 : sky(rd);
  c += vec3(1., .9, 1.) * smoothstep(.12, .0, abs(rd.x + .55)) * smoothstep(.28, .0, abs(rd.y - .45)) * 1.4;
  c += vec3(.7, .55, 1.) * smoothstep(.2, .0, abs(rd.x - .7)) * smoothstep(.4, .0, abs(rd.y - .2)) * .9;
  return c;
}
vec3 haloTint() {
  if (uScene == 0) return vec3(.85, .62, 1.) * (.45 + .55 * uGlow);
  if (uScene == 1) return vec3(1., .58, .3);
  if (uScene == 2) return vec3(.42, 1., .66) * .7;
  if (uScene == 3) return vec3(.75, .6, 1.);
  if (uScene == 5) return vec3(.55, .72, 1.);
  return vec3(.6, .85, 1.);
}

const vec3 KEY = normalize(vec3(-.6, .62, .55));
const vec3 RIM = normalize(vec3(.35, .3, -1.));

// chiselled stone: faceted cells, thin dark seams, worn rims, wet near the waterline
vec3 stone(vec3 p, vec3 n, vec3 rd, float oc) {
  vec3 v = vor(p * 4.4);
  vec3 facet = vec3(h31(vec3(v.z * 91.)), h31(vec3(v.z * 37. + 3.)), h31(vec3(v.z * 53. + 7.))) - .5;
  vec3 grain = vec3(fbm(p * 26. + vec3(3., 0., 0.)), fbm(p * 26. + vec3(0., 5., 0.)), fbm(p * 26. + vec3(0., 0., 7.))) - .5;
  n = normalize(n + facet * .32 + grain * .14);
  float seamLine = smoothstep(.045, .0, v.y), wornRim = smoothstep(.13, .05, v.y) - seamLine;
  float wet = smoothstep(.2, .0, p.y);
  float dif = max(dot(n, KEY), 0.) * shadow(p + n * .012, KEY);
  float spec = pow(max(dot(reflect(rd, n), KEY), 0.), mix(14., 60., wet)) * mix(.25, .9, wet);
  float bk = pow(max(dot(n, RIM), 0.), 1.6), fr = pow(clamp(1. + dot(n, rd), 0., 1.), 3.);
  vec3 alb = mix(vec3(.19, .16, .48), vec3(.52, .48, .98), smoothstep(.28, .78, fbm(p * 3.2) + facet.x * .25));
  alb *= (.84 + .32 * fbm(p * 52.)) * (1. - .62 * seamLine) + wornRim * .07;
  alb *= 1. - .38 * wet;
  return alb * (.08 * oc + 1.4 * dif * vec3(1., .93, .98) + .16 * max(dot(n, vec3(.8, .1, .6)), 0.) * vec3(.6, .5, 1.))
       + vec3(.6, .36, 1.) * bk * .95 * oc + vec3(.75, .6, 1.) * fr * .32 + spec * vec3(1., .95, 1.) * (.3 + .7 * dif);
}

vec3 shade(vec3 p, vec3 rd, float m) {
  vec3 n = nrm(p);
  if (m > 5.5) {
    // smoked glass with light inside: the surface reflects the sky, a thin-film rim catches the
    // edges, and a cool glow lives deeper in the body, brightest along the eyes like a visor
    vec3 q = maskLocal(p);
    vec3 ref = reflect(rd, n);
    float fr = .04 + .96 * pow(1. - max(dot(n, -rd), 0.), 4.);
    float inner = smoothstep(0., .16, -mask2D(q.xy));
    vec3 irid = .5 + .5 * cos(TAU * (fr * .9 + vec3(0., .33, .67)) + 2.2);
    vec3 col = vec3(.012, .01, .035) + env(ref) * (.18 + fr * 1.5)
             + irid * (fr * .7 + .06) * vec3(.85, .9, 1.)
             + vec3(1., .97, 1.) * pow(max(dot(ref, KEY), 0.), 120.) * 2.6
             + vec3(.42, .6, 1.) * pow(max(dot(n, RIM), 0.), 3.) * .9;
    float visor = exp(-pow((q.y - EYE.y) * 9., 2.));
    col += vec3(.24, .38, 1.) * pow(inner, 1.4) * (1. - fr) * (.6 + .2 * sin(uT * .8)) * (1. + 1.6 * visor + .8 * uFx.z);
    float eye = exp(-max(maskEye(q.xy), 0.) * 16.) * (1. - fr);
    float nd = length(q.xy - vec2(0.0000, 0.0900));
    return col + vec3(.6, .8, 1.) * (eye * 1.3 + exp(-nd * 40.) * .7 * (1. - fr));
  }
  float oc = ao(p, n);
  if (m < 1.5) {
    vec3 col = stone(p, n, rd, oc);
    vec3 q = p - GATE;
    float spill = exp(-max(doorway(q.xy), 0.) * 16.) * (1. - smoothstep(0., .3, abs(q.z) - .11));
    return col + vec3(1., .78, .62) * spill * uGlow * 1.1;
  }
  if (m > 4.5) {
    vec3 col = stone(p, n, rd, oc);
    float s; pillars(p, s);
    return col + vec3(.62, .88, 1.) * exp(-s * 30.) * (.7 + .7 * (.5 + .5 * sin(uT * .7))) * 1.8 * (1. + 1.2 * uFx.z + 1.6 * tapPart());
  }
  if (m < 2.5) {
    vec3 q = p - vec3(0., .78, 0.); vec3 s = normalize(q);
    s.xy *= rot(.42); s.xz *= rot(uT * .06 + 1.2);
    float lat = asin(clamp(s.y, -1., 1.)), lon = atan(s.x, s.z);
    float z = sqrt(1. + cos(lat) * cos(lon * .5));
    vec2 uv = vec2(.5 - (cos(lat) * sin(lon * .5) / z) * .5, .5 - (sin(lat) / z) * .5); // Hammer projection, galactic
    float sk = textureLod(uSky, (uv - .5) * .994 + .5, .6).r;
    float lit = smoothstep(-.08, .42, dot(n, normalize(vec3(-.9, .3, .32))));
    vec3 col = vec3(1., .56, .22) * pow(sk, 1.55) * 6.5 * (.03 + .97 * lit) + vec3(.05, .02, .008) * lit;
    float fr = pow(clamp(1. + dot(n, rd), 0., 1.), 2.2);
    return col + vec3(1., .62, .32) * fr * .9 * lit + vec3(.62, .38, 1.) * pow(fr, 4.) * 1.4 * (.35 + .65 * (1. - lit));
  }
  if (m < 3.5) {
    vec3 q = p - vec3(0., .84, 0.); q.xz *= rot(uT * .22 + .5);
    vec3 ref = reflect(rd, n); float fr = .05 + .95 * pow(1. - max(dot(n, -rd), 0.), 5.);
    float bk = pow(max(dot(n, RIM), 0.), 2.);
    vec3 col = vec3(.02, .015, .05) * oc + env(ref) * fr * 1.5 + vec3(.55, .38, 1.) * bk * .45
             + vec3(1., .95, 1.) * pow(max(dot(ref, KEY), 0.), 80.) * 2.2;
    float r = abs(fbm(q * 4. + vec3(0., 3.1, 0.)) - .5), heal = .5 + .5 * sin(uT * .85);
    // light trapped inside: a faint green core behind the cracks
    // under the scan lens the hidden fractures light up
    float scan = 1. + 2.4 * gScan;
    col += vec3(.1, .35, .2) * (1. - fr) * (.35 + .4 * heal) * smoothstep(.25, 0., length(q.xz)) * (1. + gScan);
    return col + vec3(.4, 1., .66) * smoothstep(.028 + .02 * gScan, 0., r) * (.45 + 1.7 * heal) * scan
               + vec3(.2, .85, .5) * smoothstep(.14, 0., r) * .2 * heal * scan;
  }
  vec3 ref = reflect(rd, n);
  float fr = pow(1. - max(dot(n, -rd), 0.), 2.);
  vec3 irid = .5 + .5 * cos(TAU * (fr * 1.1 + vec3(0., .33, .67)) + uT * .35);
  vec3 col = env(ref) * (.78 + .6 * fr) * 1.2 + irid * fr * .42 * vec3(.85, .75, 1.) + vec3(1., .94, 1.) * pow(max(dot(ref, KEY), 0.), 60.) * 2.2;
  return col * (.55 + .45 * oc);
}

// where a screen point touches the water: right under it, or at the sculpture's foot when it points at the sky
vec2 onWater(vec2 p, vec3 ro, vec3 uu, vec3 vv, vec3 ww) {
  vec3 rd = normalize(p.x * uu + p.y * vv + 1.62 * ww);
  if (rd.y < -.02) return (ro + rd * (-ro.y / rd.y)).xz;
  return vec2((ro + rd * (-ro.z / rd.z)).x, 0.);
}

void main() {
  vec2 uv0 = (gl_FragCoord.xy * 2. - uRes) / uRes.y, uv = uv0;

  // ---------- touch: every card answers the pointer in its own material ----------
  float hov = uFx.z;
  vec2 dP = uv0 - uFx.xy, dT = uv0 - uTap.xy;
  float rP = length(dP), rT = length(dT);
  vec2 nP = dP / max(rP, 1e-4), nT = dT / max(rT, 1e-4);
  float tapFade = uTap.w * clamp(1. - uTap.z / 1.8, 0., 1.);
  float shine = 0.; vec3 shineCol = vec3(.8, .7, 1.);
  if (uScene == 3) {
    // Nova: the card is a pool; the pointer stirs it and a tap drops a stone
    float env = hov * exp(-rP * 1.7), ph = rP * 28. - uT * 7.;
    uv += nP * sin(ph) * .016 * env;
    shine += cos(ph) * env * .07;
    float R = uTap.z * 1.25, ring = exp(-pow((rT - R) * 6.5, 2.)) * tapFade;
    uv += nT * sin((rT - R) * 36.) * .024 * ring;
    shine += cos((rT - R) * 36.) * ring * .09;
  } else if (uScene == 1) {
    // SWARA: the pointer bends starlight like a gravitational lens; a tap sends a sound wave through the sky
    float RE = .17 * hov;
    if (RE > .002) {
      uv -= dP * (RE * RE / max(rP * rP, 1e-5)) * smoothstep(RE * .25, RE * .8, rP);
      shine += exp(-pow((rP - RE) / (.006 + RE * .07), 2.)) * hov * .3; // the Einstein ring
    }
    float R = uTap.z * .95, ring = exp(-pow((rT - R) * 9., 2.)) * tapFade;
    uv += nT * sin((rT - R) * 60.) * .012 * ring;
    shine += ring * .12;
    shineCol = vec3(1., .66, .4);
  } else if (uScene == 2) {
    // Fradium: a scan lens magnifies the crystal and exposes its fractures; a tap sweeps a scan ring
    float RL = .3, lens = hov * smoothstep(RL, RL - .025, rP);
    uv = mix(uv, uFx.xy + dP * .78, lens);
    float R = uTap.z * 1.3, ring = exp(-pow((rT - R) * 6., 2.)) * tapFade;
    gScan = max(lens, ring);
    shine += hov * exp(-pow((rP - RL) * 120., 2.)) * .35 + lens * (.5 + .5 * sin(uv0.y * 240. - uT * 5.)) * .03 + ring * .1;
    shineCol = vec3(.45, 1., .7);
  }

  uv.x -= uShift; // the sculpture stands right of centre; the sky and water fill the rest of the frame
  vec3 ro = vec3(sin(uT * .17) * .1, .4, 2.25), ta = vec3(0., .64, 0.);
  vec3 ww = normalize(ta - ro), uu = normalize(cross(ww, vec3(0., 1., 0.))), vv = cross(uu, ww);
  vec3 rd = normalize(uv.x * uu + uv.y * vv + 1.62 * ww);
  vec3 col = sky(rd);
  vec2 wP = onWater(uFx.xy, ro, uu, vv, ww);
  vec2 wT = uScene == 0 ? vec2(0., .15) : onWater(uTap.xy, ro, uu, vv, ww); // PayGate: each call leaves the gate
  if (uScene == 4) {
    // Quorum: the wider the split, the more light pours through
    float open = 1. + .9 * hov + 1.4 * tapPart(), bx = rd.x - uFx.x * .03 * hov;
    col += (vec3(.62, .86, 1.) * exp(-abs(bx) * mix(34., 20., hov)) * smoothstep(.55, .0, abs(rd.y - .2)) * .9
          + vec3(.7, .5, 1.) * exp(-abs(bx) * 7.) * smoothstep(.6, .0, abs(rd.y - .2)) * .25) * open;
  }
  vec3 h = march(ro, rd, 8.);
  float tw = rd.y < 0. ? -ro.y / rd.y : 1e9;
  if (h.x > 0. && h.x < tw) {
    col = shade(ro + rd * h.x, rd, h.y);
  } else {
    if (h.x < 0.) col += haloTint() * exp(-h.z * 26.) * .22; // soft aura around the silhouette
    if (tw < 1e8) {
      vec3 wp = ro + rd * tw; float d = length(wp.xz); vec2 dir = wp.xz / max(d, .001);
      float rip = sin(d * 22. - uT * 1.4) * .018 * exp(-d * .6) + (noise(vec3(wp.xz * 10., uT * .35)) - .5) * .01;
      vec2 g = dir * rip;
      // every card: the pointer stirs the water beneath it and a tap rings it
      vec2 e = wp.xz - wP; float de = length(e);
      g += e / max(de, .001) * sin(de * 34. - uT * 6.) * .02 * exp(-de * 1.6) * hov;
      vec2 f = wp.xz - wT; float df = length(f), R = uTap.z * 1.2;
      g += f / max(df, .001) * sin((df - R) * 28.) * .032 * exp(-pow((df - R) * 4., 2.)) * tapFade;
      vec3 wn = normalize(vec3(g.x, 1., g.y));
      vec3 rr = reflect(rd, wn); vec3 rc = sky(rr);
      vec3 hr = march(wp + wn * .003, rr, 6.);
      if (hr.x > 0.) rc = shade(wp + rr * hr.x, rr, hr.y); else rc += haloTint() * exp(-hr.z * 26.) * .18;
      float fr = .06 + .94 * pow(1. - max(dot(wn, -rd), 0.), 4.);
      col = mix(vec3(.008, .004, .03), rc, clamp(fr + .42, 0., 1.) * .92);
      // glints where ripples catch the bloom
      col += vec3(.9, .75, 1.) * pow(max(dot(reflect(rd, wn), normalize(vec3(0., .12, -1.))), 0.), 220.) * .5 * exp(-d * .4);
      if (uScene == 0) col += vec3(1., .74, .6) * exp(-length((wp.xz - vec2(0., .35)) * vec2(3.2, 1.2)) * 2.2) * uGlow * .35;
      col = mix(col, sky(normalize(vec3(rd.x, 0., rd.z))), smoothstep(2.5, 11., tw) * .85);
    }
  }
  if (uScene == 0) {
    float tz = (GATE.z - ro.z) / rd.z; vec3 pp = ro + rd * tz;
    if (tz > 0. && (h.x < 0. || tz < h.x + .001)) {
      // the doorway turns liquid under the pointer; a tap sends one call through
      float wv = sin(rP * 44. - uT * 6.) * hov * exp(-rP * 2.6);
      vec2 q = pp.xy - GATE.xy + nP * wv * .014; float pr = smoothstep(.015, -.05, doorway(q));
      float core = exp(-length(q * vec2(2.6, 1.3) - vec2(0., .1)) * 2.4);
      vec3 light = mix(vec3(.72, .55, 1.), vec3(1., .86, .74), core) * (.75 + .8 * core);
      light *= .9 + .1 * sin(q.x * 90. + uT * 2.) * (1. - core);
      light *= 1. + .4 * wv + 1.4 * uTap.w * exp(-uTap.z * 3.2);
      col = mix(col, light * 1.3, pr * uGlow);
      col += vec3(.75, .5, 1.) * exp(-max(doorway(q), 0.) * 8.) * .32 * uGlow;
    }
  }
  if (uScene == 5) {
    // light motes drifting up around the face: the agents at work; more of them under the pointer
    for (int i = 0; i < 12 + uZero; i++) {
      float fi = float(i), sp = .05 + .05 * h21(vec2(fi, 3.)), ph = fract(h21(vec2(fi, 2.)) + uT * sp * (1. + hov));
      vec3 c = vec3((h21(vec2(fi, 1.)) - .5) * 1.9, ph * 1.5 + .05, (h21(vec2(fi, 4.)) - .5) * .9);
      float dist = length(cross(rd, c - ro)), fade = sin(3.1416 * ph);
      col += vec3(.6, .78, 1.) * exp(-dist * 260.) * .9 * fade + vec3(.45, .6, 1.) * exp(-dist * 60.) * .06 * fade;
    }
    // the eyes are awake: light behind the two holes
    vec3 roL = maskLocal(ro), rdL = maskLocal(rd);
    float tz = -roL.z / rdL.z; vec3 pp = roL + rdL * tz;
    if (tz > 0. && (h.x < 0. || tz < h.x + .002)) {
      float e = maskEye(pp.xy);
      float core = exp(-length(vec2(-abs(pp.x), pp.y) - EYE) * 22.);
      vec3 light = mix(vec3(.55, .72, 1.), vec3(.95, .98, 1.), core) * (1.1 + 1.4 * core);
      col = mix(col, light, smoothstep(.006, -.012, e));
      col += vec3(.5, .68, 1.) * exp(-max(e, 0.) * 9.) * .38;
    }
  }
  col += shineCol * shine;
  // grade: soft shoulder, violet-lifted shadows, vignette, film grain
  col = 1. - exp(-col * 1.35);
  col = mix(col, col * vec3(1.02, .98, 1.06) + vec3(.01, .004, .02), .6);
  vec2 vg = uv0 - vec2(uShift, 0.); // vignette around the sculpture, so a poster and a live frame of any width agree
  col *= 1. - .3 * dot(vg * .5, vg * .5);
  col += (h21(gl_FragCoord.xy + fract(uT * 7.) * 91.) - .5) * .03;
  outColor = vec4(col, 1.);
}`;

const ART_UNIFORMS = ["uRes", "uT", "uGlow", "uPulse", "uFx", "uTap", "uShift", "uSky", "uZero"] as const;

interface ArtEntry {
  canvas: HTMLCanvasElement;
  scene: Art3DSceneId;
  steadyGlow: boolean;
  anchorRight?: number;
  visible: boolean;
  clock: number;
  turn: number;
  painted: boolean;
  ptr: {
    nx: number;
    ny: number;
    over: boolean;
    x: number;
    y: number;
    hover: number;
    tapX: number;
    tapY: number;
    tapAt: number;
  };
}

interface CompiledScene {
  program: WebGLProgram;
  u: Record<(typeof ART_UNIFORMS)[number], WebGLUniformLocation | null>;
}

function createProceduralSkyTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;

  const w = 512;
  const h = 256;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");
  if (!ctx) return tex;

  ctx.fillStyle = "#080605";
  ctx.fillRect(0, 0, w, h);

  // Soft Hammer-projection galactic plane band across the center equator
  const band = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.75);
  band.addColorStop(0, "rgba(0,0,0,0)");
  band.addColorStop(0.32, "rgba(110,110,110,0.45)");
  band.addColorStop(0.5, "rgba(245,245,245,0.92)");
  band.addColorStop(0.68, "rgba(110,110,110,0.45)");
  band.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = band;
  ctx.fillRect(0, h * 0.2, w, h * 0.6);

  // Deterministic pseudo-random stars & warm dust knots
  let seed = 13379;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 65; i++) {
    const gx = rand() * w;
    const gy = h * 0.5 + (rand() - 0.5) * h * 0.32;
    const r = 10 + rand() * 38;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    const alpha = 0.08 + rand() * 0.24;
    grad.addColorStop(0, `rgba(255,255,255,${alpha.toFixed(3)})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1400; i++) {
    const sx = rand() * w;
    const bias = (rand() + rand() - 1) * 0.45;
    const sy = (0.5 + bias) * h;
    const size = rand() < 0.9 ? 1 : 2;
    const lum = Math.round(110 + rand() * 145);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(sx, sy, size, size);
  }

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

class SharedArt3DEngine {
  private offCanvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private vs: WebGLShader | null = null;
  private programs = new Map<Art3DSceneId, CompiledScene | null>();
  private entries = new Set<ArtEntry>();
  private rafId = 0;
  private lastTime = 0;
  private turnSeq = 0;
  private activeProg: WebGLProgram | null = null;
  private failed = false;

  constructor() {
    this.offCanvas = document.createElement("canvas");
  }

  private ensureContext(): WebGL2RenderingContext | null {
    if (this.failed) return null;
    if (this.gl) return this.gl;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      this.failed = true;
      return null;
    }

    const gl = this.offCanvas.getContext("webgl2", {
      antialias: false,
      depth: false,
      stencil: false,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      this.failed = true;
      return null;
    }

    const vs = gl.createShader(gl.VERTEX_SHADER);
    if (!vs) {
      this.failed = true;
      return null;
    }
    gl.shaderSource(vs, ART_VERT);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      this.failed = true;
      return null;
    }
    this.vs = vs;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const skyTex = createProceduralSkyTexture(gl);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, skyTex);

    this.gl = gl;
    return gl;
  }

  private getProgram(scene: Art3DSceneId): CompiledScene | null {
    if (this.programs.has(scene)) return this.programs.get(scene) ?? null;
    const gl = this.gl;
    if (!gl || !this.vs) return null;

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    const prog = gl.createProgram();
    if (!fs || !prog) {
      this.programs.set(scene, null);
      return null;
    }

    const patched = ART_FRAG.replace(
      "#version 300 es\n",
      `#version 300 es\n#define SCENE ${scene}\n`,
    );
    gl.shaderSource(fs, patched);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      this.programs.set(scene, null);
      return null;
    }

    gl.attachShader(prog, this.vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      this.programs.set(scene, null);
      return null;
    }

    const u = Object.fromEntries(
      ART_UNIFORMS.map((name) => [name, gl.getUniformLocation(prog, name)]),
    ) as Record<(typeof ART_UNIFORMS)[number], WebGLUniformLocation | null>;

    const compiled: CompiledScene = { program: prog, u };
    this.programs.set(scene, compiled);
    return compiled;
  }

  register(entry: ArtEntry) {
    this.entries.add(entry);
    if (!this.rafId && this.ensureContext()) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  unregister(entry: ArtEntry) {
    this.entries.delete(entry);
    if (!this.entries.size && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private tick = (now: number) => {
    this.rafId = requestAnimationFrame(this.tick);
    const gl = this.gl;
    if (!gl || document.hidden) {
      this.lastTime = now;
      return;
    }

    const dt = Math.min(0.1, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    // Advance clocks & smooth pointer state for all entries
    const visible: ArtEntry[] = [];
    for (const entry of this.entries) {
      if (!entry.visible || entry.canvas.clientWidth < 4 || entry.canvas.clientHeight < 4) {
        continue;
      }
      entry.clock += dt;
      const p = entry.ptr;
      const ease = 1 - Math.exp(-dt * 9);
      p.x += (p.nx - p.x) * ease;
      p.y += (p.ny - p.y) * ease;
      p.hover += ((p.over ? 1 : 0) - p.hover) * ease;
      visible.push(entry);
    }
    if (!visible.length) return;

    // Paint the least-recently-drawn visible canvas (matches wildanniam.dev scheduler),
    // or up to 2 per frame when multiple cards are visible for fluid motion.
    const count = Math.min(2, visible.length);
    visible.sort((a, b) => a.turn - b.turn);

    for (let i = 0; i < count; i++) {
      const entry = visible[i];
      entry.turn = ++this.turnSeq;
      this.drawEntry(gl, entry, now);
    }
  };

  private drawEntry(gl: WebGL2RenderingContext, entry: ArtEntry, now: number) {
    const compiled = this.getProgram(entry.scene);
    if (!compiled) return;

    const cw = entry.canvas.clientWidth;
    const ch = entry.canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const targetW = Math.max(2, Math.round(cw * dpr));
    const targetH = Math.max(2, Math.round(ch * dpr));
    const scale = Math.min(0.78, Math.sqrt(360000 / Math.max(1, targetW * targetH)));
    const rw = Math.max(2, Math.round(targetW * scale));
    const rh = Math.max(2, Math.round(targetH * scale));

    if (this.offCanvas.width < rw || this.offCanvas.height < rh) {
      this.offCanvas.width = Math.max(this.offCanvas.width, rw);
      this.offCanvas.height = Math.max(this.offCanvas.height, rh);
    }

    if (this.activeProg !== compiled.program) {
      gl.useProgram(compiled.program);
      gl.uniform1i(compiled.u.uSky, 0);
      gl.uniform1i(compiled.u.uZero, 0);
      this.activeProg = compiled.program;
    }

    const u = compiled.u;
    const t = entry.clock;
    const p = entry.ptr;
    const aspect = cw / Math.max(1, ch);
    const tapAge = (now - p.tapAt) / 1000;
    const cycle = t % 4.6;
    const gatePulse =
      Math.min(1, Math.max(0, (cycle - 0.9) / 0.5)) *
      (1 - Math.max(0, (cycle - 3.9) / 0.7));
    const baseGlow = entry.steadyGlow ? 1 : 0.15 + 0.85 * gatePulse;
    const speakPulse = 0.5 + 0.5 * Math.sin(3.1 * t) * Math.sin(1.3 * t);
    const shift = entry.anchorRight === undefined ? 0 : aspect - entry.anchorRight;

    gl.viewport(0, 0, rw, rh);
    gl.uniform2f(u.uRes, rw, rh);
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uGlow, entry.scene === 0 ? baseGlow + (1 - baseGlow) * p.hover : 0);
    gl.uniform1f(u.uPulse, entry.scene === 3 ? speakPulse + (1 - speakPulse) * p.hover * 0.85 : 0);
    gl.uniform4f(u.uFx, (2 * p.x - 1) * aspect, 1 - 2 * p.y, p.hover, 0);
    gl.uniform4f(
      u.uTap,
      (2 * p.tapX - 1) * aspect,
      1 - 2 * p.tapY,
      tapAge,
      tapAge < 1.8 ? 1 : 0,
    );
    gl.uniform1f(u.uShift, shift);

    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (entry.canvas.width !== targetW || entry.canvas.height !== targetH) {
      entry.canvas.width = targetW;
      entry.canvas.height = targetH;
    }
    const ctx2d = entry.canvas.getContext("2d");
    if (ctx2d) {
      ctx2d.drawImage(
        this.offCanvas,
        0,
        this.offCanvas.height - rh,
        rw,
        rh,
        0,
        0,
        targetW,
        targetH,
      );
      if (!entry.painted) {
        entry.painted = true;
        entry.canvas.dataset.painted = "";
      }
    }
  }
}

let sharedEngine: SharedArt3DEngine | null = null;

function getSharedEngine(): SharedArt3DEngine {
  if (!sharedEngine) sharedEngine = new SharedArt3DEngine();
  return sharedEngine;
}

export interface MountArt3DOptions {
  scene: Art3DSceneId;
  steadyGlow?: boolean;
  anchorRight?: number;
}

export function mountArt3DScene(
  canvas: HTMLCanvasElement,
  options: MountArt3DOptions,
): () => void {
  const entry: ArtEntry = {
    canvas,
    scene: options.scene,
    steadyGlow: options.steadyGlow ?? false,
    anchorRight: options.anchorRight,
    visible: true,
    clock: 2.2 + options.scene * 0.7,
    turn: 0,
    painted: false,
    ptr: {
      nx: 0.5,
      ny: 0.5,
      over: false,
      x: 0.5,
      y: 0.5,
      hover: 0,
      tapX: 0.5,
      tapY: 0.5,
      tapAt: -1e9,
    },
  };

  const io = new IntersectionObserver(
    ([rec]) => {
      entry.visible = rec.isIntersecting;
    },
    { rootMargin: "120px" },
  );
  io.observe(canvas);

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    entry.ptr.nx = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    entry.ptr.ny = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
    entry.ptr.over = true;
  };
  const onLeave = () => {
    entry.ptr.over = false;
  };
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    entry.ptr.tapX = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    entry.ptr.tapY = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
    entry.ptr.tapAt = performance.now();
  };

  const host = canvas.parentElement ?? canvas;
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", onLeave, { passive: true });
  host.addEventListener("pointerdown", onDown, { passive: true });

  const engine = getSharedEngine();
  engine.register(entry);

  return () => {
    io.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointerdown", onDown);
    engine.unregister(entry);
  };
}
