/**
 * The current game's cards and powers, as the web app prints them. The numbers
 * and the wording live in cards.json, which scripts/sync-cards.mjs writes. The
 * card faces come from scripts/render-cards.mjs.
 */
import type { ImageMetadata } from "astro";
import raw from "@/data/cards.json";
import type { ElementId } from "@/data/game.ts";

export interface CardData {
  name: string;
  type: string;
  element: ElementId;
  /** What it costs to play. "any" can be paid with any card. */
  startup: (ElementId | "any")[];
  recovery: number;
  atk: number | null;
  block: number;
  text: string[];
  /** Each keyword printed on it, and what the game says that means. */
  words: [string, string][];
}

interface Power {
  name: string;
  super: boolean;
  text: string;
}

interface HeroData {
  mettle: number;
  grasp: number;
  wall: number;
  passive: string;
  powers: Power[];
  deck: string[];
}

const cards = raw.cards as unknown as Record<string, CardData>;
const heroes = raw.heroes as Record<string, HeroData>;
const faces = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/game/cards/*.webp",
  { eager: true },
);

export const card = (id: string): CardData => {
  const found = cards[id];
  if (!found) throw new Error(`No card called "${id}" in cards.json`);
  return found;
};
export const heroData = (id: string): HeroData => heroes[id];

/** The painted face, exactly as the web app shows it. */
export const cardFace = (id: string): ImageMetadata => {
  const found = faces[`/src/assets/game/cards/${id}.webp`];
  if (!found) throw new Error(`No face for "${id}". Run render-cards.mjs`);
  return found.default;
};

/** Everything a face says, for anyone who can't see the picture. */
export const cardAlt = (id: string): string => {
  const { name, type, startup, recovery, atk, block, text } = card(id);
  const cost = [
    startup.length && `Startup ${startup.join(" and ")}`,
    recovery && `${recovery} Recovery`,
  ].filter(Boolean);
  return [
    `${name}, ${type}`,
    `Costs ${cost.join(", ") || "nothing"}`,
    atk === null ? `Blocks ${block}` : `${atk} ATK, blocks ${block}`,
    ...text,
  ]
    .map((line) => (/[.!?]$/.test(line) ? line : `${line}.`))
    .join(" ");
};

/** A hero's printed rule by name. "passive" is the one that's always on. */
export const heroRule = (
  hero: string,
  name: string,
): { name: string; text: string } => {
  const { passive, powers } = heroes[hero];
  if (name === "passive") return { name: "Always on", text: passive };
  const power = powers.find((entry) => entry.name === name);
  if (!power) throw new Error(`${hero} has no power called "${name}"`);
  return {
    name: power.super ? `${name}, a super` : name,
    text: power.text,
  };
};

/** "Guard Crush" covers "Guard Crush 1" and "Guard Crush 2". */
const uses = (id: string, word: string) =>
  cards[id].words.find(([entry]) => entry.replace(/ (\d+|X)$/, "") === word);

/** What a keyword means on a given card, in the game's own words. */
export const meaning = (word: string, id: string): string => {
  const found = uses(id, word);
  if (!found) throw new Error(`"${id}" doesn't say "${word}"`);
  return found[1];
};

/** The cards in a hero's deck that use a keyword. */
export const cardsWith = (hero: string, word: string): string[] =>
  heroes[hero].deck.filter((id) => uses(id, word));
