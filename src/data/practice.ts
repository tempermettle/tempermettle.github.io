/**
 * The practice round on the Muscle Memories page: one turn each with hero
 * powers off, then a short turn with them on. Hands stay face up throughout.
 *
 * Every number was played out in the game's own engine (rules v26-1), all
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
  "gale-strike",
  "hilt-bash",
  "twin-edge",
  "barrel-roll",
];
const second = [
  "twin-edge",
  "flyby",
  "whirl-cut",
  "full-weight",
  "plunge",
  "swoop",
];
const theirs = [
  "vaulting-kick",
  "spark-strike",
  "rushing-fang",
  "heavy-slash",
  "scorch-cut",
  "nightfall-guard",
];
const drawn = ["nightfall-guard", "long-slash", "hunger", "hollow-fang"];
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
    text: "You have six cards, and so do they. You each start with 24 Mettle, which is your health, and your job is to get theirs to 0. You go first.",
    go: [
      { label: "Attack with Iron Strike", to: "swing" },
      { label: "Skip to hero powers", to: "powers", quiet: true },
    ],
    you: { mettle: 24, hand: first, memory: [] },
    them: { mettle: 24, hand: theirs },
  },
  {
    id: "swing",
    title: "You pay the Startup",
    text: "See the round pip? That's the Startup, which is what a card costs. Iron Strike has one grey pip, and any card can pay a grey one. You pitch Anvil Guard. It lands face up in your Memory, and 6 is on the way.",
    go: [{ label: "See how they answer", to: "blocked" }],
    you: {
      mettle: 24,
      hand: without(first, "iron-strike", "anvil-guard"),
      memory: ["anvil-guard"],
    },
    them: { mettle: 24, hand: theirs },
    attack: "iron-strike",
    call: "6 on the way",
  },
  {
    id: "blocked",
    title: "They block with one card",
    text: "Red is how hard a card hits. Blue is how much it stops, and nearly every card stops 3. They put down Vaulting Kick, so 3 gets through and they drop to 21. The card they blocked with is gone.",
    go: [{ label: "Check your Memory", to: "memory" }],
    you: {
      mettle: 24,
      hand: without(first, "iron-strike", "anvil-guard"),
      memory: ["anvil-guard"],
    },
    them: { mettle: 21, hand: without(theirs, "vaulting-kick") },
    attack: "iron-strike",
    blocks: ["vaulting-kick"],
    call: "6 − 3 = 3",
  },
  {
    id: "memory",
    title: "One Memory, one more attack",
    text: "Your attack connected, so you can Chain Link: spend 1 Memory and attack again. You have two cards there. One is Anvil Guard, and the other is Iron Strike, which goes to Memory once it has resolved. Most attacks don't.",
    go: [{ label: "Go again", to: "again" }],
    you: {
      mettle: 24,
      hand: without(first, "iron-strike", "anvil-guard"),
      memory: ["anvil-guard", "iron-strike"],
    },
    them: { mettle: 21, hand: without(theirs, "vaulting-kick") },
  },
  {
    id: "again",
    title: "Your second swing",
    text: "Gale Strike hits for 4, plus 3 because your first attack got through. You pitch Hilt Bash for it. They give up two cards to stop 6, and 1 lands. Those are two cards they can't hit you with.",
    go: [{ label: "Set a card", to: "set" }],
    you: {
      mettle: 24,
      hand: ["twin-edge", "barrel-roll"],
      memory: ["anvil-guard", "hilt-bash"],
    },
    them: {
      mettle: 20,
      hand: without(theirs, "vaulting-kick", "spark-strike", "rushing-fang"),
    },
    attack: "gale-strike",
    blocks: ["spark-strike", "rushing-fang"],
    call: "7 − 6 = 1",
  },
  {
    id: "set",
    title: "You set a card",
    text: "You have the Memory for a third swing, but Twin Edge wants an Earth card, and Barrel Roll is Air. So you end your turn, and put Barrel Roll face down in your wall. It can't block or pay from there. You can still play it.",
    go: [{ label: "Draw your cards", to: "draw" }],
    you: {
      mettle: 24,
      hand: ["twin-edge"],
      memory: ["anvil-guard", "hilt-bash"],
      wall: ["barrel-roll"],
    },
    them: {
      mettle: 20,
      hand: without(theirs, "vaulting-kick", "spark-strike", "rushing-fang"),
    },
  },
  {
    id: "draw",
    title: "Back up to six",
    text: "You draw back up when your own turn ends, so setting that card was free. After the very first turn, they draw too. Your Memory and your wall stay where they are.",
    go: [{ label: "Their turn", to: "heavy" }],
    you: {
      mettle: 24,
      hand: second,
      memory: ["anvil-guard", "hilt-bash"],
      wall: ["barrel-roll"],
    },
    them: { mettle: 20, hand: ["heavy-slash", "scorch-cut", ...drawn] },
  },
  {
    id: "heavy",
    title: "They pay Recovery too",
    text: "Now they swing. Heavy Slash has a square pip, and square means Recovery: one card from their Memory goes under their deck. The one they just pitched covers it. So they hit for 9, and they've kept nothing for a Chain Link.",
    go: [{ label: "What now?", to: "choice" }],
    you: {
      mettle: 24,
      hand: second,
      memory: ["anvil-guard", "hilt-bash"],
      wall: ["barrel-roll"],
    },
    them: { mettle: 20, hand: drawn },
    attack: "heavy-slash",
    call: "9 on the way",
  },
  {
    id: "choice",
    title: "9 is coming. What do you do?",
    text: "This is the whole game in one question. You won't draw again until your own turn ends, so every card you defend with is a card you can't hit back with.",
    go: [
      { label: "Take all 9", to: "take" },
      { label: "Block with two", to: "two" },
      { label: "Block, then use the wall", to: "wall" },
    ],
    you: {
      mettle: 24,
      hand: second,
      memory: ["anvil-guard", "hilt-bash"],
      wall: ["barrel-roll"],
    },
    them: { mettle: 20, hand: drawn },
    attack: "heavy-slash",
    call: "9 on the way",
  },
  {
    id: "take",
    title: "You take it",
    text: "24 down to 15. It hurts. But you're still holding six cards, with 2 in Memory and Barrel Roll in the wall. Next turn is a big one, and they've spent two cards getting here.",
    go: onwards,
    you: {
      mettle: 15,
      hand: second,
      memory: ["anvil-guard", "hilt-bash"],
      wall: ["barrel-roll"],
    },
    them: { mettle: 20, hand: drawn },
    attack: "heavy-slash",
    call: "9 lands",
  },
  {
    id: "two",
    title: "You stop most of it",
    text: "Two cards stop 6, so 3 gets through and you're at 21. Barrel Roll is still in your wall. But you're down to four cards, and that's a shorter turn when it comes back to you.",
    go: onwards,
    you: {
      mettle: 21,
      hand: without(second, "full-weight", "plunge"),
      memory: ["anvil-guard", "hilt-bash"],
      wall: ["barrel-roll"],
    },
    them: { mettle: 20, hand: drawn },
    attack: "heavy-slash",
    blocks: ["full-weight", "plunge"],
    call: "9 − 6 = 3",
  },
  {
    id: "wall",
    title: "The card they forgot about",
    text: "Full Weight and Plunge stop 6. Then you turn over Barrel Roll, which costs nothing and stops 4 more. Stopping all of it makes it a Perfect Guard, so your first attack next turn hits for 2 more.",
    go: onwards,
    you: {
      mettle: 24,
      hand: without(second, "full-weight", "plunge"),
      memory: ["anvil-guard", "hilt-bash"],
      wall: [],
    },
    them: { mettle: 20, hand: drawn },
    attack: "heavy-slash",
    blocks: ["full-weight", "plunge", "barrel-roll"],
    call: "All 9 stopped",
  },
  {
    id: "powers",
    title: "Now you're Arielle Salt",
    text: "It's a few turns later. The rules are the same, but the hero powers are on, and every hero bends one rule. For Arielle, cards in the wall are fuel, and a blade adds 1 to every attack.",
    go: [{ label: "Attack with Twin Edge", to: "twin" }],
    you: {
      mettle: 14,
      hand: [
        "twin-edge",
        "full-weight",
        "gale-strike",
        "flyby",
        "plunge",
        "whirl-cut",
      ],
      memory: [],
      wall: ["barrel-roll", "freefall"],
    },
    them: { mettle: 12, hand: later },
  },
  {
    id: "twin",
    title: "6, plus 1 for the blade",
    text: "You pitch one Earth card and swing. They block with one card and 4 gets through. With the plain rules, going again would cost the only card in your Memory.",
    go: [{ label: "Use Latch instead", to: "latch" }],
    you: {
      mettle: 14,
      hand: ["gale-strike", "flyby", "plunge", "whirl-cut"],
      memory: ["full-weight"],
      wall: ["barrel-roll", "freefall"],
    },
    them: { mettle: 8, hand: without(later, "ashen-edge") },
    attack: "twin-edge",
    blocks: ["ashen-edge"],
    call: "7 − 3 = 4",
  },
  {
    id: "latch",
    title: "Latch",
    text: "This is Arielle's power. Put one wall card under your deck and you can attack again, with no Memory spent. Setting a card was a good habit before. For Arielle, it's the whole plan.",
    go: [{ label: "Swing Gale Strike", to: "finish" }],
    you: {
      mettle: 14,
      hand: ["gale-strike", "flyby", "plunge", "whirl-cut"],
      memory: ["full-weight"],
      wall: ["freefall"],
    },
    them: { mettle: 8, hand: without(later, "ashen-edge") },
  },
  {
    id: "finish",
    title: "And you're not done",
    text: "Gale Strike is 4, plus 3 for the hit you landed, plus the blade. 5 more gets through. You still have 2 in Memory and a card in the wall. That's what a hero is: the same turn, bent one way. The other six bend it differently.",
    go: [{ label: "Start over", to: "start", quiet: true }],
    you: {
      mettle: 14,
      hand: ["plunge", "whirl-cut"],
      memory: ["full-weight", "flyby"],
      wall: ["freefall"],
    },
    them: { mettle: 3, hand: without(later, "ashen-edge", "low-slash") },
    attack: "gale-strike",
    blocks: ["low-slash"],
    call: "8 − 3 = 5",
  },
];
