// Learn by playing: three short guided games on the real table, with the real rules. Every move is set up ahead of time.
//
// A step is one of these:
//   { say, next }     the coach talks, and waits for the button
//   { say, keys, a }  your move. keys(x) lists the buttons that glow (by data-k), and a(x) is the answer they add up to
//   { rival, say }    the rival's move, which waits for Next so there's time to read
// x has S (the game), u (what you've picked so far), hand(name), fam(name), out(name) and pay(n, keep).
import { Game } from './engine.js';
import { CARDS } from './cards.js';
import { STARTERS } from './decks.js';

const FILL = ['Clapped Erasers', 'Road Flare', 'Add Fuel', 'Fan the Flames', 'Promise Kept', 'I Gave My Word', 'Cross My Heart', 'Evil Eye'];
const ritual = (x, k) => (x.u.mode ? null : ['act:' + k]);

export const LESSONS = [
{ id: 'fundamental', name: 'Your first clash', line: 'Call a familiar, send it in and win a fight.',
  you: { hand: ['Beast Circle', 'Clapped Erasers', 'Road Flare', 'Road Flare', 'Fan the Flames', 'Promise Kept'], fdeck: ['Furnace Hound', 'Stray Dog'], haunts: ['The Ringing Payphone', 'The Burn Barrel', 'The Last Bus Stop'] },
  rival: { hand: ['Beast Circle', 'Evil Eye', 'Spit', 'Spit', 'Water It Down', 'Bleed Dry'], fdeck: ['Stray Dog'], haunts: ['The Pet Cemetery', 'The Empty Classroom', 'The Ringing Payphone'] },
  steps: [
    { say: 'This is your side of the table, along the bottom. Your rival’s is across from you. You’re going to win one fight, called a **clash**.', next: 'Show me' },
    { say: 'Nobody can fight until you call them, and you call them with a **circle**. Tap your **Beast Circle**, then chalk it.', keys: (x) => (x.u.mode === 'chalk' ? ['go'] : ['hd' + x.hand('Beast Circle')]), a: (x) => ({ do: 'chalk', c: x.hand('Beast Circle') }) },
    { say: 'That was one **ritual**. You each get three a day, and you take turns. Your rival is chalking one too.', rival: (x) => ({ do: 'chalk', c: x.hand('Beast Circle', 1) }) },
    { say: (x) => (x.u.at === undefined ? 'Your circle calls Beasts. Tap it, pick the **Furnace Hound**, and choose which **haunt** it shows up on.' : x.u.pay.length < 3 ? `The Hound shows three symbols, so it costs 3 cards. Tap any that glow. ${3 - x.u.pay.length} to go.` : !x.u.bind.length ? 'It’s paid for. Now tap one more card to slide under it. That’s a **binding**, and it keeps the Hound here overnight.' : 'That’s everything. Summon it.'),
      keys: (x) => (x.u.i === undefined ? ['cBeast'] : x.u.f === undefined ? ['summon:' + x.home('Furnace Hound')] : x.u.at === undefined ? ['ph0', 'ph1', 'ph2'] : x.u.pay.length < 3 || !x.u.bind.length ? x.spare(['Clapped Erasers']) : ['go']),
      a: (x) => { const l = x.pay(4, ['Clapped Erasers']); return { do: 'use', i: 0, f: x.home('Furnace Hound'), at: 0, pay: l.slice(0, 3), pip: 0, bind: l.slice(3), bpip: 0 }; } },
    { say: 'The cards you paid with went into your **Grudge**, the pile beside your hand. You’ll want them soon. Your rival calls a Stray Dog.', rival: (x) => { const l = x.pay(3, ['Evil Eye', 'Bleed Dry'], 1); return { do: 'use', i: 0, f: x.home('Stray Dog', 1), at: 1, pay: l.slice(0, 2), pip: 0, bind: l.slice(2), bpip: 0 }; } },
    { say: (x) => (x.u.mode ? 'The Hound’s picked already. Send it.' : 'A familiar on a haunt can’t fight yet. **Send a wave** to move it into the arena.'), keys: (x) => ritual(x, 'send') || ['go'], a: (x) => ({ do: 'send', f: [x.fam('Furnace Hound')] }) },
    { say: 'Your rival sends the Dog. That’s three rituals each, so the day’s about to end.', rival: (x) => ({ do: 'send', f: [x.fam('Stray Dog')] }) },
    { say: 'A new day. Last night each familiar lost a binding. The Hound had one, so it stayed. With none, it would have gone back to its deck. This morning you drew back up to 6 cards.', next: 'Got it' },
    { say: 'You take turns going first, so your rival opens today. They draw a card.', rival: () => ({ do: 'draw' }) },
    { say: (x) => (!x.u.mode ? 'Time to fight. **Declare a clash.**' : !x.u.sin ? 'The Hound’s in, for 7 Power. Now pick a **sin** from the middle row. That’s your prize. Take **Greed**.' : 'Win this and you draw 3 cards. Go.'), keys: (x) => ritual(x, 'clash') || (x.u.sin ? ['go'] : ['sGreed']), a: (x) => ({ do: 'clash', f: [x.fam('Furnace Hound')], sin: 'Greed' }) },
    { say: 'Your rival decides who blocks.', rival: (x) => ({ f: [x.fam('Stray Dog')] }) },
    { say: 'It’s your 7 against the Dog’s 4. Your rival gets the first go, and they’ve got a **hex**.', rival: (x) => ({ do: 'hex', c: x.hand('Evil Eye', 1), pay: x.S.p[1].gr.slice(0, 2), pip: 0 }) },
    { say: (x) => (x.u.mode !== 'cast' ? 'Evil Eye adds 4, so you’re behind, 7 to 8. You’ve got a hex too. Tap **Clapped Erasers**.' : !x.u.pay.length ? 'It costs 1, and hexes are paid from your **Grudge**. Pick any card. It goes to the bottom of your deck.' : 'That’s 2 more Power. Cast it.'),
      keys: (x) => (x.u.mode !== 'cast' ? ['hd' + x.hand('Clapped Erasers')] : x.u.pay.length ? ['go'] : x.S.p[0].gr.map((i) => 'pay:' + i)), a: (x) => ({ do: 'hex', c: x.hand('Clapped Erasers'), pay: x.S.p[0].gr.slice(0, 1), pip: 0 }) },
    { say: 'Now it’s 9 to 8, your way. Your rival has nothing left to pay with.', rival: () => ({ do: 'pass' }) },
    { say: 'They passed. If you pass too, the clash is over and more Power wins. Yours is higher, so **pass**.', keys: () => ['pass'], a: () => ({ do: 'pass' }) },
    { say: 'You won. The gold marker on the track moved one spot toward your end. Three spots and the game’s yours. You also drew 3 cards for Greed, and your rival had to take one of their **prize cards**. If they ever have to take one and there are none left, you win that way too.', next: 'Finish the lesson' },
  ], done: 'You called a familiar, kept it overnight and won a clash with it. That’s most of the game.' },

{ id: 'basic', name: 'Fight smarter', line: 'Wards, company, pips, blocking and charms.',
  you: { hand: ['Spit', 'The Small Print', 'Promise Ring', 'Road Flare'], gr: ['Add Fuel', 'Road Flare', 'Fan the Flames'], circ: ['Devil', 'Golem', 'Shade'], fdeck: ['Dumpster', 'The Notary'], haunts: ['The Ringing Payphone', 'The Empty Classroom', 'The Burn Barrel'], fams: [['Short Fuse', 'a', 1], ['Load-Bearing Promise', 'a', 1], ['Pilot Light', 0, 2]], prizes: 5 },
  rival: { hand: ['Everything I Never Said', 'Clapped Erasers', 'Bleed Dry', 'Water It Down'], gr: ['Spit', 'Spit', 'Bleed Dry', 'Water It Down', 'Evil Eye', 'Evil Eye'], circ: ['Devil', 'Beast'], fdeck: ['Lab Rat'], haunts: ['The Pet Cemetery', 'The Last Bus Stop', 'The Burn Barrel'], fams: [['The Landlord', 'a', 1], ['Stray Dog', 'a', 2]], wards: [null, null, 'The Small Print'] }, sins: { Envy: 1 }, day: 3,
  steps: [
    { say: 'It’s day three, and there’s more going on. You have two familiars in the arena and one on a haunt. Your rival has two in the arena and a face-down card.', next: 'Let’s go' },
    { say: (x) => (x.u.c === undefined ? 'You’ll be attacked at some point, so get ready. Tap **The Small Print**. It’s a **ward**.' : 'Pick any haunt to hide it on. It’s free now, and you pay when you flip it. Your rival sees a ward, but not which one.'), keys: (x) => (x.u.c === undefined ? ['hd' + x.hand('The Small Print')] : ['ph0', 'ph1', 'ph2']), a: (x) => ({ do: 'ward', c: x.hand('The Small Print'), at: 1 }) },
    { say: 'That face-down card on your rival’s side is a ward too. Remember it.', rival: () => ({ do: 'draw' }) },
    { say: (x) => (!x.u.mode ? 'Now attack. **Declare a clash.**' : x.u.fs.length < 2 ? 'Tap both of your familiars in the arena. They have the word **Company**, so they’re stronger together.' : !x.u.sin ? 'That’s 16 Power between them, up from 12 printed. Look at **Envy**. The gold number is a **pip**, left there because nobody fought for it. Tap it.' : 'You get the pip as soon as you declare, win or lose. Go.'),
      keys: (x) => ritual(x, 'clash') || (x.u.fs.length < 2 ? ['Short Fuse', 'Load-Bearing Promise'].map((n) => x.fam(n)).filter((i) => !x.u.fs.includes(i)).map((i) => 'fam' + i) : x.u.sin ? ['go'] : ['sEnvy']), a: (x) => ({ do: 'clash', f: [x.fam('Short Fuse'), x.fam('Load-Bearing Promise')], sin: 'Envy' }) },
    { say: 'They can block with everybody, somebody or nobody.', rival: (x) => ({ f: [x.fam('The Landlord')] }) },
    { say: 'Just The Landlord, for 7. The defender goes first.', rival: (x) => ({ do: 'hex', c: x.hand('Everything I Never Said', 1), pay: x.S.p[1].gr.slice(0, 3), pip: 0 }) },
    { say: 'That’s a big one. It’s 16 to 13 now, and you’re still ahead. **Pass**, and save your hex.', keys: () => ['pass'], a: () => ({ do: 'pass' }) },
    { say: 'Passing doesn’t end it unless they pass too. And they still have that ward.', rival: (x) => ({ do: 'ward', h: 2, pay: x.S.p[1].gr.slice(0, 2), pip: 0 }) },
    { say: (x) => (x.u.mode === 'cast' ? 'Spit is free. Cast it.' : 'There it is. It’s 16 each, and a tie wins you nothing. Good thing you kept **Spit**.'), keys: (x) => (x.u.mode === 'cast' ? ['go'] : ['hd' + x.hand('Spit')]), a: (x) => ({ do: 'hex', c: x.hand('Spit'), pay: [], pip: 0 }) },
    { say: '17 to 16. They’re out of answers.', rival: () => ({ do: 'pass' }) },
    { say: '**Pass** to finish it.', keys: () => ['pass'], a: () => ({ do: 'pass' }) },
    { say: 'You won, so Envy pays. Take a binding off **The Landlord**. It’s their only one, so they’ll go home tonight.', keys: (x) => ['pick:' + x.fam('The Landlord')], a: (x) => ({ v: [x.fam('The Landlord')] }) },
    { say: 'Short Fuse has a bonus for winning in company: it **focuses** one of the others. That’s 2 more Power for as long as they’re here. Pick the Promise.', keys: (x) => ['pick:' + x.fam('Load-Bearing Promise')], a: (x) => ({ v: [x.fam('Load-Bearing Promise')] }) },
    { say: 'Look at your arena. Fighting normally tires everyone out, but yours had company, so they’re still standing. The Landlord is resting.', next: 'And now?' },
    { say: 'Now your rival hits back. The Stray Dog stayed out of that last fight, so it can attack.', rival: (x) => ({ do: 'clash', f: [x.fam('Stray Dog')], sin: 'Wrath' }) },
    { say: (x) => (x.u.fs.length ? 'Alone, it’s 5 against the Dog’s 4. Block.' : 'Your turn to defend. Whoever blocks will rest after, so send just one. Tap **Short Fuse**.'), keys: (x) => (x.u.fs.length ? ['go'] : ['fam' + x.fam('Short Fuse')]), a: (x) => ({ f: [x.fam('Short Fuse')] }) },
    { say: 'You’re ahead, 5 to 4, and defenders go first. **Pass** and see what they do.', keys: () => ['pass'], a: () => ({ do: 'pass' }) },
    { say: 'Here it comes.', rival: (x) => ({ do: 'hex', c: x.hand('Clapped Erasers', 1), pay: x.S.p[1].gr.slice(0, 1), pip: 0 }) },
    { say: (x) => (x.u.mode !== 'flip' ? 'They’re at 6, and you’re at 5. This is what the ward was for. Tap it.' : !x.u.pay.length ? 'It costs 1 from your Grudge. Pick any card.' : 'That’s 3 more Power. Flip it.'), keys: (x) => (x.u.mode !== 'flip' ? ['w' + x.S.p[0].wards.findIndex((w) => w !== null)] : x.u.pay.length ? ['go'] : x.S.p[0].gr.map((i) => 'pay:' + i)), a: (x) => ({ do: 'ward', h: x.S.p[0].wards.findIndex((w) => w !== null), pay: x.S.p[0].gr.slice(0, 1), pip: 0 }) },
    { say: '8 to 6. They’ve got nothing.', rival: () => ({ do: 'pass' }) },
    { say: '**Pass**, and you’ve held.', keys: () => ['pass'], a: () => ({ do: 'pass' }) },
    { say: (x) => (x.u.c === undefined ? 'They lost their own attack, so they take another prize card. The tracker only moves when the attacker wins. You’ve one ritual left. Tap the **Promise Ring**, a **charm**.' : x.u.f === undefined ? 'Put it on **Load-Bearing Promise**.' : !x.u.pip ? 'It costs 1. You could pay with a card, but you have a pip from Envy. Spend that.' : 'Play it.'),
      keys: (x) => (x.u.c === undefined ? ['hd' + x.hand('Promise Ring')] : x.u.f === undefined ? ['fam' + x.fam('Load-Bearing Promise')] : x.u.pip ? ['go'] : ['pip:1']), a: (x) => ({ do: 'charm', c: x.hand('Promise Ring'), f: x.fam('Load-Bearing Promise'), pay: [], pip: 1 }) },
    { say: 'It’s stronger, and it got another binding. Your rival draws, and that ends the day.', rival: () => ({ do: 'draw' }) },
    { say: 'Overnight, The Landlord went home. Every sin nobody fought for got a pip. And this morning Pilot Light answered the Ringing Payphone, so you drew a card for it. That’s why you leave somebody on a **haunt**.', next: 'Finish the lesson' },
  ], done: 'You attacked together, held a ward for the right moment and paid with a pip. You know the everyday rules now.' },

{ id: 'advanced', name: 'Finish it', line: 'Focus, off-home costs and winning the game in one day.',
  you: { hand: ['Devil Circle', 'Evil Eye', 'Road Flare', 'Cross My Heart', 'Promise Kept', 'Spit'], gr: ['Add Fuel', 'Road Flare'], circ: ['Beast', 'Devil'], fdeck: ['The Dog Walker', 'Minor Duke', 'The Notary'], haunts: ['The Burn Barrel', 'The Ringing Payphone', 'The Last Bus Stop'], fams: [['Furnace Hound', 1, 1]], prizes: 2 },
  rival: { hand: ['Water It Down', 'Bleed Dry', 'Shade Circle', 'Beast Circle'], gr: ['Spit', 'Bleed Dry'], circ: ['Golem'], fdeck: ['Lab Rat'], haunts: ['The Pet Cemetery', 'The Empty Classroom', 'The Ringing Payphone'], fams: [['Dumpster', 'a', 1]], prizes: 3 }, track: 2, day: 5,
  steps: [
    { say: 'You need one more clash to win. But the Dumpster is standing guard, and your only familiar is still on a haunt. You’ve got three rituals. Let’s end it today.', next: 'How?' },
    { say: (x) => (x.u.mode === 'chalk' ? 'With two out, any Devil you summon arrives **focused**. Chalk it.' : 'You already have one Devil Circle. Tap the **second one** in your hand.'), keys: (x) => (x.u.mode === 'chalk' ? ['go'] : ['hd' + x.hand('Devil Circle')]), a: (x) => ({ do: 'chalk', c: x.hand('Devil Circle') }) },
    { say: 'Your rival draws. They think they’re safe.', rival: () => ({ do: 'draw' }) },
    { say: (x) => (x.u.i === undefined ? 'Now use a **Devil Circle**.' : x.u.f === undefined ? 'Read **The Dog Walker**. When summoned, it moves one of your others into the arena. When focused, it rests a rival. Yours will do both.' : x.u.at === undefined ? 'Pick a haunt for it.' : x.u.pay.length < 2 ? `It shows one symbol, but it’s a Tethering card and Tethering isn’t one of your homes. That’s 1 extra, so pay 2. ${2 - x.u.pay.length} to go.` : 'You won’t need it tomorrow, so skip the bindings. Summon it.'),
      keys: (x) => (x.u.i === undefined ? ['cDevil'] : x.u.f === undefined ? ['summon:' + x.home('The Dog Walker')] : x.u.at === undefined ? ['ph0', 'ph2'] : x.u.pay.length < 2 ? x.spare(['Evil Eye']) : ['go']), a: (x) => ({ do: 'use', i: 1, f: x.home('The Dog Walker'), at: 0, pay: x.pay(2, ['Evil Eye']), pip: 0, bind: [], bpip: 0 }) },
    { say: 'First, When summoned. Walk the **Furnace Hound** into the arena. You just saved a whole ritual.', keys: (x) => ['pick:' + x.fam('Furnace Hound')], a: (x) => ({ v: [x.fam('Furnace Hound')] }) },
    { say: 'Then, When focused. Rest the **Dumpster**. A resting familiar can’t block.', keys: (x) => ['pick:' + x.fam('Dumpster')], a: (x) => ({ v: [x.fam('Dumpster')] }) },
    { say: 'Their guard’s asleep. All they can do is draw.', rival: () => ({ do: 'draw' }) },
    { say: (x) => (!x.u.mode ? 'One ritual left. **Declare a clash.**' : !x.u.sin ? 'Any sin will do, because you won’t be around to spend it. Pick one.' : 'Go.'), keys: (x) => ritual(x, 'clash') || (x.u.sin ? ['go'] : Object.keys(x.S.sins).map((s) => 's' + s)), a: (x) => ({ do: 'clash', f: [x.fam('Furnace Hound')], sin: 'Lust' }) },
    { say: 'Nobody can block, but they can still cast.', rival: (x) => ({ do: 'hex', c: x.hand('Water It Down', 1), pay: x.S.p[1].gr.slice(0, 1), pip: 0 }) },
    { say: 'It does more than add Power.', rival: (x) => ({ v: [x.fam('Furnace Hound')] }) },
    { say: 'Your Hound is **unfocused**, so it’s down 2. That’s the other side of the focus token. It’s still 5 to 1. **Pass.**', keys: () => ['pass'], a: () => ({ do: 'pass' }) },
    { say: 'And that’s all they had.', rival: () => ({ do: 'pass' }) },
    { say: 'The tracker’s at your end. You won the whole game.', next: 'Take a bow' },
  ], done: 'You turned one summon into two moves, took their blocker away and won on the track. Now try it without the coach.' },
];

function build(L) {
  const sd = STARTERS.map((s) => s.deck), g = new Game({ seed: 'lesson-' + L.id, first: 0, players: [{ name: 'You', home: ['Kindling', 'Oathbinding'], deck: sd[0], secret: 'lesson' }, { name: 'Rival', home: ['Alchemy', 'Leeching'], deck: sd[1], secret: 'lesson' }] }), S = g.S;
  const mint = (p, n, up) => { if (!CARDS[n]) throw new Error('No card called ' + n); const id = g.mint(p, n); S.pub[id] = !!up; return id; };
  S.f = []; S.log = []; S.day = L.day || 1; S.track = L.track || 0;
  for (const s in L.sins || {}) S.sins[s].pips = L.sins[s];
  [L.you, L.rival].forEach((o, p) => {
    const q = S.p[p], some = (n) => Array.from({ length: n }, (_, i) => mint(p, FILL[i % FILL.length]));
    q.hand = o.hand.map((n) => mint(p, n)); q.gr = (o.gr || []).map((n) => mint(p, n, true)); q.disc = []; q.deck = some(20); q.prize = some(o.prizes || 6);
    q.circ = (o.circ || []).map((k) => ({ id: mint(p, k + ' Circle', true), k, up: true })); q.fdeck = o.fdeck.map((n) => mint(p, n)); q.haunts = o.haunts; q.wards = (o.wards || [null, null, null]).map((n) => (n ? mint(p, n) : null));
    for (const [n, at, b] of o.fams || []) S.f.push({ id: mint(p, n, true), own: p, n, at, up: true, tok: 0, bind: some(b).map((i) => { S.pub[i] = true; return i; }), charm: null, charmName: null });
  });
  return g;
}
const need = (v, n) => { if (v === undefined) throw new Error('The lesson can’t find ' + n); return v; };

// Stands in for a Match, so the table can't tell the difference.
export class Lesson {
  constructor(n, { change = () => {}, u = () => ({}) } = {}) { Object.assign(this, { n, L: LESSONS[n], g: build(LESSONS[n]), seat: 0, stuck: null, checked: '', i: 0, change, u }); }
  get step() { return this.L.steps[this.i]; }
  get done() { return this.i >= this.L.steps.length; }
  get over() { return this.g.S.win !== null; }
  get talking() { return !!(this.step?.next || this.step?.rival); }
  get x() {
    const S = this.g.S, find = (l, n) => need(l.find((i) => S.name[i] === n), n), rest = (p, keep) => S.p[p].hand.filter((i) => !keep.includes(S.name[i]));
    return { S, u: this.u(), hand: (n, p = 0) => find(S.p[p].hand, n), home: (n, p = 0) => find(S.p[p].fdeck, n), fam: (n) => need(S.f.find((f) => f.n === n), n).id, pay: (k, keep, p = 0) => rest(p, keep).slice(0, k),
      spare: (keep) => { const u = this.u(); return rest(0, keep).filter((i) => !u.pay.includes(i) && !u.bind.includes(i)).map((i) => 'hd' + i); } };
  }
  get say() { const s = this.step?.say; return typeof s === 'function' ? s(this.x) : s || ''; }
  get keys() { const s = this.step; return !s ? [] : this.talking ? ['next'] : s.keys ? s.keys(this.x) : []; }
  next() { if (!this.talking) return; if (this.step.rival) { const x = this.g.submit(this.step.rival(this.x)); if (x.error) this.stuck = x.error; } this.forward(); }
  forward() { this.i++; this.change(); }
  play(ans) { if (!this.step?.keys) return 'Hold on a second.'; const x = this.g.submit(ans); if (x.error) return x.error; this.forward(); return null; }
  leave() {} close() {}
}
