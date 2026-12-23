/**
 * How each hero's kit works, for the pages under /heroes/.
 *
 * Rules, keyword meanings and card faces come from the game's data, so only
 * the explaining is written here. Rules v24.13: when cards.json changes, read
 * this against it.
 */
import type { HEROES } from "@/data/game.ts";

type HeroId = (typeof HEROES)[number]["id"];

export interface Kit {
  /** The engine in three moves. */
  loop: { title: string; text: string }[];
  /** What happens in the hero's clip, and when, in seconds. */
  beats: { at: number; title: string; text: string }[];
  /** The hero's own words. `rule` is how the printed rule starts. */
  rules: { name: string; rule: string[]; text: string }[];
  /** Keywords on their cards, most important first. `show` is the card pictured. */
  words: { word: string; show: string; text: string }[];
  /** For whoever is sitting across from them. */
  against: string;
}

export const KITS: Record<HeroId, Kit> = {
  "drew-blood": {
    loop: [
      {
        title: "Fill",
        text: "Open with something cheap. The cards you pay with land in your Memory, and every card there is a point of Blood.",
      },
      {
        title: "Step",
        text: "If that attack had no Recovery and it connected, Shadowstep. Your deck's top card drops into Memory and you stand up to swing again.",
      },
      {
        title: "Cash in",
        text: "At 4 Blood your swords hit for 4 more and Remnant Edge is ready. Swing, empty the Memory, and get out before the rage costs you.",
      },
    ],
    beats: [
      {
        at: 0,
        title: "Vaulting Kick",
        text: "7 ATK, because Anne has a full wall. 1 damage gets through.",
      },
      {
        at: 1.6,
        title: "Shadowstep",
        text: "The deck's top card goes into Memory and Drew stands.",
      },
      {
        at: 3.3,
        title: "Rushing Fang",
        text: "Fully blocked. It still connected, and that's all Shadowstep asks for.",
      },
      {
        at: 5.8,
        title: "Shadowstep again",
        text: "That's 4 cards in Memory. Blood Rage.",
      },
      {
        at: 7,
        title: "Remnant Edge",
        text: "10 ATK, and Anne has no cards left to block with.",
      },
    ],
    rules: [
      {
        name: "Blood",
        rule: ["Blood is"],
        text: "Your Memory is a weapon as well as a wallet. Spend it on a second attack and the next sword is weaker, so every turn you pick one.",
      },
      {
        name: "Shadowstep",
        rule: ["Shadowstep -"],
        text: "A second attack that feeds your Blood instead of spending it. It only follows cards without Recovery, so the light attack always comes first.",
      },
      {
        name: "Blood Rage",
        rule: ["Blood Rage ("],
        text: "The top of the meter has a price: 2 Mettle at the start of every turn, no Shadowstep, and nothing without Recovery. Get in, hit hard, get out.",
      },
      {
        name: "Remnant Edge",
        rule: ["Super: Remnant"],
        text: "The finisher. At most two cards can block it, and it leaves you with 1 card in Memory, so the rage ends too.",
      },
    ],
    words: [
      {
        word: "Follow-up",
        show: "frenzied-slash",
        text: "Frenzied Slash goes from 6 ATK to 8 if you already attacked this turn. Shadowstep gets you there.",
      },
      {
        word: "Guard Crush",
        show: "crimson-cleave",
        text: "Crimson Cleave lets two cards block and Lingering Cut only one. Big numbers get through when they can't stack cards.",
      },
      {
        word: "Null",
        show: "phantom-clone",
        text: "Land Phantom Clone and a card in their Memory is gone. Their meter shrinks while yours grows.",
      },
      {
        word: "Rattle",
        show: "fade-strike",
        text: "Fade Strike knocks a card out of their hand and into their wall, where it can't block. Vaulting Kick likes a full wall.",
      },
      {
        word: "Adapt",
        show: "long-slash",
        text: "Long Slash asks you to choose as you play it: more damage now, or a cheaper light attack if it hits.",
      },
      {
        word: "Perfect Guard",
        show: "clotting-guard",
        text: "Meet the attack's number and your guard pays you back: 2 damage, a Null, or a card for your own Memory.",
      },
    ],
    against:
      "Drew needs cards in Memory, so make Drew spend them or lose them. Null takes Blood away directly. Countering the light attack stops Shadowstep, because it never connected. And once the Blood Rage starts, the clock is yours: every turn it lasts costs Drew 2.",
  },

  "anne-kerr": {
    loop: [
      {
        title: "Tether",
        text: "Start with Hook Throw. Pitch one Air or Water card, and the two of you are tied together until your next turn.",
      },
      {
        title: "Chain",
        text: "Attack, then Chain Link for 2 Memory instead of 3. They get the discount too, so make your turn the bigger one.",
      },
      {
        title: "Surprise",
        text: "Finish with something they can't plan for: an attack that can't be countered, a card waiting in your wall, or three quick hits of Sanzu Crossing.",
      },
    ],
    beats: [
      {
        at: 1.7,
        title: "Hook Throw",
        text: "One card pitched. The tether goes on Drew.",
      },
      {
        at: 3,
        title: "Tether Hook",
        text: "7 ATK, straight from the wall. Fully blocked, but it connected.",
      },
      {
        at: 5.7,
        title: "Chain Link",
        text: "2 Memory instead of 3, thanks to the tether.",
      },
      {
        at: 8.6,
        title: "Gust Strike",
        text: "6 ATK into one blocker. 2 gets through.",
      },
      {
        at: 11.2,
        title: "Sanzu Crossing",
        text: "1 damage, three times. Drew goes from 14 to 9 in one turn.",
      },
    ],
    rules: [
      {
        name: "Hook Throw",
        rule: ["Hook Throw"],
        text: "One small payment opens the whole kit. Throw it before you swing, so every Chain Link that turn is cheaper.",
      },
      {
        name: "Tether",
        rule: ["Tether:"],
        text: "It ties you both. They get the same discount on their turn, which is the risk you take for using it on yours.",
      },
      {
        name: "Sanzu Crossing",
        rule: ["Super: Sanzu"],
        text: "Three separate hits that can't be blocked, played as a Reaction. Save it for the last few points.",
      },
    ],
    words: [
      {
        word: "Tethered",
        show: "full-draw",
        text: "This is the payoff. Full Draw jumps from 8 ATK to 13, Ankle Cutter lets only two cards block, and Thorn Catch hits back for 3.",
      },
      {
        word: "Claw",
        show: "claw-hook",
        text: "Claw Hook lets you pick when it hits: tether them, or give your next attack Undertow.",
      },
      {
        word: "Undertow",
        show: "iron-fan",
        text: "A hit puts your deck's top card into your Memory. If they block it all, the card goes into theirs, so pick your moment.",
      },
      {
        word: "Skim",
        show: "iron-fan",
        text: "A Chain Link into Iron Fan costs 1 less. With the tether on, that's 1 Memory instead of 3.",
      },
      {
        word: "Tatami",
        show: "tatami-flip",
        text: "Tatami Flip and Tatami Screen stay face up in your wall once they've resolved, and each can block once more.",
      },
      {
        word: "Sprung",
        show: "hidden-blade",
        text: "Set Hidden Blade in your wall and let them swing. Played from there, it deals 2 back.",
      },
      {
        word: "Poke",
        show: "sleeve-blade",
        text: "The catch on Sleeve Blade and Ankle Cutter. You can only Chain Link after them if they hit.",
      },
      {
        word: "Swap",
        show: "ripple-strike",
        text: "Trade cards in hand for cards in Memory. Pay with something good now, then take it back.",
      },
      {
        word: "Guard Crush",
        show: "long-sweep",
        text: "When Long Sweep hits, only one card can block your next attack.",
      },
      {
        word: "Perfect Guard",
        show: "sidestep",
        text: "Meet the attack's number with Sidestep and you draw a card.",
      },
    ],
    against:
      "The tether has two ends. Your Chain Links are 1 cheaper as well, so save your big turn for when you're tied together. Block the pokes completely and they end there. And treat every face-down card as a trap, because some of them are.",
  },

  "art-tillery": {
    loop: [
      {
        title: "Set",
        text: "At the end of your turn, put a bomb in your own wall. It costs nothing to leave it there.",
      },
      {
        title: "Plant",
        text: "Attack next turn. If it connects, blocked or not, the bomb crosses the table to their wall for free.",
      },
      {
        title: "Wait",
        text: "Each bomb loses a fuse counter at the start of your turn. At 0 it goes off as an attack, and they need cards to block it. That's when you swing.",
      },
    ],
    beats: [
      {
        at: 0.3,
        title: "Firestorm",
        text: "3 Memory. Powder Keg and Firecracker land in Arielle's wall for free.",
      },
      {
        at: 3.3,
        title: "Firecracker",
        text: "Goes off for 5. Arielle blocks 4 of it, and Art draws a card.",
      },
      {
        at: 4.7,
        title: "Powder Keg",
        text: "Goes off for 11. Arielle spends three cards to get it down to 2.",
      },
      {
        at: 7,
        title: "Squall Strike",
        text: "There isn't much left to block with. 4 gets through.",
      },
      {
        at: 9.4,
        title: "Plant",
        text: "The attack connected, so Sticky Bomb crosses the table for free.",
      },
      {
        at: 11.1,
        title: "Short Fuse",
        text: "1 Memory takes off the last counter, and it goes off right away.",
      },
    ],
    rules: [
      {
        name: "Bombs",
        rule: ["Bombs stick"],
        text: "An attack on a timer. Everyone can see it, so they hold cards back to block it, and those are cards they aren't hitting you with.",
      },
      {
        name: "Throw, plant, pass back",
        rule: ["Throw (an Action)"],
        text: "Throwing one costs your Action and its price. Planting one is free if you connect. And if they hit you, one can come back.",
      },
      {
        name: "Short Fuse",
        rule: ["Short Fuse"],
        text: "1 Memory makes the timing yours. Set a bomb off after they've used their blockers on something else.",
      },
      {
        name: "Firestorm",
        rule: ["Super: Firestorm"],
        text: "Two bombs from hand for free, then everything in their wall goes off in the same turn.",
      },
      {
        name: "Eye of the Storm",
        rule: ["Super: Eye"],
        text: "Your way out. Take 4 off an attack and send one of your bombs back where it belongs.",
      },
    ],
    words: [
      {
        word: "Guard Crush",
        show: "pinwheel",
        text: "Pinwheel and Downdraft let one card block, Storm Front two. Best right after a bomb has eaten their hand.",
      },
      {
        word: "Rattle",
        show: "smoke-bomb",
        text: "Smoke Bomb knocks a card out of their hand when it connects, even if they block it. One less card for the next bomb.",
      },
      {
        word: "Teleport",
        show: "downdraft",
        text: "Hit with Downdraft and you stand up for free. No Chain Link needed.",
      },
      {
        word: "Burn",
        show: "cinder-toss",
        text: "Cinder Toss gets 2 more ATK if you destroy a card in your own Memory. Meter for damage.",
      },
      {
        word: "Perfect Guard",
        show: "backdraft",
        text: "Backdraft plants a bomb when your DEF meets the attack. Updraft takes a counter off one instead.",
      },
    ],
    against:
      "Hit Art. When your attack lands you can hand a live bomb back, unless it's Sticky Bomb, and only a full block stops you. Count the fuses out loud at the start of each turn, and keep a card or two for the one that's about to go off.",
  },

  "arielle-salt": {
    loop: [
      {
        title: "Fill the tank",
        text: "Your wall is your gas tank. It holds four cards, and the more of them there are, the longer your turn can run.",
      },
      {
        title: "Burn it",
        text: "Attack, then Anchor: one wall card goes under your deck, and you stand up and attack again. No Memory spent.",
      },
      {
        title: "Refuel",
        text: "When the tank is low, put up to two cards from hand into your wall. Your blades come back with them.",
      },
    ],
    beats: [
      {
        at: 0.3,
        title: "Gale Force",
        text: "3 Memory. Anchor is free for the turn, and the blades come back.",
      },
      {
        at: 1.7,
        title: "Anchor",
        text: "Arielle stands, and no gas is spent.",
      },
      {
        at: 3.2,
        title: "Swoop",
        text: "5 ATK plus 1 for the blades, from the wall. Fully blocked, so the blades come off.",
      },
      {
        at: 5.8,
        title: "Anchor again",
        text: "A full block doesn't stop the turn.",
      },
      {
        at: 6.9,
        title: "Cyclone Cut",
        text: "A second super. Only two cards can block, and 2 damage gets through.",
      },
      {
        at: 9.5,
        title: "Stand and Refuel",
        text: "One more free Anchor, then Refuel to fill the tank for next turn.",
      },
    ],
    rules: [
      {
        name: "Gas, Vent and Anchor",
        rule: ["Gas is"],
        text: "Standing up normally costs 3 Memory. For you it's one wall card. Count your wall and you know how many attacks you have left.",
      },
      {
        name: "Blades",
        rule: ["Blades:"],
        text: "1 more ATK on every attack, until one of them is fully blocked. Then it's one gas to get them back.",
      },
      {
        name: "Refuel",
        rule: ["Action - Refuel"],
        text: "It uses your Action, so it's usually how a turn ends. With gas to spare you can still Anchor and swing again.",
      },
      {
        name: "Cyclone Cut",
        rule: ["Super: Cyclone"],
        text: "Empty the tank into one swing: 6 ATK, plus 2 for every card you vent, and at most two cards can block it.",
      },
      {
        name: "Gale Force",
        rule: ["Super: Gale"],
        text: "One turn of free Anchors. You keep going for as long as you can pay for the attacks.",
      },
    ],
    words: [
      {
        word: "Opening",
        show: "gale-strike",
        text: "Gale Strike goes from 7 ATK to 10 if one of your attacks already dealt damage this turn. Land a light one first.",
      },
      {
        word: "Guard Crush",
        show: "thermal",
        text: "Plunge lets one card block and Spiral Rend two. Thermal adds it to whatever you're already swinging.",
      },
      {
        word: "Rattle",
        show: "plunge",
        text: "When Plunge hits, a random card leaves their hand for their wall. That's one less block for your next attack.",
      },
      {
        word: "Perfect Guard",
        show: "ground-brace",
        text: "Ground Brace puts a card from your hand into your wall, so good defence refuels you. Tailspin powers up your next turn.",
      },
    ],
    against:
      "Count the wall. That's how many times Arielle can stand. Block one attack completely and the blades come off, which beats taking a little off all three. And hold a card back, because the last attack is often the big one.",
  },

  "brie-auche": {
    loop: [
      {
        title: "Prep",
        text: "Get minions into your graveyard. Block with them, or use Prep to put them there straight from your hand.",
      },
      {
        title: "Rise",
        text: "Once a turn, 1 Memory brings a minion back from the graveyard into your wall. It attacks at once, for free.",
      },
      {
        title: "Keep baking",
        text: "Every minion attack puts a card into your Memory, and that pays for the next Rise. They get staler every turn, so use them while they're fresh.",
      },
    ],
    beats: [
      {
        at: 0,
        title: "Knead",
        text: "Prep 1 puts Hot Cross Bun into the graveyard, ready to come back.",
      },
      {
        at: 3.4,
        title: "Fresh Batch",
        text: "3 Memory for three Rises this turn, all free.",
      },
      {
        at: 5.7,
        title: "Crown Loaf",
        text: "Rises and attacks. While it's here the other minions get 1 more ATK.",
      },
      {
        at: 9.4,
        title: "Hot Cross Bun",
        text: "Back from the graveyard for 4 damage. Paul has no cards left to block with.",
      },
      { at: 11.8, title: "Twist Roll", text: "The third Rise, also for 4." },
    ],
    rules: [
      {
        name: "Minions",
        rule: ["Playing a minion"],
        text: "They live in your wall and fight for you. They can't block, but attacks aimed at them are attacks that aren't aimed at you.",
      },
      {
        name: "Rise",
        rule: ["Rise -"],
        text: "Dying is part of the plan. A minion you blocked with last turn comes back swinging on this one.",
      },
      {
        name: "Leaven and Stale",
        rule: ["Leaven:"],
        text: "Each minion attack gives you a card of Memory back. Each End step costs every minion a crumb, and when the crumbs reach its DEF it's gone. Until you Rise it again.",
      },
      {
        name: "Fresh Batch",
        rule: ["Super: Fresh"],
        text: "Three Rises in one turn, all free. Fill the graveyard first, or there's nothing to bake.",
      },
      {
        name: "Peace Offering",
        rule: ["Super: Peace"],
        text: "Give up a minion to shrink an attack by its DEF. It lands in the graveyard, which is where Rise wants it.",
      },
    ],
    words: [
      {
        word: "Prep",
        show: "knead",
        text: "Put a minion from your hand into the graveyard, ready to Rise. Knead and Sift do it on your turn, Oven Mitt on theirs.",
      },
      {
        word: "Bank",
        show: "yeast",
        text: "Yeast puts your deck's top card into your Memory. That's a Rise paid for.",
      },
      {
        word: "Momentum",
        show: "hearth-strike",
        text: "Hearth Strike goes from 6 ATK to 8 while they have less Mettle than you. It keeps you in front.",
      },
      {
        word: "Guard Crush",
        show: "hot-cross-bun",
        text: "Only one card can block Hot Cross Bun, and only two can block Baker's Dozen.",
      },
      {
        word: "Teleport",
        show: "knead",
        text: "Hit with Knead and you stand up for free, so it's a good way to start a turn.",
      },
      {
        word: "Perfect Guard",
        show: "hard-crust",
        text: "Hard Crust takes a minion back from your graveyard into your hand. Oven Mitt sends one the other way.",
      },
    ],
    against:
      "Hit the minions. An attack aimed at one can't be blocked and counts as a hit, so whatever your card does on hit still happens. The damage stays on them as crumbs, and they go stale by themselves, so you rarely have to finish the job.",
  },

  "paul-ariety": {
    loop: [
      {
        title: "Strike",
        text: "Attack to make them spend. Every card they block or answer with is one less Reaction waiting for your Grab.",
      },
      {
        title: "Magnetize",
        text: "In your End step, pay 1 Memory. They take 1 damage and a magnet goes on their hero.",
      },
      {
        title: "Grab",
        text: "Next turn, play a Grab. It can't be blocked, only countered, and the magnet adds 6 damage.",
      },
    ],
    beats: [
      {
        at: 0.4,
        title: "Paul's turn",
        text: "Brie is already wearing the magnet from last turn.",
      },
      {
        at: 1.6,
        title: "Tidal Breaker",
        text: "Grab 6, plus 6 for the magnet. Only a Reaction could stop it.",
      },
      {
        at: 3,
        title: "Grabbed",
        text: "Brie drops from 18 to 6, and the magnet comes off.",
      },
      {
        at: 5.2,
        title: "Magnetize",
        text: "End step: 1 Memory, 1 damage, and the magnet is back on.",
      },
    ],
    rules: [
      {
        name: "Magnetize",
        rule: ["Magnetize -"],
        text: "It happens as your turn ends, so they get a whole turn to worry about it. They can counter it with a Reaction, but then that card isn't there for your Grab.",
      },
      {
        name: "The magnet",
        rule: ["While they are", "Remove the"],
        text: "6 more damage turns a small Grab into a disaster. It comes off once your Grab lands or gets countered, or when they hit you, so defend well while it's on.",
      },
      {
        name: "Tidal Breaker",
        rule: ["Super: Tidal"],
        text: "A Grab you don't need a card for. On a magnetized fighter it deals 12.",
      },
    ],
    words: [
      {
        word: "Grab",
        show: "magnetar-drop",
        text: "Damage that ignores blocks. Coil Slam and Whirlpool Throw deal 3, Magnetar Drop and Deluge Drop 6. Add 6 with the magnet on.",
      },
      {
        word: "Arc",
        show: "surge-breaker",
        text: "Surge Breaker counters the Reaction that was about to counter your Grab.",
      },
      {
        word: "Grip",
        show: "riptide-hold",
        text: "Riptide Hold and Drag Under pay off when they block with a card from hand. Either the hit lands or you get a card back.",
      },
      {
        word: "Recall",
        show: "drag-under",
        text: "Take a card from your Memory back into your hand. Pay with a Grab, then pick it up again.",
      },
      {
        word: "Flowing",
        show: "tidewall",
        text: "A reward for holding 3 or more cards. Rip Current hits for 2 more, and Tidewall stops 2 more.",
      },
      {
        word: "Swap",
        show: "slack-water",
        text: "Trade cards in hand for cards in Memory. Pitch a Grab early, then Swap for it once the magnet is on.",
      },
      {
        word: "Bank",
        show: "charge-cycle",
        text: "Your deck's top card goes into your Memory. Charge Cycle costs nothing, and that card pays for Magnetize.",
      },
      {
        word: "Guard Crush",
        show: "polar-palm",
        text: "Only one card can block Polar Palm. When it connects you also get to look at their hand, so you know if a Reaction is waiting.",
      },
      {
        word: "Perfect Guard",
        show: "faraday-guard",
        text: "Meet the number with Faraday Guard and the attacker can't stand up again that turn.",
      },
    ],
    against:
      "Keep a Reaction. It's the only thing that stops a Grab, and countering one takes the magnet off as well. If you don't have one, land a hit, because that takes it off too. The worst thing you can do is spend your whole hand blocking.",
  },

  "cass-cade": {
    loop: [
      {
        title: "Load",
        text: "Put an orb in your wall at the end of every turn. It won't look like much. The more you load, the longer the string.",
      },
      {
        title: "Charge",
        text: "Pay with your ◆ Static cards. While they sit in your Memory they stay on: free Chain Links, extra cards, more damage.",
      },
      {
        title: "Let go",
        text: "Attack from the wall. Each orb costs 1 less from there, brings another card with it, and stands you back up when it hits.",
      },
    ],
    beats: [
      {
        at: 0.5,
        title: "Chain Link",
        text: "Cold Storage is in Memory, so standing up costs nothing.",
      },
      {
        at: 1.7,
        title: "Tesla Barrage",
        text: "Sprung from the wall for 1 less. Only two cards can block it.",
      },
      {
        at: 3.4,
        title: "Teleport",
        text: "1 damage got through. That's a hit, so Cass draws 2 and stands.",
      },
      { at: 4.6, title: "Ion Probe", text: "Paul's hand is already empty." },
      {
        at: 5.9,
        title: "Rewrite",
        text: "In the middle of the attack, three cards go from hand to wall and three more are drawn.",
      },
      {
        at: 8.2,
        title: "Null Bolt",
        text: "Another 6 damage and another Teleport.",
      },
      {
        at: 10.9,
        title: "Dark Current",
        text: "8 ATK, because Paul has almost nothing in Memory.",
      },
    ],
    rules: [
      {
        name: "Case Swap",
        rule: ["Case Swap"],
        text: "Don't like what's loaded? Once a turn, trade a wall card for your deck's top card. It lands face up, so you both see it.",
      },
      {
        name: "Rewrite",
        rule: ["Super: Rewrite"],
        text: "It's an Instant, so it works in the middle of a string. Load the wall from your hand, then draw your hand back.",
      },
      {
        name: "Test Case",
        rule: ["Super: Test Case"],
        text: "Three cards off the top of your deck, straight into the wall. A full reload when your hand is empty.",
      },
    ],
    words: [
      {
        word: "Sprung",
        show: "charged-orb",
        text: "The heart of the deck. Played from the wall, every orb costs 1 less, and some do more: Null Bolt destroys Memory, Charged Orb hits for 2 more.",
      },
      {
        word: "Place",
        show: "queue-up",
        text: "Each orb brings a friend. When one connects, put an attack from your hand face up into your wall, ready to go next.",
      },
      {
        word: "Teleport",
        show: "ion-probe",
        text: "Hit with an orb and you stand up for free. That's how one attack becomes four.",
      },
      {
        word: "Reload",
        show: "capacitor",
        text: "Capacitor and Static Field let you take cards out of your wall and set new ones while you defend.",
      },
      {
        word: "Null",
        show: "null-bolt",
        text: "Destroy a card in their Memory. It can cost them a Chain Link, and it sets up Barren.",
      },
      {
        word: "Barren",
        show: "dark-current",
        text: "Dark Current goes from 6 ATK to 8 if they have 3 or fewer cards in Memory. Null keeps them there.",
      },
      {
        word: "Rattle",
        show: "gravity-well",
        text: "Gravity Well sends a random card from their hand to their wall, where it can't block the next orb.",
      },
      {
        word: "Guard Crush",
        show: "static-field",
        text: "With Static Field in your Memory, only two cards can block any attack from your wall.",
      },
      {
        word: "Arc",
        show: "short-circuit",
        text: "Short Circuit counters a Reaction or a non-attack Action from your hand, and can do it again from your Memory.",
      },
      {
        word: "Parry",
        show: "afterimage",
        text: "With Afterimage in your Memory you can counter an attack outright, if you can pay 2 Memory for each Startup it has.",
      },
      {
        word: "Perfect Guard",
        show: "hollow-guard",
        text: "Meet the number with Hollow Guard and a card in their Memory is destroyed.",
      },
    ],
    against:
      "Cass hates being attacked, because most orbs only block for 1. When the orbs come at you, block one completely and there's no Teleport, which can end the string right there. Placed cards are face up, so read the wall before you decide what to save. And Null the ◆ Static cards when you can.",
  },
};
