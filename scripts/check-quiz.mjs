/**
 * Walks every route through the story quiz with the functions the page uses.
 *
 *   npm run check:quiz
 */
import { HEROES } from "../src/data/game.ts";
import {
  ARCHETYPES,
  FLOW,
  HERO_FLOOR,
  OUTCOMES,
  SCENES,
  covers,
  eventsFor,
  isRoute,
  nextScene,
  openerFor,
  outcomeById,
  resultOf,
} from "../src/data/quiz.ts";

const problems = new Set();
const check = (ok, message) => {
  if (!ok) problems.add(message);
};

const seen = new Set();
const endings = new Map();
const leans = new Set();
const heroes = new Map();
let routes = 0;
let nobody = 0;

const walk = (picks) => {
  const scene = nextScene(picks);
  if (scene) {
    check(SCENES[scene], `No scene called ${scene}`);
    if (!SCENES[scene]) return;
    seen.add(scene);
    if (SCENES[scene].openers)
      check(openerFor(scene, picks), `${scene} is missing an opener`);
    for (const choice of SCENES[scene].choices)
      walk([...picks, { scene, choice: choice.id }]);
    return;
  }

  routes++;
  const { outcome, lean, ranked, hero, close } = resultOf(picks);
  const count = (map, id) => map.set(id, (map.get(id) ?? 0) + 1);
  count(endings, outcome.id);
  leans.add(lean.id);
  if (close) count(heroes, hero.id);
  else nobody++;

  const total = ranked.reduce((sum, { share }) => sum + share, 0);
  check(Math.abs(total - 1) < 1e-9, "Percentages don't add up to 100");
  check(
    ranked.every(({ share }) => share <= ranked[0].share),
    "A result isn't the highest percentage",
  );
  check(
    ranked.slice(1).every(({ share }) => share <= ranked[1].share),
    "A lean isn't the second highest percentage",
  );
  check(lean.id !== outcome.id, "A lean is the same as its result");
  const best = Math.max(
    ...HEROES.map((candidate) =>
      ranked
        .filter((entry) => covers(candidate, entry.outcome))
        .reduce((sum, { share }) => sum + share, 0),
    ),
  );
  check(close === best >= HERO_FLOOR, "A hero match ignores the 15% floor");
  check(isRoute(picks), "A real route is refused on refresh");
  const events = eventsFor(picks);
  check(
    events.length === 12 && new Set(events).size === 12,
    "A run doesn't send 12 different events",
  );
};
walk([]);

const scenes = Object.entries(SCENES);
const choices = scenes.flatMap(([, scene]) => scene.choices);
check(routes === 18432, `Expected 18,432 routes, found ${routes}`);
check(scenes.length === 20, `Expected 20 scenes, found ${scenes.length}`);
check(choices.length === 81, `Expected 81 choices, found ${choices.length}`);
for (const [id] of scenes) check(seen.has(id), `${id} is never reached`);

check(OUTCOMES.length === 24, `Expected 24 outcomes, found ${OUTCOMES.length}`);
check(
  new Set(OUTCOMES.map((o) => `${o.element} ${o.archetype}`)).size === 24,
  "Two outcomes share an element and archetype",
);

/** Random play: the chance of a route is the product of its choices. */
const chance = new Map();
const spread = (picks, odds) => {
  const scene = nextScene(picks);
  if (!scene) {
    const { id } = resultOf(picks).outcome;
    chance.set(id, (chance.get(id) ?? 0) + odds);
    return;
  }
  const options = SCENES[scene].choices;
  for (const { id } of options)
    spread([...picks, { scene, choice: id }], odds / options.length);
};
spread([], 1);
for (const { id } of OUTCOMES) {
  check(endings.has(id), `${id} is never reached`);
  check(
    Math.abs((chance.get(id) ?? 0) - 1 / 24) < 1e-9,
    `${id} isn't a 1 in 24 chance`,
  );
}

const pure = [];
for (const outcome of OUTCOMES) {
  const picks = [];
  for (let scene; (scene = nextScene(picks));) {
    const ids = SCENES[scene].choices.map((choice) => choice.id);
    const choice = ids.find((id) =>
      id
        .split("-")
        .some((p) => p === outcome.element || p === outcome.archetype),
    );
    check(choice, `${outcome.id} can't be played straight through ${scene}`);
    if (!choice) break;
    picks.push({ scene, choice });
  }
  const top = resultOf(picks).ranked[0];
  pure.push(top.share);
  check(
    top.outcome.id === outcome.id && Math.abs(top.share - 0.91) < 0.01,
    `Playing ${outcome.id} straight gives ${top.outcome.id} at ${top.share}`,
  );
}

const flowIds = Object.values(FLOW).flatMap((value) =>
  typeof value === "string" ? [value] : Object.values(value),
);
for (const id of flowIds)
  check(SCENES[id], `flow points at ${id}, not a scene`);
for (const { archetype } of OUTCOMES)
  check(
    ARCHETYPES.some(({ id }) => id === archetype),
    `No style ${archetype}`,
  );
for (const { id } of OUTCOMES) check(outcomeById(id)?.id === id, `Lost ${id}`);

console.log(
  `${routes} routes, ${scenes.length} scenes, ${choices.length} choices, ${endings.size} outcomes.`,
);
console.log(
  `Played straight, every outcome lands at ${(Math.min(...pure) * 100).toFixed(1)}% to ${(Math.max(...pure) * 100).toFixed(1)}%.`,
);
console.log(
  `${leans.size} leans. Heroes: ${HEROES.map(({ id }) => `${id} ${(((heroes.get(id) ?? 0) / routes) * 100).toFixed(1)}%`).join(", ")}, nobody ${((nobody / routes) * 100).toFixed(1)}%.`,
);

if (problems.size) {
  for (const problem of problems) console.error(`Failed: ${problem}`);
  process.exit(1);
}
console.log("The story quiz checks out.");
