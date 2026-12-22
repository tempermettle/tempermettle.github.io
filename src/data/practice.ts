/**
 * The practice round on the home page: one turn each with hero powers off,
 * then a short turn with them on. Hands stay face up throughout.
 *
 * Every number was played out in the game's own engine (rules v24.13), all
 * three answers included. Change a card and it needs playing out again.
 */
export interface Beat {
  id: string;
  title: string;
  text: string;
  /** What the buttons say, and which beat each one goes to. */
  go: { label: string; to: string; quiet?: boolean }[];
  you: { mettle: number; hand: string[]; memory: string[]; wall?: string[] };
  them: { mettle: number; hand: string[] };
  /** The attack on the table, and the cards in front of it. */
  attack?: string;
  blocks?: string[];
  call?: string;
}

const first = [
  "iron-strike",
  "anvil-guard",
  "dead-weight",
  "swoop",
  "slip-wind",
  "tailspin",
];
const second = [
  "gale-strike",
  "flyby",
  "whirl-cut",
  "hilt-bash",
  "full-weight",
  "plunge",
];
const theirs = [
  "vaulting-kick",
  "spark-strike",
  "rushing-fang",
  "heavy-slash",
  "scorch-cut",
  "clotting-guard",
];
const drawn = ["long-slash", "fade-out", "hunger"];
const later = [
  "ashen-edge",
  "low-slash",
  "fade-out",
  "hunger",
  "long-slash",
  "fade-strike",
];
const without = (hand: string[], ...gone: string[]) =>
  hand.filter((id) => !gone.includes(id));
const onwards = [
  { label: "Turn hero powers on", to: "powers" },
  { label: "Try another answer", to: "choice", quiet: true },
];

export const ROUND: Beat[] = [
  {
    id: "start",
    title: "Hands on the table",
    text: "You have six cards and so do they. They have 20 Mettle, which is their health. Your job is to get it to 0. You go first.",
    go: [
      { label: "Attack with Iron Strike", to: "swing" },
      { label: "Skip to hero powers", to: "powers", quiet: true },
    ],
    you: { mettle: 18, hand: first, memory: [] },
    them: { mettle: 20, hand: theirs },
  },
  {
    id: "swing",
    title: "You pay the Startup",
    text: "The round pips on a card are its Startup. Iron Strike has two green ones, so you pitch two Earth cards from your hand. They land face up in your Memory, and 7 is on the way.",
    go: [{ label: "See how they answer", to: "blocked" }],
    you: {
      mettle: 18,
      hand: without(first, "iron-strike", "anvil-guard", "dead-weight"),
      memory: ["anvil-guard", "dead-weight"],
    },
    them: { mettle: 20, hand: theirs },
    attack: "iron-strike",
    call: "7 on the way",
  },
  {
    id: "blocked",
    title: "They block with one card",
    text: "Red is how hard a card hits. Blue is how much it stops. Vaulting Kick stops 3, so 4 gets through and they drop to 16. The card they blocked with is gone.",
    go: [{ label: "Check your Memory", to: "memory" }],
    you: {
      mettle: 18,
      hand: without(first, "iron-strike", "anvil-guard", "dead-weight"),
      memory: ["anvil-guard", "dead-weight"],
    },
    them: { mettle: 16, hand: without(theirs, "vaulting-kick") },
    attack: "iron-strike",
    blocks: ["vaulting-kick"],
    call: "7 − 3 = 4",
  },
  {
    id: "memory",
    title: "Three in Memory",
    text: "Two cards you paid with, plus Iron Strike, which goes there by itself. Three is enough for a Chain Link: spend them all and you can attack again.",
    go: [{ label: "Go again", to: "again" }],
    you: {
      mettle: 18,
      hand: without(first, "iron-strike", "anvil-guard", "dead-weight"),
      memory: ["anvil-guard", "dead-weight", "iron-strike"],
    },
    them: { mettle: 16, hand: without(theirs, "vaulting-kick") },
  },
  {
    id: "again",
    title: "Your second swing",
    text: "Swoop costs one Air card and hits for 5. They give up two cards to stop all of it. No damage, but that's two less they can hit you with.",
    go: [{ label: "Set your last card", to: "set" }],
    you: { mettle: 18, hand: ["tailspin"], memory: ["slip-wind"] },
    them: {
      mettle: 16,
      hand: without(theirs, "vaulting-kick", "spark-strike", "rushing-fang"),
    },
    attack: "swoop",
    blocks: ["spark-strike", "rushing-fang"],
    call: "5 − 5 = 0",
  },
  {
    id: "set",
    title: "You set a card",
    text: "At the end of your turn you can put one card face down in your wall. It can't block or pay for anything from there, but you can play it later. You set Tailspin. They don't know what it is.",
    go: [{ label: "Draw your cards", to: "draw" }],
    you: { mettle: 18, hand: [], memory: ["slip-wind"], wall: ["tailspin"] },
    them: {
      mettle: 16,
      hand: without(theirs, "vaulting-kick", "spark-strike", "rushing-fang"),
    },
  },
  {
    id: "draw",
    title: "Back up to six",
    text: "You draw back up when your own turn ends, so setting a card was free. After the very first turn, they draw too. What's in your Memory and your wall stays put.",
    go: [{ label: "Their turn", to: "heavy" }],
    you: {
      mettle: 18,
      hand: second,
      memory: ["slip-wind"],
      wall: ["tailspin"],
    },
    them: {
      mettle: 16,
      hand: [
        ...without(theirs, "vaulting-kick", "spark-strike", "rushing-fang"),
        ...drawn,
      ],
    },
  },
  {
    id: "heavy",
    title: "They pay Recovery too",
    text: "Heavy Slash has two square pips. That's Recovery: two cards from their Memory go under their deck. The two they just pitched cover it, so they hit for 8 but build nothing for a Chain Link.",
    go: [{ label: "What now?", to: "choice" }],
    you: {
      mettle: 18,
      hand: second,
      memory: ["slip-wind"],
      wall: ["tailspin"],
    },
    them: { mettle: 16, hand: drawn },
    attack: "heavy-slash",
    call: "8 on the way",
  },
  {
    id: "choice",
    title: "8 is coming. What do you do?",
    text: "This is the whole game in one question. You won't draw again until your own turn ends, so every card you defend with is one you can't hit back with.",
    go: [
      { label: "Take all 8", to: "take" },
      { label: "Block with two", to: "two" },
      { label: "Block one, use the wall", to: "wall" },
    ],
    you: {
      mettle: 18,
      hand: second,
      memory: ["slip-wind"],
      wall: ["tailspin"],
    },
    them: { mettle: 16, hand: drawn },
    attack: "heavy-slash",
    call: "8 on the way",
  },
  {
    id: "take",
    title: "You take it",
    text: "18 down to 10. It hurts, but you still hold six cards. Next turn that's Gale Strike for 7, a Chain Link, then Hilt Bash for 5. Now they have to answer twice.",
    go: onwards,
    you: {
      mettle: 10,
      hand: second,
      memory: ["slip-wind"],
      wall: ["tailspin"],
    },
    them: { mettle: 16, hand: drawn },
    attack: "heavy-slash",
    call: "8 lands",
  },
  {
    id: "two",
    title: "You stop all of it",
    text: "Not a scratch, and Tailspin is still in your wall. But you're down to four cards, and that's one attack next turn instead of two. Safe now, slower later.",
    go: onwards,
    you: {
      mettle: 18,
      hand: without(second, "full-weight", "plunge"),
      memory: ["slip-wind"],
      wall: ["tailspin"],
    },
    them: { mettle: 16, hand: drawn },
    attack: "heavy-slash",
    blocks: ["full-weight", "plunge"],
    call: "8 − 8 = 0",
  },
  {
    id: "wall",
    title: "The card they forgot about",
    text: "Full Weight stops 4. Then you flip Tailspin, pay one Air card, and it stops the other 4. Stopping all of it makes it a Perfect Guard, so your first attack next turn hits for 2 more.",
    go: onwards,
    you: {
      mettle: 18,
      hand: without(second, "full-weight", "whirl-cut"),
      memory: ["slip-wind", "whirl-cut"],
      wall: [],
    },
    them: { mettle: 16, hand: drawn },
    attack: "heavy-slash",
    blocks: ["full-weight", "tailspin"],
    call: "8 − 8 = 0",
  },
  {
    id: "powers",
    title: "Now you're Arielle Salt",
    text: "Same rules, a few turns later, with hero powers on. Every hero bends one rule. For Arielle, cards in the wall are fuel, and a pair of blades adds 1 to every attack.",
    go: [{ label: "Attack with Twin Edge", to: "twin" }],
    you: {
      mettle: 14,
      hand: [
        "twin-edge",
        "full-weight",
        "plunge",
        "whirl-cut",
        "gale-strike",
        "flyby",
      ],
      memory: [],
      wall: ["tailspin", "freefall"],
    },
    them: { mettle: 12, hand: later },
  },
  {
    id: "twin",
    title: "7, plus 1 for the blades",
    text: "You pitch two Earth cards and swing. They block with one and 4 gets through. You have 2 in Memory, so you're one short of a Chain Link.",
    go: [{ label: "Use Anchor instead", to: "anchor" }],
    you: {
      mettle: 14,
      hand: ["whirl-cut", "gale-strike", "flyby"],
      memory: ["full-weight", "plunge"],
      wall: ["tailspin", "freefall"],
    },
    them: { mettle: 8, hand: without(later, "ashen-edge") },
    attack: "twin-edge",
    blocks: ["ashen-edge"],
    call: "8 − 4 = 4",
  },
  {
    id: "anchor",
    title: "Anchor",
    text: "This is Arielle's power. Put one wall card under your deck and you can attack again. No Memory spent. Setting cards was a good habit. For Arielle it's the whole plan.",
    go: [{ label: "Swing Whirl Cut", to: "finish" }],
    you: {
      mettle: 14,
      hand: ["whirl-cut", "gale-strike", "flyby"],
      memory: ["full-weight", "plunge"],
      wall: ["freefall"],
    },
    them: { mettle: 8, hand: without(later, "ashen-edge") },
  },
  {
    id: "finish",
    title: "And you're not done",
    text: "Whirl Cut costs two Air cards and 1 Recovery, and 4 more gets through. You still have 3 in Memory and one card in the wall. That's a hero: the same turn, bent one way. The other six bend it differently.",
    go: [{ label: "Start over", to: "start", quiet: true }],
    you: {
      mettle: 14,
      hand: [],
      memory: ["plunge", "gale-strike", "flyby"],
      wall: ["freefall"],
    },
    them: { mettle: 4, hand: without(later, "ashen-edge", "low-slash") },
    attack: "whirl-cut",
    blocks: ["low-slash"],
    call: "8 − 4 = 4",
  },
];
