/** Everything on the shelf, and the links that get you to it. */
import { QUIZ_URL } from "@/data/quiz.ts";
import { FORMATS_URL } from "@/data/formats.ts";

export const MM_URL = "/muscle-memories/";
/** Published from its own repository, on this same address. */
export const MIXTAPE_URL = "/mixtape/";
export const LANES_URL = "/no-sweat-no-tears/";
export const GRUDGE_URL = "/grudge/";

export const SHELF_LINKS = [
  { label: "Muscle Memories", href: MM_URL },
  { label: "Mixtape", href: MIXTAPE_URL },
  { label: "Which fighter are you?", href: QUIZ_URL },
  { label: "No sweat, no tears", href: LANES_URL },
  { label: "Grudge", href: GRUDGE_URL },
];

export const GAME_LINKS = [
  { label: "The shelf", href: "/" },
  { label: "How it plays", href: `${MM_URL}#game` },
  { label: "Heroes", href: `${MM_URL}#heroes` },
  { label: "Formats", href: FORMATS_URL },
  { label: "Timeline", href: `${MM_URL}#timeline` },
  { label: "Quiz", href: QUIZ_URL },
];

const GAME_PAGES =
  /^\/(muscle-memories|arenas|formats|heroes|print-and-play|quiz)(\/|$)/;

/** Whether a page belongs to the card game, and so gets its links. */
export const inGame = (path: string) => GAME_PAGES.test(path);

/** What the tape says on it, straight from the mixtape's own list. */
export const TAPE_TITLE = "Don't read into it";

export type ObjectId = "game" | "tape" | "quiz" | "lanes" | "grudge";

export interface Project {
  id: ObjectId;
  label: string;
  /** What it is, in three or four words. */
  kind: string;
  href: string;
}

export const PROJECTS: Project[] = [
  {
    id: "game",
    label: "Muscle Memories",
    kind: "Card game for two",
    href: MM_URL,
  },
  {
    id: "tape",
    label: "Mixtape",
    kind: "Songs on two sides",
    href: MIXTAPE_URL,
  },
  {
    id: "quiz",
    label: "Which fighter?",
    kind: "Story with 24 endings",
    href: QUIZ_URL,
  },
  {
    id: "lanes",
    label: "No sweat, no tears",
    kind: "Taste map",
    href: LANES_URL,
  },
  {
    id: "grudge",
    label: "Grudge",
    kind: "Chalk duel for two",
    href: GRUDGE_URL,
  },
];
