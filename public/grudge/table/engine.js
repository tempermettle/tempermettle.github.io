// The rules of GRUDGE v0.10. No page code in here, and nothing random that isn't seeded.
//
// A Game asks for one decision at a time (game.d) and game.submit(answer) moves it on.
// Cards are numbered. game.S.name[id] is null when this browser isn't allowed to know what the card is:
// a rival's hand, wards, prize cards and deck. When a player's choice turns one of their own cards face up,
// submit() returns its name, and the rival's copy of the game needs that name to follow along.
import { CARDS, SINS, HAUNTS, KINDS, SCHOOLS } from './cards.js';
import { stream, shuffle } from './rand.js';

export const TRACK = 3, PRIZES = 6, HAND = 6, RITUALS = 3;
const C = CARDS;
const uniq = (l) => new Set(l).size === l.length;
const isInt = (n) => Number.isInteger(n) && n >= 0;

export function deckProblems(deck) {
  const out = [], n = {};
  if (!deck || !Array.isArray(deck.home) || !Array.isArray(deck.spells) || !Array.isArray(deck.familiars)) return ['That isn’t a deck.'];
  if (deck.home.length !== 2 || !uniq(deck.home) || !deck.home.every((h) => Object.hasOwn(SCHOOLS, h))) out.push('Pick two home schools.');
  if (deck.spells.length !== 40) out.push(`Your spell deck has ${deck.spells.length} cards. It needs 40.`);
  if (deck.familiars.length !== 12) out.push(`You have ${deck.familiars.length} familiars. You need 12.`);
  for (const s of deck.spells) {
    if (!Object.hasOwn(C, s) || C[s].t === 'familiar' || C[s].t === 'haunt') { out.push('There’s a card in the spell deck that doesn’t belong there.'); break; }
    n[s] = (n[s] || 0) + 1;
  }
  for (const s in n) { const max = C[s]?.t === 'circle' ? 4 : 2; if (n[s] > max) out.push(`You have ${n[s]} of ${s}. The limit is ${max}.`); }
  if (!deck.familiars.every((f) => Object.hasOwn(C, f) && C[f].t === 'familiar') || !uniq(deck.familiars)) out.push('You can have one of each familiar.');
  return out;
}

// ---------- looking things up
export const card = (S, id) => C[S.name[id]];
export const fam = (S, id) => S.f.find((f) => f.id === id);
export const fams = (S, p) => S.f.filter((f) => f.own === p);
export const arena = (S, p) => S.f.filter((f) => f.own === p && f.at === 'a');
export const atHaunt = (S, p, i) => S.f.find((f) => f.own === p && f.at === i);
export const freeHaunts = (S, p) => [0, 1, 2].filter((i) => !atHaunt(S, p, i));
const wardSpots = (S, p) => [0, 1, 2].filter((i) => S.p[p].wards[i] === null);
const circles = (S, p, k) => S.p[p].circ.filter((c) => c.k === k).length;
const wild = (f) => f.charm !== null && f.charmName === 'Hello My Name Is';
export const hasKind = (f, k) => wild(f) || C[f.n].kind === k;
export const kinds = (l) => Math.min(4, new Set(l.filter((f) => !wild(f)).map((f) => C[f.n].kind)).size + l.filter(wild).length);
export const company = (f) => C[f.n].text.includes('*Company');
const PAIR2 = ['Short Fuse', 'Quicksilver', 'Mosquito', 'Bin Raccoon', 'Stray Dog', 'Mailbox'];

const offHome = (S, p, c) => (c.school && !S.p[p].home.includes(c.school) ? c.marks : 0);
export function cost(S, p, name) {           // Seethe for familiars and charms, Bury for hexes and wards
  const c = C[name];
  if (c.t === 'circle') return 0;
  let n = c.cost;
  if (c.t === 'familiar') n = Math.max(0, n - S.p[p].stop);
  n += offHome(S, p, c);
  if (c.t === 'hex') { n += S.f.filter((f) => f.own !== p && f.at === 'a' && f.n === 'The Pawnbroker').length; }
  return n;
}

// Power, with the reasons, so the table can show its working.
export function power(S, f, side, defending) {
  const c = C[f.n], me = S.p[f.own], o = side.filter((x) => x !== f), why = [];
  const add = (n, w) => { if (n) why.push([n, w]); };
  if (f.tok) add(2 * f.tok, f.tok > 0 ? 'focused' : 'unfocused');
  if (f.charm !== null) {
    add(C[f.charmName].power, f.charmName);
    if (f.charmName === 'Full Pockets' && me.gr.length >= 5) add(2, 'big Grudge');
    if (f.charmName === 'Hard Hat' && defending) add(2, 'defending');
  }
  if (o.length) {
    if (PAIR2.includes(f.n)) add(2, 'company');
    if (f.n === 'Load-Bearing Promise') add(2 * o.length, 'company');
    if (f.n === 'Parrot') add(kinds(side), 'company');
    if (f.n === 'Buzzer Panel' && kinds(side) === side.length) add(2, 'company');
    add(o.filter((x) => x.n === 'Furnace Hound').length, 'Furnace Hound');
  }
  if (f.n === 'Pilot Light' && side.length === 1 && side[0] === f) add(2, 'alone');
  if (f.n === 'The Notary' && defending) add(2, 'defending');
  if (f.n === 'Attic Ghost' && me.gr.length >= 5) add(2, 'big Grudge');
  if (f.n === 'The Collector') add(Math.min(3, Math.floor(me.gr.length / 4)), 'big Grudge');
  if (f.n === 'The Sign Painter' && me.wards.some((w) => w !== null)) add(2, 'ward set');
  return { n: Math.max(0, why.reduce((a, w) => a + w[0], c.power)), base: c.power, why };
}
export const sideOf = (S, p) => (S.clash.by === p ? S.clash.atk : S.clash.def).map((id) => fam(S, id));
export function total(S, p) {
  const s = sideOf(S, p), d = S.clash.by !== p;
  return s.reduce((a, f) => a + power(S, f, s, d).n, 0) + S.clash.cards[p].reduce((a, c) => a + c.n, 0);
}

// What a hex or ward would add right now, after paying `paid` cards from the Grudge.
export function spellPower(S, p, name, paid = 0) {
  const c = C[name], cl = S.clash, mine = sideOf(S, p), theirs = sideOf(S, 1 - p), gr = S.p[p].gr.length - paid;
  const x = {
    'Add Fuel': () => 2 * cl.cards[1 - p].some((h) => C[h.name].t === 'hex'),
    'It’s Catching': () => Math.min(4, 2 * Math.max(0, mine.length - 1)),
    'I Gave My Word': () => 2 * (cl.by !== p),
    'I Remember Everything': () => 2 * (gr >= 5),
    'You Look Tired': () => 2 * arena(S, 1 - p).some((f) => !f.up),
    'Roll Call': () => Math.min(3, kinds(mine)),
    'Full Name': () => 2 * mine.some((a) => theirs.some((b) => KINDS.some((k) => hasKind(a, k) && hasKind(b, k)))),
    'Read the Sign': () => 2 * S.p[p].wards.some((w) => w !== null),
    'Tangled Up': () => Math.min(3, mine.length + theirs.length),
    'I Was Saving That': () => Math.min(4, Math.floor(gr / 2)),
    'Backdraft': () => 2 * (cl.atk.length > 1),
    'Closet Avalanche': () => Math.min(4, Math.floor(gr / 2)),
    'Caller ID': () => Math.min(3, kinds(arena(S, p))),
  }[name];
  return c.power + (x ? x() : 0);
}

// ---------- the game
export class Game {
  // o = { seed, first, players: [{ name, home, deck, secret }, ...] }. deck and secret are null for a player whose cards are hidden here.
  constructor(o) {
    const S = this.S = { name: [], owner: [], pub: [], f: [], p: [], track: 0, day: 1, first: o.first, who: o.first, part: 'wake', sins: {}, clash: null, result: null, win: null, how: '', log: [], n: 0 };
    this.rng = o.players.map((q) => (q.secret ? stream(q.secret + '|' + o.seed) : null));
    this.history = []; this.shown = {}; this.actor = null;
    const table = stream('table|' + o.seed);
    o.players.forEach((q, p) => {
      const haunts = shuffle(HAUNTS, table).slice(0, 3);
      const me = { name: q.name, home: q.home, deck: [], hand: [], gr: [], disc: [], prize: [], circ: [], fdeck: [], haunts, wards: [null, null, null], pips: 0, rit: RITUALS, stop: 0 };
      S.p.push(me);
      const known = q.deck ? q.deck.familiars.slice().sort() : Array(12).fill(null);
      me.fdeck = known.map((n) => this.mint(p, n));
      me.deck = this.mix(p, q.deck ? q.deck.spells : Array(40).fill(null));
      me.prize = me.deck.splice(0, PRIZES);
    });
    for (const s in SINS) S.sins[s] = { up: true, pips: 0 };
    this.run = this.main();
    this.d = this.run.next().value || null;
  }
  mint(p, name) { this.S.name.push(name); this.S.owner.push(p); this.S.pub.push(false); return this.S.name.length - 1; }
  // Shuffled cards get new numbers, so nobody can follow one through a shuffle.
  mix(p, names) {
    const l = this.rng[p] ? shuffle(names.slice().sort(), this.rng[p]) : names.map(() => null);
    return l.map((n) => this.mint(p, n));
  }

  submit(ans, reveal) {
    const S = this.S, d = this.d;
    if (!d) return { error: 'The game is over.' };
    ans = JSON.parse(JSON.stringify(ans));
    if (reveal) for (const k in reveal) {
      const id = Number(k), n = reveal[k];
      if (!Object.hasOwn(C, n) || S.owner[id] !== d.who || (S.name[id] !== null && S.name[id] !== n)) return { error: 'That card can’t be what they say it is.' };
      S.name[id] = n;
    }
    let bad; try { bad = d.check(ans); } catch { bad = 'That isn’t a move.'; }
    if (bad) return { error: bad };
    this.actor = d.who; this.shown = {}; S.n++;
    this.d = this.run.next(ans).value || null;
    if (S.win !== null) this.d = null;
    this.history.push({ who: this.actor, ans, r: this.shown });
    return { reveal: this.shown };
  }
  concede(p) { const S = this.S; if (S.win !== null) return; S.win = 1 - p; S.how = 'concede'; this.d = null; this.say(p, '{P} left the table.'); }

  // ---------- small moves
  say(p, t) { this.S.log.push({ p, t, day: this.S.day }); }
  show(id) {
    const S = this.S; if (S.pub[id]) return S.name[id];
    if (S.name[id] === null) throw new Error('A hidden card turned face up without a name.');
    S.pub[id] = true; this.shown[id] = S.name[id]; return S.name[id];
  }
  take(list, id) { const i = list.indexOf(id); if (i < 0) throw new Error('No such card'); list.splice(i, 1); return id; }
  draw(p, n = 1) {
    const q = this.S.p[p]; let got = 0;
    for (; n > 0; n--) {
      if (!q.deck.length && q.disc.length) { const l = q.disc.map((i) => this.S.name[i]); q.disc = []; q.deck = this.mix(p, l); this.say(p, '{P} shuffled {their} discard pile into a new deck.'); }
      if (q.deck.length) { q.hand.push(q.deck.shift()); got++; }
    }
    return got;
  }
  // One token, two sides. Focusing an unfocused familiar only takes the token off. Becoming focused sets off its When focused line.
  *focus(f) { if (f.tok > 0) return; f.tok++; if (!f.tok) { this.say(f.own, `${f.n} isn’t unfocused any more.`); return; } this.say(f.own, `${f.n} is focused.`); yield* this.whenFocused(f); }
  unfocus(f) { if (f.tok < 0) return; f.tok--; this.say(f.own, f.tok ? `${f.n} is unfocused.` : `${f.n} isn’t focused any more.`); }
  *whenFocused(f) {
    const S = this.S, p = f.own, r = 1 - p, n = f.n, cl = S.clash, calm = (l) => l.filter((x) => !cl || (!cl.atk.includes(x.id) && !cl.def.includes(x.id)));
    if (n === 'The Landlord') yield* this.loosen(p, n);
    else if (n === 'Storage Unit') yield* this.fromGrudge(p, 2, n);
    else if (n === 'Wrong Number') yield* this.dig(p, 3, 1, n);
    else if (n === 'Junkyard Dog') yield* this.askWard(p, n);
    else if (n === 'Counted Sheep' || C[n].kind === 'Devil') yield* this.restOne(p, arena(S, r), n);
    else if (C[n].kind === 'Golem') yield* this.topBind(f);
    else if (C[n].kind === 'Shade') yield* this.rivalHome(p, n, 'Send a rival arena familiar to a haunt.', calm(arena(S, r)));
    else if (f.at !== 'a') { const [x] = yield* this.pickFam(p, [f], n, `Move ${n} into the arena?`, { may: true }); if (x) this.toArena(x); }
  }
  // Only the owner's browser knows their top card, so if somebody else's move set this off, the owner's browser answers for it.
  *topBind(f) { const q = this.S.p[f.own]; if (q.deck.length && this.actor !== f.own) yield* this.pick(f.own, 'top', [0], f.n, 'It gets the top card of your deck as a binding.'); if (q.deck.length) { const id = q.deck.shift(); this.show(id); f.bind.push(id); this.say(f.own, `${f.n} got ${this.S.name[id]} as a binding.`); } }
  unbind(f) { const b = f.bind.pop(); if (b !== 'pip') this.S.p[f.own].disc.push(b); this.say(f.own, `${f.n} lost a binding.`); }
  toHaunt(f, i) {
    const S = this.S; f.at = i;
    if (S.clash) for (const k of ['atk', 'def']) S.clash[k] = S.clash[k].filter((x) => x !== f.id);
    this.say(f.own, `${f.n} moved to ${S.p[f.own].haunts[i]}.`);
  }
  toArena(f) { f.at = 'a'; this.say(f.own, `${f.n} moved into the arena.`); }
  setWard(p, id, i) { const q = this.S.p[p]; q.wards[i] = this.take(q.hand, id); this.say(p, `{P} set a ward on ${q.haunts[i]}.`); }
  pay(p, ids, pip, from, to) { const q = this.S.p[p]; q.pips -= pip; for (const id of ids) { this.take(q[from], id); this.show(id); q[to].push(id); } }

  // ---------- asking for choices
  // Asks `who` to choose from `from`. Skipped when there's nothing to choose. `may` means they can say no.
  *pick(who, type, from, why, text, { min = 1, max = 1, may = false, loose = null } = {}) {
    if (!from.length) return [];
    max = Math.min(max, from.length); min = may ? 0 : Math.min(min, max);
    const a = yield { k: 'pick', who, type, from, why, text, min, max, may, check: (a) => {
      if (!Array.isArray(a.v) || !uniq(a.v) || a.v.length > max || a.v.length < min) return 'Pick again.';
      return a.v.every((x) => from.includes(x) && (!loose || loose(x))) ? null : 'Pick one that’s lit up.';
    } };
    return a.v;
  }
  *pickFam(who, list, why, text, o) { const v = yield* this.pick(who, 'fam', list.map((f) => f.id), why, text, o); return v.map((id) => fam(this.S, id)); }
  *sendHome(who, f, why, up) {
    const free = freeHaunts(this.S, f.own); if (!free.length) return false;
    const [i] = free.length > 1 ? yield* this.pick(who, f.own === who ? 'myhaunt' : 'theirhaunt', free, why, `Which haunt does ${f.n} go to?`) : free;
    this.toHaunt(f, i); if (up) f.up = true; return true;
  }
  *rivalHome(p, why, text, list = arena(this.S, 1 - p)) {
    if (!freeHaunts(this.S, 1 - p).length) return;
    const [f] = yield* this.pickFam(p, list, why, text);
    if (f) yield* this.sendHome(p, f, why);
  }
  // Setting a ward from a hidden hand always asks, so the question itself gives nothing away.
  *askWard(p, why) {
    const S = this.S, q = S.p[p], spots = wardSpots(S, p); if (!spots.length || !q.hand.length) return;
    const isWard = (id) => S.name[id] === null || C[S.name[id]].t === 'ward';
    const from = q.hand.slice();
    const [id] = yield* this.pick(p, 'ward', from, why, 'Set a ward from your hand.', { may: true, loose: isWard }); if (id === undefined) return;
    const [i] = spots.length > 1 ? yield* this.pick(p, 'myhaunt', spots, why, 'Which haunt holds it?') : spots;
    this.setWard(p, id, i);
  }
  *fromGrudge(p, n, why) {
    const q = this.S.p[p]; if (!q.gr.length) return;
    const v = n >= q.gr.length ? q.gr.slice() : yield* this.pick(p, 'grudge', q.gr.slice(), why, `Take ${n === 1 ? 'a card' : n + ' cards'} from your Grudge.`, { min: n, max: n });
    for (const id of v) q.hand.push(this.take(q.gr, id));
    this.say(p, `{P} took ${v.length === 1 ? this.S.name[v[0]] : v.length + ' cards'} back from {their} Grudge.`);
  }
  *eatGrudge(p, n, why) {
    const r = this.S.p[1 - p]; if (!r.gr.length) return;
    const v = n >= r.gr.length ? r.gr.slice() : yield* this.pick(p, 'rivalgrudge', r.gr.slice(), why, `Discard ${n} cards from your rival’s Grudge.`, { min: n, max: n });
    for (const id of v) r.disc.push(this.take(r.gr, id));
    this.say(p, `{P} discarded ${v.length === 1 ? 'a card' : v.length + ' cards'} from {theirs} Grudge.`);
  }
  *loosen(p, why) { const [f] = yield* this.pickFam(p, fams(this.S, 1 - p).filter((f) => f.bind.length), why, 'Discard a binding from a rival familiar.'); if (f) this.unbind(f); }
  *focusOne(p, list, why, text = 'Pick a familiar to focus.') { const [f] = yield* this.pickFam(p, list.filter((f) => f.tok < 1), why, text); if (f) yield* this.focus(f); }
  *unfocusOne(p, list, why) { const [f] = yield* this.pickFam(p, list.filter((f) => f.tok > -1), why, 'Pick a rival familiar to unfocus.'); if (f) this.unfocus(f); }
  *restOne(p, list, why, n = 1) { const v = yield* this.pickFam(p, list.filter((f) => f.up), why, n > 1 ? `Rest ${n} rival familiars.` : 'Rest a rival familiar.', { min: n, max: n }); for (const f of v) { f.up = false; this.say(p, `{P} rested ${f.n}.`); } }
  *dig(p, n, k, why) {
    const q = this.S.p[p], top = q.deck.slice(0, n); if (!top.length) return;
    const v = yield* this.pick(p, 'peek', top, why, `These are the top ${top.length} cards of your deck. Take ${k}.`, { min: k, max: k });
    q.deck.splice(0, top.length); q.hand.push(...v); q.deck.push(...top.filter((x) => !v.includes(x)));
    this.say(p, `{P} looked at {their} top ${top.length} cards and kept ${v.length}.`);
  }

  // ---------- the day
  *main() {
    const S = this.S;
    this.say(S.first, '{P} won the coin flip and {go} first.');
    for (S.day = 1; ; S.day++) {
      S.part = 'wake'; const order = [S.first, 1 - S.first]; S.who = S.first;
      for (const s in S.sins) S.sins[s].up = true;
      for (const f of S.f) f.up = true;
      for (const p of order) { const q = S.p[p]; q.rit = RITUALS; q.stop = 0; q.circ.forEach((c) => { c.up = true; }); this.draw(p, Math.max(0, HAND - q.hand.length)); }
      for (const p of order) for (let i = 0; i < 3; i++) { const f = atHaunt(S, p, i); if (f) yield* this.haunt(p, S.p[p].haunts[i], f); }
      S.part = 'feud';
      for (let t = 0; t < RITUALS * 2; t++) { S.who = (S.first + t) % 2; yield* this.ritual(S.who); if (S.win !== null) return; }
      this.toll(); S.first = 1 - S.first;
    }
  }
  *haunt(p, n, f) {
    const q = this.S.p[p];
    if (n === 'The Ringing Payphone') { this.draw(p); this.say(p, 'The Ringing Payphone: {P} drew a card.'); }
    else if (n === 'The Empty Classroom') yield* this.fromGrudge(p, 1, n);
    else if (n === 'The Burn Barrel') { this.say(p, 'The Burn Barrel is lit.'); yield* this.focus(f); }
    else if (n === 'The Last Bus Stop') { q.stop = 1; this.say(p, 'The Last Bus Stop: {P’s} next familiar costs 1 less.'); }
    else yield* this.eatGrudge(p, 2, n);
  }
  toll() {
    const S = this.S; S.part = 'toll'; const gone = [];
    for (const s in S.sins) if (S.sins[s].up) S.sins[s].pips++;
    for (const f of S.f.slice()) {
      const q = S.p[f.own];
      if (f.bind.length) { const b = f.bind.pop(); if (b !== 'pip') q.deck.push(b); continue; }
      if (f.charm !== null) S.p[S.owner[f.charm]].disc.push(f.charm);
      S.f = S.f.filter((x) => x !== f); q.fdeck.push(f.id); gone.push(f.n);
    }
    this.say(null, gone.length ? `The Toll. Gone home: ${gone.join(', ')}.` : 'The Toll. Everybody stayed.');
  }

  // ---------- rituals
  checkPay(p, a, need, list, not) {
    const q = this.S.p[p];
    if (!Array.isArray(a.pay) || !uniq(a.pay) || !isInt(a.pip) || a.pip > q.pips) return 'You can’t pay with that.';
    if (!a.pay.every((id) => q[list].includes(id) && id !== not)) return 'You can’t pay with that.';
    return a.pay.length + a.pip === need ? null : `That costs ${need}.`;
  }
  checkRitual(p, a) {
    const S = this.S, q = S.p[p], inHand = (t) => q.hand.includes(a.c) && card(S, a.c)?.t === t;
    if (a.do === 'draw') return null;
    if (a.do === 'chalk') return inHand('circle') ? null : 'That isn’t a circle in your hand.';
    if (a.do === 'ward') return !q.hand.includes(a.c) || (S.name[a.c] !== null && card(S, a.c).t !== 'ward') ? 'That isn’t a ward in your hand.' : wardSpots(S, p).includes(a.at) ? null : 'That haunt already holds a ward.';
    if (a.do === 'send') return Array.isArray(a.f) && a.f.length && uniq(a.f) && a.f.every((id) => { const f = fam(S, id); return f && f.own === p && f.at !== 'a'; }) ? null : 'Pick familiars on your haunts.';
    if (a.do === 'brood') return !q.gr.includes(a.take) ? 'Pick a card from your Grudge.' : q.gr.length === 1 ? (a.bury === null ? null : 'There’s nothing left to bury.') : a.bury !== a.take && q.gr.includes(a.bury) ? null : 'Pick a different card to bury.';
    if (a.do === 'charm') {
      if (!inHand('charm')) return 'That isn’t a charm in your hand.';
      const f = fam(S, a.f); if (!f || f.charm !== null) return 'Pick a familiar without a charm.';
      if ((f.own === p) === (S.name[a.c] === 'Fat Leech')) return S.name[a.c] === 'Fat Leech' ? 'The Fat Leech goes on a rival familiar.' : 'Pick one of your own familiars.';
      return this.checkPay(p, a, cost(S, p, S.name[a.c]), 'hand', a.c);
    }
    if (a.do === 'use') {
      const c = q.circ[a.i]; if (!c || !c.up) return 'That circle is resting.';
      if (!q.fdeck.includes(a.f)) return 'That familiar isn’t in your deck.';
      const f = card(S, a.f); if (!f || f.t !== 'familiar' || f.kind !== c.k) return `That circle summons a ${c.k}.`;
      if (!(freeHaunts(S, p).includes(a.at))) return 'It needs an empty haunt.';
      const bad = this.checkPay(p, a, cost(S, p, S.name[a.f]), 'hand'); if (bad) return bad;
      if (!Array.isArray(a.bind) || !uniq([...a.bind, ...a.pay]) || !a.bind.every((id) => q.hand.includes(id)) || !isInt(a.bpip) || a.pip + a.bpip > q.pips) return 'You can’t bind with that.';
      return a.bind.length + a.bpip > 2 ? 'A familiar starts with 2 bindings at most.' : null;
    }
    if (a.do === 'clash') {
      if (!Object.hasOwn(S.sins, a.sin) || !S.sins[a.sin].up) return 'Pick a sin that’s face up.';
      return Array.isArray(a.f) && a.f.length && uniq(a.f) && a.f.every((id) => { const f = fam(S, id); return f && f.own === p && f.at === 'a' && f.up; }) ? null : 'Pick standing familiars in your arena.';
    }
    return 'That isn’t a ritual.';
  }
  *ritual(p) {
    const S = this.S, q = S.p[p];
    const a = yield { k: 'ritual', who: p, check: (a) => this.checkRitual(p, a) };
    q.rit--; S.result = null;
    if (a.do === 'draw') { this.draw(p); this.say(p, '{P} drew a card.'); }
    else if (a.do === 'chalk') {
      const n = this.show(a.c); this.take(q.hand, a.c); q.circ.push({ id: a.c, k: C[n].kind, up: true });
      this.say(p, `{P} chalked a ${n}.${circles(S, p, C[n].kind) === 2 ? ` That’s two, so {their} ${C[n].kind}s arrive focused.` : ''}`);
    } else if (a.do === 'ward') this.setWard(p, a.c, a.at);
    else if (a.do === 'send') { const l = a.f.map((id) => fam(S, id)); l.forEach((f) => { f.at = 'a'; }); this.say(p, `{P} sent ${l.map((f) => f.n).join(' and ')} into the arena.`); }
    else if (a.do === 'brood') {
      q.hand.push(this.take(q.gr, a.take)); if (a.bury !== null) q.deck.push(this.take(q.gr, a.bury));
      this.say(p, `{P} brooded and took ${S.name[a.take]} back.`);
    } else if (a.do === 'charm') {
      const f = fam(S, a.f), n = this.show(a.c); this.take(q.hand, a.c); this.pay(p, a.pay, a.pip, 'hand', 'gr');
      // the charm belongs to whoever played it, but goes home with the familiar
      f.charm = a.c; f.charmName = n; this.say(p, `{P} put the ${n} on ${f.n}.`);
      if (n === 'Promise Ring') yield* this.topBind(f);
      if (n === 'Short Leash' && f.at !== 'a') { const [y] = yield* this.pickFam(p, [f], n, `Move ${f.n} into the arena?`, { may: true }); if (y) this.toArena(y); }
    } else if (a.do === 'use') yield* this.summon(p, a);
    else yield* this.clash(p, a);
  }
  *summon(p, a) {
    const S = this.S, q = S.p[p], cir = q.circ[a.i], n = this.show(a.f), r = 1 - p;
    cir.up = false; this.pay(p, a.pay, a.pip, 'hand', 'gr'); q.stop = 0; q.pips -= a.bpip;
    for (const id of a.bind) { this.take(q.hand, id); this.show(id); }
    this.take(q.fdeck, a.f);
    const f = { id: a.f, own: p, n, at: a.at, up: true, tok: 0, bind: [...a.bind, ...Array(a.bpip).fill('pip')], charm: null, charmName: null };
    S.f.push(f); this.say(p, `{P} summoned ${n}.`);
    const mine = () => fams(S, p).filter((x) => x !== f);
    const pair = circles(S, p, cir.k) > 1; if (pair) { f.tok = 1; this.say(p, `${n} arrived focused.`); }      // two of its circles out
    switch (n) {
      case 'The Arsonist': yield* this.focusOne(p, mine(), n); break;
      case 'Love Lock': yield* this.topBind(f); break;
      case 'Set in Stone': yield* this.focus(f); break;
      case 'Lab Rat': yield* this.unfocusOne(p, fams(S, r), n); break;
      case 'Golden Goose': this.draw(p, 2); break;
      case 'Parking Meter': yield* this.loosen(p, n); break;
      case 'The Landlord': yield* this.eatGrudge(p, 2, n); break;
      case 'Basement Vampire': { const [x] = yield* this.pickFam(p, fams(S, r).filter((x) => x.tok === 1), n, 'Take the token off a focused rival familiar.'); if (x) { this.unfocus(x); yield* this.focus(f); } break; }
      case 'The Dog Walker': { const [x] = yield* this.pickFam(p, mine().filter((x) => x.at !== 'a'), n, 'Pick a familiar to drive to the arena.'); if (x) this.toArena(x); break; }
      case 'Undertow': yield* this.rivalHome(p, n, 'Send a rival arena familiar to a haunt.'); break;
      case 'Tow Truck': { const [x] = yield* this.pickFam(p, fams(S, r).filter((x) => x.at !== 'a'), n, 'Drag a rival familiar from its haunt into the arena.'); if (x) { x.at = 'a'; x.up = false; this.say(p, `Tow Truck dragged ${x.n} into the arena, resting.`); } break; }
      case 'Storage Unit': yield* this.fromGrudge(p, 2, n); break;
      case 'Snooze Button': yield* this.restOne(p, arena(S, r).filter((x) => C[x.n].power <= 3), n); break;
      case 'Counted Sheep': yield* this.restOne(p, arena(S, r), n); break;
      case 'The Sandman': { const l = S.p[r].circ.map((c, i) => i).filter((i) => S.p[r].circ[i].up); const [i] = yield* this.pick(p, 'theircircle', l, n, 'Rest one of your rival’s circles.'); if (i !== undefined) { S.p[r].circ[i].up = false; this.say(p, `{P} rested a ${S.p[r].circ[i].k} Circle.`); } break; }
      case 'Wrong Number': yield* this.dig(p, 3, 1, n); break;
      case 'The Registrar': {
        const ok = (id) => S.name[id] === null || C[S.name[id]].t === 'circle';
        const [id] = yield* this.pick(p, 'deck', q.deck.slice(), n, 'Find a circle in your deck and chalk it, free.', { may: true, loose: ok });
        if (id !== undefined) { this.take(q.deck, id); const c = this.show(id); q.circ.push({ id, k: C[c].kind, up: true }); this.say(p, `The Registrar chalked a ${c}.`); }
        q.deck = this.mix(p, q.deck.map((i) => S.name[i])); break;
      }
      case 'Wet Cement': yield* this.askWard(p, n); break;
      case 'Junkyard Dog': {
        const [id] = yield* this.pick(p, 'discard', q.disc.filter((i) => card(S, i).t === 'ward'), n, 'Take a ward from your discard pile.');
        if (id !== undefined) q.hand.push(this.take(q.disc, id)); break;
      }
    }    if (pair) yield* this.whenFocused(f);      // after When summoned, which is never the worse order
  }

  // ---------- a clash
  checkAct(p, a) {
    const S = this.S, q = S.p[p];
    if (a.do === 'pass') return null;
    if (a.do === 'hex') return q.hand.includes(a.c) && card(S, a.c)?.t === 'hex' ? this.checkPay(p, a, cost(S, p, S.name[a.c]), 'gr') : 'That isn’t a hex in your hand.';
    if (a.do === 'ward') { if (S.clash.by === p) return 'Only the defender flips wards.'; const id = q.wards[a.h]; return id === null || id === undefined || card(S, id)?.t !== 'ward' ? 'There’s no ward there.' : this.checkPay(p, a, cost(S, p, S.name[id]), 'gr'); }
    return 'Cast a hex, flip a ward or pass.';
  }
  *clash(p, a) {
    const S = this.S, r = 1 - p, sin = S.sins[a.sin], got = sin.pips;
    S.p[p].pips += got; sin.pips = 0; sin.up = false;
    const cl = S.clash = { by: p, sin: a.sin, atk: a.f.slice(), def: [], cards: [[], []], stay: [], wash: [], turn: r, step: 'block', passes: 0 };
    this.say(p, `{P} declared a ${a.sin} clash with ${a.f.map((id) => fam(S, id).n).join(' and ')}${got ? `, and took ${got} pip${got > 1 ? 's' : ''}` : ''}.`);
    const can = arena(S, r).filter((f) => f.up).map((f) => f.id);
    if (can.length) {
      const b = yield { k: 'block', who: r, from: can, check: (b) => (Array.isArray(b.f) && uniq(b.f) && b.f.every((x) => can.includes(x)) ? null : 'Pick standing familiars in your arena.') };
      cl.def = b.f.slice();
    }
    this.say(r, cl.def.length ? `{P} blocked with ${cl.def.map((id) => fam(S, id).n).join(' and ')}.` : '{P} didn’t block.');
    cl.step = 'act';
    while (cl.passes < 2) {
      const w = cl.turn, b = yield { k: 'act', who: w, check: (x) => this.checkAct(w, x) };
      if (b.do === 'pass') { cl.passes++; this.say(w, '{P} passed.'); } else { cl.passes = 0; yield* (b.do === 'hex' ? this.hex(w, b) : this.ward(w, b)); }
      cl.turn = 1 - w;
    }
    yield* this.finish(p, a.sin);
  }
  *hex(p, a) {
    const S = this.S, q = S.p[p], r = 1 - p, cl = S.clash, n = this.show(a.c), old = sideOf(S, p).concat(sideOf(S, r));
    this.take(q.hand, a.c); this.pay(p, a.pay, a.pip, 'gr', 'deck');
    const pow = spellPower(S, p, n); cl.cards[p].push({ name: n, n: pow }); this.say(p, `{P} cast ${n} for ${pow}.`);
    const mine = () => sideOf(S, p), theirs = () => sideOf(S, r);
    switch (n) {
      case 'Fan the Flames': yield* this.focusOne(p, mine(), n); break;
      case 'Promise Kept': yield* this.focusOne(p, mine().filter((f) => f.bind.length), n); break;
      case 'Cross My Heart': yield* this.bindGrudge(p, arena(S, p), n); break;
      case 'Fair Trade': { const [id] = yield* this.pick(p, 'hand', q.hand.slice(), n, 'Put a card from your hand into your Grudge. Then you draw 2.'); if (id !== undefined) { this.take(q.hand, id); this.show(id); q.gr.push(id); } this.draw(p, 2); break; }
      case 'Water It Down': yield* this.unfocusOne(p, theirs(), n); break;
      case 'Bleed Dry': yield* this.eatGrudge(p, 2, n); break;
      case 'Bitten Through': yield* this.loosen(p, n); this.draw(p); break;
      case 'I’ll Take That': { const [f] = yield* this.pickFam(p, theirs().filter((f) => f.tok === 1), n, 'Take the token off a focused rival familiar.'); if (f) { this.unfocus(f); yield* this.focusOne(p, mine(), n); } break; }
      case 'Reel It In': { const [f] = yield* this.pickFam(p, fams(S, p).filter((f) => f.at !== 'a' && f.up), n, 'Who joins the clash?'); if (f) { f.at = 'a'; cl[cl.by === p ? 'atk' : 'def'].push(f.id); this.say(p, `${f.n} joined the clash.`); } break; }
      case 'Snap Back': { const [f] = yield* this.pickFam(p, mine(), n, 'Who heads home when this clash ends?'); if (f) cl.wash.push(f.id); break; }
      case 'Lead into Gold': { const [f] = yield* this.pickFam(p, old.filter((f) => f.tok), n, 'Flip a token over.'); if (f && f.tok > 0) { f.tok = -1; this.say(f.own, `${f.n} is unfocused.`); } else if (f) { f.tok = 0; yield* this.focus(f); } break; }
      case 'I Kept the Receipt': yield* this.fromGrudge(p, 1, n); break;
      case 'Go to Bed': yield* this.restOne(p, arena(S, r).filter((f) => !cl.atk.includes(f.id) && !cl.def.includes(f.id)), n); break;
      case 'Five More Minutes': { const [f] = yield* this.pickFam(p, mine(), n, 'Who stays standing?'); if (f) cl.stay.push(f.id); break; }
      case 'Tip of My Tongue': yield* this.dig(p, 3, 1, n); break;
      case 'Second Coat': { const [id] = yield* this.pick(p, 'discard', q.disc.filter((i) => card(S, i).t === 'ward'), n, 'Take a ward from your discard pile.'); if (id !== undefined) q.hand.push(this.take(q.disc, id)); break; }
      case 'No Trespassing': yield* this.askWard(p, n); break;
    }
    q.disc.push(a.c);
  }
  *ward(p, a) {
    const S = this.S, q = S.p[p], r = 1 - p, cl = S.clash, id = q.wards[a.h], n = this.show(id);
    q.wards[a.h] = null; this.pay(p, a.pay, a.pip, 'gr', 'deck');
    const pow = spellPower(S, p, n); cl.cards[p].push({ name: n, n: pow }); this.say(p, `{P} flipped a ward. It’s ${n}, for ${pow}.`);
    if (n === 'Do Not Drink') this.draw(p);
    if (n === 'Bad Blood') for (const f of sideOf(S, r)) if (f.bind.length) this.unbind(f);
    if (n === 'Clothesline' && freeHaunts(S, r).length) { const [f] = yield* this.pickFam(p, sideOf(S, r), n, 'Who falls through?'); if (f) yield* this.sendHome(p, f, n); }
    if (n === 'Do Not Disturb') cl.stay.push(...cl.def);
    (n === 'Beware of Dog' ? q.hand : q.disc).push(id);
  }
  *bindGrudge(p, list, why) {
    const S = this.S, q = S.p[p]; if (!q.gr.length || !list.length) return;
    const [f] = yield* this.pickFam(p, list, why, 'Who gets a binding from your Grudge?');
    const [id] = yield* this.pick(p, 'grudge', q.gr.slice(), why, `Which card goes under ${f.n}?`);
    f.bind.push(this.take(q.gr, id)); this.say(p, `{P} bound ${f.n} with ${S.name[id]}.`);
  }
  *finish(p, sin) {
    const S = this.S, r = 1 - p, cl = S.clash, A = total(S, p), D = total(S, r), won = A > D, tie = A === D;
    const sides = [[p, sideOf(S, p)], [r, sideOf(S, r)]];
    for (const [w, s] of sides) {
      const lodger = s.some((f) => f.n === 'Sleepwalker');
      for (const f of s) if (!(cl.stay.includes(f.id) || (s.length > 1 && (company(f) || lodger)) || (w === r && f.charmName === 'Slippers'))) f.up = false;
    }
    const wash = cl.wash.slice(); S.clash = null;
    S.result = { by: p, sin, A, D, won, tie };
    this.say(p, tie ? `The ${sin} clash was a tie at ${A}. Nobody loses, and ${sin} is back with a pip on it.` : won ? `{P} won the ${sin} clash, ${A} to ${D}.` : `{P} lost the ${sin} clash, ${A} to ${D}.`);
    if (tie) { S.sins[sin].up = true; S.sins[sin].pips++; }
    else {
      const l = won ? r : p, q = S.p[l];
      if (!q.prize.length) { S.win = 1 - l; S.how = 'prize'; this.say(l, '{P} had to take a prize card and had none left.'); return; }
      q.hand.push(q.prize.shift()); this.say(l, `{P} took a prize card. ${q.prize.length} left.`);
      if (won) {
        S.track += p === 0 ? 1 : -1;
        if (Math.abs(S.track) >= TRACK) { S.win = p; S.how = 'track'; this.say(p, '{P} pulled the tracker all the way.'); return; }
        yield* this.reward(p, sin);
        for (const f of sides[0][1]) if (f.charmName === 'Lucky Penny') { this.draw(p); this.say(p, 'Lucky Penny: {P} drew a card.'); }
      }
    }
    // "when the clash ends" and "if your side wins", attacker first
    for (const [w, s] of sides) {
      const win = w === p ? won : D > A;
      if (s.length > 1) for (const f of s) {
        const o = s.filter((x) => x !== f);
        if (f.n === 'Crossing Guard') yield* this.askWard(w, f.n);
        if (f.n === 'Bin Raccoon') yield* this.fromGrudge(w, 2, f.n);
        if (f.n === 'Corner Spider' && freeHaunts(S, w).length) { const [x] = yield* this.pickFam(w, o.filter((x) => x.at === 'a'), f.n, 'Move one of the others to a haunt?', { may: true }); if (x) yield* this.sendHome(w, x, f.n, true); }
        if (win && f.n === 'Quicksilver') { this.draw(w, 2); this.say(w, 'Quicksilver: {P} drew 2 cards.'); }
        if (win && f.n === 'Mosquito') { yield* this.loosen(w, f.n); yield* this.focus(f); }
        if (win && f.n === 'Short Fuse') yield* this.focusOne(w, o, f.n);
      }
      for (const f of s) if (wash.includes(f.id) && f.at === 'a') yield* this.sendHome(w, f, 'Snap Back', true);
    }
  }
  *reward(p, sin) {
    const S = this.S, r = 1 - p, why = sin;
    if (sin === 'Wrath') {
      const [f] = yield* this.pickFam(p, S.f.filter((f) => (f.own === p ? f.tok < 1 : f.tok > -1)), why, 'Focus one of yours, or unfocus a rival one.');
      if (f && f.own === p) yield* this.focus(f); else if (f) this.unfocus(f);
    } else if (sin === 'Pride') yield* this.bindGrudge(p, fams(S, p), why);
    else if (sin === 'Greed') { this.draw(p, 3); this.say(p, 'Greed: {P} drew 3 cards.'); }
    else if (sin === 'Envy') yield* this.loosen(p, why);
    else if (sin === 'Gluttony') yield* this.fromGrudge(p, 4, why);
    else if (sin === 'Lust') {
      const free = freeHaunts(S, r).length;
      const [f] = yield* this.pickFam(p, S.f.filter((f) => (f.own === p ? f.at !== 'a' : f.at === 'a' && free)), why, 'Move one of yours into the arena, or a rival one out of it.');
      if (f) { if (f.own === p) this.toArena(f); else yield* this.sendHome(p, f, why); }
    } else {
      const [f] = yield* this.pickFam(p, S.f.filter((f) => f.at === 'a' && f.up !== (f.own === p)), why, 'Stand up one of yours in the arena, or rest a rival one there.');
      if (f) { f.up = f.own === p; this.say(p, `{P} ${f.up ? 'stood up' : 'rested'} ${f.n}.`); }
    }
  }
}

// Plays a finished game again with both decks open and checks that every card was what its owner said.
export function audit(opts, history, concededBy) {
  try {
    for (const q of opts.players) if (deckProblems(q.deck).length) return 'A deck breaks the deck rules.';
    const g = new Game(opts);
    for (const h of history) {
      if (!g.d || g.d.who !== h.who) return 'The moves don’t line up.';
      const x = g.submit(h.ans); if (x.error) return x.error;
      const a = JSON.stringify(x.reveal), b = JSON.stringify(h.r); if (a !== b) return 'A card wasn’t what its owner said.';
    }
    return g.S.win === null && concededBy == null ? 'The game isn’t finished.' : null;
  } catch (e) { return String(e.message || e); }
}
