import type { ImageMetadata } from "astro";

/**
 * Who and what to show of Grudge. Names, schools, jobs and card text are the
 * game's own, from docs/cast.js and docs/cards.js in its repository, and the
 * pictures come out of scripts/render-art.mjs.
 */
const pictures = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/grudge/{heroes,cards}/*.{svg,webp}",
  { eager: true },
);

/** `id` is the file name in assets/grudge/heroes. */
export const GRUDGE_HEROES = [
  {
    id: "wick",
    name: "Wick",
    school: "Kindling",
    job: "Runs the condemned fire hall",
  },
  {
    id: "vesper",
    name: "Vesper",
    school: "Oathbinding",
    job: "Runs an all-night wedding chapel",
  },
  { id: "sorrel", name: "Sorrel", school: "Alchemy", job: "Runs a pharmacy" },
  {
    id: "pell",
    name: "Dr. Pell",
    school: "Leeching",
    job: "Runs a free blood clinic",
  },
  {
    id: "marlo",
    name: "Marlo",
    school: "Tethering",
    job: "Drives the last bus",
  },
  {
    id: "dot",
    name: "Aunt Dot",
    school: "Hoarding",
    job: "Has six floors of storage units",
  },
  {
    id: "lull",
    name: "Lull",
    school: "Dreamwalking",
    job: "Sells mattresses in the middle of the night",
  },
  {
    id: "abbot",
    name: "Abbot",
    school: "Naming",
    job: "Keeps the city's records, under city hall",
  },
  {
    id: "stencil",
    name: "Stencil",
    school: "Signwork",
    job: "Has a sign shop with no sign",
  },
  {
    id: "gil",
    name: "Gil",
    school: "No school",
    job: "Sets out the chairs at the community centre",
  },
] as const;

/** `id` is the file name in assets/grudge/cards. */
export const GRUDGE_CARDS = [
  {
    id: "attic-ghost",
    alt: "Attic Ghost, a Hoarding shade. Costs 2, 3 Power.",
  },
  {
    id: "wick",
    alt: "Wick, a Kindling hero. Once a round, when one of your familiars is boosted, draw 2 cards.",
  },
  {
    id: "basement-vampire",
    alt: "Basement Vampire, a Leeching shade. Costs 3, 7 Power.",
  },
  {
    id: "furnace-hound",
    alt: "Furnace Hound, a Kindling beast. Costs 3, 5 Power.",
  },
  {
    id: "doorbell-camera",
    alt: "Doorbell Camera, a Naming ward. Costs 2 from your reserve, 3 Power. Look at your rival's hand and discard a hex from it.",
  },
] as const;

export const grudgeHero = (id: string) =>
  pictures[`/src/assets/grudge/heroes/${id}.svg`].default;
export const grudgeCard = (id: string) =>
  pictures[`/src/assets/grudge/cards/${id}.webp`].default;
