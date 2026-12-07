import * as THREE from "three"
import { rankRows, type LayerKey, type RankedRow } from "@/lib/landing-copy"

const GROUND = {
  scale: 0.15,
  offX: 3.7,
  offY: 1.3,
  base: 0.42,
  amp: 4.4,
  hillSigma: 0.95,
  hillHeight: 1.15,
  extentX: 15,
  extentZ: 10,
}

const ORIGIN = { lat: 18.9389, lon: 72.8258, elev: 8 }
const VIEWS = ["PLAN", "OBLIQUE", "READS", "REPLAY", "ORBIT", "ORBIT", "SURVEY", "WALK", "WIDE"]
const BEATS = 9

export type TerrainState = {
  layers: Record<LayerKey, boolean>
  focusId: string | null
}

const shared = /* glsl */ `
uniform float uTime;
uniform vec2 uHill;
uniform float uHillAmp;
uniform float uTerrain;
uniform float uSun;
uniform float uGrid;
uniform vec3 uSunDir;
uniform vec3 uBg;
uniform vec3 uFg;
uniform vec3 uAccent;
uniform vec4 uSeg[5];
uniform vec2 uFade;
uniform float uDim;

uint ihash(ivec2 p) {
  uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return h ^ (h >> 16u);
}
float hash2(ivec2 p) { return float(ihash(p)) / 4294967295.0; }
float vnoise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash2(i), b = hash2(i + ivec2(1, 0)), c = hash2(i + ivec2(0, 1)), d = hash2(i + ivec2(1, 1));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 R = mat2(0.8, 0.6, -0.6, 0.8) * 2.03;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = R * p; a *= 0.5; }
  return s;
}
float baseH(vec2 w) { return (fbm(w * 0.15000 + vec2(3.70000, 1.30000)) - 0.42000) * 4.40000; }
float bumpH(vec2 w) {
  vec2 d = w - uHill;
  return uHillAmp * 1.15000 * exp(-dot(d, d) / 1.80500);
}
float H(vec2 w) { return baseH(w) + bumpH(w); }
float segDist(vec2 p, vec4 s) {
  vec2 a = s.xy, b = s.zw, pa = p - a, ba = b - a;
  float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * t);
}
float gridDist(vec2 p) {
  float d = 1e3;
  for (int i = 0; i < 5; i++) d = min(d, segDist(p, uSeg[i]));
  return d;
}
float edgeFade(vec2 w) { return 1.0 - smoothstep(0.62, 1.0, length(w / vec2(15.0, 10.0))); }
vec3 layerColour(float h, vec3 n, vec2 w, float gd, out float lit) {
  float e = clamp((h + 1.1) / 3.6, 0.0, 1.0);
  vec3 flatC = uFg * 0.30;
  vec3 terrC = uFg * (0.30 + 0.70 * pow(e, 1.2));
  vec3 col = mix(flatC, terrC, uTerrain);
  lit = clamp(dot(n, normalize(uSunDir)), 0.0, 1.0);
  float sunMask = smoothstep(0.30, 0.95, lit);
  vec3 sunC = mix(col * 0.30, uAccent * (0.55 + 0.75 * sunMask), smoothstep(0.1, 0.8, lit));
  col = mix(col, sunC, uSun * 0.92);
  float near = exp(-gd * gd * 0.55);
  col = mix(col, mix(col, vec3(1.0), 0.85), uGrid * near);
  return col;
}
`

const pointVert = /* glsl */ `
${shared}
uniform float uDpr;
uniform float uPtSize;
varying vec3 vCol;
void main() {
  vec2 w = position.xz;
  float h = H(w);
  float e = 0.06;
  vec2 g = vec2(H(w + vec2(e, 0.0)) - h, H(w + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float gd = gridDist(w);
  float lit;
  vec3 col = layerColour(h, n, w, gd, lit);
  vec2 d = w - uHill;
  float glow = uHillAmp * exp(-dot(d, d) / 2.6);
  col += uFg * glow * 0.55;
  vec4 mv = modelViewMatrix * vec4(w.x, h + 0.004, w.y, 1.0);
  float depthFade = 1.0 - smoothstep(uFade.x, uFade.y, -mv.z);
  vCol = col * edgeFade(w) * depthFade * (1.0 - uDim);
  gl_Position = projectionMatrix * mv;
  float s = uPtSize * uDpr * (13.0 / -mv.z);
  gl_PointSize = clamp(s * (1.0 + glow * 0.5), 1.0 * uDpr, 3.4 * uDpr);
}
`

const pointFrag = /* glsl */ `
precision highp float;
varying vec3 vCol;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = 1.0 - smoothstep(0.55, 1.0, r);
  if (a < 0.02) discard;
  gl_FragColor = vec4(vCol * a, 1.0);
}
`

const meshVert = /* glsl */ `
${shared}
varying vec3 vN;
varying vec2 vW;
varying float vH;
varying float vDepth;
void main() {
  vec2 w = position.xz;
  float h = H(w);
  float e = 0.06;
  vec2 g = vec2(H(w + vec2(e, 0.0)) - h, H(w + vec2(0.0, e)) - h) / e;
  vN = normalize(vec3(-g.x, 1.0, -g.y));
  vW = w;
  vH = h;
  vec4 mv = modelViewMatrix * vec4(w.x, h, w.y, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`

const meshFrag = /* glsl */ `
precision highp float;
${shared}
varying vec3 vN;
varying vec2 vW;
varying float vH;
varying float vDepth;
uniform float uInterval;
float isoLine(float v, float widthPx) {
  float fw = max(fwidth(v), 1e-5);
  float d = abs(v - floor(v + 0.5));
  float l = 1.0 - smoothstep(widthPx * fw * 0.5, widthPx * fw * 0.5 + fw * 1.1, d);
  return l * (1.0 - smoothstep(0.25, 0.6, fw));
}
void main() {
  float fade = edgeFade(vW) * (1.0 - smoothstep(uFade.x, uFade.y, vDepth));
  float lv = vH / uInterval;
  float minor = isoLine(lv, 1.0);
  float major = isoLine(lv / 5.0, 1.9);
  float gd = gridDist(vW);
  float lit;
  vec3 tint = layerColour(vH, normalize(vN), vW, gd, lit);
  vec3 body = uBg + uFg * (0.012 + 0.020 * clamp((vH + 1.0) / 3.0, 0.0, 1.0)) * uTerrain;
  body += uAccent * pow(lit, 3.0) * 0.07 * uSun;
  float lineAmt = mix(0.07, 1.0, uTerrain);
  vec3 lineCol = mix(uFg, tint, 0.55 * uSun);
  vec3 col = body;
  col += lineCol * (minor * 0.17 + major * 0.42) * lineAmt;
  float corridor = 1.0 - smoothstep(0.018, 0.05, gd);
  float fwd = max(fwidth(gd), 1e-5);
  float bd = abs(fract(gd / 1.1 + 0.5) - 0.5) * 1.1;
  float band = 1.0 - smoothstep(fwd * 0.5, fwd * 1.5, bd);
  float bandAmt = band * exp(-gd * 0.2);
  float node = 0.0;
  for (int i = 0; i < 5; i++) {
    float dn = length(vW - uSeg[i].xy);
    node = max(node, 1.0 - smoothstep(0.10, 0.16, dn));
  }
  col += uFg * (corridor * 0.95 + node * 1.0 + bandAmt * 0.16) * uGrid;
  col = col * fade + uBg * (1.0 - fade);
  gl_FragColor = vec4(mix(col, uBg, uDim), 1.0);
}
`

const ringVert = /* glsl */ `
uniform float uDpr;
attribute float aSize;
attribute float aAmt;
attribute float aHot;
varying float vAmt;
varying float vHot;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vAmt = aAmt;
  vHot = aHot;
  gl_PointSize = aAmt < 0.01 ? 0.0 : min(uDpr * 150.0 * (13.0 / -mv.z), 480.0) * aSize;
}
`

const ringFrag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uAccent;
uniform vec3 uFg;
varying float vAmt;
varying float vHot;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float sp = mix(0.3, 0.55, vHot);
  float ph = fract(uTime * sp);
  float ph2 = fract(uTime * sp + 0.5);
  float ring1 = (1.0 - smoothstep(0.0, 0.05, abs(r - ph))) * (1.0 - ph);
  float ring2 = (1.0 - smoothstep(0.0, 0.05, abs(r - ph2))) * (1.0 - ph2);
  float steady = (1.0 - smoothstep(0.0, 0.05, abs(r - 0.36))) * (1.0 - vHot) * 0.75;
  float core = 1.0 - smoothstep(0.045, 0.085, r);
  float glow = exp(-r * r * 22.0) * 0.55;
  float a = core * 1.4 + (ring1 + ring2) * mix(0.35, 0.85, vHot) + glow * mix(0.45, 1.0, vHot) + steady;
  if (r > 1.0 || a < 0.01) discard;
  gl_FragColor = vec4(mix(uFg * 0.92, uAccent, vHot) * a * vAmt, 1.0);
}
`

function ihash(x: number, y: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) >>> 0
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
  return (h ^ (h >>> 16)) >>> 0
}

const hash2 = (x: number, y: number) => Math.fround(Math.fround(ihash(x, y)) / 4294967295)

function vnoise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  const ab = a + (b - a) * ux
  const cd = c + (d - c) * ux
  return ab + (cd - ab) * uy
}

function fbm(x: number, y: number) {
  let sum = 0
  let amp = 0.5
  for (let i = 0; i < 5; i++) {
    sum += amp * vnoise(x, y)
    const nx = 2.03 * (0.8 * x - 0.6 * y)
    const ny = 2.03 * (0.6 * x + 0.8 * y)
    x = nx
    y = ny
    amp *= 0.5
  }
  return sum
}

function baseHeight(x: number, z: number) {
  return (fbm(x * GROUND.scale + GROUND.offX, z * GROUND.scale + GROUND.offY) - GROUND.base) * GROUND.amp
}

function heightAt(x: number, z: number, hillX = 999, hillZ = 999, hillAmp = 0) {
  const dx = x - hillX
  const dz = z - hillZ
  const bump =
    hillAmp *
    GROUND.hillHeight *
    Math.exp(-(dx * dx + dz * dz) / (2 * GROUND.hillSigma * GROUND.hillSigma))
  return baseHeight(x, z) + bump
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const damp = (rate: number, dt: number) => (dt > 0 ? 1 - Math.exp(-rate * dt) : 1)

function mulberry(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 1831565813) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function poses(wide: boolean) {
  const shift = wide ? -1.7 : 0
  return [
    [1.46, 0, 1, shift, 0, 0, 0, 0, 0],
    [0.42, 0, 0.93, shift, 0, 1.6, 0, 0, 0],
    [0.42, -0.38, 0.93, shift, 0, 1.6, 0, 0, 0.2],
    [0.27, -1.2, 0.64, 1.6, 0.3, 0.6, 0, 0, 0.7],
    [0.52, -0.35, 0.56, 0, 0, 0, 1, 0, 1],
    [0.62, 1.2, 0.6, 0, 0, 0, 1, 0, 1],
    [1.12, 1.5, 1.45, 0, 0, 0.5, 0.25, 0, 1],
    [0.78, 0.9, 1.2, wide ? 2.2 : 0, 0, 0.6, 0, 0.36, 1],
    [0.5, 0.35, 1.32, 0, 0, 1.2, 0, 0.12, 1],
  ]
}

export function mountTerrain(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  getState: () => TerrainState,
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" })
  renderer.setClearColor(0x0a0b0a)
  renderer.toneMapping = THREE.NoToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 120)

  const segments = [
    [-15, -4.2, -5, -1.6],
    [-5, -1.6, 1, -2.6],
    [1, -2.6, 6.5, 0.8],
    [6.5, 0.8, 15, 2.2],
    [1, -2.6, 3, -10],
  ].map((s) => new THREE.Vector4(...s))

  const uniforms = {
    uTime: { value: 0 },
    uHill: { value: new THREE.Vector2(1.5, 0.5) },
    uHillAmp: { value: reduced.matches ? 1 : 0 },
    uTerrain: { value: 1 },
    uSun: { value: 0 },
    uGrid: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.6, 0.5, 0.4) },
    uBg: { value: new THREE.Color("#0A0B0A") },
    uFg: { value: new THREE.Color("#E9E9E4") },
    uAccent: { value: new THREE.Color("#FF5B1F") },
    uSeg: { value: segments },
    uDpr: { value: 1 },
    uPtSize: { value: 1.55 },
    uInterval: { value: 0.2 },
    uFade: { value: new THREE.Vector2(20, 44) },
    uDim: { value: 0 },
  }

  const small = window.innerWidth < 760
  const countTarget = small ? 120_000 : 200_000
  const aspect = GROUND.extentX / GROUND.extentZ
  const cols = Math.round(Math.sqrt(countTarget * aspect))
  const rows = Math.round(countTarget / cols)
  const total = cols * rows
  const dx = (GROUND.extentX * 2) / cols
  const dz = (GROUND.extentZ * 2) / rows
  const rand = mulberry(9)
  const positions = new Float32Array(total * 3)
  let p = 0
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      positions[p++] = -15 + (x + 0.5 + (rand() - 0.5) * 0.7) * dx
      positions[p++] = 0
      positions[p++] = -10 + (z + 0.5 + (rand() - 0.5) * 0.7) * dz
    }
  }
  for (let i = total - 1; i > 0; i--) {
    const j = (rand() * (i + 1)) | 0
    for (const axis of [0, 2]) {
      const a = positions[i * 3 + axis]
      positions[i * 3 + axis] = positions[j * 3 + axis]
      positions[j * 3 + axis] = a
    }
  }
  const pointGeo = new THREE.BufferGeometry()
  pointGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  pointGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
  const points = new THREE.Points(
    pointGeo,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: pointVert,
      fragmentShader: pointFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  points.frustumCulled = false
  scene.add(points)

  const meshSegX = small ? 200 : 360
  const meshSegZ = Math.round(meshSegX * (GROUND.extentZ / GROUND.extentX))
  const plane = new THREE.PlaneGeometry(GROUND.extentX * 2, GROUND.extentZ * 2, meshSegX, meshSegZ)
  plane.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(
    plane,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: meshVert,
      fragmentShader: meshFrag,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 2,
    }),
  )
  mesh.frustumCulled = false
  scene.add(mesh)

  const pinCount = 4
  const ringGeo = new THREE.BufferGeometry()
  const ringPos = new THREE.BufferAttribute(new Float32Array(pinCount * 3), 3)
  const ringSize = new THREE.BufferAttribute(new Float32Array(pinCount), 1)
  const ringAmt = new THREE.BufferAttribute(new Float32Array(pinCount), 1)
  const ringHot = new THREE.BufferAttribute(new Float32Array(pinCount), 1)
  ringGeo.setAttribute("position", ringPos)
  ringGeo.setAttribute("aSize", ringSize)
  ringGeo.setAttribute("aAmt", ringAmt)
  ringGeo.setAttribute("aHot", ringHot)
  ringGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
  const rings = new THREE.Points(
    ringGeo,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: ringVert,
      fragmentShader: ringFrag,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  rings.frustumCulled = false
  rings.renderOrder = 5
  scene.add(rings)

  const stemGeo = new THREE.BufferGeometry()
  const stemPos = new THREE.BufferAttribute(new Float32Array(pinCount * 6), 3)
  const stemCol = new THREE.BufferAttribute(new Float32Array(pinCount * 6), 3)
  stemGeo.setAttribute("position", stemPos)
  stemGeo.setAttribute("color", stemCol)
  stemGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60)
  const stems = new THREE.LineSegments(
    stemGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  stems.frustumCulled = false
  stems.renderOrder = 4
  scene.add(stems)

  const pins = Array.from({ length: pinCount }, () => ({
    id: null as string | null,
    x: 0,
    z: 0,
    y: 0,
    amt: 0,
    hot: 0,
    size: 0.62,
    placed: false,
  }))
  let ranked: RankedRow[] = []
  let hotIndex = 0
  const look = new THREE.Vector3()
  const raycaster = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const hit = new THREE.Vector3()
  const hillTarget = new THREE.Vector2(1.5, 0.5)
  const projected = new THREE.Vector3()
  const pose = new Float64Array(BEATS)
  const stops = new Float64Array(BEATS)
  let poseTable = poses(true)
  let distance = 14
  let snapped = false
  let last = -1
  let hudAt = -1
  let tagVisible = false
  const pointer = { rx: 0, ry: 0, nx: 0, ny: 0, idle: 0, t: 0 }
  const baseY = baseHeight(0, 0)
  const fg = new THREE.Color("#E9E9E4")
  const accent = new THREE.Color("#FF5B1F")

  const q = (sel: string) => root.querySelector(sel)
  const byId = (id: string) => root.querySelector(`#${id}`)

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.25 : 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    uniforms.uDpr.value = dpr
    const fov = 40 * Math.PI / 360
    distance = (w / h < 1 ? 12.5 : 10.4) / (2 * Math.tan(fov))
    poseTable = poses(w / h > 1.15)
    layoutStops()
    const cores = navigator.hardwareConcurrency || 8
    const quality = cores <= 4 ? 0.62 : 1
    pointGeo.setDrawRange(0, Math.floor(total * quality))
  }

  function layoutStops() {
    const vh = window.innerHeight
    const max = Math.max(BEATS, document.documentElement.scrollHeight - vh)
    const top = (el: Element | null) => (el ? el.getBoundingClientRect().top + window.scrollY : 0)
    const height = (el: Element | null) => (el ? (el as HTMLElement).offsetHeight : 0)
    const layers = byId("layers")
    const gap = q(".map-gap")
    const rank = q(".rank")
    const numbers = byId("numbers")
    const demo = byId("demo")
    const marks = [
      0,
      top(layers) - vh * 0.05,
      top(layers) + height(layers) - vh * 0.62,
      top(gap) + height(gap) * 0.5 - vh * 0.5,
      top(rank) - vh * 0.85,
      top(rank) + height(rank) - vh * 0.4,
      top(numbers) + height(numbers) * 0.5 - vh * 0.5,
      top(demo) + height(demo) * 0.5 - vh * 0.5,
      max,
    ]
    for (let i = 0; i < BEATS; i++) {
      stops[i] = i === 0 ? 0 : clamp(marks[i], stops[i - 1] + 1, max - (BEATS - 1 - i))
    }
  }

  function scrollBeat(y: number) {
    if (reduced.matches) return 0
    for (let i = 0; i < BEATS - 1; i++) {
      if (y < stops[i + 1]) return i + clamp((y - stops[i]) / (stops[i + 1] - stops[i]), 0, 1)
    }
    return BEATS - 1
  }

  function samplePose(t: number) {
    const i = Math.min(BEATS - 2, Math.floor(t))
    const u = t - i
    const u2 = u * u
    const u3 = u2 * u
    const p0 = poseTable[Math.max(0, i - 1)]
    const p1 = poseTable[i]
    const p2 = poseTable[i + 1]
    const p3 = poseTable[Math.min(BEATS - 1, i + 2)]
    for (let k = 0; k < BEATS; k++) {
      pose[k] =
        0.5 *
        (2 * p1[k] +
          (-p0[k] + p2[k]) * u +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 +
          (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)
    }
    pose[0] = clamp(pose[0], 0.2, 1.48)
    for (let k = 6; k < 9; k++) pose[k] = clamp(pose[k], 0, 1)
  }

  function onPointer(event: PointerEvent) {
    if (event.pointerType === "touch" && !event.isPrimary) return
    pointer.rx = (event.clientX / window.innerWidth) * 2 - 1
    pointer.ry = -(event.clientY / window.innerHeight) * 2 + 1
    pointer.idle = 0
  }

  function frame(now: number) {
    const dt = last < 0 ? 0.016 : Math.min(0.05, (now - last) / 1000)
    last = now
    const state = getState()
    ranked = rankRows(state.layers)
    uniforms.uTime.value = reduced.matches ? 0 : now / 1000
    const k = damp(5, dt)
    uniforms.uTerrain.value += ((state.layers.form ? 1 : 0) - uniforms.uTerrain.value) * k
    uniforms.uSun.value += ((state.layers.ground ? 1 : 0) - uniforms.uSun.value) * k
    uniforms.uGrid.value += ((state.layers.stakes ? 1 : 0) - uniforms.uGrid.value) * k
    const sun = 2.3 + Math.sin(uniforms.uTime.value * 0.06) * 0.7
    const elev = 0.42
    uniforms.uSunDir.value.set(Math.cos(sun) * Math.cos(elev), Math.sin(elev), Math.sin(sun) * Math.cos(elev))

    pointer.t += dt
    pointer.idle += dt
    if (pointer.idle > 3) {
      pointer.rx = Math.sin(pointer.t * 0.45) * 0.55
      pointer.ry = Math.sin(pointer.t * 0.31 + 1.3) * 0.4
    }
    const ph = damp(6, dt)
    pointer.nx += (pointer.rx - pointer.nx) * ph
    pointer.ny += (pointer.ry - pointer.ny) * ph

    const beat = scrollBeat(window.scrollY)
    samplePose(beat)
    const follow = snapped ? damp(3.2, dt) : 1
    snapped = true
    const cam = (camera as THREE.PerspectiveCamera & { _pose?: Float64Array })._pose ?? new Float64Array(BEATS)
    ;(camera as THREE.PerspectiveCamera & { _pose?: Float64Array })._pose = cam
    for (let i = 0; i < BEATS; i++) cam[i] += (pose[i] - cam[i]) * follow
    const demoCard = q(".demo-card")
    const dimTarget = cam[7] + (demoCard?.contains(document.activeElement) ? 0.14 : 0)
    uniforms.uDim.value += (dimTarget - uniforms.uDim.value) * damp(4, dt)

    const focus = state.focusId
    for (let i = 0; i < 3; i++) pins[i].id = ranked[i]?.id ?? null
    pins[3].id = focus && !ranked.slice(0, 3).some((row) => row.id === focus) ? focus : null
    const byIdRow = new Map(ranked.map((row) => [row.id, row]))
    const hill = uniforms.uHill.value
    const move = damp(2.6, dt)
    const fade = damp(5, dt)
    for (let i = 0; i < pinCount; i++) {
      const pin = pins[i]
      const row = pin.id ? byIdRow.get(pin.id) : undefined
      const show = row ? (i === 0 || i === 3 ? 1 : cam[8]) : 0
      if (row) {
        const x = row.x + Math.sin(uniforms.uTime.value * 0.09 + i * 2.1 + 1) * 0.32
        const z = row.z + Math.sin(uniforms.uTime.value * 0.067 + i * 1.3) * 0.28
        if (!pin.placed) {
          pin.x = x
          pin.z = z
          pin.placed = true
        }
        pin.x += (x - pin.x) * move
        pin.z += (z - pin.z) * move
      }
      const hot = row && row.id === focus ? 1 : 0
      if (hot) hotIndex = i
      pin.amt += (show - pin.amt) * fade
      pin.hot += (hot - pin.hot) * fade
      pin.size += ((hot ? 1 : 0.62) - pin.size) * fade
      pin.y = heightAt(pin.x, pin.z, hill.x, hill.y, uniforms.uHillAmp.value) + 0.05
      ringPos.setXYZ(i, pin.x, pin.y, pin.z)
      ringSize.setX(i, pin.size)
      ringAmt.setX(i, pin.amt)
      ringHot.setX(i, pin.hot)
      const stem = 1.5 * (0.55 + 0.45 * pin.hot)
      stemPos.setXYZ(i * 2, pin.x, pin.y, pin.z)
      stemPos.setXYZ(i * 2 + 1, pin.x, pin.y + stem, pin.z)
      const r = mix(fg.r * 0.55, accent.r * 0.9, pin.hot) * pin.amt
      const g = mix(fg.g * 0.55, accent.g * 0.9, pin.hot) * pin.amt
      const b = mix(fg.b * 0.55, accent.b * 0.9, pin.hot) * pin.amt
      stemCol.setXYZ(i * 2, r, g, b)
      stemCol.setXYZ(i * 2 + 1, r * 0.15, g * 0.15, b * 0.15)
    }
    ringPos.needsUpdate = ringSize.needsUpdate = ringAmt.needsUpdate = ringHot.needsUpdate = true
    stemPos.needsUpdate = stemCol.needsUpdate = true

    const anchor = pins[hotIndex]
    const polar = cam[0] + pointer.ny * 0.025
    const azimuth = cam[1] + pointer.nx * 0.045
    const dist = distance * cam[2]
    look.set(
      mix(cam[3], anchor.x, cam[6]),
      mix(cam[4], anchor.y, cam[6]),
      mix(cam[5], anchor.z, cam[6]),
    )
    camera.position.set(
      look.x + dist * Math.sin(azimuth) * Math.cos(polar),
      look.y + dist * Math.sin(polar),
      look.z + dist * Math.cos(azimuth) * Math.cos(polar),
    )
    camera.position.y = Math.max(camera.position.y, baseHeight(camera.position.x, camera.position.z) + 1.3)
    camera.lookAt(look)
    uniforms.uFade.value.set(dist + 6, dist + 30)

    if (!reduced.matches) {
      ndc.set(pointer.nx, pointer.ny)
      raycaster.setFromCamera(ndc, camera)
      const origin = raycaster.ray.origin
      const dir = raycaster.ray.direction
      if (dir.y < -0.02) {
        let y = 0
        for (let i = 0; i < 3; i++) {
          const t = (y - origin.y) / dir.y
          hit.set(origin.x + dir.x * t, y, origin.z + dir.z * t)
          y = baseHeight(hit.x, hit.z)
        }
        hillTarget.set(clamp(hit.x, -13, GROUND.extentX - 2), clamp(hit.z, -8, GROUND.extentZ - 2))
      }
      const hillDamp = damp(9, dt)
      hill.x += (hillTarget.x - hill.x) * hillDamp
      hill.y += (hillTarget.y - hill.y) * hillDamp
      uniforms.uHillAmp.value += (1 - uniforms.uHillAmp.value) * damp(2.2, dt)
    }

    updateHud(now / 1000, beat, anchor)
    renderer.render(scene, camera)
  }

  function schedule() {
    if (reduced.matches || document.hidden) return
    raf = requestAnimationFrame(loop)
  }

  function updateHud(time: number, beat: number, anchor: (typeof pins)[number]) {
    if (time - hudAt < 0.06 && time !== 0) {
      placeTag(anchor)
      return
    }
    hudAt = time
    const hill = uniforms.uHill.value
    const h = heightAt(hill.x, hill.y, hill.x, hill.y, uniforms.uHillAmp.value)
    const dhx = heightAt(hill.x + 0.08, hill.y, hill.x, hill.y, uniforms.uHillAmp.value) - h
    const dhz = heightAt(hill.x, hill.y + 0.08, hill.x, hill.y, uniforms.uHillAmp.value) - h
    const grade = Math.atan(Math.hypot(dhx, dhz) / 0.08) * (180 / Math.PI)
    const view = Math.round(beat)
    const lat = ORIGIN.lat - hill.y * 0.0042
    const lon = ORIGIN.lon + hill.x * 0.0056
    const text = [
      `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}`,
      `${Math.abs(lon).toFixed(4)}° ${lon < 0 ? "W" : "E"}`,
      `${Math.round(ORIGIN.elev + (h - baseY) * 38)} M`,
      `${(grade * 0.45).toFixed(1)}°`,
      VIEWS[view] ?? "PLAN",
    ]
    ;["c-lat", "c-lon", "c-elev", "c-grade", "c-view"].forEach((id, i) => {
      const el = byId(id)
      if (el && el.textContent !== text[i]) el.textContent = text[i]
    })
    const tagCoord = q("[data-tag-coord]")
    const anchorLat = ORIGIN.lat - anchor.z * 0.0042
    const anchorLon = ORIGIN.lon + anchor.x * 0.0056
    if (tagCoord) {
      tagCoord.textContent = `${Math.abs(anchorLat).toFixed(4)}° ${anchorLat >= 0 ? "N" : "S"}  ${Math.abs(anchorLon).toFixed(4)}° ${anchorLon < 0 ? "W" : "E"}`
    }
    placeTag(anchor)
  }

  function placeTag(anchor: (typeof pins)[number]) {
    const tag = q("#parcel-tag") as HTMLElement | null
    const body = q(".tag-body") as HTMLElement | null
    if (!tag || !body) return
    const row = ranked.find((item) => item.id === anchor.id) ?? ranked[0]
    const idEl = q("[data-tag-id]")
    const scoreEl = q("[data-tag-score]")
    if (row && idEl && scoreEl) {
      idEl.textContent = row.id
      scoreEl.textContent = row.score ? `READ ${row.score}` : "UNRANKED"
    }
    projected.set(anchor.x, anchor.y + 1.5, anchor.z).project(camera)
    const x = (projected.x * 0.5 + 0.5) * window.innerWidth
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight
    const flip = x > window.innerWidth - 200
    tag.classList.toggle("flip", flip)
    const w = body.offsetWidth
    const h = body.offsetHeight
    const left = flip ? x - 14 - w : x + 14
    const top = y - 6 - h
    const clear = !overlapsCopy(x, y) && !overlapsCopy(left + w / 2, top + h / 2) && projected.z < 1
    tagVisible = clear && window.scrollY < window.innerHeight * 0.85
    tag.style.opacity = tagVisible ? "1" : "0"
    tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
  }

  function overlapsCopy(x: number, y: number) {
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return true
    const el = document.elementFromPoint(x, y)
    if (!el) return false
    return Boolean(el.closest("h1,h2,h3,p,a,button,label,input,select,.chip,.gap-label,.layer-row,.legend,.rank,.stats,.logos,.demo-card,.steps,.nav-bar,.menu-panel,.footer,.scrim,.coords"))
  }

  function loop(now: number) {
    frame(now)
    schedule()
  }

  let raf = 0
  const onResize = () => resize()
  resize()
  window.addEventListener("pointermove", onPointer, { passive: true })
  window.addEventListener("resize", onResize)
  const onReduce = () => {
    cancelAnimationFrame(raf)
    if (reduced.matches) {
      frame(performance.now())
      return
    }
    if (document.hidden) return
    last = -1
    raf = requestAnimationFrame(loop)
  }
  reduced.addEventListener("change", onReduce)
  document.addEventListener("visibilitychange", onReduce)
  raf = requestAnimationFrame(loop)

  return {
    poke() {
      layoutStops()
      frame(performance.now())
    },
    stop() {
      cancelAnimationFrame(raf)
      reduced.removeEventListener("change", onReduce)
      document.removeEventListener("visibilitychange", onReduce)
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("resize", onResize)
      renderer.dispose()
      pointGeo.dispose()
      plane.dispose()
      ringGeo.dispose()
      stemGeo.dispose()
      points.material.dispose()
      ;(mesh.material as THREE.Material).dispose()
      ;(rings.material as THREE.Material).dispose()
      ;(stems.material as THREE.Material).dispose()
    },
  }
}
