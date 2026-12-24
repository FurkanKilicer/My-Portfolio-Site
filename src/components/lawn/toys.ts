import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial, SphereGeometry } from "three";
import type { LawnId } from "./items";

/*
 * The toys are sculpted by scripts/toys and come in one file. Each is a single mesh that fits a ball of
 * radius 1 around its origin and faces +z. Their colours carry their own soft shadows, so all share one material.
 */

/** Reads the toys one after the other, in the order of LAWN_ITEMS. */
export async function openToys(loading: Promise<Response>) {
  const response = await loading;
  if (!response.ok || !response.body) throw new Error("toys.bin");
  const file = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const view = new DataView(file);
  const packed = new Uint8Array(file);
  const clay = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
  let at = 0;

  /** Undoes `packed` in scripts/toys/clay.mjs. */
  const unpack = <T extends Int16Array | Uint16Array | Int8Array | Uint8Array>(values: T) => {
    const { length, BYTES_PER_ELEMENT: bytes } = values;
    const third = length / 3;
    for (let axis = 0; axis < 3; axis++) {
      let value = 0;
      for (let i = 0; i < third; i++) {
        const from = at + axis * third + i;
        value += packed[from] + (bytes === 2 ? packed[from + length] << 8 : 0);
        values[i * 3 + axis] = value;
      }
    }
    at += length * bytes;
    return values;
  };

  return (id: LawnId) => {
    const points = view.getUint32(at, true);
    const corners = view.getUint32(at + 4, true);
    at += 8;
    const geometry = new BufferGeometry();
    // Stored as 2047ths of 1.6
    const positions = Float32Array.from(unpack(new Int16Array(points * 3)), (v) => (v / 2047) * 1.6);
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new BufferAttribute(Float32Array.from(unpack(new Int8Array(points * 3)), (v) => v / 63), 3));
    geometry.setAttribute("color", new BufferAttribute(Float32Array.from(unpack(new Uint8Array(points * 3)), (v) => LINEAR[v]), 3));
    geometry.setIndex(new BufferAttribute(unpack(new Uint16Array(corners)), 1));
    const toy = new Group();
    const body = new Group();
    toy.add(body);
    body.add(new Mesh(geometry, clay));
    if (id === "about") wake(toy, body, clay);
    return toy;
  };
}

/** sRGB bytes as linear light. */
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => new Color().setRGB(i / 255, 0, 0, "srgb").r);

/** Gives the character eyes; `userData.pupils` follow the pointer. */
function wake(toy: Group, body: Group, clay: MeshStandardMaterial) {
  // The camera looks down steeply, so lean back until the face shows.
  body.rotation.x = -0.3;
  body.scale.setScalar(1.08);
  body.position.y = 0.02;
  // Tall and dark, warmer towards the bottom
  const ball = tinted(new SphereGeometry(0.066, 24, 18).scale(0.8, 1.32, 0.42), "#1d100c", "#8a5232");
  const shine = tinted(new SphereGeometry(0.018, 12, 10).scale(1, 1, 0.5).translate(0.014, 0.04, 0.021), "#ffffff", "#ffffff");
  toy.userData.pupils = [-0.2, 0.2].map((x) => {
    const eye = new Group();
    eye.position.set(x, 0.365, 0.508);
    eye.rotation.y = x * 1.6;
    eye.add(new Mesh(ball, clay), new Mesh(shine, clay));
    body.add(eye);
    return eye;
  });
  toy.userData.reach = 0.02;
}

function tinted(geometry: BufferGeometry, top: string, bottom: string) {
  const at = geometry.getAttribute("position");
  const colours = new Float32Array(at.count * 3);
  const [from, to] = [new Color(top), new Color(bottom)];
  for (let i = 0; i < at.count; i++) {
    const t = Math.min(1, Math.max(0, (0.02 - at.getY(i)) / 0.1));
    from.clone().lerp(to, t * t).toArray(colours, i * 3);
  }
  return geometry.setAttribute("color", new BufferAttribute(colours, 3));
}
