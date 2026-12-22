/**
 * Copy and facts for Muscle Memories, the focus of the home page.
 *
 * Numbers and rules match the public web app (rules v24.13). When the app's
 * card data changes, check HAND, JOBS, HEROES and FACTS against it.
 */

/** The web app: lessons and bots, for when there is nobody to sit across from. */
export const GAME_URL = "https://tempermettle.github.io/muscle-memories-web/";

/** Where the decks are. The PDFs come from scripts/build-print-and-play.mjs. */
export const PRINT_URL = "/print-and-play/";
export const printFile = (id: string) =>
  `${PRINT_URL}muscle-memories-${id}.pdf`;

/** A hero's own page. */
export const heroPage = (id: string) => `/heroes/${id}/`;

/** What anyone sitting down wants to know first, in this order. */
export const FIRST = [
  {
    q: "Who are you?",
    a: "A fighter. You pick one of seven, and each has their own deck and their own way to hurt people. Whoever sits across from you is the other one.",
  },
  {
    q: "How do you win?",
    a: "Everyone has health, called Mettle. You start with about 20. Get theirs to 0 before they do it to you. That's the only way to win.",
  },
  {
    q: "Why is it fun?",
    a: "Every card you hold is an attack, a block and the money to pay for both. You never have enough. Neither do they, and you can both see it.",
  },
] as const;

/** The game in four numbers. */
export const FACTS = [
  { value: "7", label: "heroes, each with an engine" },
  { value: "6", label: "elements" },
  { value: "134", label: "different cards" },
  { value: "20", label: "cards in a first deck" },
] as const;

/** The opening hand, left to right. `card` is the file name in assets/game/cards. */
export const HAND = [
  { card: "magnetar-drop", alt: "Magnetar Drop, a Plasma grab" },
  {
    card: "iron-strike",
    alt: "Iron Strike, an Earth attack with 7 ATK and 3 DEF",
  },
  {
    card: "tether-hook",
    alt: "Tether Hook, a Water attack with 7 ATK and 3 DEF",
  },
  {
    card: "crimson-cleave",
    alt: "Crimson Cleave, a Fire attack with 9 ATK and 4 DEF",
  },
  {
    card: "gale-strike",
    alt: "Gale Strike, an Air attack with 7 ATK and 3 DEF",
  },
  { card: "null-bolt", alt: "Null Bolt, a Void attack with 6 ATK and 1 DEF" },
  { card: "swoop", alt: "Swoop, an Air attack with 5 ATK and 2 DEF" },
] as const;

/** One card, used three ways. `id` picks the scene the table plays out. */
export const JOBS = [
  {
    id: "attack",
    name: "Swing with it",
    text: "Gale Strike hits for 7. Playing it costs two more Air cards from your hand, so a big swing leaves you holding less.",
  },
  {
    id: "pay",
    name: "Pay with it",
    text: "Pitch it and it covers one Air. It doesn't leave the table. It waits face up in your Memory, and three cards there buy a second attack or a super.",
  },
  {
    id: "block",
    name: "Block with it",
    text: "Hold it back and it stops 3. Against a swing of 8, five still get through, unless you give up another card.",
  },
] as const;

/** Each element is a way to win. `id` is the file name in assets/game/elements. */
export const ELEMENTS = [
  { id: "fire", name: "Fire", text: "Ends it fast." },
  { id: "earth", name: "Earth", text: "Never runs out." },
  { id: "air", name: "Air", text: "Makes your guard pointless." },
  { id: "water", name: "Water", text: "Always has an answer." },
  { id: "void", name: "Void", text: "Leaves you nothing." },
  { id: "plasma", name: "Plasma", text: "Decides what's allowed to happen." },
] as const;

export type ElementId = (typeof ELEMENTS)[number]["id"];

/**
 * The roster. `id` is the emblem's file name in assets/game/heroes, and the
 * clip's in public/media/heroes. `clip` says what happens in it.
 */
export const HEROES = [
  {
    id: "arielle-salt",
    name: "Arielle Salt",
    elements: ["air", "earth"],
    style: "Rushdown",
    stars: 3,
    text: "Burns gas to attack, stand and attack again, until the tank runs dry.",
    line: "Strike, Anchor, Strike.",
    clip: "Gale Force makes Anchor free. Arielle stands, attacks from the wall, stands again and swings Cyclone Cut.",
    rival: "Art Tillery",
  },
  {
    id: "drew-blood",
    name: "Drew Blood",
    elements: ["fire", "void"],
    style: "Midrange",
    stars: 2,
    text: "Hits harder with every card in Memory. Too many, and the rage starts costing health.",
    line: "A cheap attack, Shadowstep, then swing a sword.",
    clip: "Two Shadowsteps push Drew to four cards in Memory. That's Blood Rage, and Remnant Edge hits for 10.",
    rival: "Anne Kerr",
  },
  {
    id: "anne-kerr",
    name: "Anne Kerr",
    elements: ["air", "water"],
    style: "Midrange",
    stars: 2,
    text: "Throws a hook, ties both fighters together, and makes every follow-up cheaper.",
    line: "Hook Throw, attack, then go again for less.",
    clip: "Hook Throw tethers Drew Blood, so the Chain Link costs 1 less. Anne attacks twice, then adds Sanzu Crossing.",
    rival: "Drew Blood",
  },
  {
    id: "art-tillery",
    name: "Art Tillery",
    elements: ["fire", "air"],
    style: "Zoner",
    stars: 2,
    text: "Sticks bombs to your side of the table. Land a hit and you can pass one back.",
    line: "Set a bomb, attack next turn, plant it when you connect.",
    clip: "Firestorm throws two bombs and sets them off. An attack lands, plants a third, and Short Fuse blows that one too.",
    rival: "Arielle Salt",
  },
  {
    id: "brie-auche",
    name: "Brie Auche",
    elements: ["earth", "fire"],
    style: "Midrange",
    stars: 3,
    text: "Bakes minions that fight, go stale, and rise again.",
    line: "Block with a minion, raise it next turn, then Strike.",
    clip: "Fresh Batch lets Brie Rise three times in one turn. Each minion gets up and attacks at once.",
    rival: "Paul Ariety",
  },
  {
    id: "paul-ariety",
    name: "Paul Ariety",
    elements: ["water", "plasma"],
    style: "Grappler",
    stars: 2,
    text: "Magnetizes you, then grabs when you have nothing left to answer with.",
    line: "Strike, Magnetize, then Grab next turn.",
    clip: "Brie Auche is already magnetized, so Tidal Breaker grabs for 12 instead of 6. Then the magnet goes back on.",
    rival: "Brie Auche",
  },
  {
    id: "cass-cade",
    name: "Cass Cade",
    elements: ["void", "plasma"],
    style: "Zoner",
    stars: 3,
    text: "Loads the wall with orbs, then spends them all in one long string.",
    line: "Set an orb every turn. Attack with it on the next.",
    clip: "Cass attacks out of the wall, teleports back to standing, and uses Rewrite to reload the wall mid-string.",
    rival: "Paul Ariety",
  },
] as const;

/** The project's history. `cut` lists ideas from that stage that didn't last. */
export const ERAS = [
  {
    date: "January 2024",
    version: "Notes",
    title: "First notes",
    text: "A design document for a card game that borrows from fighting games: a dial, frames, a meter and chains.",
    cut: ["The dial"],
  },
  {
    date: "May 2024",
    version: "Rules a.1",
    title: "The first rulebook",
    text: "Twelve pages, written after the first playtest. The cards you pay with fill a meter that pays for later moves. That idea is still in the game.",
    cut: ["Three hitboxes", "The clock"],
  },
  {
    date: "April 2026",
    version: "v4",
    title: "Two decks",
    text: "One deck of moves, and one of memories that sit on the table and power them. Every card's stats start coming out of a fixed budget.",
    cut: ["The second deck", "The advantage gauge"],
  },
  {
    date: "June 2026",
    version: "v8",
    title: "Three decks and a race",
    text: "Players fight over a shared arena for victory points. Element and playstyle become separate choices, and they still are.",
    cut: ["Victory points", "The resource deck"],
  },
  {
    date: "August 2026",
    version: "v9",
    title: "The race is off",
    text: "Points go, and it's about the fight again. A turn runs on a budget of speed, and whatever you don't spend pays for your defence.",
    cut: ["Speed", "Poise"],
  },
  {
    date: "September 2026",
    version: "v17",
    title: "Cards become the only currency",
    text: "Pay for a move with cards from your hand, and those cards build your Memory. Spending and saving turn into one act.",
    cut: ["A limit on Memory"],
  },
  {
    date: "October 2026",
    version: "v18",
    title: "The bots sit down",
    text: "The first simulated duels. Every one ran out of cards before anybody won. Three bots take shape: Timmy, Johnny and Spike.",
    cut: ["Attack tiers"],
  },
  {
    date: "October 2026",
    version: "v19",
    title: "Strip it back",
    text: "The game felt bloated, so I cut it down to the least it could be and built up again from there.",
    cut: ["The set-card wall"],
  },
  {
    date: "November 2026",
    version: "v20 to v23",
    title: "Six elements",
    text: "Elements come back, then a sixth joins them: Plasma. Each one gets its own way to win.",
    cut: ["The wall break"],
  },
  {
    date: "December 2026",
    version: "v24.3",
    title: "Back to the table",
    text: "I played it by hand, and it showed. Memory never built up, and some cards did nothing until the right moment. New rule: every card does something.",
    cut: ["Top-card-only Memory"],
  },
  {
    date: "December 2026",
    version: "v24.13",
    title: "Seven heroes",
    text: "Heroes return, each with an engine. They all face the same test: ignoring the engine must never win more.",
    cut: ["Parry cards"],
  },
  {
    date: "Today",
    version: "Print and play",
    title: "Ready for your table",
    text: "Seven decks to print and cut at home. A web app teaches the rules and has three bots for when nobody's around.",
    cut: [],
  },
] as const;

/** Why it belongs on a table. */
export const TABLE = [
  {
    title: "You both watch it build",
    text: "Every card you pay with lands face up in front of you. The big turn is coming, and everyone at the table can see it.",
  },
  {
    title: "The wall is a bluff",
    text: "You put cards in it face down. The only way to know what's there is to read the person who set them.",
  },
  {
    title: "The pieces are real",
    text: "Art's bombs sit on top of your cards. Anne's tether is a coin on your hero. You pick them up, move them and hand them back.",
  },
] as const;

/** Questions from the first game. Rules answers match the printed rules page. */
export const ASKED = [
  {
    q: "Do I need to be good at fighting games?",
    a: "No. The ideas carry over but the reflexes don't. If you can take 3 away from 7, you're ready.",
  },
  {
    q: "How much do I have to remember?",
    a: "Attack, block, and spend 3 Memory to go again. The rest is printed on the cards, and every deck comes with the rules on one page.",
  },
  {
    q: "Can I block only part of a hit?",
    a: "Yes. Block with as many cards as you like and add up the blue numbers. What's left gets through. Some attacks do something extra if any damage lands, and some limit how many cards can block. They'll say so.",
  },
  {
    q: "What's the wall?",
    a: "Somewhere to put a card you'll want later. At the end of your turn you can set one face down. You can play it from there, but it can't block or pay for anything.",
  },
  {
    q: "What if I run out of cards?",
    a: "Shuffle your graveyard into a new deck and keep going.",
  },
  {
    q: "Who should I play first?",
    a: "Whoever looks fun. Then give your friend that hero's closest match, which is named on the hero's page.",
  },
] as const;

/** For whoever is running someone else's first game. */
export const TEACHING = [
  "Set the table before they sit down, and let them pick things up while you talk.",
  "Say how to win before you explain anything else.",
  "Play a round or two with both hands face up. Then shuffle and start properly.",
  "Use their name and their cards in every example.",
  "Don't try to win. If they win the first one, there'll be a second.",
] as const;

/** From a printer to a first game. */
export const PRINT_STEPS = [
  {
    title: "Pick two heroes",
    text: "One each. Every deck names its closest match, which makes the best first game. Start with Memento, the 20-card format.",
  },
  {
    title: "Print at 100%",
    text: "US Letter, single sided. Each PDF starts with how your hero plays and the rules on one page. Print the cards once for Memento, twice for Instinct, or three times for Nostalgia.",
  },
  {
    title: "Cut and sleeve",
    text: "Cut on the grey lines. Put an old playing card behind each one in the sleeve and it shuffles like a real deck.",
  },
  {
    title: "Find a few counters",
    text: "Coins, beads or dice. Page one tells you what your hero needs, and something to track health.",
  },
] as const;

/** What the game taught the studio. */
export const LESSONS = [
  {
    title: "Cut it, don't patch it.",
    text: "When a rule caused trouble, I took it out instead of adding another rule to hold it up. Pages work the same way.",
  },
  {
    title: "Put it on the table.",
    text: "Good decisions come from what everyone can see. The game has no hidden maths, and a project with me has no hidden steps.",
  },
  {
    title: "Everything does something.",
    text: "A card that sits there waiting for its moment gets rewritten. So does a section nobody needs.",
  },
] as const;
