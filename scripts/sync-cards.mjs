/**
 * Copies the rules and cards the hero pages need out of the game's own data.
 *
 *   node scripts/sync-cards.mjs ../../muscle-memories-web
 *
 * The argument is a checkout of the Muscle Memories web app. Only the cards in
 * the seven Memento decks are kept, plus what each hero changes in Nostalgia. Writes src/data/cards.json. Run it again
 * whenever the cards change, then read src/data/kits.ts against the result.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const game = resolve(process.argv[2] ?? "../../muscle-memories-web");
const out = join(dirname(fileURLToPath(import.meta.url)), "../src/data/cards.json");
const data = JSON.parse(readFileSync(join(game, "src/cards/mm.json"), "utf8"));
const letters = Object.fromEntries(
  Object.entries(data.elements).map(([name, el]) => [el.letter, name.toLowerCase()]),
);

const heroes = {};
const used = new Set();
for (const hero of data.heroes) {
  const { mettle, grasp, wall, rules, deck } = hero.memento;
  const ids = deck.map(([id]) => id);
  for (const id of ids) used.add(id);
  const full = hero.nostalgia;
  const names = (list) => list.map((id) => data.cards.find((card) => card.id === id).name);
  heroes[hero.id] = {
    mettle,
    grasp,
    wall,
    rules: [...rules, ...hero.special],
    deck: ids,
    nostalgia: {
      mettle: full.mettle,
      grasp: full.grasp,
      wall: full.wall,
      size: full.deck.reduce((total, [, copies]) => total + copies, 0),
      // Rules worded differently from Memento's, and cards Memento leaves out.
      rules: full.rules.filter((rule) => !rules.includes(rule)),
      extra: names(full.deck.map(([id]) => id).filter((id) => !ids.includes(id))),
    },
  };
}

const cards = {};
for (const card of data.cards) {
  if (!used.has(card.id)) continue;
  cards[card.id] = {
    name: card.name,
    type: card.typeLine,
    icons: card.icons.map((icon) => icon.toLowerCase()),
    element: card.element.toLowerCase(),
    startup: card.startupPips.map((pip) => letters[pip]),
    recovery: card.recovery,
    atk: card.atk ?? null,
    def: card.def ?? null,
    fuse: card.fuse ?? null,
    text: card.text,
    memory: card.memoryAbility,
  };
}

writeFileSync(
  out,
  `${JSON.stringify({ version: data.rulesVersion, keywords: data.keywords, heroes, cards }, null, 2)}\n`,
);
console.log(`${Object.keys(heroes).length} heroes, ${Object.keys(cards).length} cards, rules ${data.rulesVersion}`);
