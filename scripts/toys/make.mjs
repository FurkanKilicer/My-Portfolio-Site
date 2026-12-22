/*
 * Sculpts everything on the lawn and writes public/toys.bin: `node scripts/toys/make.mjs` (about half a minute).
 * The toys are in the order of LAWN_ITEMS (src/components/lawn/items.ts).
 */
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { sculpt } from "./clay.mjs";
import { mascot } from "./mascot.mjs";
import { architecture, crate, mailbox, stump, toolbox } from "./things.mjs";

const toys = [];
for (const [name, toy] of Object.entries({ about: mascot, architecture, expertise: toolbox, experience: stump, projects: crate, contact: mailbox })) {
  toys.push(await sculpt(name, toy));
}
const file = gzipSync(Buffer.concat(toys), { level: 9 });
writeFileSync(new URL("../../public/toys.bin", import.meta.url), file);
console.log(Math.round(file.length / 1024), "KB");
