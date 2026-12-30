/**
 * Copy and facts for Muscle Memories, the focus of the home page.
 *
 * Numbers and rules match the public web app (rules v26-1). When the app's
 * card data changes, run scripts/sync-cards.mjs and scripts/render-cards.mjs,
 * then check HAND, JOBS, HEROES and FACTS against it.
 */

/** The current game: a story that teaches it, three rivals, and a friend's code. */
export const GAME_URL = "https://tempermettle.github.io/muscle-memories-web/";
/** The edition before it, with Memento, Nostalgia and the arenas. */
export const CLASSIC_URL = `${GAME_URL}classic/`;

/**
 * Where the decks are. The PDFs are the game's own, cut up by
 * scripts/split-print-and-play.py.
 */
export const PRINT_URL = "/print-and-play/";
export const printFile = (id: string) =>
  `${PRINT_URL}muscle-memories-${id}.pdf`;
/** How those decks name their edition. The same cards as the browser game. */
export const PRINT_VERSION = "v26-1e";
/** The set before it, for the formats and arenas in classic.ts. */
export const CLASSIC_PRINT_URL = `${PRINT_URL}#v24-13`;
export const classicPrintFile = (id: string) =>
  `${PRINT_URL}v24-13/muscle-memories-${id}.pdf`;

/** A hero's own page. */
export const heroPage = (id: string) => `/heroes/${id}/`;

/** What anyone sitting down wants to know first, in this order. */
export const FIRST = [
  {
    q: "Who are you?",
    a: "A fighter. There are seven to pick from, and each has their own deck and their own idea of a good fight. The other one is whoever's sitting across from you.",
  },
  {
    q: "How do you win?",
    a: "Everyone has health, and here it's called Mettle. You each start with 24. Get theirs to 0 before they get yours there.",
  },
  {
    q: "Why is it fun?",
    a: "Every card in your hand is an attack, and a block, and the money to pay for both. You'll never have enough. Neither will they, and you'll each be watching the other one count.",
  },
] as const;

/** The game in four numbers. */
export const FACTS = [
  { value: "7", label: "heroes, each with an engine" },
  { value: "6", label: "elements" },
  { value: "135", label: "different cards" },
  { value: "40", label: "cards in a deck, two of each" },
] as const;

/** The opening hand, left to right. `card` is the file name in assets/game/cards. */
export const HAND = [
  {
    card: "magnetar-drop",
    alt: "Magnetar Drop, a Plasma Grab",
  },
  {
    card: "iron-strike",
    alt: "Iron Strike, an Earth attack with 6 ATK that blocks 3",
  },
  {
    card: "tether-hook",
    alt: "Tether Hook, a Water attack with 4 ATK that blocks 3",
  },
  {
    card: "crimson-cleave",
    alt: "Crimson Cleave, a Fire attack with 10 ATK that blocks 3",
  },
  {
    card: "gale-strike",
    alt: "Gale Strike, an Air attack with 4 ATK that blocks 3",
  },
  {
    card: "null-bolt",
    alt: "Null Bolt, a Void attack with 4 ATK that blocks 3",
  },
  {
    card: "swoop",
    alt: "Swoop, an Air attack with 4 ATK that blocks 3",
  },
] as const;

/** One card, used three ways. `id` picks the scene the table plays out. */
export const JOBS = [
  {
    id: "attack",
    name: "Swing with it",
    text: "Full Weight hits for 9. Playing it costs two Earth cards from your hand, so the bigger you swing, the less you're holding when it's over.",
  },
  {
    id: "pay",
    name: "Pay with it",
    text: "Pitch it and it pays for one Earth. It doesn't leave the table. It waits face up in your Memory. Once an attack connects, one card from there buys you another, and two buy a super.",
  },
  {
    id: "block",
    name: "Block with it",
    text: "Hold on to it and it stops 3, like nearly every card in the game. If a 9 is coming, six still get through, unless you can bear to give up another card.",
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
 * clip's in public/media/heroes. `clip` says what happens in it. `rival` is the
 * closest match in the v24.13 decks.
 */
export const HEROES = [
  {
    id: "arielle-salt",
    name: "Arielle Salt",
    elements: ["air", "earth"],
    style: "Rushdown",
    stars: 2,
    text: "Spends the cards in the wall to stand up and swing again, for as long as there's wall left.",
    line: "Attack, Latch, attack again. Land the light one first.",
    clip: "Swoop lands, Latch stands Arielle up, and Gale Strike hits for 11. Another Latch, then Cyclone Cut burns the rest of the wall.",
    rival: "Art Tillery",
  },
  {
    id: "drew-blood",
    name: "Drew Blood",
    elements: ["fire", "void"],
    style: "Midrange",
    stars: 2,
    text: "Hits harder as Memory fills up. Fill it too far and the rage starts taking Mettle.",
    line: "A cheap attack, Shadowstep, then swing a sword.",
    clip: "Rushing Fang is blocked, so Drew Shadowsteps. Hunger fills the Memory, Blood Rage starts, and Remnant Edge swings for 10.",
    rival: "Anne Kerr",
  },
  {
    id: "anne-kerr",
    name: "Anne Kerr",
    elements: ["air", "water"],
    style: "Midrange",
    stars: 2,
    text: "Throws a hook, and now you're tied together. Going again gets cheaper, for both of you.",
    line: "Hook Throw, attack, then go again for free.",
    clip: "Hook Throw tethers Drew Blood, so every Chain Link is free. Two attacks land, and Sanzu Crossing hits five more times.",
    rival: "Drew Blood",
  },
  {
    id: "art-tillery",
    name: "Art Tillery",
    elements: ["fire", "air"],
    style: "Zoner",
    stars: 2,
    text: "Throws bombs in front of your wall and waits. Hit back and you can hand one over.",
    line: "Throw a bomb, keep swinging, and let it go off next turn.",
    clip: "Firestorm throws two bombs and sets them both off. Blast Radius hits, plants a third, and Short Fuse blows that one too.",
    rival: "Arielle Salt",
  },
  {
    id: "brie-auche",
    name: "Brie Auche",
    elements: ["earth", "fire"],
    style: "Midrange",
    stars: 3,
    text: "Bakes a small army. Each loaf fights, goes stale, and gets up again.",
    line: "Block with a minion, then Rise it and send it at them.",
    clip: "Fresh Batch lets Brie Rise three times in one turn. Each minion gets up and attacks at once, then Hearth Strike follows.",
    rival: "Paul Ariety",
  },
  {
    id: "paul-ariety",
    name: "Paul Ariety",
    elements: ["water", "plasma"],
    style: "Grappler",
    stars: 2,
    text: "Drags cards out of your wall, then grabs you. A Grab can't be blocked.",
    line: "Hit them, pull their wall apart, then Grab.",
    clip: "Breaker Lariat and Maglev Step make Brie's wall count for less. Deluge Drop grabs for 6, and Tidal Breaker grabs again for 5.",
    rival: "Brie Auche",
  },
  {
    id: "cass-cade",
    name: "Cass Cade",
    elements: ["void", "plasma"],
    style: "Zoner",
    stars: 3,
    text: "Loads the wall with orbs, then fires them one after another. Each one that lands puts her back on her feet.",
    line: "Set an orb at the end of every turn. Fire them from the wall.",
    clip: "Three orbs come out of the wall in a row, and each one that lands stands Cass up again. Then Singularity hits for 10.",
    rival: "Paul Ariety",
  },
] as const;

/** The project's history. `cut` lists ideas from that stage that didn't last. */
export const ERAS = [
  {
    date: "January 2024",
    version: "Notes",
    title: "First notes",
    text: "A design document for a card game that borrows from fighting games. It has a dial, frames, a meter and chains.",
    cut: ["The dial"],
  },
  {
    date: "May 2024",
    version: "Rules a.1",
    title: "The first rulebook",
    text: "Twelve pages, written after the first playtest. The cards you pay with fill a meter, and the meter pays for what comes later. That idea is still in the game.",
    cut: ["Three hitboxes", "The clock"],
  },
  {
    date: "April 2026",
    version: "v4",
    title: "Two decks",
    text: "One deck holds your moves. The other holds memories, which sit on the table and power them. Every card's stats start coming out of a fixed budget.",
    cut: ["The second deck", "The advantage gauge"],
  },
  {
    date: "June 2026",
    version: "v8",
    title: "Three decks and a race",
    text: "There's an arena in the middle now, and both players fight over it for victory points. Element and playstyle become separate choices. They still are.",
    cut: ["Victory points", "The resource deck"],
  },
  {
    date: "August 2026",
    version: "v9",
    title: "The race is off",
    text: "The points go, and it's about the fight again. A turn runs on a budget of speed, and whatever you don't spend pays for your defence.",
    cut: ["Speed", "Poise"],
  },
  {
    date: "September 2026",
    version: "v17",
    title: "Cards become the only currency",
    text: "You pay for a move with cards from your hand, and those same cards build your Memory. Spending and saving become one act.",
    cut: ["A limit on Memory"],
  },
  {
    date: "October 2026",
    version: "v18",
    title: "The bots sit down",
    text: "The first simulated duels. Every one of them ran out of cards before anybody won. Three bots take shape, and they get names: Timmy, Johnny and Spike.",
    cut: ["Attack tiers"],
  },
  {
    date: "October 2026",
    version: "v19",
    title: "Strip it back",
    text: "The game felt bloated, so I cut it down to the least it could be. Then I built it up again from there.",
    cut: ["The set-card wall"],
  },
  {
    date: "November 2026",
    version: "v20 to v23",
    title: "Six elements",
    text: "The elements come back, and a sixth one comes with them: Plasma. Each gets its own way to win.",
    cut: ["The wall break"],
  },
  {
    date: "December 2026",
    version: "v24.3",
    title: "Back to the table",
    text: "I played it by hand, and it showed. Memory never built up, and some cards did nothing but wait for the right moment. New rule: every card does something.",
    cut: ["Top-card-only Memory"],
  },
  {
    date: "December 2026",
    version: "v24.13",
    title: "Seven heroes",
    text: "The heroes return, each with an engine. They all sit the same test: ignoring the engine must never win more.",
    cut: ["Parry cards", "Pokes", "Arenas"],
  },
  {
    date: "December 2026",
    version: "v25",
    title: "Cheaper play",
    text: "Every card costs one less, going again costs one Memory instead of three, and a super costs two. Turns get longer. Grabs change too: now they check how many cards are in your wall.",
    cut: ["Rattle"],
  },
  {
    date: "December 2026",
    version: "v26-0",
    title: "Back to four and three",
    text: "I rebuilt every card around the same two numbers: hit for 4, block 3. Blocking is flat now, and all seven heroes start with the same 24 Mettle.",
    cut: ["The same ATK for everybody"],
  },
  {
    date: "December 2026",
    version: "v26-1",
    title: "A 4, a 5 and a 6",
    text: "With the numbers that even, every attack asked the same question. So now they vary. Two cards stop a 4, a 5 or a 6. Block with one and you take 1, 2 or 3.",
    cut: [],
  },
  {
    date: "Today",
    version: "Online",
    title: "Drew wakes up with a belt",
    text: "The game moves to the browser with painted cards. A story in three parts teaches you to play it, three rivals are there to practise on, and a code gets you a duel with a friend. It's new, so the numbers may still move.",
    cut: [],
  },
] as const;

/** Why it belongs on a table. */
export const TABLE = [
  {
    title: "You both watch it build",
    text: "Every card you pay with lands face up in front of you. The big turn is coming. Everyone at the table can see it, and nobody says so.",
  },
  {
    title: "The wall is a bluff",
    text: "Cards go into it face down. If you want to know what they are, you'll have to read the person who put them there.",
  },
  {
    title: "The pieces are real",
    text: "Art's bombs sit in front of your wall. Anne's tether is a coin on your hero. You pick them up, you move them, and now and then you get to hand one back.",
  },
] as const;

/** Questions from the first game. Rules answers match the web app. */
export const ASKED = [
  {
    q: "Do I need to be good at fighting games?",
    a: "No. The ideas come with you, and the reflexes can stay home. If you can take 3 away from 9, you're ready.",
  },
  {
    q: "How much do I have to remember?",
    a: "Attack, block, and spend 1 Memory to go again. That's all you have to carry. The rest is printed on the cards, and the browser game will explain any of them while you play.",
  },
  {
    q: "Can I block only part of a hit?",
    a: "Yes. Block with as many cards as you like. Nearly every one stops 3, and whatever's left gets through. Some attacks do something extra if any damage lands, and some limit how many cards can block. The card will always tell you.",
  },
  {
    q: "What's the wall?",
    a: "It's where you put a card you'll want later. At the end of your turn you can set one there, face down. You can play it from the wall, but it can't block or pay for anything while it's in there. There's room for four.",
  },
  {
    q: "What if I run out of cards?",
    a: "Shuffle your graveyard into a new deck and keep going. What you've kept in Memory stays where it is.",
  },
  {
    q: "Who should I play first?",
    a: "Whoever looks like fun. The story starts you off as Drew Blood, and anyone marked 2 of 3 is a fair place to begin.",
  },
  {
    q: "Can I play a friend who isn't here?",
    a: "Yes. Pick Play a person in the browser game, and it gives you a code to send them. You both need to be there at the same time. This part's new, so be patient with it.",
  },
  {
    q: "Are the printed decks the same game?",
    a: "Yes. They're v26-1e: the same seven decks, cards and rules as the browser game. An older set, v24.13, is still there for the three formats and the arenas. The two don't mix, so make sure you've both brought the same one.",
  },
] as const;

/** For whoever is running someone else's first game. */
export const TEACHING = [
  "Set the table before they sit down. Let them pick things up while you talk.",
  "Say how to win before you explain anything else.",
  "Play a round or two with both hands face up. Then shuffle, and start for real.",
  "Use their name and their cards in every example.",
  "Don't try to win. If they win the first one, there'll be a second.",
] as const;

/** From a printer to a first game. */
export const PRINT_STEPS = [
  {
    title: "Pick two heroes",
    text: "One each. They're the same decks the browser game starts you with, so you can try a hero there before you spend the ink.",
  },
  {
    title: "Print at 100%",
    text: "US Letter, single sided. The first two pages are the rules. The other five are your hero card and all 40 cards, two of each, so once through the printer is enough.",
  },
  {
    title: "Cut and sleeve",
    text: "Cut on the grey lines. Slip an old playing card into the sleeve behind each one, and it shuffles like a real deck.",
  },
  {
    title: "Find a few counters",
    text: "Coins, beads or dice. Anne needs one for the tether, and Art wants about 8 for the bombs. You'll want something to track Mettle with, too.",
  },
] as const;

/** What the game taught the studio. */
export const LESSONS = [
  {
    title: "Cut it, don't patch it.",
    text: "When a rule caused trouble, I took it out. The other way is to add a second rule to hold up the first, and then you have two. Pages work the same way.",
  },
  {
    title: "Put it on the table.",
    text: "People decide well when they can see everything. The game has no hidden maths, and a project with me has no hidden steps.",
  },
  {
    title: "Everything does something.",
    text: "A card that sits around waiting for its moment gets rewritten. So does a section nobody needs.",
  },
] as const;
