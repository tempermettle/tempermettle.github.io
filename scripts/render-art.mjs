/**
 * Draws the site's pictures of both games with the games' own code: hero
 * portraits, element symbols, Grudge cards, and the two composed scenes (the
 * table and the work cover).
 *
 *   node scripts/render-art.mjs ../../muscle-memories-web ../../grudge
 *
 * The arguments are checkouts of the two games. Run scripts/render-cards.mjs
 * first, because the scenes are laid out from its card faces. Needs Playwright
 * and a connection for the games' Google Fonts.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const mm = resolve(process.argv[2] ?? "../../muscle-memories-web", "game");
const grudge = resolve(process.argv[3] ?? "../../grudge", "docs");
const assets = join(dirname(fileURLToPath(import.meta.url)), "../src/assets");
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");

const { S: SYMBOLS } = await import(pathToFileURL(join(mm, "sym.js")).href);

/** Muscle Memories' short ids, and the site's. */
const HEROES = {
  ari: "arielle-salt",
  drew: "drew-blood",
  anne: "anne-kerr",
  art: "art-tillery",
  brie: "brie-auche",
  paul: "paul-ariety",
  cass: "cass-cade",
};
const ELEMENTS = {
  F: "fire",
  E: "earth",
  A: "air",
  W: "water",
  V: "void",
  P: "plasma",
};
/** ATK, block and Recovery, and the disc any card can pay. */
const MARKS = { a: "atk", s: "block", r: "recovery", n: "any" };
/** The Grudge cards in the fan on its page, left to right. */
const GRUDGE_CARDS = [
  "Attic Ghost",
  "Wick",
  "Basement Vampire",
  "Furnace Hound",
  "Doorbell Camera",
];

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};
const HANDOVER = {
  "/mm/ui.js": "\n;window.art = { back };",
  "/grudge/ui.js": "\n;window.art = { face };",
};
const roots = { mm, grudge, assets };

// The games keep their drawing to themselves, so these copies hand it over.
const server = createServer((request, response) => {
  const path = decodeURI(new URL(request.url, "http://x").pathname);
  const [, root, ...rest] = path.split("/");
  try {
    let body = readFileSync(join(roots[root], rest.join("/") || "index.html"));
    if (HANDOVER[path]) body += HANDOVER[path];
    response.writeHead(200, {
      "content-type": TYPES[extname(path)] ?? "text/html",
    });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);
const at = `http://localhost:${server.address().port}`;

const browser = await chromium.launch({
  proxy: process.env.HTTPS_PROXY
    ? { server: process.env.HTTPS_PROXY, bypass: "localhost" }
    : undefined,
});
const open = async (game) => {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.goto(`${at}/${game}/`);
  await page.waitForFunction(() => window.art);
  return page;
};
const save = (folder, name, body) => {
  mkdirSync(join(assets, folder), { recursive: true });
  writeFileSync(join(assets, folder, name), body);
};
const ready = async (page) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
};

/** Someone from the chest up, on a card of their own colour. */
const portrait = (person, paint) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="${paint}"/>${person.replace(
    "<svg",
    '<svg x="28" y="0" width="344" height="529"',
  )}</svg>`;

// ---------- Muscle Memories
const game = await open("mm");
const drawn = await game.evaluate(async (heroes) => {
  const { person, colour } = await import("./cast.js");
  return {
    heroes: heroes.map((id) => [id, person(id, "calm"), colour(id)[1]]),
    order: Object.keys((await import("./cards.js")).HEROES),
  };
}, Object.keys(HEROES));
for (const [id, person, paint] of drawn.heroes)
  save("game/portraits", `${HEROES[id]}.svg`, portrait(person, paint));
const symbol = (key) => Buffer.from(SYMBOLS[key].split(",")[1], "base64");
for (const [key, name] of Object.entries(ELEMENTS))
  save("game/elements", `${name}.webp`, symbol(key));
for (const [key, name] of Object.entries(MARKS))
  save("game/marks", `${name}.webp`, symbol(key));
save("game", "back.webp", readFileSync(join(mm, "back.webp")));
// The seven crests share one strip.
for (const [i, id] of drawn.order.entries())
  save(
    "game/heroes",
    `${HEROES[id]}.webp`,
    await sharp(join(mm, "crest.webp"))
      .extract({ left: i * 240, top: 0, width: 240, height: 300 })
      .webp({ quality: 90 })
      .toBuffer(),
  );

const face = (id, css) =>
  `<img src="/assets/game/cards/${id}.webp" style="${css}">`;
const spot = (x, y, turn = 0, w = 170) =>
  `left:${x - w / 2}px;top:${y - w * 0.7}px;width:${w}px;rotate:${turn}deg`;
/** Lays a scene out in the game's own page, so its card backs come along. */
const scene = async (width, height, body, css) => {
  await game.setViewportSize({ width, height });
  await game.evaluate(
    ([html, style]) => {
      const back = (at) =>
        `<div class="b" style="${at}">${window.art.back}</div>`;
      document.body.innerHTML = `<style>
        body{margin:0;background:none!important}
        #scene{position:relative;overflow:hidden;${style}}
        #scene img,#scene .b,#scene i.dot{position:absolute}
        #scene img,#scene .b{border-radius:9px;box-shadow:0 6px 14px #1e180838,0 1px 2px #1e180840}
        #scene .b{aspect-ratio:5/7}
        #scene .b .cf{position:absolute;inset:0;width:100%;height:100%;display:block}
        </style><div id="scene">${html.replace(/\[back (.*?)\]/g, (_, at) => back(at))}</div>`;
    },
    [body, `width:${width}px;height:${height}px;${css}`],
  );
  await ready(game);
  return game.locator("#scene").screenshot();
};
const fan = (ids, x, y, w, turn, step, drop) =>
  ids
    .map((id, i) => {
      const k = i - (ids.length - 1) / 2;
      const where = spot(x + k * step, y + k * k * drop, k * turn, w);
      return id ? face(id, where) : `[back ${where}]`;
    })
    .join("");

const dot = (x, y, paint) =>
  `<i class="dot" style="left:${x}px;top:${y}px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 45%),${paint};box-shadow:0 3px 5px #1e180855"></i>`;
// Drew (near side) swings Crimson Cleave at Art, whose Sticky Bomb is ticking.
const table = await scene(
  1000,
  857,
  [
    fan([null, null, null, null], 500, -8, 150, -7, 62, -7),
    `[back ${spot(300, 195, 0, 128)}]`,
    `[back ${spot(440, 195, 1, 128)}]`,
    `[back ${spot(580, 195, -1, 128)}]`,
    face("cinder-kick", spot(770, 196, 3, 128)),
    face("pinwheel", spot(822, 200, -2, 128)),
    face("crimson-cleave", spot(478, 398, -2, 172)),
    face("backdraft", spot(672, 398, 5, 134)),
    `[back ${spot(300, 622, 0, 128)}]`,
    `[back ${spot(440, 622, -1, 128)}]`,
    face("sticky-bomb", spot(584, 622, 5, 128)),
    dot(626, 640, "#c8402f"),
    face("ashen-edge", spot(748, 622, -3, 128)),
    face("low-slash", spot(796, 624, 1, 128)),
    face("scorch-cut", spot(844, 628, 4, 128)),
    dot(236, 372, "#2f6db5"),
    dot(272, 398, "#2f6db5"),
    dot(246, 420, "#2f6db5"),
    fan(
      ["hunger", "rushing-fang", "heavy-slash", "nightfall-guard"],
      500,
      838,
      168,
      7,
      112,
      7,
    ),
  ].join(""),
  "background:radial-gradient(ellipse at 45% 40%,#f3ecdc,#ded3bb)",
);
await sharp(table)
  .resize(1400)
  .jpeg({ quality: 84 })
  .toFile(join(assets, "game/table.jpg"));

const cover = await scene(
  1600,
  1000,
  `<h1 style="position:absolute;inset:92px 0 auto;margin:0;text-align:center;font:400 218px/1 'Instrument Serif',serif;letter-spacing:-.02em;color:#1d1b16">Muscle Memories</h1>${fan(
    [
      "magnetar-drop",
      "iron-strike",
      "tether-hook",
      "crimson-cleave",
      "gale-strike",
      "null-bolt",
      "swoop",
    ],
    800,
    740,
    320,
    6,
    182,
    13,
  )}`,
  "background:radial-gradient(ellipse at 50% 70%,#e9dfc6,#f4f1ea 70%)",
);
await sharp(cover)
  .resize(1600)
  .png({ palette: true, quality: 90 })
  .toFile(join(assets, "work/muscle-memories-cover.png"));

// ---------- Grudge
const other = await open("grudge");
const cast = await other.evaluate(async () => {
  const { CAST, colour, person } = await import("./cast.js");
  return Object.entries(CAST).map(([id, { school }]) => [
    id,
    person(id, "calm"),
    colour(school)[0],
  ]);
});
for (const [id, person, paint] of cast)
  save("grudge/heroes", `${id}.svg`, portrait(person, paint));
// The two at the top of its page, each sure the other one did it.
const pair = await other.evaluate(async () => {
  const { person } = await import("./cast.js");
  return [
    ["wick", person("wick", "cross")],
    ["vesper", person("vesper", "calm")],
  ];
});
for (const [id, person] of pair)
  save(
    "grudge/people",
    `${id}.svg`,
    person.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'),
  );
// The vampire in its chalk ring, without the empty slate round it.
await sharp(join(grudge, "icon.png"))
  .extract({ left: 106, top: 114, width: 300, height: 300 })
  .webp({ quality: 90 })
  .toFile(join(assets, "grudge/mark.webp"));

await other.evaluate((names) => {
  document.body.innerHTML = `<style>body{background:none!important}#all{display:flex;gap:20px;width:2200px}#all .face{width:360px;flex:none;box-shadow:none!important;animation:none!important}#all .more{display:none}</style><div id="all">${names
    .map((name) => window.art.face(name))
    .join("")}</div>`;
}, GRUDGE_CARDS);
await ready(other);
mkdirSync(join(assets, "grudge/cards"), { recursive: true });
for (const [i, card] of (await other.locator("#all .face").all()).entries()) {
  const id = GRUDGE_CARDS[i].toLowerCase().replace(/[^a-z0-9]+/g, "-");
  await sharp(await card.screenshot({ omitBackground: true }))
    .resize(500)
    .webp({ quality: 84 })
    .toFile(join(assets, "grudge/cards", `${id}.webp`));
}
await browser.close();
server.close();
