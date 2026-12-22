// The character. The eyes are not in here: they move (src/components/lawn/toys.ts).
import { abs, both, block, curve, cut, ellipsoid, hypot, linear, max, melt, min, mirror, mix, smooth, stick } from "./clay.mjs";

const COLOURS = {
  skin: "#f3c3a2",
  hair: "#211a18",
  brow: "#2b2320",
  mouth: "#8a4a3c",
  blazer: "#d9cfc0",
  lapel: "#cbbfae",
  shirt: "#fbfaf6",
  trousers: "#33405a",
  shoes: "#fbfaf6",
  soles: "#e3ddd2",
  laptop: "#8d98a3",
  sticker: "#ffc21a",
};

// ---- The character. The head's centre is H; y is up, z towards us. ----
const H = [0, 0.4, 0.04];
const inHead = (p) => [p[0] - H[0], p[1] - H[1], p[2] - H[2]];

const headShape = (q) => {
  let d = ellipsoid(q, [0, 0.03, 0], [0.52, 0.5, 0.49]);
  d = melt(d, ellipsoid(q, [0, -0.15, 0.03], [0.485, 0.37, 0.44]), 0.18); // full cheeks
  return d;
};
/** The point of a surface straight in front of (x, y), lifted a little. */
const onto = (field, x, y, lift = 0) => {
  let z = 1;
  for (let i = 0; i < 60; i++) z -= field([x, y, z]) * 0.8;
  return [x, y, z + lift];
};
const skin = (p) => {
  const q = inHead(p);
  const m = mirror(q);
  let d = headShape(q);
  d = melt(d, ellipsoid(q, onto(headShape, 0, -0.12, 0.004), [0.046, 0.036, 0.042]), 0.05); // a button of a nose
  let ear = ellipsoid(m, [0.525, -0.07, -0.02], [0.07, 0.125, 0.09]);
  ear = cut(ear, ellipsoid(m, [0.585, -0.065, 0.035], [0.04, 0.075, 0.05]), 0.04);
  d = melt(d, ear, 0.05);
  d = min(d, stick(p, [0, -0.2, 0], [0, 0.1, 0.02], 0.15)); // neck
  const s = mirror(p);
  let hand = ellipsoid(s, [0.27, -0.52, 0.55], [0.1, 0.075, 0.115]);
  hand = melt(hand, stick(s, [0.21, -0.5, 0.5], [0.17, -0.5, 0.57], 0.036), 0.03);
  return min(d, hand);
};

// Hair: short on the sides, long on top and swept up, over and back.
const LOCKS = [
  // root, pulled towards, tip, thickness. The quiff: up from the forehead, over to one side and back
  [[-0.4, 0.21, 0.24], [-0.52, 0.5, 0.34], [-0.22, 0.6, 0.08], 0.115],
  [[-0.27, 0.32, 0.33], [-0.36, 0.68, 0.5], [0.06, 0.68, 0.14], 0.14],
  [[-0.08, 0.36, 0.37], [-0.12, 0.77, 0.58], [0.32, 0.7, 0.2], 0.15],
  [[0.12, 0.35, 0.36], [0.14, 0.73, 0.58], [0.56, 0.6, 0.24], 0.145],
  [[0.29, 0.29, 0.32], [0.36, 0.56, 0.5], [0.64, 0.4, 0.2], 0.12],
  [[0.41, 0.17, 0.22], [0.52, 0.34, 0.32], [0.61, 0.2, 0.06], 0.09],
  // Over the crown
  [[-0.3, 0.32, 0.08], [-0.54, 0.56, 0.06], [-0.46, 0.44, -0.3], 0.16],
  [[-0.1, 0.4, 0.1], [-0.16, 0.72, 0.1], [-0.02, 0.58, -0.4], 0.18],
  [[0.12, 0.4, 0.1], [0.16, 0.72, 0.08], [0.3, 0.52, -0.38], 0.175],
  [[0.3, 0.32, 0.06], [0.52, 0.52, 0.06], [0.56, 0.28, -0.26], 0.15],
  // Down the back
  [[-0.32, 0.24, -0.18], [-0.52, 0.26, -0.36], [-0.48, 0, -0.4], 0.14],
  [[-0.14, 0.3, -0.26], [-0.24, 0.36, -0.6], [-0.2, -0.04, -0.56], 0.16],
  [[0.1, 0.3, -0.26], [0.16, 0.36, -0.62], [0.12, -0.08, -0.57], 0.16],
  [[0.32, 0.24, -0.18], [0.5, 0.22, -0.38], [0.44, -0.04, -0.42], 0.14],
].map(([a, b, c, r]) => curve(a, b, c, (t) => r * (1 - 0.9 * t ** 2.4)));

const hair = (p) => {
  const q = inHead(p);
  let cap = ellipsoid(q, [0, 0.07, -0.035], [0.555, 0.5, 0.525]);
  // The face, the ears and the neck stay free
  cap = cut(cap, block(q, [0, -0.3, 0.52], [0.47, 0.56, 0.5], 0.2), 0.05);
  cap = cut(cap, block(q, [0, -0.62, 0.1], [0.9, 0.5, 0.36], 0.1), 0.06);
  cap = cut(cap, block(q, [0, -0.86, 0], [0.9, 0.5, 0.9], 0.05), 0.08);
  let d = cap;
  for (const lock of LOCKS) d = melt(d, lock(q), 0.04);
  return d;
};

const face = (x, y, lift) => onto(headShape, x, y, lift);
const brow = (() => {
  const line = curve(face(0.12, 0.142, 0.004), face(0.215, 0.188, 0.012), face(0.31, 0.12, 0.004), (t) => 0.026 * (1 - 0.4 * t));
  return (p) => line(mirror(inHead(p)));
})();
const mouth = (() => {
  const line = curve(face(-0.095, -0.215, 0.002), face(0, -0.295, 0.012), face(0.095, -0.215, 0.002), (t) => 0.0135 - 0.004 * abs(t * 2 - 1));
  return (p) => line(inHead(p));
})();

const torso = (p) => melt(ellipsoid(p, [0, -0.62, 0], [0.4, 0.3, 0.3]), ellipsoid(p, [0, -0.3, 0], [0.33, 0.28, 0.24]), 0.2);
/** Below zero where the blazer hangs open. */
const opening = (p) => {
  const wide = mix(0.045, 0.2, smooth(p[1], -0.62, -0.12));
  return max(abs(p[0]) - wide, -p[2]);
};
const blazer = (p) => {
  const s = mirror(p);
  let d = torso(p) - 0.035;
  d = cut(d, opening(p), 0.03);
  d = max(d, p[1] + 0.09);
  // Sleeves
  const elbow = [0.53, -0.55, 0.2];
  let arm = stick(s, [0.33, -0.22, 0], elbow, 0.12, 0.125);
  arm = melt(arm, stick(s, elbow, [0.34, -0.53, 0.45], 0.125, 0.115), 0.05);
  return melt(d, arm, 0.05);
};
const lapel = (p) => {
  const s = mirror(p);
  // A strip along the opening, folded back; with the notch where the collar starts
  const edge = mix(0.045, 0.2, smooth(p[1], -0.62, -0.12));
  const wide = mix(0.015, 0.105, smooth(p[1], -0.6, -0.24));
  let d = abs(s[0] - edge - wide * 0.5) - wide * 0.5;
  d = both(d, abs(torso(p) - 0.04) - 0.026, 0.03);
  d = both(d, max(-0.6 - p[1], p[1] + 0.13, -p[2]), 0.03);
  d = cut(d, stick(s, [0.27, -0.235, 0.1], [0.42, -0.2, 0.3], 0.012), 0.02);
  const roll = curve([0.2, -0.12, 0.13], [0.21, -0.05, -0.02], [0.05, -0.07, -0.2], () => 0.05);
  return min(d - 0.008, roll(s));
};
const collar = curve([0.15, -0.06, 0.08], onto(torso, 0.17, -0.12, 0.04), onto(torso, 0.08, -0.235, 0.022), (t) => 0.05 - 0.016 * t);
const shirt = (p) => {
  const s = mirror(p);
  let d = max(torso(p) - 0.012, p[1] + 0.06, -0.05 - p[2]);
  d = melt(d, collar(s), 0.02);
  // Cuffs
  return min(d, stick(s, [0.335, -0.53, 0.46], [0.315, -0.525, 0.49], 0.092));
};
const trousers = (p) => {
  const s = mirror(p);
  let d = ellipsoid(p, [0, -0.83, -0.02], [0.4, 0.17, 0.3]);
  d = melt(d, stick(s, [0.2, -0.84, 0], [0.62, -0.83, 0.3], 0.16, 0.165), 0.08);
  return melt(d, stick(s, [0.62, -0.83, 0.3], [0.2, -0.86, 0.62], 0.165, 0.125), 0.06);
};
const foot = (p, grow = 0) => {
  const s = mirror(p);
  return melt(ellipsoid(s, [0.24, -0.86, 0.76], [0.17 + grow, 0.12, 0.13 + grow]), ellipsoid(s, [0.14, -0.88, 0.78], [0.13 + grow, 0.1, 0.12 + grow]), 0.08);
};
const shoes = (p) => max(foot(p), -0.93 - p[1]);
const soles = (p) => both(foot(p, 0.018), abs(p[1] + 0.95) - 0.035, 0.02);
const LID = 0.42;
const laptop = (p) => min(block(p, [0, -0.62, 0.62], [0.35, 0.024, 0.2], 0.02), block(p, [0, -0.455, 0.895], [0.35, 0.19, 0.022], 0.02, LID));
const sticker = (p) => {
  const y = p[1] + 0.455, z = p[2] - 0.895;
  const up = y * Math.cos(LID) + z * Math.sin(LID), out = z * Math.cos(LID) - y * Math.sin(LID);
  return max(hypot(p[0], up) - 0.055, abs(out - 0.02) - 0.012) - 0.004;
};

const PARTS = [
  ["skin", skin, 0.027, [-0.72, -0.68, -0.6], [0.72, 1, 0.75]],
  ["hair", hair, 0.028, [-0.95, 0, -0.85], [0.95, 1.4, 0.85]],
  ["brow", brow, 0.013, [-0.42, 0.4, 0.3], [0.42, 0.7, 0.65]],
  ["mouth", mouth, 0.008, [-0.12, 0.1, 0.44], [0.12, 0.25, 0.6]],
  ["blazer", blazer, 0.03, [-0.75, -1, -0.45], [0.75, 0.05, 0.7]],
  ["lapel", lapel, 0.017, [-0.45, -0.7, -0.35], [0.45, 0.05, 0.45]],
  ["shirt", shirt, 0.022, [-0.5, -0.95, -0.2], [0.5, 0.05, 0.65]],
  ["trousers", trousers, 0.036, [-0.85, -1.1, -0.45], [0.85, -0.55, 0.85]],
  ["shoes", shoes, 0.028, [-0.5, -1.05, 0.55], [0.5, -0.7, 0.98]],
  ["soles", soles, 0.022, [-0.5, -1.05, 0.55], [0.5, -0.85, 1]],
  ["laptop", laptop, 0.02, [-0.4, -0.7, 0.35], [0.4, -0.2, 1.05]],
  ["sticker", sticker, 0.012, [-0.1, -0.6, 0.8], [0.1, -0.3, 1.05]],
];

const bump = (a, b = 0) => Math.exp(-(a * a + b * b));
const paint = (name, p) => {
  let c = linear(COLOURS[name]);
  const towards = (hex, t) => {
    const to = linear(hex);
    c = c.map((v, i) => mix(v, to[i], t));
  };
  if (name === "skin" && p[1] > -0.1) {
    const [x, y, z] = inHead(p);
    const side = abs(x);
    towards("#ee8b72", 0.5 * bump((side - 0.33) / 0.1, (y + 0.14) / 0.07) * smooth(z, 0.1, 0.3)); // blush
    towards("#e98d74", 0.35 * smooth(side, 0.5, 0.57)); // ears
    // Stubble: jaw, chin and a little over the lip
    const jaw = smooth(-y, 0.13 + 0.1 * smooth(0.36 - side, 0, 0.2), 0.36) * smooth(z, -0.15, 0.1);
    towards("#7c5a4b", 0.8 * jaw);
  }
  if (name === "hair") {
    const [, y] = inHead(p);
    towards("#3d302a", 0.45 * smooth(y, 0.25, 0.85)); // sun on top
  }
  return c;
};
// Light bounces around in skin and cloth, so their shadows are warm, never grey.
const warm = (name) => (name === "skin" ? [0.62, 0.24, 0.16] : name === "hair" ? [0.25, 0.22, 0.24] : [0.36, 0.3, 0.32]);

export const mascot = { parts: PARTS, paint, warm };
