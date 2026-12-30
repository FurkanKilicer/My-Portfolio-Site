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
import { LAWN_ITEMS, ORDER, RIM, stripOf, type LawnId, type Side } from "./items";
import { openToys } from "./toys";

const COUNT = LAWN_ITEMS.length;
const VIEW_HEIGHT = 20; // world units from top to bottom of the screen
const TILT = MathUtils.degToRad(60);
const TRAIL_SIZE = 256;
// The page first shows a photo of this lawn (scripts/lawn-still.mjs). The first frame is the same picture; then, in
// seconds: the wind gets up, the name is mown and the toys pop up one by one.
const CUT = { first: 0.3, takes: 0.5 }; // with .name-out in the stylesheet, which takes the flat name away behind it
const POP = { first: 0.35, next: 0.09, takes: 0.55 };
/** 0 to 1, going a little too far before it settles. */
const spring = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/** Random numbers that are the same every time for the same spot (mulberry32). */
const diceAt = (x: number, y: number) => {
  let seed = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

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
  uniform sampler2D uTrail;
  uniform float uCut;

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
  float cutAt(vec2 uv, float over) {
    float letters = texture2D(uName, uv).a * (1.0 - over);
    // The first time the mower comes from the left
    letters *= clamp((uCut * 1.25 - uv.x) * 4.0, 0.0, 1.0);
    return max(letters, smoothstep(0.12, 0.4, texture2D(uTrail, uv).g));
  }
  // Tall grass throws its shadow into what is mown, so letters look carved.
  vec3 mownAt(vec2 uv, float over) {
    vec3 mown = mix(uMown[0], uMown[1], uNight);
    vec3 shaded = mix(vec3(0.56, 0.75, 0.36), vec3(0.2, 0.52, 0.45), uNight);
    return mix(shaded, mown, cutAt(uv + uEdge, over));
  }
`;

const BLADE_VERTEX = /* glsl */ `
  ${COMMON}
  attribute vec2 aOffset;
  attribute vec3 aRandom;
  uniform float uPointerOn;
  uniform float uBlade;
  uniform vec2 uPointer;
  uniform float uOver;
  varying vec3 vColor;
  varying float vSide;

  void main() {
    vec2 p = aOffset;
    vec4 base = projectionMatrix * viewMatrix * vec4(p.x, 0.0, p.y, 1.0);
    vec2 uv = base.xy / base.w * 0.5 + 0.5;
    // The name grows over blade by blade.
    float grown = clamp(uOver * 1.6 - aRandom.z * 0.6, 0.0, 1.0);
    float mown = smoothstep(0.35, 0.65, cutAt(uv, grown));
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
    float over = max(cutAt(tipUv, grown), cutAt(mix(uv, tipUv, 0.55), grown));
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
    vec3 cut = mownAt(uv, uOver) * (0.94 + 0.08 * aRandom.z);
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
  uniform float uOver;
  varying vec2 vPlace;
  varying vec4 vClip;
  void main() {
    vec2 uv = vClip.xy / vClip.w * 0.5 + 0.5;
    vec3 grass = mix(uRoot[0], uRoot[1], uNight);
    vec3 cut = mownAt(uv, uOver) * 0.96;
    gl_FragColor = vec4(mix(grass, cut, cutAt(uv, uOver)) * shadeAt(vPlace), 1.0);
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
  /** The file with the toys, already on its way. */
  toys: Promise<Response>;
  /** The lawn itself was clicked while a page is open. */
  onHome: () => void;
};

export async function createLawn({ canvas, heading, labels, toys: file, onOpen, onHome }: Options) {
  // Setting up in one go blocks a phone for half a second; this lets taps in between the steps.
  const breathe = () => new Promise((resolve) => setTimeout(resolve));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;

  // Unpacked while the rest is being set up
  const opening = openToys(file);
  opening.catch(() => {}); // reported where it is awaited
  await breathe();
  // No antialias: over thousands of blades it took most of the drawing time. More pixels than the screen has look the same for less (measure).
  // Laptops with two graphics cards may otherwise pick the slow one.
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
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
    /** How far the name is grown over, 0 to 1: beside a page there is only grass */
    uOver: { value: 0 },
    /** How far the name is mown, 0 to 1 */
    uCut: { value: 0 },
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
  let away = false; // on a phone, a page to the left or right leaves nothing of the lawn in view
  let gathering = false; // toys are on their way to toX/toZ and ignore each other
  let size = 1;
  let hover = -1;
  let drawing = false;
  let slowFrames = 0;
  let slideFrames: number[] = []; // how long each took, in ms, while the lawn slides back
  let age = reduce ? Infinity : 0; // seconds since the lawn was first seen
  let pace = 0; // of the wind, 0 to 1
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
    const strip = stripOf(width + RIM * 2, height + RIM * 2);
    const across = strip.x - RIM;
    const down = strip.y - RIM;
    const beside = side === "left" || side === "right";
    away = beside && strip.x === 0;
    const column = beside && !away;
    // The page is on the left, so the lawn's own left edge is what stays in view, and so on.
    view.x = column && side === "right" ? width - across : 0;
    view.y = side === "bottom" ? height - down : 0;
    view.w = column ? across : width;
    view.h = side && !beside ? down : height;

    const narrow = width < 768;
    size = radius;
    // Language and theme buttons sit over the top right of the strip.
    const from = column ? 88 : width * 0.03;
    const to = column ? height - 24 : side === "bottom" && !narrow ? width - 130 : width * 0.97;
    const pitch = (to - from) / COUNT;
    if (side && !away) size = Math.min(radius, (Math.min(pitch * (column ? 0.64 : 0.8), (column ? across : down) * 0.55) / 2) * (VIEW_HEIGHT / height));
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
      if (!side || away) toWorld(x * width, y * height, place);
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

  const paintName = () => {
    const origin = canvas.getBoundingClientRect();
    const mask = nameTexture.image as HTMLCanvasElement;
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
    for (const el of heading.querySelectorAll<HTMLElement>("[data-word]")) {
      const text = el.textContent!;
      const rect = el.getBoundingClientRect();
      const metrics = ctx.measureText(text);
      const line = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
      ctx.save();
      ctx.translate(rect.left - origin.left, rect.top - origin.top + (rect.height - line) / 2 + metrics.fontBoundingBoxAscent);
      ctx.scale(rect.width / metrics.width, 1);
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
    nameTexture.dispose();
    nameTexture.needsUpdate = true;
  };

  const plant = () => {
    // Small letters need finer grass; a phone shows less lawn, so the count stays lower anyway.
    const spacing = width < 768 ? 0.117 : 0.15;
    // Counted from the middle of the world, so every screen has the same blades in the same places, and so has the photo.
    const first = Math.floor((bounds.left - 1) / spacing);
    const cols = Math.ceil((bounds.right + 1) / spacing) - first;
    const top = Math.floor((bounds.top - 1) / spacing);
    const rows = Math.ceil((bounds.bottom + 2) / spacing) - top;
    // The camera looks down at a slant, so it sees less of the lawn's width at the bottom: nothing is planted beside that.
    const cells: number[] = [];
    for (let row = 0; row < rows; row++) {
      const depth = ((top + row) * spacing - bounds.top) / (bounds.bottom - bounds.top);
      const half = MathUtils.lerp(bounds.right, halfBottom, depth) + 1;
      for (let col = 0; col < cols; col++) if (Math.abs((first + col) * spacing) < half) cells.push(row * cols + col);
    }
    bladeCount = cells.length;
    // Shuffled, so lowering the count thins the lawn evenly instead of leaving a bald strip.
    const order = Uint32Array.from(cells);
    for (let i = bladeCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const offsets = new Float32Array(bladeCount * 2);
    const randoms = new Float32Array(bladeCount * 3);
    for (let i = 0; i < bladeCount; i++) {
      const col = first + (order[i] % cols);
      const row = top + Math.floor(order[i] / cols);
      const dice = diceAt(col, row);
      offsets[i * 2] = (col + dice()) * spacing;
      offsets[i * 2 + 1] = (row + dice()) * spacing;
      for (let k = 0; k < 3; k++) randoms[i * 3 + k] = dice();
    }
    if (lowPower) bladeCount = Math.floor(bladeCount * 0.56);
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
    flyGeometry.dispose(); // or the old points stay on the GPU after every resize
    flyGeometry.setAttribute("position", new BufferAttribute(position, 3));
    flyGeometry.setAttribute("aSeed", new BufferAttribute(seed, 3));
  };

  const measure = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return false;
    width = w;
    height = h;
    const ratio = lowPower ? Math.min(window.devicePixelRatio, 1) : Math.min(window.devicePixelRatio * 1.5, 2);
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

      const grown = toy.size * spring(MathUtils.clamp((age - POP.first - POP.next * i) / POP.takes, 0, 1));
      toy.group.scale.setScalar(Math.max(grown, 0.001));
      toy.group.position.set(toy.x, grown * 0.82 + toy.lift, toy.z);
      toy.group.rotation.set(
        MathUtils.clamp(toy.vz * 0.03, -0.4, 0.4),
        0,
        MathUtils.clamp(-toy.vx * 0.03, -0.4, 0.4) + toy.wobble,
      );
      uniforms.uItems.value[i].set(toy.x, toy.z, Math.max(grown, 0.001) * (1 - Math.min(toy.lift, 1.2) * 0.25));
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
    pace = MathUtils.damp(pace, performance.now() - lastInput > windLasts() ? 0 : 1, 2.5, dt);
    if (!reduce) uniforms.uTime.value += dt * pace;
    const n = (uniforms.uNight.value = dark() ? 1 : 0);
    sky.intensity = MathUtils.lerp(2, 1.5, n);
    sky.color.setRGB(1 - n * 0.5, 1 - n * 0.3, 1);
    sun.intensity = MathUtils.lerp(2.6, 1.7, n);
    sun.color.setRGB(1 - n * 0.45, 0.92 - n * 0.2, 0.78 + n * 0.22);
    age += dt;
    uniforms.uCut.value = MathUtils.clamp((age - CUT.first) / CUT.takes, 0, 1);
    flies.visible = age > 0; // not in the photo
    step(dt);
    fadeTrail(dt);

    const over = side ? 1 : 0;
    uniforms.uOver.value = reduce ? over : MathUtils.damp(uniforms.uOver.value, over, over ? 7 : 11, dt);

    const look = uniforms.uPointer.value;
    pupils.forEach((pupil, i) => {
      const dx = look.x - toys[0].x;
      const dy = toys[0].z - look.y;
      const reach = Math.max(1, Math.hypot(dx, dy));
      pupil.position.x = MathUtils.damp(pupil.position.x, pupilHome[i].x + (dx / reach) * pupilReach, 12, dt);
      pupil.position.y = MathUtils.damp(pupil.position.y, pupilHome[i].y + (dy / reach) * pupilReach, 12, dt);
    });
    pinLabels();
    if (away && !gathering) return;
    // Beside a page only a strip of the lawn is in view. Drawing the rest as well is what made pages stutter.
    const strip = side && !gathering;
    renderer.setScissorTest(!!strip);
    if (strip) renderer.setScissor(view.x - 2, height - view.y - view.h - 2, view.w + 4, view.h + 4);
    renderer.render(scene, camera);
  };

  /** On a phone the wind dies down when nobody touches the lawn, and then nothing is drawn: at once beside a page, late on the lawn itself. */
  const windLasts = () => (width >= 768 ? Infinity : side ? 2000 : 45_000);

  const loop = (now: number) => {
    const elapsed = now - last;
    raf = now - lastInput > windLasts() + 2500 ? 0 : requestAnimationFrame(loop);
    // Nobody is playing: half the frames are enough for wind. Beside a page that is so sooner, the page needs them more.
    const calm = now - lastInput > (side || width < 768 ? 1500 : 5000);
    if (calm && elapsed < 30) return;
    // A 120 or 144 Hz screen gets every other frame; only toys that travel with the page need them all.
    if (elapsed < 10 && !gathering && !drag) return;
    last = now;
    render(Math.min(elapsed / 1000, 0.04));

    // A slide is over before the count below gets anywhere, so its middle frame tells: the odd long one says nothing about
    // the graphics card. Only on the way back to the lawn, as a page that opens for the first time is slow on any card.
    if (gathering && !side) {
      slideFrames.push(elapsed);
      return;
    }
    if (slideFrames.length) {
      const typical = slideFrames.sort((a, b) => a - b)[slideFrames.length >> 1];
      slideFrames = [];
      if (typical > 20) blades.geometry.instanceCount = Math.floor(Math.max(bladeCount / 3, blades.geometry.instanceCount * Math.max(0.5, 14 / typical)));
    }

    // Still slow after a second: thin the lawn, down to a third. Half the frames on purpose is not slow.
    slowFrames = elapsed > 24 && elapsed < 200 && !calm ? slowFrames + 1 : Math.max(0, slowFrames - 1);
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
      slideFrames = [];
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
      trailTexture.dispose();
      renderer.dispose();
    },
  };
}
