/**
 * The two ways to play, for /formats/. Mettle, hand and wall sizes come from
 * cards.json. Deck limits match the web app's deckbuilder (rules v24.13).
 */
import type { HEROES } from "@/data/game.ts";

type HeroId = (typeof HEROES)[number]["id"];

export const FORMATS_URL = "/formats/";

export const FORMATS = [
  {
    id: "memento",
    name: "Memento",
    tag: "The short game",
    size: 20,
    text: "Twenty cards, and no two are the same. There's less to learn, less to cut out, and one big hit can swing the whole thing.",
    pick: "Pick this for a first game, a new hero, or a rematch right now.",
  },
  {
    id: "nostalgia",
    name: "Nostalgia",
    tag: "The full game",
    size: 60,
    text: "Sixty cards, usually three of each, and a lot more health. You see your best cards again, so you can plan around them, and so can the person across from you.",
    pick: "Pick this when you know your hero and want room to use them.",
  },
] as const;

/** Side by side. Mettle is worked out from the heroes. */
export const COMPARE = [
  { label: "Ready-made deck", memento: "20 cards", nostalgia: "60 cards" },
  { label: "Copies of a card", memento: "1", nostalgia: "Up to 3" },
  {
    label: "Your deck runs out",
    memento: "Shuffle your graveyard and keep going",
    nostalgia: "The duel ends. Higher Mettle wins",
  },
  { label: "Building your own", memento: "Exactly 20", nostalgia: "50 to 60" },
  { label: "Print the cards", memento: "Once", nostalgia: "Three times" },
  { label: "Hero card", memento: "Gold border", nostalgia: "Black border" },
] as const;

/** What those numbers do to a game. */
export const CHANGES = [
  {
    title: "The same hit means something else",
    text: "Take 8 at 18 Mettle and nearly half your health is gone. At 30 it's about a quarter. In Memento you block to stay alive. In Nostalgia you can take one on purpose and hit back.",
  },
  {
    title: "One copy, or three",
    text: "In Memento, once they've blocked with their best card it's gone until the deck is shuffled again. In Nostalgia there may be two more, so count them.",
  },
  {
    title: "The deck becomes a clock",
    text: "Memento never runs dry for good. In Nostalgia, if you have to draw and can't, the duel ends right there. Memory you spend goes back under your deck, so Chain Links buy you time. Blocking doesn't.",
  },
] as const;

/** What a hero changes in Nostalgia, beyond the numbers. */
export const HERO_NOTES: Partial<Record<HeroId, string>> = {
  "anne-kerr":
    "Sanzu Crossing deals 2 damage three times instead of 1. Anne also gets a second super, Hand Cannon: 3 Memory for 3 damage, any time.",
  "art-tillery":
    "Three more bombs join the deck: Cherry Bomb, Flashbang and Thunderclap. You play two of each bomb, not three.",
  "cass-cade": "Draws up to 5 cards instead of 6.",
  "paul-ariety":
    "Same powers. This deck hasn't had enough play yet, so expect rough edges.",
};
