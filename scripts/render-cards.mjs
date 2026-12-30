/**
 * Takes a picture of every card, drawn by the game itself.
 *
 *   node scripts/render-cards.mjs ../../muscle-memories-web
 *
 * The argument is a checkout of the Muscle Memories web app. Needs Playwright
 * and a connection, because the cards are set in Google Fonts. Writes
 * src/assets/game/cards. Run it after scripts/sync-cards.mjs.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const game = resolve(process.argv[2] ?? "../../muscle-memories-web", "game");
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "../src/assets/game/cards",
);
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
};

// The page keeps its card drawing to itself, so this copy hands it over.
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://x").pathname;
  const file = path === "/" ? "/index.html" : path;
  try {
    let body = readFileSync(join(game, file));
    if (file === "/ui.js") body += "\n;window.cardFace = face;";
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "" });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);
const { port } = server.address();

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  proxy: process.env.HTTPS_PROXY
    ? { server: process.env.HTTPS_PROXY, bypass: "localhost" }
    : undefined,
});
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => window.cardFace);
const names = await page.evaluate(async () =>
  Object.keys((await import("./cards.js")).CARDS),
);
await page.evaluate((list) => {
  document.body.innerHTML = `<style>body{background:none!important}#all{display:flex;flex-wrap:wrap;gap:10px;width:1300px}.cf.bigf{box-shadow:none!important}</style><div id="all">${list
    .map((name) => window.cardFace(name, { cls: "bigf" }))
    .join("")}</div>`;
}, names);
await page.evaluate(() => document.fonts.ready);
await page.waitForLoadState("networkidle");
const missing = await page.evaluate(() =>
  [
    "700 16px Philosopher",
    "500 16px Alegreya",
    "800 16px 'Alegreya SC'",
  ].filter((font) => !document.fonts.check(font)),
);
if (missing.length) throw new Error(`Fonts didn't load: ${missing}`);
const faces = await page.locator("#all > .cf").all();
for (const [i, face] of faces.entries()) {
  const id = names[i]
    .toLowerCase()
    .replace(/’/g, "")
    .replace(/[^a-z0-9]+/g, "-");
  const png = await face.screenshot({ omitBackground: true });
  await sharp(png)
    .webp({ quality: 82 })
    .toFile(join(out, `${id}.webp`));
}
await browser.close();
server.close();
console.log(`${faces.length} cards drawn`);
