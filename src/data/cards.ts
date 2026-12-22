/**
 * The game's cards and rules, as the web app prints them. The numbers and the
 * wording live in cards.json, which scripts/sync-cards.mjs writes.
 */
import raw from "@/data/cards.json";
import type { ElementId } from "@/data/game.ts";

export interface CardData {
  name: string;
  type: string;
  icons: ElementId[];
  element: ElementId;
  startup: ElementId[];
  recovery: number;
  atk: number | null;
  def: number | null;
  fuse: number | null;
  text: string[];
  memory: string | null;
}

interface Arena {
  id: string;
  name: string;
  text: string;
}

interface HeroData {
  mettle: number;
  grasp: number;
  wall: number;
  rules: string[];
  deck: string[];
  arenas: Arena[];
  instinct: { mettle: number; grasp: number; wall: number };
  /** What the hero changes in the full-length format. */
  nostalgia: {
    mettle: number;
    grasp: number;
    wall: number;
    size: number;
    rules: string[];
    extra: string[];
  };
}

const cards = raw.cards as Record<string, CardData>;
const heroes = raw.heroes as Record<string, HeroData>;
const keywords = raw.keywords as Record<string, string>;

export const card = (id: string): CardData => {
  const found = cards[id];
  if (!found) throw new Error(`No card called "${id}" in cards.json`);
  return found;
};
export const heroData = (id: string): HeroData => heroes[id];

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const LETTERS: Record<string, ElementId> = {
  F: "fire",
  E: "earth",
  A: "air",
  W: "water",
  V: "void",
  P: "plasma",
};
const pip = (letter: string) =>
  letter === "R"
    ? '<span class="pip is-memory" title="1 Memory">R</span>'
    : `<span class="pip" title="1 ${LETTERS[letter]}" style="--_pip: var(--element-${LETTERS[letter]})">${letter}</span>`;

const words = Object.keys(keywords).sort((a, b) => b.length - a.length);
const pattern = new RegExp(
  `(?<![\\w-])(?:${words.join("|")})(?: \\d+)?(?![\\w-])`,
  "g",
);

/** A line of card text: keywords in bold, costs as pips. */
export const cardText = (text: string): string =>
  escape(text)
    .replace(pattern, "<b>$&</b>")
    .replace(/^(◆[^:]*:)/, "<b>$1</b>")
    .replace(/\{([A-Z])\}/g, (_, letter: string) => pip(letter));

/** A hero's printed rule, found by how it starts, with its name in bold. */
export const heroRule = (hero: string, start: string): string => {
  const rule = heroes[hero].rules.find((line) => line.startsWith(start));
  if (!rule) throw new Error(`${hero} has no rule starting "${start}"`);
  return escape(rule)
    .replace(
      /^((?:Super: |Action - )?[^:(.-]{2,40}?)(?= -|:| \(| is )/,
      "<b>$1</b>",
    )
    .replace(/\{([A-Z])\}/g, (_, letter: string) => pip(letter));
};

/** What a keyword means, in the game's own words. */
export const meaning = (word: string): string => {
  const text = keywords[word];
  if (!text) throw new Error(`No keyword called "${word}" in cards.json`);
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
};

/** The cards in a hero's deck that use a keyword. */
export const cardsWith = (hero: string, word: string): string[] => {
  const uses = new RegExp(`(?<![\\w-])${word}(?![\\w-])`);
  return heroes[hero].deck.filter((id) =>
    uses.test([...cards[id].text, cards[id].memory ?? ""].join(" ")),
  );
};

/** Every keyword a hero's deck uses. */
export const wordsIn = (hero: string): string[] =>
  Object.keys(keywords).filter((word) => cardsWith(hero, word).length);
