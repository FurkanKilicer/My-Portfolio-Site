import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sphere,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { LAWN_ITEMS, RIM, STRIP, type LawnId, type Side } from "./items";
import { openToys } from "./toys";

const COUNT = LAWN_ITEMS.length;
// In the strip: who, then the work, then how to get in touch.
const ORDER: LawnId[] = [
  "about", "projects", "architecture", "experience", "expertise", "contact",
];
const VIEW_HEIGHT = 20; // world units from top to bottom of the screen
const TILT = MathUtils.degToRad(60);
const TRAIL_SIZE = 256;

const raw = (hex: string) => {
  // Lawn shaders write display colours directly, so undo three's linear conversion.
  const c = new Color(hex).convertLinearToSRGB();
  return new Vector3(c.r, c.g, c.b);
};

const COMMON = /* glsl */ `
  uniform float uNight;
  uniform float uTime;
  uniform vec3 uItems[${COUNT}];
  uniform vec3 uRoot[2];
  uniform vec3 uCool[2];
  uniform vec3 uWarm[2];
  uniform vec3 uTip[2];
  uniform vec3 uMown[2];
  uniform vec2 uEdge;
  uniform sampler2D uName;
  uniform sampler2D uWord;
  uniform sampler2D uTrail;

  float shadeAt(vec2 p) {
    float shade = 0.0;
    for (int i = 0; i < ${COUNT}; i++) {
      float r = uItems[i].z;
      shade = max(shade, 1.0 - smoothstep(r * 0.4, r * 1.45, length(p - uItems[i].xy - vec2(0.45, 0.2) * r)));
    }
    return 1.0 - shade * 0.55;
  }
  // Broad, soft patches, -1 to 1: neighbours lean the same way and share a tint.
  float patchAt(vec2 p) {
    return sin(p.x * 0.55 + sin(p.y * 0.62) * 1.7) * sin(p.y * 0.7 + sin(p.x * 0.43 + 1.3) * 1.5);
  }
  // Wind crosses the lawn in long waves; the same wave bends the blades and lights them.
  float windAt(vec2 p) {
    float wave = sin(dot(p, vec2(0.36, 0.2)) - uTime * 1.05 + sin(p.y * 0.3 + uTime * 0.21) * 1.2 + sin(p.x * 0.17) * 0.8);
    return smoothstep(-0.35, 1.0, wave);
  }
  float cutAt(vec2 uv, float swap) {
    float letters = mix(texture2D(uName, uv).a, texture2D(uWord, uv).a, swap);
    return max(letters, smoothstep(0.12, 0.4, texture2D(uTrail, uv).g));
  }
  // Tall grass throws its shadow into what is mown, so letters look carved.
  vec3 mownAt(vec2 uv, float swap) {
    vec3 mown = mix(uMown[0], uMown[1], uNight);
    vec3 shaded = mix(vec3(0.56, 0.75, 0.36), vec3(0.2, 0.52, 0.45), uNight);
    return mix(shaded, mown, cutAt(uv + uEdge, swap));
  }
`;

const BLADE_VERTEX = /* glsl */ `
  ${COMMON}
  attribute vec2 aOffset;
  attribute vec3 aRandom;
  uniform float uPointerOn;
  uniform float uBlade;
  uniform vec2 uPointer;
  uniform float uSwap;
  varying vec3 vColor;
  varying float vSide;

  void main() {
    vec2 p = aOffset;
    vec4 base = projectionMatrix * viewMatrix * vec4(p.x, 0.0, p.y, 1.0);
    vec2 uv = base.xy / base.w * 0.5 + 0.5;
    // Blade by blade, one word grows back while the other is mown.
    float swap = clamp(uSwap * 1.6 - aRandom.z * 0.6, 0.0, 1.0);
    float mown = smoothstep(0.35, 0.65, cutAt(uv, swap));
    float pressed = smoothstep(0.08, 0.7, texture2D(uTrail, uv).r);
    float ground = patchAt(p);
    float wind = windAt(p);

    float height = mix(0.78 + 0.42 * aRandom.y + 0.14 * ground, 0.15, mown) * uBlade * (1.0 - 0.5 * pressed);
    // Every blade has a curve of its own; the wind adds to it.
    float lean = ground * 1.6 + (aRandom.x - 0.5) * 3.4;
    vec2 bend = vec2(sin(lean), cos(lean) * 0.6) * (0.3 + 0.25 * aRandom.z);
    bend += vec2(0.62, 0.26) * (wind - 0.25) + 0.05 * sin(uTime * 2.3 + aRandom.x * 6.28);

    vec2 away = p - uPointer;
    bend += normalize(away + 0.001) * exp(-dot(away, away) * 0.7) * 1.4 * uPointerOn;
    for (int i = 0; i < ${COUNT}; i++) {
      vec2 d = p - uItems[i].xy;
      float near = 1.0 - smoothstep(uItems[i].z * 0.6, uItems[i].z * 1.25, length(d));
      bend += normalize(d + 0.001) * near * 0.9;
      height *= 1.0 - 0.85 * near;
    }

    // A blade that would fall over a letter is kept short, so the name stays readable.
    vec4 tip = projectionMatrix * viewMatrix * vec4(p.x + bend.x * height, height * 0.8, p.y + bend.y * height, 1.0);
    vec2 tipUv = tip.xy / tip.w * 0.5 + 0.5;
    float over = max(cutAt(tipUv, swap), cutAt(mix(uv, tipUv, 0.55), swap));
    height *= 1.0 - 0.72 * over * (1.0 - mown);

    float y = position.y;
    float turn = (aRandom.x - 0.5) * 2.2;
    vec3 world = vec3(p.x, 0.0, p.y);
    world.xz += vec2(cos(turn), sin(turn) * 0.5) * position.x * (0.17 + 0.07 * aRandom.z) * (0.4 + 0.6 * uBlade);
    world.xz += bend * y * y * height;
    world.y = y * height * (1.0 - 0.3 * min(length(bend), 1.0));

    int n = uNight > 0.5 ? 1 : 0;
    vec3 body = mix(uCool[n], uWarm[n], clamp(0.5 + 0.42 * ground + 0.3 * (aRandom.z - 0.5), 0.0, 1.0));
    vec3 grass = mix(uRoot[n], body, smoothstep(0.0, 0.62, y));
    // Light catches the tips, most of all on the crest of a gust.
    grass = mix(grass, uTip[n], smoothstep(0.45, 1.0, y) * (0.2 + 0.16 * aRandom.y + 0.42 * wind));
    vec3 cut = mownAt(uv, uSwap) * (0.94 + 0.08 * aRandom.z);
    vColor = mix(grass, cut, mown) * shadeAt(p);
    vSide = position.x * 2.0 * (1.0 - mown);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const BLADE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vSide;
  // One side of the blade faces the sun, which makes a flat strip look folded.
  void main() { gl_FragColor = vec4(vColor * (1.0 - 0.13 * vSide), 1.0); }
`;

const SOIL_VERTEX = /* glsl */ `
  varying vec2 vPlace;
  varying vec4 vClip;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPlace = world.xz;
    vClip = projectionMatrix * viewMatrix * world;
    gl_Position = vClip;
  }
`;

const SOIL_FRAGMENT = /* glsl */ `
  ${COMMON}
  uniform float uSwap;
  varying vec2 vPlace;
  varying vec4 vClip;
  void main() {
    vec2 uv = vClip.xy / vClip.w * 0.5 + 0.5;
    vec3 grass = mix(uRoot[0], uRoot[1], uNight);
    vec3 cut = mownAt(uv, uSwap) * 0.96;
    gl_FragColor = vec4(mix(grass, cut, cutAt(uv, uSwap)) * shadeAt(vPlace), 1.0);
  }
`;

const FIREFLY_VERTEX = /* glsl */ `
  attribute vec3 aSeed;
  uniform float uTime;
  uniform float uSize;
  varying float vGlow;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * (0.2 + aSeed.x * 0.3) + aSeed.y * 6.28) * 1.6;
    p.z += cos(uTime * (0.25 + aSeed.y * 0.3) + aSeed.z * 6.28) * 1.4;
    p.y += sin(uTime * 0.8 + aSeed.z * 6.28) * 0.4;
    vGlow = pow(0.5 + 0.5 * sin(uTime * (0.9 + aSeed.x) + aSeed.z * 6.28), 2.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.7 + aSeed.x * 0.6);
  }
`;

const FIREFLY_FRAGMENT = /* glsl */ `
  uniform float uNight;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float light = pow(max(0.0, 1.0 - d), 2.6) + (1.0 - smoothstep(0.08, 0.16, d));
    gl_FragColor = vec4(vec3(1.0, 0.92, 0.45), light * vGlow * uNight);
  }
`;

type Toy = {
  id: LawnId;
  group: Group;
  model: Group;
  x: number;
  z: number;
  /** Where it belongs right now: its place on the lawn, or its slot in the strip. */
  toX: number;
  toZ: number;
  fromX: number;
  fromZ: number;
  fromSize: number;
  size: number;
  vx: number;
  vz: number;
  lift: number;
  liftVelocity: number;
  wobble: number;
  wobbleVelocity: number;
};

type Options = {
  canvas: HTMLCanvasElement;
  /** The name as real text; the lawn is mown wherever its letters are. */
  heading: HTMLElement;
  labels: HTMLElement[];
  onOpen: (id: LawnId) => void;
  /** The lawn itself was clicked while a page is open. */
  onHome: () => void;
};

export async function createLawn({ canvas, heading, labels, onOpen, onHome }: Options) {
  // Setting up in one go blocks a phone for half a second; this lets taps in between the steps.
  const breathe = () => new Promise((resolve) => setTimeout(resolve));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;

  // The file loads while the rest is being set up
  const opening = openToys();
  opening.catch(() => {}); // reported where it is awaited
  await breathe();
  const renderer = new WebGLRenderer({ canvas, antialias: !lowPower });
  await breathe();
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 1, 100);
  const distance = VIEW_HEIGHT / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)));
  camera.position.set(0, Math.sin(TILT) * distance, Math.cos(TILT) * distance);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const sky = new HemisphereLight("#ffffff", "#7fae5a", 2);
  const sun = new DirectionalLight("#fff4dc", 2.6);
  sun.position.set(-6, 12, 7);
  scene.add(sky, sun);

  // ---- Textures: the name, and what the pointer leaves behind ----
  const maskTexture = () => {
    const texture = new CanvasTexture(document.createElement("canvas"));
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    return texture;
  };
  const nameTexture = maskTexture();
  const wordTexture = maskTexture();
  const trailCanvas = document.createElement("canvas");
  trailCanvas.width = trailCanvas.height = TRAIL_SIZE;
  // red: grass pressed by passing over it, green: grass cut by dragging
  const trail = trailCanvas.getContext("2d", { willReadFrequently: true })!;
  trail.fillStyle = "#000";
  trail.fillRect(0, 0, TRAIL_SIZE, TRAIL_SIZE);
  const trailTexture = new CanvasTexture(trailCanvas);
  trailTexture.generateMipmaps = false;
  trailTexture.minFilter = LinearFilter;

  const dark = () => document.documentElement.classList.contains("dark");
  const uniforms = {
    uTime: { value: 0 },
    uNight: { value: dark() ? 1 : 0 },
    uPointer: { value: new Vector2() },
    uPointerOn: { value: 0 },
    uBlade: { value: 1 },
    uItems: { value: LAWN_ITEMS.map(() => new Vector3(0, 0, 1)) },
    uName: { value: nameTexture as Texture },
    uWord: { value: wordTexture as Texture },
    uSwap: { value: 0 },
    uTrail: { value: trailTexture as Texture },
    uSize: { value: 20 },
    // Each pair: day, night
    uRoot: { value: [raw("#15593b"), raw("#071c22")] },
    uCool: { value: [raw("#2f9457"), raw("#114a4d")] },
    uWarm: { value: [raw("#6db748"), raw("#1f6a58")] },
    uTip: { value: [raw("#d3ec8c"), raw("#7fd6bb")] },
    uMown: { value: [raw("#ecf8b8"), raw("#a4f0c6")] },
    /** How far shadows reach into the letters, as a share of the screen. */
    uEdge: { value: new Vector2() },
  };

  const soilMaterial = new ShaderMaterial({ uniforms, vertexShader: SOIL_VERTEX, fragmentShader: SOIL_FRAGMENT });
  const soil = new Mesh(new PlaneGeometry(120, 120), soilMaterial);
  soil.rotation.x = -Math.PI / 2;
  scene.add(soil);

  const bladeMaterial = new ShaderMaterial({
    uniforms,
    vertexShader: BLADE_VERTEX,
    fragmentShader: BLADE_FRAGMENT,
    side: DoubleSide,
  });
  const blades = new Mesh(new InstancedBufferGeometry(), bladeMaterial);
  blades.frustumCulled = false;
  scene.add(blades);
  let bladeCount = 0;

  const flyGeometry = new BufferGeometry();
  const flyMaterial = new ShaderMaterial({
    uniforms,
    vertexShader: FIREFLY_VERTEX,
    fragmentShader: FIREFLY_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const flies = new Points(flyGeometry, flyMaterial);
  flies.frustumCulled = false;
  scene.add(flies);

  const nextToy = await opening;
  const toys: Toy[] = [];
  for (const { id } of LAWN_ITEMS) {
    await breathe();
    const group = new Group();
    const model = nextToy(id);
    // Lean back a little so the front faces the camera above.
    model.rotation.x = -0.35;
    group.add(model);
    scene.add(group);
    toys.push({ id, group, model, x: 0, z: 0, toX: 0, toZ: 0, fromX: 0, fromZ: 0, fromSize: 1, size: 1, vx: 0, vz: 0, lift: 0, liftVelocity: 0, wobble: 0, wobbleVelocity: 0 });
  }

  // ---- State ----
  let width = 1;
  let height = 1;
  let radius = 1;
  let halfBottom = 1;
  let raf = 0;
  let last = 0;
  let lastInput = 0;
  let running = false;
  let stopped = false;
  let side: Side | null = null;
  let pan: Animation | undefined; // the CSS transition that slides the page
  let gathering = false; // toys are on their way to toX/toZ and ignore each other
  let size = 1;
  let word = ""; // what the lawn should say; empty is the name
  let painted = "";
  let hover = -1;
  let drawing = false;
  let slowFrames = 0;
  let pace = 1; // of the wind, 0 to 1
  let trailDirty = false;
  let cutFade = 0;
  let drag: { toy: number; pointer: number; startX: number; startY: number; moved: boolean } | null = null;
  const bounds = { left: -1, right: 1, top: -1, bottom: 1 };
  const ndc = new Vector2();
  const place = new Vector3();
  const lastTrail = new Vector2(-1, -1);
  const raycaster = new Raycaster();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const sphere = new Sphere();
  const hit = new Vector3();

  const toWorld = (x: number, y: number, out: Vector3) => {
    raycaster.setFromCamera(ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    return raycaster.ray.intersectPlane(floor, out) ?? out;
  };

  // The part of the canvas still on screen, in canvas px.
  const view = { x: 0, y: 0, w: 1, h: 1 };
  // The same part while the page is sliding; labels are kept inside this one.
  const shown = { ...view };
  let shownFrom = { ...view };
  // How far below its toy a label hangs, in toy sizes.
  const hang = { now: 1.15, from: 1.15, to: 1.15 };
  let slid = 1;
  const arrange = (jump: boolean) => {
    const across = Math.max(STRIP.x.share * (width + RIM * 2), STRIP.x.min) - RIM;
    const down = Math.max(STRIP.y.share * (height + RIM * 2), STRIP.y.min) - RIM;
    const column = side === "left" || side === "right";
    // The page is on the left, so the lawn's own left edge is what stays in view, and so on.
    view.x = side === "right" ? width - across : 0;
    view.y = side === "bottom" ? height - down : 0;
    view.w = column ? across : width;
    view.h = side && !column ? down : height;

    const narrow = width < 768;
    size = radius;
    // Language and theme buttons sit over the top right of the strip.
    const from = column ? 88 : width * 0.03;
    const to = column ? height - 24 : side === "bottom" && !narrow ? width - 130 : width * 0.97;
    const pitch = (to - from) / COUNT;
    if (side) size = Math.min(radius, (Math.min(pitch * (column ? 0.64 : 0.8), (column ? across : down) * 0.55) / 2) * (VIEW_HEIGHT / height));
    hang.from = hang.now;
    hang.to = 1.15;
    if (column) {
      // Toys lie close above each other: a label overlaps the foot of its own toy, never the next one.
      const reach = ((size * height) / VIEW_HEIGHT) * Math.sin(TILT);
      hang.to = Math.min(0.85, (pitch * 0.48 - labelSizes[0].h - 4) / reach);
    }
    if (jump) hang.now = hang.to;
    toys.forEach((toy, i) => {
      const [x, y] = narrow ? LAWN_ITEMS[i].mobile : LAWN_ITEMS[i].desktop;
      const slot = from + pitch * (ORDER.indexOf(toy.id) + 0.5);
      if (!side) toWorld(x * width, y * height, place);
      else if (column) toWorld(view.x + across / 2, slot - pitch * 0.06, place);
      else toWorld(slot, view.y + down * (side === "bottom" ? 0.64 : 0.55), place);
      toy.fromX = toy.x;
      toy.fromZ = toy.z;
      toy.fromSize = toy.size;
      toy.toX = place.x;
      toy.toZ = place.z;
      if (jump) Object.assign(toy, { x: place.x, z: place.z, vx: 0, vz: 0, size });
    });
    gathering = !jump;
    if (jump) Object.assign(shown, view);
    shownFrom = { ...shown };
  };

  type Print = { text: string; left: number; top: number; width: number; height: number };
  const paintMask = (texture: CanvasTexture, prints: Print[]) => {
    const mask = texture.image as HTMLCanvasElement;
    const ratio = Math.min(1.5, 1800 / width);
    mask.width = Math.round(width * ratio);
    mask.height = Math.round(height * ratio);
    const ctx = mask.getContext("2d")!;
    const style = getComputedStyle(heading);
    ctx.scale(ratio, ratio);
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "alphabetic";
    // Canvas text ignores the width axis unless fontStretch is set by keyword.
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fontStretch = "expanded";
    ctx.letterSpacing = style.letterSpacing;
    for (const print of prints) {
      const metrics = ctx.measureText(print.text);
      const line = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
      // A width of 0 means: natural width, centred on `left`, no wider than the lawn allows.
      const wide = print.width || Math.min(metrics.width, width * 0.86);
      const tall = print.width ? 1 : wide / metrics.width;
      ctx.save();
      ctx.translate(
        print.width ? print.left : print.left - wide / 2,
        print.top + (print.height - line * tall) / 2 + metrics.fontBoundingBoxAscent * tall,
      );
      ctx.scale(wide / metrics.width, tall);
      ctx.fillText(print.text, 0, 0);
      ctx.restore();
    }
    texture.dispose();
    texture.needsUpdate = true;
  };
  const paintName = () => {
    const origin = canvas.getBoundingClientRect();
    paintMask(
      nameTexture,
      [...heading.querySelectorAll<HTMLElement>("[data-word]")].map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          text: el.textContent!,
          left: rect.left - origin.left,
          top: rect.top - origin.top,
          width: rect.width,
          height: rect.height,
        };
      }),
    );
  };
  const paintWord = () => {
    const origin = canvas.getBoundingClientRect();
    const rect = heading.getBoundingClientRect();
    paintMask(wordTexture, [
      { text: word, left: width / 2, top: rect.top - origin.top, width: 0, height: rect.height },
    ]);
    painted = word;
  };

  const plant = () => {
    // Small letters need finer grass; a phone shows less lawn, so the count stays lower anyway.
    const spacing = (lowPower ? 0.2 : 0.15) * (width < 768 ? 0.78 : 1);
    const x0 = bounds.left - 1;
    const z0 = bounds.top - 1;
    const cols = Math.ceil((bounds.right - bounds.left + 2) / spacing);
    const rows = Math.ceil((bounds.bottom - bounds.top + 3) / spacing);
    bladeCount = cols * rows;
    const offsets = new Float32Array(bladeCount * 2);
    const randoms = new Float32Array(bladeCount * 3);
    for (let i = 0; i < bladeCount; i++) {
      offsets[i * 2] = x0 + ((i % cols) + Math.random()) * spacing;
      offsets[i * 2 + 1] = z0 + (Math.floor(i / cols) + Math.random()) * spacing;
      for (let k = 0; k < 3; k++) randoms[i * 3 + k] = Math.random();
    }
    // Shuffled, so lowering the count thins the lawn evenly instead of leaving a bald strip.
    for (let i = bladeCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      for (let k = 0; k < 2; k++) {
        const t = offsets[i * 2 + k];
        offsets[i * 2 + k] = offsets[j * 2 + k];
        offsets[j * 2 + k] = t;
      }
    }
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.47, 0.4, 0, 0.47, 0.4, 0, -0.3, 0.75, 0, 0.3, 0.75, 0, 0, 1, 0]), 3),
    );
    geometry.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]);
    geometry.setAttribute("aOffset", new InstancedBufferAttribute(offsets, 2));
    geometry.setAttribute("aRandom", new InstancedBufferAttribute(randoms, 3));
    geometry.instanceCount = bladeCount;
    blades.geometry.dispose();
    blades.geometry = geometry;

    const n = 34;
    const position = new Float32Array(n * 3);
    const seed = new Float32Array(n * 3).map(() => Math.random());
    for (let i = 0; i < n; i++) {
      position[i * 3] = MathUtils.lerp(bounds.left, bounds.right, Math.random());
      position[i * 3 + 1] = 1.2 + Math.random() * 1.5;
      position[i * 3 + 2] = MathUtils.lerp(bounds.top, bounds.bottom, Math.random());
    }
    flyGeometry.setAttribute("position", new BufferAttribute(position, 3));
    flyGeometry.setAttribute("aSeed", new BufferAttribute(seed, 3));
  };

  const measure = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return false;
    width = w;
    height = h;
    const ratio = Math.min(window.devicePixelRatio, lowPower ? 1 : 1.5);
    renderer.setDrawingBufferSize(w, h, ratio);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uSize.value = 26 * ratio;
    bounds.top = toWorld(0, 0, place).z;
    bounds.left = place.x;
    bounds.right = -place.x;
    bounds.bottom = toWorld(0, h, place).z;
    halfBottom = toWorld(w, h, place).x;
    const narrow = w < 768;
    uniforms.uBlade.value = narrow ? 0.5 : 1;
    uniforms.uEdge.value.set(-(narrow ? 3 : 7) / w, (narrow ? 2 : 5) / h);
    radius = narrow ? Math.min(1.15, ((w / h) * VIEW_HEIGHT) / 8.2) : 1.5;
    arrange(true);
    painted = "";
    return true;
  };

  // ---- Toys ----
  const step = (dt: number) => {
    const friction = Math.exp(-2.1 * dt);
    // 0 to 1, eased by the browser: exactly how far the page itself has slid.
    slid = gathering ? (pan?.effect?.getComputedTiming().progress ?? 1) : 1;
    for (const k of ["x", "y", "w", "h"] as const) shown[k] = MathUtils.lerp(shownFrom[k], view[k], slid);
    hang.now = MathUtils.lerp(hang.from, hang.to, slid);
    toys.forEach((toy, i) => {
      if (gathering) {
        const x = MathUtils.lerp(toy.fromX, toy.toX, slid);
        const z = MathUtils.lerp(toy.fromZ, toy.toZ, slid);
        toy.size = MathUtils.lerp(toy.fromSize, size, slid);
        toy.vx = dt ? (x - toy.x) / dt : 0;
        toy.vz = dt ? (z - toy.z) / dt : 0;
      }
      const held = drag?.toy === i && drag.moved;
      if (gathering) {
        // The speed is already exact.
      } else if (held) {
        // Follow the pointer; the speed it had is what it is thrown with.
        const vx = (place.x - toy.x) * 16;
        const vz = (place.z - toy.z) * 16;
        toy.vx = MathUtils.damp(toy.vx, vx, 20, dt);
        toy.vz = MathUtils.damp(toy.vz, vz, 20, dt);
      } else {
        toy.vx *= friction;
        toy.vz *= friction;
      }
      const dx = toy.vx * dt;
      const dz = toy.vz * dt;
      toy.x += dx;
      toy.z += dz;

      const depth = (toy.z - bounds.top) / (bounds.bottom - bounds.top);
      const half = MathUtils.lerp(bounds.right, halfBottom, depth) - radius * 1.1;
      if (!side && !gathering && Math.abs(toy.x) > half) {
        toy.x = Math.sign(toy.x) * half;
        toy.vx *= -0.55;
      }
      const top = bounds.top + radius * 2.2;
      const bottom = bounds.bottom - radius * 1.5;
      if (!side && !gathering && (toy.z < top || toy.z > bottom)) {
        toy.z = MathUtils.clamp(toy.z, top, bottom);
        toy.vz *= -0.55;
      }

      const liftTo = held ? 0.8 : 0;
      toy.liftVelocity += ((liftTo - toy.lift) * 170 - toy.liftVelocity * 13) * dt;
      toy.lift = Math.max(0, toy.lift + toy.liftVelocity * dt);
      toy.wobbleVelocity += (-toy.wobble * 150 - toy.wobbleVelocity * 8) * dt;
      toy.wobble += toy.wobbleVelocity * dt;

      toy.group.scale.setScalar(toy.size);
      toy.group.position.set(toy.x, toy.size * 0.82 + toy.lift, toy.z);
      toy.group.rotation.set(
        MathUtils.clamp(toy.vz * 0.03, -0.4, 0.4),
        0,
        MathUtils.clamp(-toy.vx * 0.03, -0.4, 0.4) + toy.wobble,
      );
      uniforms.uItems.value[i].set(toy.x, toy.z, toy.size * (1 - Math.min(toy.lift, 1.2) * 0.25));
    });

    if (gathering) {
      if (slid === 1) {
        gathering = false;
        for (const toy of toys) toy.vx = toy.vz = 0;
      }
      return;
    }
    if (side) return;

    // Toys push each other aside.
    for (let a = 0; a < COUNT; a++) {
      for (let b = a + 1; b < COUNT; b++) {
        const dx = toys[b].x - toys[a].x;
        const dz = toys[b].z - toys[a].z;
        const gap = Math.hypot(dx, dz) || 0.001;
        const overlap = radius * 1.75 - gap;
        if (overlap <= 0) continue;
        const nx = dx / gap;
        const nz = dz / gap;
        const speed = Math.max(0, (toys[a].vx - toys[b].vx) * nx + (toys[a].vz - toys[b].vz) * nz) + overlap * 4;
        toys[a].x -= nx * overlap * 0.5;
        toys[a].z -= nz * overlap * 0.5;
        toys[b].x += nx * overlap * 0.5;
        toys[b].z += nz * overlap * 0.5;
        toys[a].vx -= nx * speed * 0.8;
        toys[a].vz -= nz * speed * 0.8;
        toys[b].vx += nx * speed * 0.8;
        toys[b].vz += nz * speed * 0.8;
      }
    }
  };

  const pupils = toys[0].model.userData.pupils as Mesh[];
  const pupilReach = toys[0].model.userData.reach as number;
  const pupilHome = pupils.map((p) => p.position.clone());

  // Measured only when a label changes; reading sizes while moving them would force a layout per label.
  const labelSizes = labels.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
  const labelResize = new ResizeObserver((entries) => {
    wake(); // a new language: the labels have to be placed again
    for (const { target } of entries) {
      const el = target as HTMLElement;
      labelSizes[labels.indexOf(el)] = { w: el.offsetWidth, h: el.offsetHeight };
    }
  });
  for (const label of labels) labelResize.observe(label);

  const pinLabels = () => {
    toys.forEach((toy, i) => {
      hit.set(toy.x, 0, toy.z + toy.size * hang.now).project(camera);
      const margin = labelSizes[i].w / 2 + 4;
      const x = MathUtils.clamp(((hit.x + 1) / 2) * width, shown.x + margin, shown.x + shown.w - margin);
      // Kept inside the strip as well, where the lawn is cut off below.
      const y = Math.min(((1 - hit.y) / 2) * height, shown.y + shown.h - labelSizes[i].h - 4);
      labels[i].style.transform =
        `translate(${x}px, ${y}px) translate(-50%, 0)`;
    });
  };

  const fadeTrail = (dt: number) => {
    if (!trailDirty) return;
    trail.globalCompositeOperation = "multiply";
    trail.fillStyle = "rgb(238 255 255)";
    trail.fillRect(0, 0, TRAIL_SIZE, TRAIL_SIZE);
    cutFade += dt;
    if (cutFade > 0.6) {
      // What visitors draw grows back in about half a minute.
      cutFade = 0;
      trail.fillStyle = "rgb(255 246 255)";
      trail.fillRect(0, 0, TRAIL_SIZE, TRAIL_SIZE);
    }
    trailTexture.needsUpdate = true;
  };

  const stroke = (x: number, y: number) => {
    const u = (x / width) * TRAIL_SIZE;
    const v = (y / height) * TRAIL_SIZE;
    if (lastTrail.x >= 0) {
      trail.globalCompositeOperation = "lighter";
      trail.lineCap = "round";
      trail.save();
      // The texture is square, the screen is not: keep the brush round.
      trail.scale(1, width / height);
      trail.lineWidth = (drawing ? 26 : 44) * (TRAIL_SIZE / width);
      trail.strokeStyle = drawing ? "rgb(90 255 0)" : "rgb(120 0 0)";
      trail.beginPath();
      trail.moveTo(lastTrail.x, (lastTrail.y * height) / width);
      trail.lineTo(u, (v * height) / width);
      trail.stroke();
      trail.restore();
      trailDirty = true;
    }
    lastTrail.set(u, v);
  };

  // ---- Loop ----
  const render = (dt: number) => {
    // On a phone the wind dies down when nobody touches the lawn, and then nothing is drawn.
    pace = MathUtils.damp(pace, width < 768 && performance.now() - lastInput > 2000 ? 0 : 1, 2.5, dt);
    if (!reduce) uniforms.uTime.value += dt * pace;
    const n = (uniforms.uNight.value = dark() ? 1 : 0);
    sky.intensity = MathUtils.lerp(2, 1.5, n);
    sky.color.setRGB(1 - n * 0.5, 1 - n * 0.3, 1);
    sun.intensity = MathUtils.lerp(2.6, 1.7, n);
    sun.color.setRGB(1 - n * 0.45, 0.92 - n * 0.2, 0.78 + n * 0.22);
    step(dt);
    fadeTrail(dt);

    // One word at a time: the last one grows over before the next is mown.
    const swap = uniforms.uSwap;
    if (word && word !== painted && swap.value < 0.03) paintWord();
    const swapTo = word && word === painted ? 1 : 0;
    swap.value = reduce ? swapTo : MathUtils.damp(swap.value, swapTo, swapTo ? 7 : 11, dt);

    const look = uniforms.uPointer.value;
    pupils.forEach((pupil, i) => {
      const dx = look.x - toys[0].x;
      const dy = toys[0].z - look.y;
      const reach = Math.max(1, Math.hypot(dx, dy));
      pupil.position.x = MathUtils.damp(pupil.position.x, pupilHome[i].x + (dx / reach) * pupilReach, 12, dt);
      pupil.position.y = MathUtils.damp(pupil.position.y, pupilHome[i].y + (dy / reach) * pupilReach, 12, dt);
    });
    pinLabels();
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    const elapsed = now - last;
    raf = width < 768 && now - lastInput > 4500 ? 0 : requestAnimationFrame(loop);
    // Nobody is playing: half the frames are enough for wind.
    if (now - lastInput > 5000 && elapsed < 30) return;
    last = now;
    render(Math.min(elapsed / 1000, 0.04));

    // Still slow after a second: thin the lawn, down to a third.
    slowFrames = elapsed > 24 && elapsed < 200 && now - lastInput < 5000 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 40 && blades.geometry.instanceCount > bladeCount / 3) {
      blades.geometry.instanceCount = Math.floor(blades.geometry.instanceCount * 0.75);
      slowFrames = 0;
    }
  };

  /** Somebody is here: keep drawing, or start again. */
  const wake = () => {
    lastInput = performance.now();
    if (!running || raf) return;
    last = lastInput;
    raf = requestAnimationFrame(loop);
  };

  const update = () => {
    const run = !stopped && !document.hidden;
    if (run === running) return;
    running = run;
    cancelAnimationFrame(raf);
    raf = 0;
    if (!run) return;
    last = lastInput = performance.now();
    raf = requestAnimationFrame(loop);
  };

  // ---- Input ----
  const local = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top] as const;
  };
  const toyAt = (x: number, y: number) => {
    toWorld(x, y, place);
    let best = -1;
    let nearest = Infinity;
    toys.forEach((toy, i) => {
      sphere.set(toy.group.position, toy.size * (side ? 1.6 : 1.05));
      if (!raycaster.ray.intersectSphere(sphere, hit)) return;
      const d = hit.distanceTo(raycaster.ray.origin);
      if (d < nearest) [best, nearest] = [i, d];
    });
    return best;
  };
  const poke = (i: number) => {
    if (reduce || i < 0) return;
    toys[i].liftVelocity = 5.5 * Math.min(1, toys[i].size);
    toys[i].wobbleVelocity = 2.6;
  };
  const setHover = (i: number) => {
    if (i === hover) return;
    labels[hover]?.classList.remove("is-hot");
    labels[i]?.classList.add("is-hot");
    hover = i;
    poke(i);
    if (!side) word = i >= 0 ? labels[i].textContent! : "";
    canvas.style.cursor = i >= 0 ? "pointer" : "";
  };

  const onMove = (e: PointerEvent) => {
    wake();
    const [x, y] = local(e);
    const over = drag ? drag.toy : toyAt(x, y);
    toWorld(x, y, place);
    uniforms.uPointer.value.set(place.x, place.z);
    uniforms.uPointerOn.value = reduce || drag ? 0 : 1;
    if (drag) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) drag.moved = true;
      if (side || gathering) drag.moved = false;
      if (drag.moved) word = "";
      if (drag.moved) canvas.style.cursor = "grabbing";
      return;
    }
    if (e.pointerType === "mouse" && !drawing) setHover(over);
    if (!reduce || drawing) stroke(x, y);
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    wake();
    const [x, y] = local(e);
    canvas.setPointerCapture(e.pointerId);
    const toy = toyAt(x, y);
    if (toy >= 0) drag = { toy, pointer: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false };
    else if (side) onHome();
    else {
      drawing = true;
      lastTrail.set(-1, -1);
      stroke(x, y);
      stroke(x + 0.1, y);
    }
  };
  const onUp = (e: PointerEvent) => {
    wake();
    drawing = false;
    if (e.pointerType !== "mouse") {
      lastTrail.set(-1, -1);
      uniforms.uPointerOn.value = 0;
    }
    if (!drag || drag.pointer !== e.pointerId) return;
    const { toy, moved } = drag;
    drag = null;
    canvas.style.cursor = "";
    setHover(-1);
    if (!moved && e.type === "pointerup") {
      poke(toy);
      onOpen(toys[toy].id);
    }
  };
  const onLeave = () => {
    uniforms.uPointerOn.value = 0;
    lastTrail.set(-1, -1);
    if (!drag) setHover(-1);
  };
  const onLabel = (e: Event) => setHover(labels.indexOf(e.currentTarget as HTMLElement));
  const onLabelLeave = () => setHover(-1);
  const onLabelFocus = (e: Event) => poke(labels.indexOf(e.currentTarget as HTMLElement));

  await breathe();
  measure();
  await breathe();
  plant();
  await breathe();
  paintName();
  // Shaders and uploads one part at a time, unseen: the canvas is still transparent.
  const parts = [soil, blades, flies, ...toys.map((toy) => toy.group)];
  const compiled = [];
  for (const part of parts) {
    await breathe();
    compiled.push(renderer.compileAsync(part, camera, scene));
    part.visible = false;
  }
  await Promise.all(compiled);
  for (const part of parts) {
    await breathe();
    part.visible = true;
    renderer.render(scene, camera);
    part.visible = false;
  }
  await breathe();
  for (const part of parts) part.visible = true;
  render(0);

  const resize = new ResizeObserver(() => {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    if (!measure()) return;
    plant();
    paintName();
    render(0);
  });
  resize.observe(canvas);
  // The theme change is revealed over a picture of the page, so the lawn has to be repainted before that.
  const theme = new MutationObserver(() => render(0));
  theme.observe(document.documentElement, { attributeFilter: ["class"] });
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", update);
  for (const label of labels) {
    label.addEventListener("pointerenter", onLabel);
    label.addEventListener("focus", onLabelFocus);
    label.addEventListener("pointerleave", onLabelLeave);
  }
  update();

  return {
    /** Line the toys up in the strip that stays visible beside a page, or send them back to their places. */
    setSide(next: Side | null, jump = false) {
      if (next === side) return;
      side = next;
      drag = null;
      drawing = false;
      setHover(-1);
      wake();
      // The strip is plain grass: a blank word lets the name grow over.
      word = side ? " " : "";
      pan = canvas
        .closest(".world")
        ?.getAnimations()
        .find((a) => a instanceof CSSTransition && a.transitionProperty === "transform");
      arrange(jump);
    },
    dispose() {
      stopped = true;
      update();
      resize.disconnect();
      theme.disconnect();
      labelResize.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", update);
      for (const label of labels) {
        label.removeEventListener("pointerenter", onLabel);
        label.removeEventListener("focus", onLabelFocus);
        label.removeEventListener("pointerleave", onLabelLeave);
      }
      scene.traverse((node) => {
        if (!(node instanceof Mesh || node instanceof Points)) return;
        node.geometry.dispose();
        for (const material of [node.material].flat() as Material[]) {
          (material as Material & { map?: Texture }).map?.dispose();
          material.dispose();
        }
      });
      nameTexture.dispose();
      wordTexture.dispose();
      trailTexture.dispose();
      renderer.dispose();
    },
  };
}
