/**
 * The three ways to play, for /formats/. Mettle, hand and wall sizes come from
 * classic.json. This is the printed edition, v24.13: the current game plays
 * Instinct only, with its own numbers.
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
    text: "Twenty cards, and no two are the same. There's less to learn and less to cut out, and one big hit can turn the whole thing over.",
    pick: "Pick this for a first game, a new hero, or a rematch right now.",
  },
  {
    id: "instinct",
    name: "Instinct",
    tag: "The middle game",
    size: 40,
    text: "The same twenty cards, and two of each. You've seen everything your deck can do, and now you'll see it twice. Every hero's health, hand and wall is set for this length, so check your hero card.",
    pick: "Pick this when Memento ends just as it's getting good. The browser game grew out of this one.",
  },
  {
    id: "nostalgia",
    name: "Nostalgia",
    tag: "The full game",
    size: 60,
    text: "Sixty cards, usually three of each, and a lot more health. Your best cards come around again. You can plan for that, and so can the person across from you.",
    pick: "Pick this when you know your hero and want room to use them.",
  },
] as const;

/** Side by side. Mettle is worked out from the heroes. */
export const COMPARE = [
  {
    label: "Ready-made deck",
    memento: "20 cards",
    instinct: "40 cards",
    nostalgia: "60 cards",
  },
  {
    label: "Copies of a card",
    memento: "1",
    instinct: "Up to 2",
    nostalgia: "Up to 3",
  },
  {
    label: "Your deck runs out",
    memento: "Shuffle your graveyard and keep going",
    instinct: "Shuffle your graveyard and keep going",
    nostalgia: "The duel ends. Higher Mettle wins",
  },
  {
    label: "Building your own",
    memento: "Exactly 20",
    instinct: "Exactly 40",
    nostalgia: "Exactly 60",
  },
  {
    label: "Print the cards",
    memento: "Once",
    instinct: "Twice",
    nostalgia: "Three times",
  },
  {
    label: "Hero card",
    memento: "Gold border",
    instinct: "Blue border",
    nostalgia: "Black border",
  },
] as const;

/** What those numbers do to a game. */
export const CHANGES = [
  {
    title: "The same hit means something else",
    text: "Take 8 when you're at 18 Mettle, and nearly half your health is gone. Take it at 30, and it's about a quarter. In Memento you block to stay alive. In Nostalgia you can take one on purpose, and hit back.",
  },
  {
    title: "One copy, two, or three",
    text: "In Memento, once they've blocked with their best card it's gone until the deck is shuffled again. In Instinct there may be one more. In Nostalgia there may be two, so count them.",
  },
  {
    title: "The deck becomes a clock",
    text: "Memento and Instinct never run dry for good. Nostalgia does. If you have to draw and can't, the duel ends right there. Memory you spend goes back under your deck, so Chain Links buy you time. Blocking doesn't.",
  },
] as const;

/** What a hero changes in Nostalgia, beyond Mettle, Grasp and wall. */
export const HERO_NOTES: Partial<Record<HeroId, string>> = {
  "anne-kerr":
    "In Nostalgia, Sanzu Crossing deals 2 damage three times instead of 1. Anne also gets a second super, Hand Cannon: 3 Memory for 3 damage, any time.",
  "art-tillery":
    "That bigger hand costs Art some health, so the Instinct Mettle is the lowest of the three. In Nostalgia, three more bombs join the deck: Cherry Bomb, Flashbang and Thunderclap. You play two of each bomb, not three.",
  "paul-ariety":
    "The Nostalgia deck hasn't had enough play yet, so expect rough edges.",
};
