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
    text: "You have six cards, and so do they. They have 20 Mettle, which is their health, and your job is to get it to 0. You go first.",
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
    text: "See the round pips? That's the Startup, which is what a card costs. Iron Strike has two green ones, so you pitch two Earth cards from your hand. They land face up in your Memory, and 7 is on the way.",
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
    text: "Red is how hard a card hits. Blue is how much it stops. They put down Vaulting Kick, which stops 3, so 4 gets through and they drop to 16. The card they blocked with is gone.",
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
    text: "Count them. There are the two cards you paid with, and Iron Strike, which goes there by itself. Three is enough for a Chain Link: spend them all and you can attack again.",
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
    text: "Swoop costs one Air card and hits for 5. They give up two cards to stop all of it. No damage this time, but those are two cards they can't hit you with.",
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
    text: "At the end of your turn, you can put one card face down in your wall. It can't block or pay for anything from there, but you can play it later. You set Tailspin. They don't know it's Tailspin.",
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
    text: "You draw back up when your own turn ends, so setting that card was free. After the very first turn, they draw too. Your Memory and your wall stay where they are.",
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
    text: "Now they swing. Heavy Slash has two square pips, and square means Recovery: two cards from their Memory go under their deck. The two they just pitched cover it. So they hit for 8, and they've built nothing toward a Chain Link.",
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
    text: "This is the whole game in one question. You won't draw again until your own turn ends, so every card you defend with is a card you can't hit back with.",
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
    text: "18 down to 10. It hurts. But you're still holding six cards, and next turn that's Gale Strike for 7, a Chain Link, then Hilt Bash for 5. Now they're the one who has to answer twice.",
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
    text: "There's not a scratch on you, and Tailspin is still in your wall. But you're down to four cards, and that's one attack next turn instead of two. You're safe now and slower later.",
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
    text: "Full Weight stops 4. Then you turn over Tailspin, pay one Air card, and it stops the other 4. Stopping all of it makes it a Perfect Guard, so your first attack next turn hits for 2 more.",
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
    text: "It's a few turns later. The rules are the same, but the hero powers are on, and every hero bends one rule. For Arielle, cards in the wall are fuel, and a pair of blades adds 1 to every attack.",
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
    text: "You pitch two Earth cards and swing. They block with one and 4 gets through. You have 2 in Memory, one short of a Chain Link. With the plain rules, you'd be finished here.",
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
    text: "This is Arielle's power. Put one wall card under your deck and you can attack again, with no Memory spent. Setting a card was a good habit before. For Arielle, it's the whole plan.",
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
    text: "Whirl Cut costs two Air cards and 1 Recovery, and 4 more gets through. You still have 3 in Memory and one card in the wall. That's what a hero is: the same turn, bent one way. The other six bend it differently.",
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
