// The five things on the lawn. Each fits a ball of radius 1 and faces z; the camera sees it from above.
import { abs, block, both, clamp, curve, cut, drum, ellipsoid, groove, hypot, linear, max, melt, min, mirror, mix, stick, turned } from "./clay.mjs";

const { sin, cos, atan2 } = Math;
const blend = (a, b, t) => linear(a).map((v, i) => mix(v, linear(b)[i], t));
/** Every part in one colour. */
const flat = (colours) => (name) => linear(colours[name]);
/** A box around a part, with some air. */
const around = (x, y, z, w, h, d) => [[x - w - 0.05, y - h - 0.05, z - d - 0.05], [x + w + 0.05, y + h + 0.05, z + d + 0.05]];

// ---- Architecture: a host, three remotes and the shared layer, as building blocks ----
const shared = (p) => {
  let d = block(p, [0, -0.6, 0], [0.92, 0.19, 0.5], 0.09);
  return groove(d, p[1] + 0.6);
};
const host = (p) => {
  const q = turned(p, [0, 0.62, 0], "y", -0.07);
  let d = block(q, [0, 0.6, 0], [0.9, 0.21, 0.48], 0.1);
  for (const x of [-0.52, 0, 0.52]) d = melt(d, drum(q, [x, 0.83, 0], 0.16, 0.075, 0.035), 0.03);
  return d;
};
const remotes = [
  // A dimple, a column and a gate
  (p) => {
    const q = turned(p, [-0.6, 0, 0], "y", 0.1);
    return cut(block(q, [-0.6, -0.01, 0], [0.265, 0.385, 0.43], 0.09), ellipsoid(q, [-0.6, 0.01, 0.46], [0.15, 0.15, 0.1]), 0.03);
  },
  (p) => {
    let d = drum(p, [0, -0.01, 0.06], 0.28, 0.385, 0.08);
    for (const y of [-0.14, 0.12]) d = groove(d, p[1] - y);
    return d;
  },
  (p) => {
    const q = turned(p, [0.6, 0, 0], "y", -0.08);
    const gate = max(min(hypot(q[0] - 0.6, q[1] + 0.06) - 0.135, max(abs(q[0] - 0.6) - 0.135, q[1] + 0.06)), -q[1] - 0.5);
    return cut(block(q, [0.6, -0.01, 0], [0.265, 0.385, 0.43], 0.09), gate, 0.04);
  },
];
export const architecture = {
  parts: [
    ["shared", shared, 0.034, ...around(0, -0.6, 0, 0.92, 0.19, 0.5)],
    ["host", host, 0.03, ...around(0, 0.65, 0, 0.98, 0.28, 0.58)],
    ["one", remotes[0], 0.028, ...around(-0.6, 0, 0, 0.33, 0.4, 0.48)],
    ["two", remotes[1], 0.028, ...around(0, 0, 0.06, 0.29, 0.4, 0.29)],
    ["three", remotes[2], 0.028, ...around(0.6, 0, 0, 0.33, 0.4, 0.48)],
  ],
  paint: flat({ shared: "#5d6975", host: "#3448ff", one: "#ff5f3c", two: "#ffc526", three: "#10b98a" }),
};

// ---- Expertise: a toolbox with its drawer open ----
const chest = (p) => {
  let d = block(p, [0, -0.28, -0.08], [0.88, 0.42, 0.44], 0.1);
  d = cut(d, block(p, [0, -0.4, 0.42], [0.7, 0.2, 0.5], 0.04), 0.03); // where the drawer goes
  return groove(d, p[1] + 0.1);
};
const lid = (p) => {
  let d = block(p, [0, 0.21, -0.08], [0.93, 0.14, 0.49], 0.1);
  d = melt(d, block(p, [0, 0.34, -0.08], [0.66, 0.07, 0.3], 0.06), 0.06);
  return d;
};
const drawer = (p) => {
  let d = block(p, [0, -0.4, 0.42], [0.66, 0.165, 0.4], 0.05);
  return cut(d, block(p, [0, -0.24, 0.4], [0.58, 0.24, 0.32], 0.05), 0.03);
};
const handle = (() => {
  const bow = curve([-0.46, 0.34, -0.08], [0, 1.16, -0.08], [0.46, 0.34, -0.08], () => 0.06, 20);
  const grip = curve([-0.24, 0.655, -0.08], [0, 0.83, -0.08], [0.24, 0.655, -0.08], () => 0.092, 10);
  return (p) => min(melt(bow(p), grip(p), 0.03), melt(drum(mirror(p), [0.46, 0.4, -0.08], 0.11, 0.05, 0.03), bow(p), 0.03));
})();
const latches = (p) => {
  const s = mirror(p);
  const d = block(s, [0.5, 0.09, 0.4], [0.115, 0.15, 0.055], 0.04);
  return min(d, block(p, [0, -0.4, 0.85], [0.2, 0.045, 0.05], 0.04)); // and the drawer's pull
};
const driver = (p) => melt(stick(p, [-0.42, -0.25, 0.32], [-0.14, -0.23, 0.42], 0.075, 0.065), stick(p, [-0.42, -0.25, 0.32], [-0.4, -0.25, 0.33], 0.085), 0.03);
const steel = (p) => {
  const blade = stick(p, [-0.14, -0.23, 0.42], [0.12, -0.21, 0.51], 0.024);
  let wrench = stick(p, [0.24, -0.25, 0.56], [0.42, -0.21, 0.24], 0.042);
  wrench = melt(wrench, drum(p, [0.44, -0.2, 0.2], 0.105, 0.04, 0.02), 0.03);
  wrench = cut(wrench, block(turned(p, [0.47, -0.2, 0.14], "y", 0.5), [0.47, -0.2, 0.12], [0.042, 0.1, 0.09], 0.01), 0.015);
  return min(blade, wrench);
};
export const toolbox = {
  parts: [
    ["chest", chest, 0.034, ...around(0, -0.28, -0.08, 0.88, 0.42, 0.44)],
    ["lid", lid, 0.034, ...around(0, 0.23, -0.08, 0.93, 0.18, 0.49)],
    ["drawer", drawer, 0.028, ...around(0, -0.4, 0.42, 0.66, 0.17, 0.4)],
    ["handle", handle, 0.026, ...around(0, 0.55, -0.08, 0.58, 0.32, 0.13)],
    ["latches", latches, 0.02, ...around(0, -0.1, 0.62, 0.62, 0.36, 0.3)],
    ["driver", driver, 0.02, ...around(-0.3, -0.24, 0.36, 0.26, 0.12, 0.16)],
    ["steel", steel, 0.016, ...around(0.2, -0.22, 0.36, 0.4, 0.09, 0.32)],
  ],
  paint: flat({ chest: "#e8432f", lid: "#ff5d47", drawer: "#ff7a63", handle: "#2a3137", latches: "#ffcb33", driver: "#3448ff", steel: "#c3ccd4" }),
};

// ---- Contact: a mailbox with a letter in it ----
const barrel = (p, r, z, half, round) => {
  const y = p[1] - 0.36;
  const x = abs(p[0]);
  const side = y > 0 ? hypot(x, y) - r : max(x - r, -y - 0.44 * (r / 0.5));
  const a = side + round, b = abs(p[2] - z) - half + round;
  return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - round;
};
const slot = (p) => block(p, [0, 0.45, 0.66], [0.3, 0.05, 0.08], 0.04);
const hull = (p) => {
  let d = barrel(p, 0.54, -0.02, 0.62, 0.07);
  d = cut(d, barrel(p, 0.455, 0.66, 0.1, 0.03), 0.03); // the door lies a little deeper
  return groove(d, p[2] + 0.42);
};
const door = (p) => cut(barrel(p, 0.45, 0.5, 0.1, 0.03), slot(p), 0.02);
const post = (p) => melt(block(p, [0, -0.55, 0], [0.12, 0.5, 0.12], 0.05), block(p, [0, -0.13, 0], [0.24, 0.06, 0.24], 0.04), 0.05);
const letter = (p) => {
  const q = turned(p, [0, 0.45, 0.66], "x", 0.16);
  let d = block(q, [0, 0.45, 0.72], [0.235, 0.022, 0.2], 0.018);
  // The flap's two folds
  return groove(d, (abs(q[0]) * 0.62 + (0.9 - q[2]) - 0.2) * 0.85, 0.011, 0.012);
};
const seal = (p) => drum(turned(p, [0, 0.45, 0.66], "x", 0.16), [0, 0.478, 0.75], 0.055, 0.016, 0.012);
const flag = (p) => {
  let d = block(p, [0.6, 0.56, 0.02], [0.034, 0.36, 0.055], 0.03);
  d = melt(d, block(p, [0.6, 0.8, 0.16], [0.034, 0.125, 0.2], 0.03), 0.03);
  return melt(d, ellipsoid(p, [0.58, 0.24, 0.02], [0.07, 0.1, 0.1]), 0.03);
};
const plate = (p) => block(p, [0, 0.14, 0.6], [0.2, 0.09, 0.035], 0.03);
export const mailbox = {
  parts: [
    ["hull", hull, 0.032, ...around(0, 0.41, -0.02, 0.54, 0.51, 0.62)],
    ["door", door, 0.026, ...around(0, 0.38, 0.5, 0.46, 0.46, 0.11)],
    ["post", post, 0.034, ...around(0, -0.56, 0, 0.24, 0.5, 0.24)],
    ["letter", letter, 0.013, ...around(0, 0.48, 0.74, 0.24, 0.1, 0.24)],
    ["seal", seal, 0.013, ...around(0, 0.47, 0.76, 0.06, 0.06, 0.07)],
    ["flag", flag, 0.024, ...around(0.6, 0.53, 0.12, 0.09, 0.42, 0.26)],
    ["plate", plate, 0.02, ...around(0, 0.14, 0.6, 0.2, 0.09, 0.04)],
  ],
  paint: flat({ hull: "#2484f0", door: "#5aa9ff", post: "#f6f0e2", letter: "#fdfcf7", seal: "#ff5a36", flag: "#ffc526", plate: "#fdfcf7" }),
};

// ---- Projects: a crate with a sleeve for every kind of project ----
const slats = (p) => {
  const s = [abs(p[0]), p[1], abs(p[2])];
  let d = Infinity;
  for (const y of [-0.55, -0.2]) {
    d = min(d, block(s, [0, y, 0.53], [0.86, 0.145, 0.05], 0.035), block(s, [0.84, y, 0], [0.05, 0.145, 0.5], 0.035));
  }
  return min(d, block(p, [0, -0.66, 0], [0.82, 0.05, 0.5], 0.03));
};
const posts = (p) => block([abs(p[0]), p[1], abs(p[2])], [0.79, -0.35, 0.44], [0.075, 0.4, 0.075], 0.03);
const SLEEVES = [
  // colour, x, height, z, lean back, tilt
  ["#ff5f3c", -0.1, -0.14, 0.31, 0.2, 0.05],
  ["#ffc526", 0.12, -0.04, 0.16, 0.16, -0.06],
  ["#10b98a", -0.07, 0.06, 0.01, 0.13, 0.03],
  ["#3448ff", 0.09, 0.14, -0.14, 0.1, -0.04],
  ["#ff8fc7", -0.05, 0.22, -0.29, 0.06, 0.05],
];
const inSleeve = (p, [, x, y, z, lean, tilt]) => {
  const q = turned(turned(p, [x, y, z], "x", -lean), [x, y, z], "z", tilt);
  return [q[0] - x, q[1] - y, q[2] - z];
};
const sleeve = (one) => (p) => block(inSleeve(p, one), [0, 0, 0], [0.56, 0.46, 0.055], 0.035);
/** A round label on the front of each sleeve, near its top. */
const label = (p) => {
  let d = Infinity;
  for (const one of SLEEVES) {
    const q = inSleeve(p, one);
    d = min(d, both(hypot(q[0] + 0.34, q[1] - 0.29) - 0.085, abs(q[2] - 0.055) - 0.014, 0.01));
  }
  return d;
};
export const crate = {
  parts: [
    ["slats", slats, 0.032, ...around(0, -0.4, 0, 0.9, 0.36, 0.59)],
    ["posts", posts, 0.03, ...around(0, -0.35, 0, 0.87, 0.4, 0.52)],
    ...SLEEVES.map((one, i) => [`sleeve${i}`, sleeve(one), 0.03, ...around(one[1], one[2], one[3], 0.6, 0.52, 0.2)]),
    ["label", label, 0.016, ...around(-0.34, 0.3, 0, 0.16, 0.34, 0.45)],
  ],
  paint: (name, p) => {
    if (name.startsWith("sleeve")) return linear(SLEEVES[name.slice(6)][0]);
    if (name === "label") return linear("#fdfcf7");
    // The boards are not all from the same tree
    const board = sin(Math.round((p[1] + 0.2) / 0.35) * 5.3 + Math.sign(p[2]) * 1.7 + (abs(p[0]) > 0.88 ? 2 : 0));
    return blend(name === "posts" ? "#94582a" : "#c98847", "#e0a765", name === "posts" ? 0 : 0.5 + 0.5 * board);
  },
};

// ---- Experience: a stump, one ring for a year of work ----
const TOP = 0.24;
const outline = (angle) => 0.76 + 0.02 * sin(angle * 3 + 1) + 0.014 * sin(angle * 5);
const ROOTS = [0.35, 1.75, 2.9, 4.25, 5.4];
const trunk = (p) => {
  const angle = atan2(p[0], p[2]), r = hypot(p[0], p[2]);
  const low = clamp((0.1 - p[1]) / 0.95);
  let root = 0;
  for (const a of ROOTS) root = max(root, Math.exp(-(((atan2(sin(angle - a), cos(angle - a))) / 0.3) ** 2)));
  const wide = outline(angle) + low * low * (0.06 + 0.2 * root);
  const bark = 0.032 * sin(angle * 9 + 0.9 * sin(p[1] * 5)) ** 2;
  return both((r - wide - bark + 0.02) * 0.75, abs(p[1] + 0.28) - 0.56, 0.12);
};
const bark = (p) => cut(trunk(p), drum(p, [0, 0.3, 0], 0.66, 0.12, 0.02), 0.03);
const wood = (p) => {
  const angle = atan2(p[0], p[2]), r = hypot(p[0], p[2]);
  let d = both(r - outline(angle) + 0.09, abs(p[1] - TOP + 0.1) - 0.1, 0.03);
  return cut(d, stick(p, [0.06, TOP + 0.02, 0.02], [0.42, TOP + 0.02, 0.6], 0.004, 0.035), 0.015); // it cracked while drying
};
const RINGS = [0.08, 0.19, 0.3, 0.4, 0.51, 0.6];
const rings = (p) => {
  const angle = atan2(p[0], p[2]);
  const r = hypot(p[0] - 0.02, p[2]) / (outline(angle) / 0.76);
  let d = Infinity;
  for (const ring of RINGS) d = min(d, abs(r - ring) - 0.0135);
  d = both(d, abs(p[1] - TOP) - 0.012, 0.006);
  return cut(d, stick(p, [0.06, TOP + 0.02, 0.02], [0.42, TOP + 0.02, 0.6], 0.014, 0.05), 0.01);
};
const stalk = curve([-0.6, 0.1, 0.42], [-0.62, 0.42, 0.42], [-0.56, 0.52, 0.46], () => 0.026, 8);
const sprout = (p) => {
  const leaf = (c, turn, lift) => {
    const q = turned(turned(p, c, "y", turn), c, "z", lift);
    return ellipsoid(q, [c[0] + 0.13, c[1], c[2]], [0.15, 0.03, 0.082]);
  };
  return melt(stalk(p), min(leaf([-0.56, 0.52, 0.46], -0.5, 0.45), leaf([-0.56, 0.51, 0.46], 2.5, 0.35)), 0.03);
};
export const stump = {
  parts: [
    ["bark", bark, 0.034, [-1.25, -0.9, -1.25], [1.25, 0.35, 1.25]],
    ["wood", wood, 0.03, ...around(0, TOP - 0.1, 0, 0.8, 0.12, 0.8)],
    ["rings", rings, 0.0165, ...around(0, TOP, 0, 0.7, 0.01, 0.7)],
    ["sprout", sprout, 0.018, ...around(-0.56, 0.35, 0.46, 0.32, 0.32, 0.32)],
  ],
  paint: (name, p) => {
    if (name === "bark") return blend("#7d4f2c", "#5e3920", clamp((0.1 - p[1]) / 0.8));
    if (name === "wood") return blend("#efc88f", "#e2b272", clamp(hypot(p[0], p[2]) / 0.7));
    return linear(name === "rings" ? "#b67f48" : "#7fd13b");
  },
};
