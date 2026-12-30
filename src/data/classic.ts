/**
 * The last edition with all three formats and the arenas, v24.13. It's what
 * the printed decks and the older version of the web app still play, so
 * /formats/, /arenas/ and /print-and-play/ read from here. The current game is
 * in cards.ts.
 */
import raw from "@/data/classic.json";

/** How the site names this edition. */
export const PRINT_VERSION = "v24.13";

interface Size {
  mettle: number;
  grasp: number;
  wall: number;
}
interface ClassicHero extends Size {
  arenas: { id: string; name: string; text: string }[];
  instinct: Size;
  nostalgia: Size;
}

const heroes = raw.heroes as Record<string, ClassicHero>;
export const classicHero = (id: string): ClassicHero => heroes[id];
