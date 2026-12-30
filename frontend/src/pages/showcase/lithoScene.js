import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const PALETTE = [
  new THREE.Color('#d9b892'),
  new THREE.Color('#c47a52'),
  new THREE.Color('#e8cfae'),
  new THREE.Color('#a86848'),
  new THREE.Color('#f4ece2'),
  new THREE.Color('#c99a6e')
];

const PARTICLE_VERT = `
attribute float opacity;
attribute float scale;
attribute vec3 position2;
attribute vec3 position3;
uniform float uIntro;
uniform float uTime;
uniform float uProgress;
uniform vec2 uCursor;
varying float vOpacity;
varying float vScale;
varying vec3 vPos;
varying vec3 vColor;
varying float vWave;
void main() {
  float progress = clamp(uProgress, 0.0, 1.0) * 1.999;
  float fractProgress = fract(progress);
  vec3 posA = mix(position, position2, step(1.0, progress));
  vec3 posB = mix(position2, position3, step(1.0, progress));
  vec3 mixedPosition = mix(posA, posB, smoothstep(0.02, 0.98, fractProgress));

  vec4 wPos = modelMatrix * vec4(vec3(0.0), 1.0);
  vec3 cursor = vec3(uCursor.xy, wPos.z);

  float wave = sin(smoothstep(0.08, 0.92, fractProgress) * 3.14159265);
  wave *= wave * wave;
  vWave = wave;

  vec4 pos = vec4(mixedPosition * (1.0 + wave * 2.2), 1.0);
  vec4 modelPosition = modelMatrix * pos;

  float sinOffset = scale * 10.0;
  float scaleFactor = scale * 2.0 - 1.0;

  vec3 safeNorm = length(normal) > 0.001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
  modelPosition.xyz += safeNorm * wave * 4.5 * scale;

  float intensity = (0.045 + wave * 0.16) * scaleFactor;
  modelPosition.x += sin(uTime * max(0.2, scale) + sinOffset) * intensity;
  modelPosition.y += cos(uTime * max(0.2, scale) + sinOffset) * intensity;

  vec2 diff = modelPosition.xy - cursor.xy;
  float diffLength = length(diff);
  float distTpc = 1.0 - smoothstep(0.0, 3.8, diffLength);
  modelPosition.xyz += normalize(vec3(diff, 1.0)) * distTpc * (0.45 + wave * 0.9);

  vec4 viewPosition = viewMatrix * modelPosition;
  gl_Position = projectionMatrix * viewPosition;

  vOpacity = opacity;
  vScale = scale;
  vPos = modelPosition.xyz;
  vColor = color;

  float baseSize = clamp(5.6 * scale, 1.8, 5.8);
  gl_PointSize = 1.35 * (baseSize + (sin(uTime * 4.2 + sinOffset) * 0.5 + 0.5) * 1.6 * scaleFactor - 1.1 * wave * scaleFactor) + distTpc * 10.0;
}`;

const PARTICLE_FRAG = `
varying float vOpacity;
uniform float uOpacity;
uniform float uIntro;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorD;
varying float vScale;
varying vec3 vPos;
varying vec3 vColor;
varying float vWave;
float mod289(float x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 mod289(vec4 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 perm(vec4 x){return mod289(((x * 34.0) + 1.0) * x);}
float noise(vec3 p){
  vec3 a = floor(p); vec3 d = p - a; d = d * d * (3.0 - 2.0 * d);
  vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0);
  vec4 k1 = perm(b.xyxy); vec4 k2 = perm(k1.xyxy + b.zzww);
  vec4 c = k2 + a.zzzz; vec4 k3 = perm(c); vec4 k4 = perm(c + 1.0);
  vec4 o1 = fract(k3 * (1.0 / 41.0)); vec4 o2 = fract(k4 * (1.0 / 41.0));
  vec4 o3 = o2 * d.z + o1 * (1.0 - d.z); vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x);
  return o4.y * d.y + o4.x * (1.0 - d.y);
}
void main() {
  float strength = distance(gl_PointCoord, vec2(0.5)) * 2.0;
  strength = smoothstep(0.68, 0.82, 1.0 - strength);
  if (strength <= 0.001) discard;
  float pct = noise((vPos + uTime * 0.4) * 0.45) * 2.0 - 0.4;
  vec3 tint = mix(uColorD, uColorA, clamp(pct, 0.0, 1.0));
  vec3 col = mix(tint, vColor, 0.35);
  float alpha = vScale * vOpacity * uIntro;
  alpha *= (1.0 - smoothstep(1.2, -3.5, vPos.z) * 0.72) * (1.0 - vWave * 0.25);
  alpha *= uOpacity;
  gl_FragColor = vec4(col * strength, alpha);
}`;

const GRAIN_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uSize: { value: 240 },
    dpr: { value: 1 },
    uBg: { value: new THREE.Color('#120f0b') }
  },
  vertexShader: `varying vec2 vUv; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vUv = uv; }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uIntro;
    uniform float uSize;
    uniform float dpr;
    uniform vec2 uResolution;
    uniform vec3 uBg;
    varying vec2 vUv;
    float random(vec2 st){ return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123); }
    void main() {
      vec2 st = gl_FragCoord.xy / uResolution.xy;
      float aspect = uResolution.y / max(uResolution.x, 1.0);
      st.y *= aspect;
      vec2 sti = st;
      vec4 color = texture2D(tDiffuse, vUv);
      st *= uSize;
      vec2 ipos = floor(st);
      float g = random(ipos + fract(uTime * 0.37) * 100.0);
      float vignette = clamp(1.0 - length(vec2(0.5, 0.5 * aspect) - sti) * 1.15, 0.15, 1.0);
      vec3 base = uBg + vec3(g * 0.032 * vignette * uIntro);
      float glowMask = smoothstep(0.0, 0.28, max(max(color.r, color.g), color.b));
      gl_FragColor = vec4(mix(base + color.rgb, uBg + color.rgb, glowMask * 0.45), 1.0);
    }`
};

function pushBoxPoint(out, idx, cx, cy, cz, w, h, d, edgeBias = 0.55) {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  const r = Math.random();
  let x = 0;
  let y = 0;
  let z = 0;

  if (r < edgeBias) {
    const edge = Math.floor(Math.random() * 12);
    const t = (Math.random() - 0.5) * 2;
    const sx = edge & 1 ? 1 : -1;
    const sy = edge & 2 ? 1 : -1;
    if (edge < 4) {
      x = t * hw;
      y = sx * hh;
      z = sy * hd;
    } else if (edge < 8) {
      x = sx * hw;
      y = t * hh;
      z = sy * hd;
    } else {
      x = sx * hw;
      y = sy * hh;
      z = t * hd;
    }
  } else {
    const face = Math.floor(Math.random() * 6);
    const u = (Math.random() - 0.5) * 2;
    const v = (Math.random() - 0.5) * 2;
    if (face === 0) { x = hw; y = u * hh; z = v * hd; }
    else if (face === 1) { x = -hw; y = u * hh; z = v * hd; }
    else if (face === 2) { x = u * hw; y = hh; z = v * hd; }
    else if (face === 3) { x = u * hw; y = -hh; z = v * hd; }
    else if (face === 4) { x = u * hw; y = v * hh; z = hd; }
    else { x = u * hw; y = v * hh; z = -hd; }
  }
  out[idx] = cx + x;
  out[idx + 1] = cy + y;
  out[idx + 2] = cz + z;
}

// SHAPE 1: Hylire Architectural Tower & Cantilevered Pavilion
function generateTowerPavilion(count) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const p = Math.random();

    if (p < 0.2) {
      pushBoxPoint(out, idx, 0, -2.55, 0, 8.8, 0.75, 4.4, 0.62);
    } else if (p < 0.34) {
      const col = Math.floor(Math.random() * 6);
      const colX = -3.8 + col * 1.52;
      const sideZ = Math.random() < 0.5 ? 1.8 : -1.8;
      const angle = Math.random() * Math.PI * 2;
      const rad = 0.14;
      out[idx] = colX + Math.cos(angle) * rad;
      out[idx + 1] = -2.18 + Math.random() * 1.9;
      out[idx + 2] = sideZ + Math.sin(angle) * rad;
    } else if (p < 0.72) {
      const floor = Math.floor(Math.random() * 12);
      if (Math.random() < 0.58) {
        const fy = -1.9 + floor * 0.56;
        pushBoxPoint(out, idx, -0.5, fy, 0, 4.3, 0.08, 3.3, 0.85);
      } else {
        const mx = -2.65 + Math.floor(Math.random() * 9) * 0.5375;
        const mz = Math.random() < 0.5 ? 1.65 : -1.65;
        out[idx] = mx + (Math.random() - 0.5) * 0.04;
        out[idx + 1] = -1.9 + Math.random() * 6.72;
        out[idx + 2] = mz + (Math.random() - 0.5) * 0.04;
      }
    } else if (p < 0.9) {
      pushBoxPoint(out, idx, 0.75, 4.35, 0, 6.4, 1.35, 3.9, 0.65);
    } else if (p < 0.96) {
      pushBoxPoint(out, idx, 2.5, 0.45, -0.3, 2.9, 4.9, 2.7, 0.7);
    } else {
      const t = Math.random();
      out[idx] = -1.6 + (Math.random() - 0.5) * 0.07;
      out[idx + 1] = 4.95 + t * 2.2;
      out[idx + 2] = (Math.random() - 0.5) * 0.07;
    }

    const x = out[idx];
    const z = out[idx + 2];
    const rotY = -0.38;
    out[idx] = x * Math.cos(rotY) - z * Math.sin(rotY);
    out[idx + 2] = x * Math.sin(rotY) + z * Math.cos(rotY);
    out[idx + 1] -= 0.7;
  }
  return new THREE.BufferAttribute(out, 3);
}

// SHAPE 2: Geodesic Structural Dome & Ribbed Engineering Vault
function generateGeodesicDome(count) {
  const out = new Float32Array(count * 3);
  const R = 4.8;
  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const p = Math.random();
    let x = 0;
    let y = 0;
    let z = 0;

    if (p < 0.44) {
      const numRibs = 16;
      const rib = Math.floor(Math.random() * numRibs);
      const phi = (rib / numRibs) * Math.PI * 2 + (Math.random() - 0.5) * 0.025;
      const theta = 0.24 + Math.random() * (Math.PI * 0.5 - 0.24);
      const rr = R + (Math.random() - 0.5) * 0.08;
      x = Math.sin(theta) * Math.cos(phi) * rr;
      y = Math.cos(theta) * rr * 0.88 - 1.1;
      z = Math.sin(theta) * Math.sin(phi) * rr;
    } else if (p < 0.76) {
      const numRings = 9;
      const ring = Math.floor(Math.random() * numRings);
      const theta = 0.25 + (ring / (numRings - 1)) * (Math.PI * 0.5 - 0.25);
      const phi = Math.random() * Math.PI * 2;
      const rr = R + (Math.random() - 0.5) * 0.06;
      x = Math.sin(theta) * Math.cos(phi) * rr;
      y = Math.cos(theta) * rr * 0.88 - 1.1;
      z = Math.sin(theta) * Math.sin(phi) * rr;
    } else if (p < 0.9) {
      const isOculus = Math.random() < 0.45;
      const phi = Math.random() * Math.PI * 2;
      if (isOculus) {
        const rr = 1.15 + (Math.random() - 0.5) * 0.14;
        x = Math.cos(phi) * rr;
        y = Math.cos(0.24) * R * 0.88 - 1.1 + (Math.random() - 0.5) * 0.18;
        z = Math.sin(phi) * rr;
      } else {
        const rr = R + (Math.random() - 0.5) * 0.18;
        x = Math.cos(phi) * rr;
        y = -1.1 - Math.random() * 1.1;
        z = Math.sin(phi) * rr;
      }
    } else {
      const theta = 0.26 + Math.acos(1 - Math.random() * 0.92) * 0.48;
      const phi = Math.random() * Math.PI * 2;
      const rr = R * (0.94 + Math.random() * 0.07);
      x = Math.sin(theta) * Math.cos(phi) * rr;
      y = Math.cos(theta) * rr * 0.88 - 1.1;
      z = Math.sin(theta) * Math.sin(phi) * rr;
    }

    const tilt = 0.26;
    out[idx] = x;
    out[idx + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
    out[idx + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
  }
  return new THREE.BufferAttribute(out, 3);
}

// SHAPE 3: Classical Fluted Architectural Column & Ionic Capital
function generateFlutedColumn(count) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const p = Math.random();

    if (p < 0.16) {
      const tier = Math.random() < 0.5 ? 0 : 1;
      const w = tier === 0 ? 3.9 : 3.2;
      const y = tier === 0 ? -4.7 : -4.05;
      pushBoxPoint(out, idx, 0, y, 0, w, 0.55, w, 0.65);
    } else if (p < 0.24) {
      const phi = Math.random() * Math.PI * 2;
      const rr = 1.55 + Math.sin(Math.random() * Math.PI) * 0.2;
      out[idx] = Math.cos(phi) * rr;
      out[idx + 1] = -3.6 + (Math.random() - 0.5) * 0.35;
      out[idx + 2] = Math.sin(phi) * rr;
    } else if (p < 0.78) {
      const t = Math.random();
      const y = -3.35 + t * 6.85;
      const entasis = 1.0 - t * 0.14 + Math.sin(t * Math.PI) * 0.04;
      const numFlutes = 18;
      const phi = Math.random() * Math.PI * 2;
      const fluteWave = Math.cos(phi * numFlutes);
      const r = (1.35 + fluteWave * 0.11) * entasis;
      out[idx] = Math.cos(phi) * r;
      out[idx + 1] = y;
      out[idx + 2] = Math.sin(phi) * r;
    } else if (p < 0.91) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const spiralT = Math.random() * Math.PI * 3.5;
      const sr = 0.65 * (1 - spiralT / (Math.PI * 4.2));
      out[idx] = side * (1.55 + Math.cos(spiralT) * sr);
      out[idx + 1] = 3.72 + Math.sin(spiralT) * sr;
      out[idx + 2] = (Math.random() - 0.5) * 1.95;
    } else {
      pushBoxPoint(out, idx, 0, 4.35, 0, 4.05, 0.45, 2.85, 0.68);
    }

    const x = out[idx];
    const z = out[idx + 2];
    const rotY = -0.35;
    out[idx] = x * Math.cos(rotY) - z * Math.sin(rotY);
    out[idx + 2] = x * Math.sin(rotY) + z * Math.cos(rotY);
  }
  return new THREE.BufferAttribute(out, 3);
}

function shuffleAttribute(attr) {
  const { count, itemSize, array } = attr;
  for (let n = count - 1; n > 0; n--) {
    const i = Math.floor(Math.random() * (n + 1));
    for (let k = 0; k < itemSize; k++) {
      const a = array[n * itemSize + k];
      array[n * itemSize + k] = array[i * itemSize + k];
      array[i * itemSize + k] = a;
    }
  }
}

export function mountLithoScene(canvasContainer, options = {}) {
  const {
    onProgress = () => {},
    onReady = () => {},
    reducedMotion = false,
    cursorEl = null
  } = options;

  let isMobile = window.innerWidth <= 768;
  let disposed = false;
  let rafId = null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: window.devicePixelRatio < 2,
      powerPreference: 'high-performance',
      alpha: false
    });
  } catch (err) {
    onProgress(100);
    onReady();
    return {
      setScrollProgress: () => {},
      setCursorTarget: () => {},
      dispose: () => {}
    };
  }

  renderer.domElement.className = 'hl-litho-canvas';
  canvasContainer.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, reducedMotion ? 12 : 42);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const sharedUniforms = {
    uOpacity: { value: isMobile ? 0.65 : 1.0 },
    uProgress: { value: 0 },
    uIntro: { value: reducedMotion ? 1 : 0 },
    uTime: { value: 0 },
    uCursor: { value: new THREE.Vector2(0, 0) },
    uColorA: { value: new THREE.Color('#d9b892') },
    uColorD: { value: new THREE.Color('#c47a52') }
  };

  const grainPass = new ShaderPass(GRAIN_SHADER);
  grainPass.uniforms.uIntro.value = reducedMotion ? 1 : 0;
  composer.addPass(grainPass);

  const dustCount = isMobile ? 380 : 720;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustNorm = new Float32Array(dustCount * 3);
  const dustOp = new Float32Array(dustCount).fill(0.95);
  const dustCol = new Float32Array(dustCount * 3);
  const dustScale = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 22;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    const v = new THREE.Vector3().randomDirection();
    dustNorm[i * 3] = v.x;
    dustNorm[i * 3 + 1] = v.y;
    dustNorm[i * 3 + 2] = v.z;
    const c = PALETTE[i % PALETTE.length];
    dustCol[i * 3] = c.r;
    dustCol[i * 3 + 1] = c.g;
    dustCol[i * 3 + 2] = c.b;
    dustScale[i] = Math.random() * 1.8;
  }

  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('position2', new THREE.BufferAttribute(dustPos.slice(), 3));
  dustGeo.setAttribute('position3', new THREE.BufferAttribute(dustPos.slice(), 3));
  dustGeo.setAttribute('normal', new THREE.BufferAttribute(dustNorm, 3));
  dustGeo.setAttribute('opacity', new THREE.BufferAttribute(dustOp, 1));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  dustGeo.setAttribute('scale', new THREE.BufferAttribute(dustScale, 1));

  const dustMat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, uProgress: { value: 0 } },
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    transparent: true
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  let glowSprite = null;
  if (!isMobile) {
    const gc = document.createElement('canvas');
    gc.width = gc.height = 256;
    const gctx = gc.getContext('2d');
    const grad = gctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(244, 236, 226, 0.35)');
    grad.addColorStop(1, 'rgba(244, 236, 226, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(gc);
    tex.colorSpace = THREE.SRGBColorSpace;
    glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.45 }));
    glowSprite.scale.setScalar(0);
    scene.add(glowSprite);
  }

  const STOPS = [
    new THREE.Vector3(0.4, 1.55, 0),
    new THREE.Vector3(0, -0.45, 0),
    new THREE.Vector3(4.8, -0.15, 0)
  ];

  let morphPoints = null;
  let morphGeo = null;
  let morphMat = null;

  const pointer = new THREE.Vector2(-0.4, -0.2);
  const raycaster = new THREE.Raycaster();
  const hitPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitPlane.position.z = 1;
  scene.add(hitPlane);

  let targetProgress = 0;
  let smoothProgress = 0;
  let introProgress = reducedMotion ? 1 : 0;
  let introActive = false;
  let cursorSizeTarget = 16;
  let cursorSizeCurrent = 16;
  let glowTarget = 2.6;
  const clock = new THREE.Clock();

  const handleResize = () => {
    if (disposed) return;
    isMobile = window.innerWidth <= 768;
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setSize(w, h);
    renderer.setPixelRatio(dpr);
    composer.setSize(w, h);
    composer.setPixelRatio(dpr);
    sharedUniforms.uOpacity.value = isMobile ? 0.62 : 1.0;
    grainPass.uniforms.uResolution.value.set(w, h);
    grainPass.uniforms.dpr.value = dpr;
    grainPass.uniforms.uSize.value = w < 540 ? 60 : w < 900 ? 120 : 240;
  };

  handleResize();
  window.addEventListener('resize', handleResize);

  const handleMouseMove = (ev) => {
    pointer.x = (2 * ev.clientX) / window.innerWidth - 1;
    pointer.y = (-2 * ev.clientY) / window.innerHeight + 1;
    if (cursorEl && !isMobile) {
      cursorEl.style.left = `${ev.clientX}px`;
      cursorEl.style.top = `${ev.clientY}px`;
    }
  };
  window.addEventListener('mousemove', handleMouseMove, { passive: true });

  const buildGeometry = async () => {
    const count = isMobile ? 18000 : 48000;
    onProgress(22);
    await new Promise((r) => window.setTimeout(r, 40));
    if (disposed) return;

    const attr1 = generateTowerPavilion(count);
    shuffleAttribute(attr1);
    onProgress(52);
    await new Promise((r) => window.setTimeout(r, 40));
    if (disposed) return;

    const attr2 = generateGeodesicDome(count);
    onProgress(78);
    await new Promise((r) => window.setTimeout(r, 40));
    if (disposed) return;

    const attr3 = generateFlutedColumn(count);

    morphGeo = new THREE.BufferGeometry();
    morphGeo.setAttribute('position', attr1);
    morphGeo.setAttribute('position2', attr2);
    morphGeo.setAttribute('position3', attr3);

    const nrm = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const op = new Float32Array(count).fill(1);
    const sc = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection();
      nrm[i * 3] = v.x;
      nrm[i * 3 + 1] = v.y;
      nrm[i * 3 + 2] = v.z;
      const c = PALETTE[i % PALETTE.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      sc[i] = 0.2 + Math.random() * 0.85;
    }

    morphGeo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    morphGeo.setAttribute('opacity', new THREE.BufferAttribute(op, 1));
    morphGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    morphGeo.setAttribute('scale', new THREE.BufferAttribute(sc, 1));

    morphMat = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true
    });

    morphPoints = new THREE.Points(morphGeo, morphMat);
    morphPoints.frustumCulled = false;
    morphPoints.position.copy(STOPS[0].clone().multiplyScalar(isMobile ? 0.5 : 1));
    scene.add(morphPoints);

    onProgress(100);
    introActive = true;
    onReady();
  };

  buildGeometry();

  const tempPos = new THREE.Vector3();

  const animate = () => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    sharedUniforms.uTime.value = elapsed;
    grainPass.uniforms.uTime.value = elapsed;

    if (introActive && !reducedMotion && introProgress < 1) {
      introProgress = Math.min(1, introProgress + delta * 0.55);
      const easedIntro = 1 - Math.pow(1 - introProgress, 3);
      sharedUniforms.uIntro.value = easedIntro;
      grainPass.uniforms.uIntro.value = easedIntro;
      camera.position.z = THREE.MathUtils.lerp(42, 12.2, easedIntro);
    }

    smoothProgress = THREE.MathUtils.lerp(
      smoothProgress,
      targetProgress,
      reducedMotion ? 1 : Math.min(1, delta * 5.2)
    );
    sharedUniforms.uProgress.value = smoothProgress;

    const camTargetX = pointer.x * (isMobile ? 0.6 : 2.8);
    const camTargetY = pointer.y * (isMobile ? 0.4 : 2.0);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, delta * 3.5);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, delta * 3.5);
    camera.lookAt(0, 0, 0);

    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(hitPlane)[0];
    if (hit) {
      sharedUniforms.uCursor.value.lerp(new THREE.Vector2(hit.point.x, hit.point.y), delta * 4.5);
      if (glowSprite && !isMobile) {
        glowSprite.scale.setScalar(THREE.MathUtils.lerp(glowSprite.scale.x, glowTarget, delta * 8));
        glowSprite.position.lerp(new THREE.Vector3(hit.point.x, hit.point.y, 1), delta * 6);
      }
    }

    if (cursorEl && !isMobile) {
      cursorSizeCurrent = THREE.MathUtils.lerp(cursorSizeCurrent, cursorSizeTarget, delta * 10);
      cursorEl.style.width = `${cursorSizeCurrent.toFixed(1)}px`;
    }

    if (morphPoints) {
      const mobileScale = isMobile ? 0.55 : 1;
      const k = Math.min(1.999, Math.max(0, smoothProgress * 2));
      const idx = Math.floor(k);
      const localT = k - idx;
      const easedT = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2;
      tempPos.lerpVectors(STOPS[idx], STOPS[Math.min(2, idx + 1)], easedT).multiplyScalar(mobileScale);
      morphPoints.position.lerp(tempPos, delta * 6);
      morphPoints.rotation.y = Math.sin(elapsed * 0.42) * 0.2;
      morphPoints.rotation.z = Math.sin(-elapsed * 0.35) * 0.08;
      const fitScale = Math.min(1, camera.aspect / 1.25, window.innerHeight / 700);
      morphPoints.scale.setScalar(Math.max(0.55, fitScale));
    }

    dustPoints.rotation.y = smoothProgress * Math.PI * 1.4 + elapsed * 0.025;
    dustPoints.rotation.x = smoothProgress * Math.PI * 0.6;

    composer.render();
  };

  animate();

  return {
    setScrollProgress: (p) => {
      targetProgress = Math.max(0, Math.min(1, p));
    },
    setCursorTarget: (sizePx, glowScale = 0) => {
      cursorSizeTarget = sizePx;
      glowTarget = glowScale;
    },
    dispose: () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (morphGeo) morphGeo.dispose();
      if (morphMat) morphMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      hitPlane.geometry.dispose();
      hitPlane.material.dispose();
      if (glowSprite) {
        glowSprite.material.map?.dispose();
        glowSprite.material.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    }
  };
}
