/**
 * Why each arena belongs to the hero who brings it, for /arenas/. Names and
 * rules come from classic.json. Every reason here points at a card or a power
 * that hero really has (rules v24.13).
 */
import { classicHero } from "@/data/classic.ts";
import { HEROES } from "@/data/game.ts";

export const ARENAS_URL = "/arenas/";
export const arenaPage = (id: string) => `${ARENAS_URL}#${id}`;

/** `why` is the owner's side of it. `also` is what the other player gets. */
const NOTES: Record<string, { why: string; also: string }> = {
  "blood-moon-shrine": {
    why: "Drew hits hardest with 4 cards in Memory. At the shrine, those same 4 cards make going again cheaper too. Holding them pays twice.",
    also: "Anyone can save up to 4. Get there before Drew does, and the discount is yours.",
  },
  "hollow-pass": {
    why: "Drew's bigger swords cost Recovery, and those get stronger as Drew's Memory fills. An 8 becomes a 9 quickly. The pass is narrow, and against a 9, two blockers is all that fits.",
    also: "Your 9s fit through the same gap. If you have a big one, this is where to swing it.",
  },
  "sanzu-riverbank": {
    why: "Anne likes to say no on your turn. Thorn Catch counters an attack outright, and at the river it replaces itself with a new card.",
    also: "It counts for anyone who counters an attack. Countering an Action doesn't.",
  },
  "tatami-room": {
    why: "Anne only has room for 3 cards in the wall, as few as anyone. A fourth card, face down, is one more thing for you to wonder about.",
    also: "You get the extra slot as well, and a hero who lives in the wall, like Cass, will make more of it.",
  },
  "squall-line": {
    why: "A lot of what Art throws is small. Firecracker and Smoke Bomb only hit for 5. But out here, you can't put more than one card in front of them.",
    also: "Good for anyone with little attacks. Brie's minions love it.",
  },
  "ember-field": {
    why: "Art wants you spending cards to block bombs. Here you can block one perfectly and still get burned for 1.",
    also: "The field burns whoever is defending. Art brought it, and it burns Art too.",
  },
  rooftops: {
    why: "Arielle's wall is fuel, and a good turn burns through all of it. Up here, start your next turn with it empty and you draw a card.",
    also: "You can leave your own wall empty for the extra card, if you can live without hiding anything there.",
  },
  "open-field": {
    why: "Arielle swings first and keeps swinging. With the blades out, that first hit already gets +1. In the open it gets +2.",
    also: "It's the first attack of each turn, so you get yours on your turn.",
  },
  "stone-oven": {
    why: "Brie's minions attack from the wall, not from hand. The first one out of the oven each turn hits 1 harder.",
    also: "Set an attack at the end of your turn, play it from your wall on the next, and it counts too.",
  },
  "crowded-kitchen": {
    why: "In Memento, Brie starts with 4 slots and can live with 3. A hero who starts with 3 is down to 2, and there's nowhere left to hide anything.",
    also: "It squeezes Brie's minions as well. This one can turn on its owner.",
  },
  "power-station": {
    why: "Paul's Grabs are Actions, not attacks, and Paul's deck has more of them than anyone's. Each one that goes off puts a card into Memory toward the next.",
    also: "Any Action that isn't an attack counts, if your deck has one.",
  },
  "charged-cage": {
    why: "This is Paul daring you. The ready-made deck can't counter anything, so the shock is yours to give: stop a Grab with a Reaction and Paul takes 1.",
    also: "If both of you can counter, every answer stings.",
  },
  "the-archive": {
    why: "Cass wins by filling the wall with orbs, then letting them all go at once. In the archive you can set two a turn, and get there in half the time.",
    also: "Set two of your own, but whatever you hide can't block.",
  },
  "closed-loop": {
    why: "Case Swap and Test Case both take cards off the top of the deck and put them in the wall. Here Cass gets to choose what's waiting up there.",
    also: "Pay with your best card, put it on top, and draw it again.",
  },
};

export const ARENAS = HEROES.flatMap((hero) =>
  classicHero(hero.id).arenas.map((arena) => {
    const note = NOTES[arena.id];
    if (!note) throw new Error(`No reason written for ${arena.name}`);
    return { ...arena, ...note, hero };
  }),
);
export type Arena = (typeof ARENAS)[number];
