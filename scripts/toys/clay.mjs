/*
 * What the toys are sculpted with. Every part is a distance field (how far is this point from the surface?),
 * so shapes melt into each other like clay. Each part becomes a mesh of its own, which keeps the colours
 * crisp; the soft shadow in every fold is painted into the colours, and points that flat faces do not
 * need are taken out.
 */
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

// ---- Distances ----
export const { min, max, abs, hypot } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Union, difference and intersection whose edges are rounded by k. */
export const melt = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
export const cut = (a, b, k) => -melt(-a, b, k);
export const both = (a, b, k) => -melt(-a, -b, k);

export const ellipsoid = (p, c, r) => {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const k0 = hypot(x / r[0], y / r[1], z / r[2]);
  const k1 = hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2);
  return k1 < 1e-6 ? -min(...r) : (k0 * (k0 - 1)) / k1;
};
export const block = (p, c, half, round, tilt = 0) => {
  const x = abs(p[0] - c[0]) - half[0] + round;
  let y = p[1] - c[1], z = p[2] - c[2];
  if (tilt) [y, z] = [y * Math.cos(tilt) + z * Math.sin(tilt), z * Math.cos(tilt) - y * Math.sin(tilt)];
  y = abs(y) - half[1] + round;
  z = abs(z) - half[2] + round;
  return hypot(max(x, 0), max(y, 0), max(z, 0)) + min(max(x, y, z), 0) - round;
};
/** A stick from a to b, ra thick at one end and rb at the other. */
export const stick = (p, a, b, ra, rb = ra) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return hypot(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t);
};
/** A curved stick from a to c, pulled towards b. */
export const curve = (a, b, c, thick, n = 16) => {
  const at = (t) => a.map((v, i) => (1 - t) ** 2 * v + 2 * t * (1 - t) * b[i] + t * t * c[i]);
  const points = Array.from({ length: n + 1 }, (_, i) => [at(i / n), thick(i / n)]);
  const reach = max(...points.map(([q, r]) => hypot(q[0] - points[0][0][0], q[1] - points[0][0][1], q[2] - points[0][0][2]) + r));
  return (p) => {
    const far = hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) - reach;
    if (far > 0.25) return far;
    let d = Infinity;
    for (let i = 0; i < n; i++) d = min(d, stick(p, points[i][0], points[i + 1][0], points[i][1], points[i + 1][1]));
    return d;
  };
};
export const mirror = (p) => [abs(p[0]), p[1], p[2]];

/** An upright cylinder: h is half its height. */
export const drum = (p, c, r, h, round) => {
  const x = hypot(p[0] - c[0], p[2] - c[2]) - r + round, y = abs(p[1] - c[1]) - h + round;
  return min(max(x, y), 0) + hypot(max(x, 0), max(y, 0)) - round;
};
/** The point turned round the axis "x", "y" or "z" through c: turns whatever is measured from it. */
export const turned = (p, c, axis, angle) => {
  const i = axis === "x" ? 1 : axis === "y" ? 2 : 0, j = (i + 1) % 3;
  const s = Math.sin(angle), k = Math.cos(angle);
  const q = [...p], a = p[i] - c[i], b = p[j] - c[j];
  q[i] = c[i] + a * k + b * s;
  q[j] = c[j] + b * k - a * s;
  return q;
};
/** A line pressed into a surface d, where `line` is the distance to it. */
export const groove = (d, line, width = 0.022, deep = 0.035) => cut(d, max(abs(line) - width, -(d + deep)), 0.03);

// ---- From field to mesh: naive surface nets ----
function mesh(field, cell, from, to) {
  const n = from.map((v, i) => Math.ceil((to[i] - v) / cell) + 1);
  const at = (x, y, z) => x + n[0] * (y + n[1] * z);
  const values = new Float32Array(n[0] * n[1] * n[2]);
  for (let z = 0; z < n[2]; z++)
    for (let y = 0; y < n[1]; y++)
      for (let x = 0; x < n[0]; x++) values[at(x, y, z)] = field([from[0] + x * cell, from[1] + y * cell, from[2] + z * cell]);
  const vertex = new Int32Array(values.length).fill(-1);
  const points = [];
  const faces = [];
  const corner = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1, (i >> 1) & 1, i >> 2]);
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < n[2] - 1; z++)
    for (let y = 0; y < n[1] - 1; y++)
      for (let x = 0; x < n[0] - 1; x++) {
        const v = corner.map(([a, b, c]) => values[at(x + a, y + b, z + c)]);
        const sum = [0, 0, 0];
        let count = 0;
        for (const [a, b] of edges) {
          if (v[a] < 0 === v[b] < 0) continue;
          const t = v[a] / (v[a] - v[b]);
          for (let i = 0; i < 3; i++) sum[i] += mix(corner[a][i], corner[b][i], t);
          count++;
        }
        if (!count) continue;
        vertex[at(x, y, z)] = points.length;
        points.push([x, y, z].map((c, i) => from[i] + (c + sum[i] / count) * cell));
      }
  const quad = (a, b, c, d, flip) => {
    const q = [a, b, c, d].map((i) => vertex[i]);
    if (q.some((i) => i < 0)) return;
    faces.push(...(flip ? [q[0], q[2], q[1], q[0], q[3], q[2]] : [q[0], q[1], q[2], q[0], q[2], q[3]]));
  };
  for (let z = 1; z < n[2] - 1; z++)
    for (let y = 1; y < n[1] - 1; y++)
      for (let x = 1; x < n[0] - 1; x++) {
        const inside = values[at(x, y, z)] < 0;
        if (inside !== values[at(x + 1, y, z)] < 0) quad(at(x, y - 1, z - 1), at(x, y, z - 1), at(x, y, z), at(x, y - 1, z), !inside);
        if (inside !== values[at(x, y + 1, z)] < 0) quad(at(x - 1, y, z - 1), at(x - 1, y, z), at(x, y, z), at(x, y, z - 1), !inside);
        if (inside !== values[at(x, y, z + 1)] < 0) quad(at(x - 1, y - 1, z), at(x, y - 1, z), at(x, y, z), at(x - 1, y, z), !inside);
      }
  return { points, faces };
}
const slope = (field, p, e = 0.004) => {
  const g = [0, 1, 2].map((i) => {
    const a = [...p], b = [...p];
    a[i] += e;
    b[i] -= e;
    return field(a) - field(b);
  });
  const l = hypot(...g) || 1;
  return g.map((v) => v / l);
};

// ---- Paint ----
export const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
/** How open the sky is above a point: 1 in the open, less in folds. */
const openness = (everything, p, normal) => {
  let shade = 0;
  for (const [d, weight] of [[0.025, 0.9], [0.06, 0.75], [0.12, 0.5], [0.22, 0.32]]) {
    const q = p.map((v, i) => v + normal[i] * d);
    shade += (weight * max(0, d - everything(q))) / d;
  }
  return clamp(1 - shade * 0.42, 0.12, 1);
};

/** Positions are kept as 2047ths of this. */
const SIZE = 1.6;

/**
 * A toy: `parts` are [name, field, size of a grid cell, corner, opposite corner of the box to look in],
 * `paint(name, point)` gives the linear colour, `warm(name)` what is left of it in the deepest shadow.
 */
export async function sculpt(toy, { parts, paint, warm = () => [0.36, 0.3, 0.32], detail = 0.003 }) {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
  const everything = (p) => min(...parts.map(([, field]) => field(p)));
  const positions = [], normals = [], colours = [], corners = [];
  for (const [name, field, cell, from, to] of parts) {
    const raw = mesh(field, cell, from, to);
    // What lies deep inside another part is never seen
    const others = parts.filter(([other]) => other !== name);
    const hidden = raw.points.map((p) => others.some(([, other]) => other(p) < -0.03));
    const start = positions.length / 3;
    for (const p of raw.points) {
      const n = slope(field, p);
      // Onto the surface itself; the grid only comes near it
      const d = field(p);
      if (abs(d) < cell) p.forEach((v, i) => (p[i] = v - n[i] * d));
      const open = openness(everything, p, n), dark = warm(name);
      positions.push(...p);
      normals.push(...n);
      colours.push(...paint(name, p).map((v, i) => clamp(v * mix(dark[i], 1, open)) ** (1 / 2.2)));
    }
    for (let i = 0; i < raw.faces.length; i += 3) {
      const face = raw.faces.slice(i, i + 3);
      if (!face.every((v) => hidden[v])) corners.push(...face.map((v) => start + v));
    }
  }

  // Leave out what cannot be seen at the size of a toy
  const count = positions.length / 3;
  const looks = new Float32Array(count * 6);
  for (let i = 0; i < count * 3; i++) {
    const at = Math.floor(i / 3) * 6 + (i % 3);
    looks[at] = normals[i];
    looks[at + 3] = colours[i];
  }
  let [indices] = MeshoptSimplifier.simplifyWithAttributes(
    Uint32Array.from(corners), Float32Array.from(positions), 3, looks, 6, [0.25, 0.25, 0.25, 0.7, 0.7, 0.7], null, 0, detail,
  );
  indices = Uint32Array.from(indices);
  const [order, kept] = MeshoptEncoder.reorderMesh(indices, true, true);
  if (kept > 65535) throw new Error(`${toy}: too many points for 16-bit indices`);
  const sorted = (values, turn) => {
    const out = new Array(kept * 3);
    for (let v = 0; v < count; v++) if (order[v] !== 0xffffffff) for (let i = 0; i < 3; i++) out[order[v] * 3 + i] = turn(values[v * 3 + i]);
    return out;
  };
  console.log(toy.padEnd(13), corners.length / 3, "triangles, kept", indices.length / 3, "and", kept, "points");
  // Differences between neighbours zip far better than the numbers themselves; x, y, z apart and low and high bytes apart, better still
  const packed = (values, bytes) => {
    const third = values.length / 3;
    const out = new Uint8Array(values.length * bytes);
    values.forEach((v, i) => {
      const change = v - (values[i - 3] ?? 0);
      const at = (i % 3) * third + Math.floor(i / 3);
      for (let b = 0; b < bytes; b++) out[at + b * values.length] = (change >> (8 * b)) & 255;
    });
    return out;
  };
  return Buffer.concat([
    Buffer.from(Uint32Array.of(kept, indices.length).buffer),
    packed(sorted(positions, (v) => Math.round((v / SIZE) * 2047)), 2),
    packed(sorted(normals, (v) => Math.round(v * 63)), 1),
    packed(sorted(colours, (v) => Math.round(v * 255)), 1),
    packed([...indices], 2),
  ]);
}
