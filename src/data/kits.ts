/**
 * How each hero's kit works, for the pages under /heroes/.
 *
 * Rules, keyword meanings and card faces come from the game's data, so only
 * the explaining is written here. Rules v26-1: when cards.json changes, read
 * this against it.
 */
import type { HEROES } from "@/data/game.ts";

type HeroId = (typeof HEROES)[number]["id"];

export interface Kit {
  /** The engine in three moves. */
  loop: { title: string; text: string }[];
  /** What happens in the hero's clip, and when, in seconds. */
  beats: { at: number; title: string; text: string }[];
  /** The hero's own words. `rule` lists powers by name, or "passive". */
  rules: { name: string; rule: string[]; text: string }[];
  /** The keywords that matter most, in that order. `show` is the card pictured. */
  words: { word: string; show: string; text: string }[];
  /** For whoever is sitting across from them. */
  against: string;
}

export const KITS: Record<HeroId, Kit> = {
  "drew-blood": {
    loop: [
      {
        title: "Fill",
        text: "Attack with something cheap. The card you pay with lands in your Memory, and at 3 cards your bigger attacks get 1 more ATK.",
      },
      {
        title: "Step",
        text: "If that attack had no Recovery, Shadowstep. You stand up and swing again, and it doesn't cost you any Memory.",
      },
      {
        title: "Cash in",
        text: "A fourth card starts Blood Rage, and that's what Remnant Edge has been waiting for. Swing for 10 and the Memory empties itself.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Rushing Fang",
        text: "4 ATK, and Anne spends two cards to stop all of it.",
      },
      {
        at: 4.4,
        title: "Shadowstep",
        text: "It never had to land. The attack is over, so Drew stands.",
      },
      {
        at: 5.7,
        title: "Hunger",
        text: "Two cards go from hand to Memory. That makes 4, and Blood Rage.",
      },
      {
        at: 8.5,
        title: "Remnant Edge",
        text: "10 ATK into one blocker. 7 gets through.",
      },
      {
        at: 13.6,
        title: "Fade Strike",
        text: "One card stayed in Memory, and it buys a Chain Link. 5 more, and Anne is at 2.",
      },
    ],
    rules: [
      {
        name: "Blood",
        rule: ["passive"],
        text: "Your Memory is a weapon as well as a wallet. At 3 cards you hit harder. At 4 you start paying 2 Mettle a turn for it, so get in, hit hard and get out.",
      },
      {
        name: "Shadowstep",
        rule: ["Shadowstep"],
        text: "A second attack for free, once a turn. It only follows cards without Recovery, so the light attack always comes first.",
      },
      {
        name: "Remnant Edge",
        rule: ["Remnant Edge"],
        text: "The finisher. It costs 2 Memory and only works during Blood Rage. At most two cards from hand can block it, and it leaves you with 1 in Memory, so the rage ends too.",
      },
    ],
    words: [
      {
        word: "Bank",
        show: "ashen-edge",
        text: "How the meter fills without your hand emptying. Land Ashen Edge and two cards come off your deck into Memory.",
      },
      {
        word: "Follow-up",
        show: "frenzied-slash",
        text: "If you've already attacked this turn, every hit of Frenzied Slash gets 2 more ATK. It also Banks for each one that lands. Shadowstep into it.",
      },
      {
        word: "Multi-hit",
        show: "frenzied-slash",
        text: "Three small hits, and each blocking card only stops one of them. It's hard to block cheaply.",
      },
      {
        word: "Guard Crush",
        show: "crimson-cleave",
        text: "Crimson Cleave lets two cards block and Lingering Cut only one. Big numbers get through when they can't stack cards.",
      },
      {
        word: "Null",
        show: "hollow-fang",
        text: "Land Hollow Fang and a card in their Memory is gone. Their next Chain Link may go with it.",
      },
      {
        word: "From Memory",
        show: "heavy-slash",
        text: "Some cards still work after you've paid with them. Use Heavy Slash out of your Memory and the next attack gets 2 more ATK. It also takes you down a card, if the rage is close.",
      },
      {
        word: "Grab",
        show: "bite",
        text: "Bite only works if they have 1 card or fewer in the wall. When it does, it heals you and makes the rest of the turn cheaper.",
      },
      {
        word: "Perfect Guard",
        show: "nightfall-guard",
        text: "Stop an attack completely and your guard pays you back: 1 damage, a Null or a card for your own Memory.",
      },
    ],
    against:
      "Watch Drew's Memory. At 3 the swords get sharper, and at 4 Remnant Edge is ready, so hold back two blockers and a Defence Reaction. Null takes cards out of there and spoils the count. If the Blood Rage does start and you live through it, every turn it lasts costs Drew 2.",
  },
  "anne-kerr": {
    loop: [
      {
        title: "Tether",
        text: "Start with Hook Throw. Pitch one Air or Water card, and the two of you are tied together until your next turn.",
      },
      {
        title: "Chain",
        text: "Attack, then Chain Link. It usually costs 1 Memory, and while you're tethered it costs nothing. They get the discount too, so make your turn the bigger one.",
      },
      {
        title: "Tighten",
        text: "Half your deck gets better on a tethered fighter. Cloud Splitter hits for 13, and Sanzu Crossing hits five times instead of three.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Hook Throw",
        text: "One Air card pitched, and the tether goes on Drew.",
      },
      {
        at: 2.6,
        title: "Ankle Cutter",
        text: "8 ATK, and on a tethered fighter only one card can block it. 5 gets through.",
      },
      {
        at: 6.6,
        title: "Cloud Splitter",
        text: "The Chain Link is free. 11 ATK, plus 2 for the tether, into two blockers. 7 lands.",
      },
      {
        at: 10.5,
        title: "Sanzu Crossing",
        text: "2 Memory. 1 damage, five times, and Drew has no hand left. 20 down to 3 in one turn.",
      },
    ],
    rules: [
      {
        name: "Hook Throw",
        rule: ["Hook Throw"],
        text: "One small payment opens the whole kit. Throw it before you swing, so every Chain Link that turn is free.",
      },
      {
        name: "Tether",
        rule: ["passive"],
        text: "It ties you both. They get the same discount on their turn, which is the risk you take for using it on yours.",
      },
      {
        name: "Sanzu Crossing",
        rule: ["Sanzu Crossing"],
        text: "2 Memory, and you choose when. On your turn it's an attack. On theirs it's a Reaction they can't block. Save it for the last few points.",
      },
    ],
    words: [
      {
        word: "Tethered",
        show: "cloud-splitter",
        text: "This is the payoff. Cloud Splitter goes from 11 ATK to 13, Ankle Cutter lets only one card block, and Thorn Catch stops an attack outright.",
      },
      {
        word: "Tether",
        show: "tether-hook",
        text: "More ways to get the hook in. Tether Hook only has to connect, Claw Hook has to land, and Cloud Splitter can do it from your Memory.",
      },
      {
        word: "Undertow",
        show: "iron-fan",
        text: "A hit puts your deck's top card into your Memory. If they block it all, the card goes into theirs, so pick your moment.",
      },
      {
        word: "Skim",
        show: "iron-fan",
        text: "A Chain Link into Iron Fan costs 1 less. That makes it free, tether or no tether.",
      },
      {
        word: "Tatami",
        show: "tatami-screen",
        text: "Tatami Flip and Tatami Screen stay face up in your wall once they've resolved. From there each can help block one more attack, stopping up to two hits.",
      },
      {
        word: "Swap",
        show: "ripple-strike",
        text: "Trade a card in hand for one in Memory. Pay with something good now, then take it back.",
      },
      {
        word: "Guard Crush",
        show: "long-sweep",
        text: "When Long Sweep hits, only one card can block your next attack.",
      },
      {
        word: "Perfect Guard",
        show: "sidestep",
        text: "Stop the whole attack with Sidestep and you draw a card.",
      },
    ],
    against:
      "The tether has two ends. Your Chain Links are 1 cheaper as well, so save your big turn for when you're tied together. Keep a few points of Mettle spare, because Sanzu Crossing can hit for 5 on your own turn. And block small hits fully when you can. A lot of what Anne does only happens if something lands.",
  },
  "art-tillery": {
    loop: [
      {
        title: "Throw",
        text: "Throw a bomb on your turn like any other card. It lands in front of their wall with a fuse on it, face up, where they can see it.",
      },
      {
        title: "Swing",
        text: "Then Chain Link and attack. If it connects, blocked or not, you can plant another bomb from your own wall for free.",
      },
      {
        title: "Boom",
        text: "Each fuse loses a counter at the start of your turn. At 0 the bomb goes off as an attack, and they need cards to block it. That's when you swing again.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Firestorm",
        text: "2 Memory. Powder Keg and Firecracker are thrown for free, and both go off.",
      },
      {
        at: 2.2,
        title: "Powder Keg",
        text: "11 ATK. Arielle spends two cards, and 5 still gets through.",
      },
      {
        at: 5.6,
        title: "Firecracker",
        text: "5 ATK into one blocker for 2. It connected, so Art draws a card.",
      },
      {
        at: 8.8,
        title: "Blast Radius",
        text: "8 ATK, plus 2 because a bomb went off this turn. 7 gets through.",
      },
      {
        at: 12.4,
        title: "Plant",
        text: "The attack connected, so Sticky Bomb crosses the table for free.",
      },
      {
        at: 13.7,
        title: "Short Fuse",
        text: "1 Memory takes off the last counter, and it goes off right away. Arielle is down from 24 to 5.",
      },
    ],
    rules: [
      {
        name: "Bombs",
        rule: ["passive"],
        text: "An attack on a timer. Everyone can see it coming, so they hold cards back to block it, and those are cards they aren't hitting you with. If they hit you, one can come back.",
      },
      {
        name: "Short Fuse",
        rule: ["Short Fuse"],
        text: "1 Memory, once a turn, and the timing is yours. Set a bomb off after they've used their blockers on something else.",
      },
      {
        name: "Firestorm",
        rule: ["Firestorm"],
        text: "2 Memory. Two bombs from hand for free, then every bomb you have over there goes off in the same turn.",
      },
      {
        name: "Eye of the Storm",
        rule: ["Eye of the Storm"],
        text: "Your way out, also for 2 Memory. Take 4 off an attack and send a bomb back the other way.",
      },
    ],
    words: [
      {
        word: "Bomb",
        show: "powder-keg",
        text: "Powder Keg is the big one: 11 ATK, with a fuse of 2. The rest go off after 1. Sticky Bomb can't be passed back.",
      },
      {
        word: "Guard Crush",
        show: "pinwheel",
        text: "Pinwheel lets one card block it, even as a bomb. Storm Front lets two. Both are best once something else has eaten their hand.",
      },
      {
        word: "Multi-hit",
        show: "cluster-bomb",
        text: "Cluster Bomb hits three times, and each hit that lands takes a counter off your other bombs. One goes off, then they all do.",
      },
      {
        word: "On connect",
        show: "smoke-bomb",
        text: "Connecting is all Art needs. Smoke Bomb shuts their wall for the turn, even if they block it. Any attack that connects can plant a bomb.",
      },
      {
        word: "Burn",
        show: "cinder-kick",
        text: "Cinder Kick gets 3 more ATK if you give up a card in your own Memory. Meter for damage.",
      },
      {
        word: "Static",
        show: "pilot-light",
        text: "Pay with Pilot Light and leave it in your Memory. While it's there, Short Fuse is free.",
      },
      {
        word: "Perfect Guard",
        show: "backdraft",
        text: "Stop an attack completely with Backdraft and you plant a bomb. Updraft takes a counter off one instead.",
      },
    ],
    against:
      "Hit Art. When your attack lands you can hand a live bomb back, unless it's Sticky Bomb. Count the fuses out loud at the start of each turn, and keep a card or two for the one that's about to go off.",
  },
  "arielle-salt": {
    loop: [
      {
        title: "Load the wall",
        text: "Your wall is fuel. It holds four cards, and the more of them there are, the longer your turn can run.",
      },
      {
        title: "Burn it",
        text: "Attack, then Latch: one wall card goes under your deck, and you stand up and attack again. No Memory spent.",
      },
      {
        title: "Refuel",
        text: "When the wall is low, set up to two cards from hand into it. Your blade comes back with them.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Swoop",
        text: "4 ATK, plus 1 for the blade. One blocker, so 2 gets through and the next attack gets 3 more.",
      },
      {
        at: 4.2,
        title: "Latch",
        text: "One card out of the wall, and Arielle stands.",
      },
      {
        at: 5.7,
        title: "Gale Strike",
        text: "4, plus 3 for the hit, plus 3 from Swoop, plus the blade. That's 11, and 8 lands.",
      },
      {
        at: 9,
        title: "Latch again",
        text: "Another wall card. Still no Memory spent.",
      },
      {
        at: 10.5,
        title: "Cyclone Cut",
        text: "2 Memory. The last two wall cards go into it for 11 ATK, and 5 gets through two blockers.",
      },
    ],
    rules: [
      {
        name: "Blade",
        rule: ["passive"],
        text: "1 more ATK on every attack, until one of them is fully blocked. Then you have to go and get it back.",
      },
      {
        name: "Latch",
        rule: ["Latch"],
        text: "Going again normally costs Memory. For you it's one wall card. Count your wall and you know how many attacks you have left.",
      },
      {
        name: "Swap Blades and Refuel",
        rule: ["Swap Blades", "Refuel"],
        text: "Two ways to get the blade back. One spends a wall card, and the other puts two in. Refuel uses your action, so it's usually how a turn ends.",
      },
      {
        name: "Cyclone Cut",
        rule: ["Cyclone Cut"],
        text: "Empty the wall into one swing: 4 ATK, plus 3 for every card you burn, and at most two cards from hand can block it.",
      },
      {
        name: "Gale Force",
        rule: ["Gale Force"],
        text: "One turn of free Latches for 2 Memory. You keep going for as long as you can pay for the attacks.",
      },
    ],
    words: [
      {
        word: "Opening",
        show: "gale-strike",
        text: "Gale Strike goes from 4 ATK to 7 if one of your attacks already dealt damage this turn. Land a light one first.",
      },
      {
        word: "On hit",
        show: "swoop",
        text: "Swoop is that light one. If it gets through, your next attack hits for 3 more.",
      },
      {
        word: "On connect",
        show: "flyby",
        text: "Flyby puts a card from hand into your wall, even if they block it. That's another Latch.",
      },
      {
        word: "Guard Crush",
        show: "spiral-rend",
        text: "Plunge lets one card block and Spiral Rend two, so they can't throw their whole hand at it.",
      },
      {
        word: "Multi-hit",
        show: "whirl-cut",
        text: "Whirl Cut hits three times, or four if it's your third attack of the turn.",
      },
      {
        word: "Bank",
        show: "plunge",
        text: "Land Plunge and two cards go into your Memory. That's a super paid for.",
      },
      {
        word: "Perfect Guard",
        show: "ground-brace",
        text: "Stop the whole attack with Ground Brace and a card from hand goes into your wall, so good defence refuels you. Barrel Roll powers up your next turn.",
      },
    ],
    against:
      "Count the wall. That's how many times Arielle can stand. Block one attack completely and the blade comes off, which beats taking a little off all three. And hold a card back, because the last attack is often the big one.",
  },
  "brie-auche": {
    loop: [
      {
        title: "Prep",
        text: "Get minions into your graveyard. Block with them, or Prep them there straight from your hand.",
      },
      {
        title: "Rise",
        text: "Once a turn, 1 Memory brings a minion back from the graveyard into your wall. It gets up swinging, and that attack is free.",
      },
      {
        title: "Send them in",
        text: "A minion that's already standing can attack for 1 Memory, and it doesn't use your action. They get staler every turn, so use them while they're fresh.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Fresh Batch",
        text: "2 Memory for two extra Rises this turn, both free.",
      },
      {
        at: 2.2,
        title: "Crown Loaf",
        text: "The first Rise. It's blocked, but while it's here the others get 2 more ATK.",
      },
      {
        at: 6.1,
        title: "Hot Cross Bun",
        text: "6 ATK, and only one card can block it. 3 gets through.",
      },
      {
        at: 9.7,
        title: "Rye Roll",
        text: "The third Rise. Nothing in front of it, so 4 lands, and Brie gets 1 Mettle back.",
      },
      {
        at: 13.1,
        title: "Hearth Strike",
        text: "Brie still has an action. 5 ATK into one blocker, and Paul is down from 22 to 13.",
      },
    ],
    rules: [
      {
        name: "Minions",
        rule: ["passive"],
        text: "They live in your wall and fight for you. Your rival can attack them, and every hit aimed at a loaf is one that isn't aimed at you.",
      },
      {
        name: "Send a minion",
        rule: ["Send a minion"],
        text: "1 Memory each, and every minion attack puts your deck's top card back into Memory, so one pays for the next. Your own attack is still there afterwards.",
      },
      {
        name: "Rise",
        rule: ["Rise"],
        text: "Dying is part of the plan. A minion you blocked with last turn comes back swinging on this one, for 1 Memory.",
      },
      {
        name: "Fresh Batch",
        rule: ["Fresh Batch"],
        text: "Two more Rises in the same turn, and those are free. Fill the graveyard first, or there's nothing to bake.",
      },
      {
        name: "Peace Offering",
        rule: ["Peace Offering"],
        text: "Give up a minion to take 4 off an attack. It lands in the graveyard, which is where Rise wants it.",
      },
    ],
    words: [
      {
        word: "Minion",
        show: "crown-loaf",
        text: "Five kinds of bread, each with a job. Crown Loaf makes the others hit harder, and Mother Dough makes Rise free.",
      },
      {
        word: "Prep",
        show: "knead",
        text: "Put a card from your hand into the graveyard, ready to Rise. Knead and Sift do it on your turn, Oven Mitt on theirs.",
      },
      {
        word: "Rise",
        show: "preheat",
        text: "Preheat gives you one more Rise this turn, and so does landing Baker's Dozen.",
      },
      {
        word: "On hit",
        show: "twice-baked",
        text: "Land Twice Baked and every minion you have stands up again.",
      },
      {
        word: "Momentum",
        show: "hearth-strike",
        text: "Hearth Strike goes from 5 ATK to 7 while they have less Mettle than you. It keeps you in front.",
      },
      {
        word: "Guard Crush",
        show: "hot-cross-bun",
        text: "Only one card can block Hot Cross Bun, and only two can block Baker's Dozen.",
      },
      {
        word: "Static",
        show: "yeast",
        text: "Leave Yeast in your Memory and one minion a turn doesn't go stale.",
      },
      {
        word: "Perfect Guard",
        show: "hard-crust",
        text: "Stop the whole attack with Hard Crust and a minion comes back from your graveyard to your hand. Oven Mitt sends one the other way.",
      },
    ],
    against:
      "Hit the minions. Left alone they come at you every turn, and Crown Loaf makes all of them worse. They go stale by themselves, so you rarely have to finish the job. Watch the graveyard too, because that's where the next ones are coming from.",
  },
  "paul-ariety": {
    loop: [
      {
        title: "Strike",
        text: "Attack to make them block. When they do it with a card from hand, a lot of your attacks Reel a card out of their wall.",
      },
      {
        title: "Empty the wall",
        text: "A Grab only works if their wall is small enough. Every card you pull out, and every Step In, gets you closer.",
      },
      {
        title: "Grab",
        text: "Then grab them. It can't be blocked, and it can't be countered.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Breaker Lariat",
        text: "5 ATK into one blocker for 2. It connected, so Brie's wall counts 1 smaller.",
      },
      {
        at: 4.2,
        title: "Maglev Step",
        text: "1 smaller again. Brie has two cards in the wall, and for Paul that's none.",
      },
      {
        at: 5.5,
        title: "Deluge Drop",
        text: "Grab 0, and the wall counts as empty. 6 damage, and a card comes out of it.",
      },
      {
        at: 7.8,
        title: "Tidal Breaker",
        text: "2 Memory. Another Grab, for 5.",
      },
      {
        at: 10,
        title: "Magnetize",
        text: "The turn ends with 1 more damage, and the wall counts smaller for the next one.",
      },
    ],
    rules: [
      {
        name: "Magnetize",
        rule: ["passive"],
        text: "It happens as your turn ends, for 1 Memory. A point of damage now, and an easier Grab next turn.",
      },
      {
        name: "Tidal Breaker",
        rule: ["Tidal Breaker"],
        text: "A Grab you don't need a card for, for 2 Memory. Their wall has to count as empty, so do the pulling first.",
      },
    ],
    words: [
      {
        word: "Grab",
        show: "deluge-drop",
        text: "The number is how many cards they can have in the wall before it fails. Coil Slam allows 1. Deluge Drop allows none, and deals 6.",
      },
      {
        word: "Reel",
        show: "maelstrom-suplex",
        text: "A card comes out of their wall and into their hand. They get something to block with, and you get something to grab.",
      },
      {
        word: "Step In",
        show: "maglev-step",
        text: "For the rest of the turn their wall counts 1 card smaller. Maglev Step costs nothing.",
      },
      {
        word: "On block",
        show: "riptide-chop",
        text: "They're in trouble if they don't block, and in trouble if they do. Riptide Chop Reels a card when they block it from hand.",
      },
      {
        word: "Arc",
        show: "surge-breaker",
        text: "Counter an Action, a super or a Reaction. Breaker Lariat can do it from your Memory.",
      },
      {
        word: "Bank",
        show: "charge-cycle",
        text: "Charge Cycle costs nothing. It draws you a card and puts another into Memory, and that pays for Magnetize.",
      },
      {
        word: "Swap",
        show: "slack-water",
        text: "Trade cards in hand for cards in Memory. Pitch a Grab early, then Swap for it once their wall is empty.",
      },
      {
        word: "Recall",
        show: "swell",
        text: "If they block the attack you play Swell on, you take a card back out of Memory.",
      },
      {
        word: "Guard Crush",
        show: "polar-palm",
        text: "Only one card can block Polar Palm. If it comes from their hand, you Reel.",
      },
      {
        word: "Flowing",
        show: "tidewall",
        text: "A reward for holding 3 or more cards. Tidewall stops 6 instead of 4.",
      },
      {
        word: "Perfect Guard",
        show: "faraday-guard",
        text: "Stop the whole attack with Faraday Guard and the attacker can't stand again that turn.",
      },
    ],
    against:
      "Keep your wall full. A Grab that finds too many cards there does nothing, so setting a card every turn is your best defence. Paul pulls them out when you block from hand, which means letting a small hit through is sometimes the safer choice.",
  },
  "cass-cade": {
    loop: [
      {
        title: "Load",
        text: "Put an orb in your wall at the end of every turn. It won't look like much. The more you load, the longer the string.",
      },
      {
        title: "Charge",
        text: "Pay with your ◆ Static cards and leave them in your Memory. While they're there they keep working: free Chain Links, extra cards, more damage.",
      },
      {
        title: "Let go",
        text: "Attack from the wall. Orbs hit harder from there, bring another card with them, and stand you back up when they land.",
      },
    ],
    beats: [
      {
        at: 0.9,
        title: "Charged Orb",
        text: "5 ATK, plus 3 because it came from the wall. 5 gets through, so Cass stands.",
      },
      {
        at: 4.4,
        title: "Place",
        text: "It connected too, so Singularity goes from hand into the wall.",
      },
      {
        at: 5.9,
        title: "Ion Probe",
        text: "7 ATK for 4 damage. Cass draws a card and stands again.",
      },
      {
        at: 10.9,
        title: "Null Bolt",
        text: "7 more ATK, and a card in Paul's Memory is destroyed. 4 gets through.",
      },
      {
        at: 18.6,
        title: "Singularity",
        text: "10 ATK, and Paul has nothing left to block with. That's the duel.",
      },
    ],
    rules: [
      {
        name: "Blackout",
        rule: ["passive"],
        text: "Your one weak spot. End a turn with nothing in Memory and every attack against you gets 3 more ATK, so keep a card back.",
      },
      {
        name: "Case Swap",
        rule: ["Case Swap"],
        text: "Don't like what's loaded? Once a turn, trade a wall card for the next Void or Plasma card in your deck. It lands face up, so you both see it.",
      },
      {
        name: "Recharge",
        rule: ["Recharge"],
        text: "The way out of a Blackout. It costs 4 Mettle, so it's cheaper not to need it.",
      },
      {
        name: "Deep Scan and Test Case",
        rule: ["Deep Scan", "Test Case"],
        text: "Two supers, 2 Memory each. One finds the ◆ Static card you want. The other puts two cards straight into the wall.",
      },
    ],
    words: [
      {
        word: "Sprung",
        show: "charged-orb",
        text: "The heart of the deck. Played from the wall, Charged Orb, Ion Probe and Null Bolt all get 3 more ATK, and Singularity costs 1 less.",
      },
      {
        word: "Place",
        show: "queue-up",
        text: "Each orb brings a friend. When one connects, put an attack from your hand face up into your wall, ready to go next.",
      },
      {
        word: "On hit",
        show: "ion-probe",
        text: "Hit with an orb and you stand up for free. That's how one attack becomes four.",
      },
      {
        word: "Static",
        show: "cold-storage",
        text: "Cold Storage makes every Chain Link free for as long as it stays in your Memory. Autoload draws a card each time you play one from the wall.",
      },
      {
        word: "Staff",
        show: "accelerator",
        text: "A card that stays out until your next turn. With Accelerator there, they can't use Defence Reactions against anything you fire from the wall.",
      },
      {
        word: "Null",
        show: "null-bolt",
        text: "Destroy a card in their Memory. It can cost them a Chain Link, and it sets up Barren.",
      },
      {
        word: "Barren",
        show: "dark-current",
        text: "Dark Current goes from 5 ATK to 7 if they have 3 or fewer cards in Memory.",
      },
      {
        word: "Flinch",
        show: "fade-strike",
        text: "Land Fade Strike and a card leaves their hand until the end of the turn. That's one less block for the next orb.",
      },
      {
        word: "Multi-hit",
        show: "gravity-well",
        text: "Three hits, and each blocking card only stops one. From the wall, every hit is 2 stronger.",
      },
      {
        word: "Reload",
        show: "stasis-field",
        text: "Take cards out of your wall and set new ones while you defend.",
      },
      {
        word: "Arc",
        show: "short-circuit",
        text: "Short Circuit counters an Action, a super or a Reaction from your hand, and can do it again from your Memory.",
      },
      {
        word: "Perfect Guard",
        show: "feedback",
        text: "Stop the whole attack with Feedback and it deals 2 back.",
      },
    ],
    against:
      "When the orbs come at you, block one completely. It can't stand Cass up if it does no damage, and that can end the string right there. Placed cards are face up, so read the wall before you decide what to save. Null the ◆ Static cards when you can. And if Cass ends a turn with no Memory, hit with everything.",
  },
};
