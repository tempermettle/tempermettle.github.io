/**
 * The story quiz: one night, seven choices, 24 ways it can end.
 *
 * The story and the map between scenes live in quiz.json. Everything here is a
 * pure function over the choices made so far, so the page and
 * scripts/check-quiz.mjs run the same code.
 */
import quiz from "./quiz.json" with { type: "json" };
import { ELEMENTS, HEROES, type ElementId } from "./game.ts";

export const QUIZ_URL = "/quiz/";
export const QUIZ_RESULTS_URL = "/quiz/results/";
export const QUIZ_STATS_URL = "/quiz/stats.json";
export const outcomePage = (id: string) => `${QUIZ_URL}${id}/`;

export const ARCHETYPES = [
  { id: "rushdown", name: "Rushdown" },
  { id: "zoner", name: "Zoner" },
  { id: "grappler", name: "Grappler" },
  { id: "midrange", name: "Midrange" },
] as const;

export type ArchetypeId = (typeof ARCHETYPES)[number]["id"];
export type Hero = (typeof HEROES)[number];

export interface Choice {
  id: string;
  label: string;
  then: string;
}

export interface Scene {
  kind: string;
  title: string;
  text: string;
  /** The question that hands the scene over, always the last thing read. */
  ask: string;
  openers?: Record<string, string>;
  choices: Choice[];
}

export interface Outcome {
  id: string;
  name: string;
  element: ElementId;
  archetype: ArchetypeId;
  line: string;
  who: string;
  flaw: string;
}

/** One committed choice. */
export interface Pick {
  scene: string;
  choice: string;
}

export interface Ranked {
  outcome: Outcome;
  /** From 0 to 1. All 24 add up to 1. */
  share: number;
}

export interface Result {
  outcome: Outcome;
  lean: Outcome;
  /** All 24, highest first. */
  ranked: Ranked[];
  hero: Hero;
  /** The next closest hero, when they're a match as well. */
  also: Hero | null;
  /** False when nobody on the roster is close. `hero` is still the closest. */
  close: boolean;
}

export const FLOW = quiz.flow;
export const SCENES = quiz.scenes as unknown as Record<string, Scene>;
export const OUTCOMES = Object.entries(quiz.outcomes).map(([id, outcome]) => ({
  id,
  ...outcome,
})) as Outcome[];

/** How many choices make a night. */
export const STEPS = 7;
/** A hero under this isn't close enough to call a match. */
export const HERO_FLOOR = 0.15;

const ELEMENT_IDS = ELEMENTS.map((element) => element.id);
const ARCHETYPE_IDS = ARCHETYPES.map((archetype) => archetype.id);

export const outcomeById = (id: string) =>
  OUTCOMES.find((outcome) => outcome.id === id);

export const elementName = (id: string) =>
  ELEMENTS.find((element) => element.id === id)?.name ?? id;

export const archetypeName = (id: string) =>
  ARCHETYPES.find((archetype) => archetype.id === id)?.name ?? id;

export const choiceOf = (pick: Pick) =>
  SCENES[pick.scene]?.choices.find((choice) => choice.id === pick.choice);

/**
 * Points, and when each element or archetype was last picked. The door is
 * step 0, so any real pick is more recent than it. Untouched ones are -1.
 */
function tally(picks: readonly Pick[]) {
  const points: Record<string, number> = {};
  const last: Record<string, number> = {};
  for (const id of [...ELEMENT_IDS, ...ARCHETYPE_IDS]) {
    points[id] = 0;
    last[id] = -1;
  }
  picks.forEach(({ scene, choice }, step) => {
    const door = SCENES[scene].kind === "door";
    for (const id of door ? choice.split("-") : [choice]) {
      points[id] += door ? 1 : 2;
      last[id] = step;
    }
  });
  return { points, last };
}

type Tally = ReturnType<typeof tally>;

/** Most points, then most recently picked. */
const leader = <T extends string>(ids: readonly T[], { points, last }: Tally) =>
  ids.reduce((best, id) =>
    points[id] > points[best] ||
    (points[id] === points[best] && last[id] > last[best])
      ? id
      : best,
  );

export const leadingElement = (picks: readonly Pick[]) =>
  leader(ELEMENT_IDS, tally(picks));

export const leadingArchetype = (picks: readonly Pick[]) =>
  leader(ARCHETYPE_IDS, tally(picks));

/** The scene that follows these choices, or null once the night is over. */
export function nextScene(picks: readonly Pick[]): string | null {
  const after = (map: Record<string, string>, key: string) => map[key];
  const previous = picks.at(-1)?.choice ?? "";
  switch (picks.length) {
    case 0:
      return FLOW.start;
    case 1:
      return after(FLOW.afterDoor, previous);
    case 2:
      return after(
        FLOW.afterElementScene2_byElementLeader,
        leadingElement(picks),
      );
    case 3:
      return FLOW.thenAlways;
    case 4:
      return after(FLOW.afterBout1_byChoice, previous);
    case 5:
      return after(FLOW.afterBout2_byArchetypeLeader, leadingArchetype(picks));
    case 6:
      return FLOW.last;
    default:
      return null;
  }
}

/** The line that opens a scene, for the two scenes that have one. */
export function openerFor(scene: string, picks: readonly Pick[]): string {
  const openers = SCENES[scene].openers;
  if (!openers) return "";
  return (
    openers[leadingElement(picks)] ?? openers[leadingArchetype(picks)] ?? ""
  );
}

/** Whether these choices could really have been made, in this order. */
export const isRoute = (picks: readonly Pick[]) =>
  picks.length <= STEPS &&
  picks.every(
    (pick, step) =>
      nextScene(picks.slice(0, step)) === pick.scene && !!choiceOf(pick),
  );

/**
 * All 24 outcomes, highest first. Outcomes on the same percentage are ordered
 * by how recently the part that sets them apart from the result was picked.
 */
export function rank(picks: readonly Pick[]): Ranked[] {
  const counted = tally(picks);
  const { points, last } = counted;
  const element = leader(ELEMENT_IDS, counted);
  const archetype = leader(ARCHETYPE_IDS, counted);
  const total = (ids: readonly string[]) =>
    ids.reduce((sum, id) => sum + 2 ** points[id], 0);
  const elements = total(ELEMENT_IDS);
  const archetypes = total(ARCHETYPE_IDS);

  return OUTCOMES.map((outcome) => {
    const apart = [
      outcome.element !== element && outcome.element,
      outcome.archetype !== archetype && outcome.archetype,
    ].filter((id) => id !== false);
    return {
      outcome,
      share:
        (2 ** points[outcome.element] / elements) *
        (2 ** points[outcome.archetype] / archetypes),
      weight: points[outcome.element] + points[outcome.archetype],
      recent: apart.length ? Math.max(...apart.map((id) => last[id])) : STEPS,
      apart: apart.length,
    };
  })
    .sort(
      (a, b) => b.weight - a.weight || b.recent - a.recent || a.apart - b.apart,
    )
    .map(({ outcome, share }) => ({ outcome, share }));
}

/** The outcomes a hero covers: each of their elements, in their one style. */
export const covers = (hero: Hero, outcome: Outcome) =>
  hero.style.toLowerCase() === outcome.archetype &&
  (hero.elements as readonly string[]).includes(outcome.element);

export const heroesFor = (outcome: Outcome) =>
  HEROES.filter((hero) => covers(hero, outcome));

export function resultOf(picks: readonly Pick[]): Result {
  const ranked = rank(picks);
  /* Heroes who tie stay in roster order. */
  const [first, second] = HEROES.map((hero) => ({
    hero,
    total: ranked
      .filter(({ outcome }) => covers(hero, outcome))
      .reduce((sum, { share }) => sum + share, 0),
  })).sort((a, b) =>
    Math.abs(a.total - b.total) < 1e-12 ? 0 : b.total - a.total,
  );
  return {
    outcome: ranked[0].outcome,
    lean: ranked[1].outcome,
    ranked,
    hero: first.hero,
    also: second.total >= HERO_FLOOR ? second.hero : null,
    close: first.total >= HERO_FLOOR,
  };
}

/**
 * What happened, as paragraphs: getting in, the matches, then the final and
 * the way home. Every `then` in quiz.json has to make sense here by itself.
 */
export function storyOf(picks: readonly Pick[]): string[] {
  const told = picks.map((pick) => choiceOf(pick)?.then ?? "");
  return [
    told.slice(0, 3),
    told.slice(3, 6),
    [...told.slice(6), quiz.ending],
  ].map((lines) => lines.join(" "));
}

/** Every event path a run should have sent by now, without the prefix. */
export function eventsFor(picks: readonly Pick[], shared = false): string[] {
  if (!picks.length) return [];
  const paths = [
    "start",
    ...picks.map(({ scene, choice }) => `pick/${scene}/${choice}`),
  ];
  if (picks.length === STEPS) {
    const { outcome, lean, hero, close } = resultOf(picks);
    paths.push(
      "complete",
      `outcome/${outcome.id}`,
      `lean/${lean.id}`,
      `hero/${close ? hero.id : "none"}`,
    );
  }
  if (shared) paths.push("share");
  return paths;
}

/** What the Share button sends, ahead of the link. */
export const shareText = (outcome: Outcome) =>
  `I'm ${outcome.name}. ${outcome.line} Which fighter are you?`;

/** Shown wherever the quiz counts anything or shows what it counted. */
export const QUIZ_PRIVACY =
  "We count which choices and results get picked. No names, no cookies, no personal data.";
