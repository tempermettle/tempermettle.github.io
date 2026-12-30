/**
 * Copies the cards and hero rules the site needs out of the current game.
 *
 *   node scripts/sync-cards.mjs ../../muscle-memories-web
 *
 * The argument is a checkout of the Muscle Memories web app. Writes
 * src/data/cards.json. Run it again whenever the cards change, then
 * scripts/render-cards.mjs for the pictures, and read src/data/kits.ts,
 * src/data/practice.ts and src/data/game.ts against the result.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const game = resolve(process.argv[2] ?? "../../muscle-memories-web", "game");
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "../src/data/cards.json",
);
const load = (file) => import(pathToFileURL(join(game, file)).href);
const { CARDS, HEROES, ELEMENTS, KINDS, METTLE, WALL } = await load("cards.js");
const { POWERS } = await load("engine.js");
const { explain } = await load("rules.js");
const ui = readFileSync(join(game, "ui.js"), "utf8");
const version = /VERSION = '([^']+)'/.exec(
  readFileSync(join(game, "match.js"), "utf8"),
)[1];

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/’/g, "")
    .replace(/[^a-z0-9]+/g, "-");
const straight = (text) => text.replace(/’/g, "'");
const element = (letter) => ELEMENTS[letter].toLowerCase();

/** The rule each hero lives by. The game keeps these in its hero sheet. */
const sheet = ui.slice(ui.indexOf("function heroSheet"));
const passive = (id) => {
  const found =
    new RegExp(`h === '${id}' \\? '<p>(.*?)</p>'`).exec(sheet) ??
    /: '<p>(<b>Tether.*?)<\/p>'/.exec(sheet);
  return straight(found[1].replace(/<[^>]+>/g, ""));
};

const heroes = {};
for (const [id, hero] of Object.entries(HEROES)) {
  heroes[slug(hero.n)] = {
    mettle: METTLE,
    grasp: hero.grasp,
    wall: WALL,
    passive: passive(id),
    powers: POWERS[id].map((power) => ({
      name: power.n,
      super: Boolean(power.sup),
      text: straight(power.t),
    })),
    deck: hero.deck.map(slug),
  };
}

const cards = {};
for (const [name, card] of Object.entries(CARDS)) {
  // A Generic card's cost is a number that any card can pay.
  const startup = Array.from({ length: card.s }, (_, i) =>
    card.c === "G" ? "any" : element(card.e[i % card.e.length]),
  );
  cards[slug(name)] = {
    name: straight(name),
    type: KINDS[card.k],
    element: element(card.e[0]),
    startup,
    recovery: card.r === "X" ? 0 : card.r,
    atk: card.a ?? null,
    block: card.b,
    text: straight(card.t.replace(/ ?[¶•] ?/g, " ").trim()),
    words: explain(name).map(([word, meaning]) => [word, straight(meaning)]),
  };
}

writeFileSync(out, `${JSON.stringify({ version, heroes, cards }, null, 2)}\n`);
console.log(
  `${Object.keys(heroes).length} heroes, ${Object.keys(cards).length} cards, rules ${version}`,
);
