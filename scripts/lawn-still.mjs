/*
 * Takes the photos of the lawn that the page shows until the 3D one is there: public/lawn/*.avif.
 * Last, the picture shown when the site is shared, with the name mown and the toys out: opengraph-image.jpg in src/app and src/app/en.
 * Run again after any change to the grass, with the site running: node scripts/lawn-still.mjs [http://localhost:3000]
 * Needs Chrome; set CHROME when it is somewhere else.
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const site = process.argv[2] ?? "http://localhost:3000";
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;
// Wider than any screen of its kind, because the sides are cut off (background-size: cover)
const SHOTS = [
  { name: "day", scheme: "light", width: 2200, height: 900, out: 760 },
  { name: "night", scheme: "dark", width: 2200, height: 900, out: 760 },
  { name: "day-phone", scheme: "light", width: 640, height: 1000, out: 1000 },
  { name: "night-phone", scheme: "dark", width: 640, height: 1000, out: 1000 },
  // Last, because it turns the animation back on
  { name: "share", scheme: "light", width: 1200, height: 630, out: 945, share: true },
];
const BARE = ".lawn>:not(canvas),header,.room-hint,nextjs-portal{display:none!important}";
// No labels, so both languages share it; the role is larger, to be read in a small preview
const SHARE = ".lawn>nav,.lawn>p,header,.room-hint,nextjs-portal{display:none!important}.name-box~p{font-size:38px!important}";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const args = ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "lawn-"))}`, "about:blank"];
spawn(chrome, args, { stdio: "ignore" });
let page;
for (let i = 0; i < 60 && !page; i++) {
  await wait(250);
  page = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((all) => all.find((t) => t.type === "page")).catch(() => undefined);
}
if (!page) throw new Error("Chrome did not start");
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve) => (socket.onopen = resolve));
const waiting = new Map();
let id = 0;
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  waiting.get(message.id)?.(message.result);
};
const send = (method, params = {}) => new Promise((resolve) => {
  waiting.set(++id, resolve);
  socket.send(JSON.stringify({ id, method, params }));
});

await send("Page.enable");
// Without animation frames the lawn stays at its very first one: no wind yet, no name, no toys
const { identifier } = await send("Page.addScriptToEvaluateOnNewDocument", { source: "window.requestAnimationFrame = () => 0;" });
mkdirSync("public/lawn", { recursive: true });
for (const { name, scheme, width, height, out, share } of SHOTS) {
  if (share) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1.5, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
  await send("Page.navigate", { url: `${site}/en` });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    await wait(250);
    ready = (await send("Runtime.evaluate", { expression: "!!document.querySelector('.lawn-label.is-pinned')" })).result?.value;
  }
  if (!ready) throw new Error(`${name}: the lawn did not come up`);
  await send("Runtime.evaluate", {
    expression: `document.head.insertAdjacentHTML("beforeend", "<style>.stage{--rim:0px!important}.lawn{border-radius:0!important}${share ? SHARE : BARE}</style>")`,
  });
  await wait(share ? 9000 : 1200); // the canvas takes its new size; for sharing, the name is also mown and the toys come up
  const { data } = await send("Page.captureScreenshot");
  if (share) {
    // JPEG, because not every app shows AVIF; kept under 300 KB, as some apps skip larger pictures
    const jpeg = await sharp(Buffer.from(data, "base64")).resize({ height: out }).jpeg({ quality: 68, mozjpeg: true }).toBuffer();
    for (const folder of ["src/app", "src/app/en"]) writeFileSync(`${folder}/opengraph-image.jpg`, jpeg);
    console.log(name, `${Math.round(jpeg.length / 1024)} KB`);
    continue;
  }
  const file = await sharp(Buffer.from(data, "base64")).resize({ height: out }).avif({ quality: 38, effort: 7 }).toFile(`public/lawn/${name}.avif`);
  console.log(name, `${file.width} x ${file.height}`, `${Math.round(file.size / 1024)} KB`);
}
await send("Browser.close");
process.exit(0);
