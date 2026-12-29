// One player's side of a match: the handshake, the coin, and keeping the game in step with the rival.
//
// Each player has a single list of messages that only they add to. Both browsers read both lists through the same
// engine, so it doesn't matter how the lists travel or how late they are. See pipes.js for the ways they can travel.
//   hi    name, home schools, a locked copy (hash) of a random number and of the deck and its shuffle, and the guest's coin call
//   salt  the random number. The two together decide the coin, the haunts and both shuffles, so neither player can steer them.
//   m     a move, with the names of any of your cards it turned face up
//   quit  leave the table
//   open  after the game: the deck and its shuffle, so the rival's browser can check every card
import { Game, audit, deckProblems } from './engine.js';
import { sha256, secret } from './rand.js';
import { SCHOOLS } from './cards.js';

export const VERSION = 'v0.10-1';
const str = (x, n) => typeof x === 'string' && x.length <= n;
const lockOf = (sec, deck) => sha256('deck|' + sec + '|' + JSON.stringify([deck.home, deck.spells, deck.familiars]));
export const coinOf = (seed) => (parseInt(sha256('coin|' + seed).slice(0, 8), 16) % 2 ? 'tails' : 'heads');

export class Match {
  // o = { seat, name, deck, call, pipe, change, saved }. Seat 1 is the guest, who calls the coin.
  constructor(o) {
    Object.assign(this, { seat: o.seat, name: o.name, deck: o.deck, call: o.call, pipe: o.pipe, change: o.change || (() => {}) });
    this.secret = secret(); this.salt = secret(); this.mine = []; this.theirs = [];
    if (o.saved) for (const k of ['secret', 'salt', 'mine', 'name', 'deck', 'call', 'seat']) this[k] = o.saved[k];
    this.mi = 0; this.ti = 0; this.g = null; this.rival = null; this.coin = null; this.stuck = null; this.checked = null; this.fresh = !o.saved;
    if (!this.mine.length) this.post({ t: 'hi', v: VERSION, name: this.name, home: this.deck.home, salt: sha256('salt|' + this.salt), lock: lockOf(this.secret, this.deck), call: this.seat ? this.call : undefined }, true);
    this.stop = this.pipe.listen((log) => { if (Array.isArray(log) && log.length > this.theirs.length) { this.theirs = log; this.pump(); } });
    if (o.saved) this.pipe.send(this.mine);
    this.pump();
  }
  save() { return { seat: this.seat, name: this.name, deck: this.deck, call: this.call, secret: this.secret, salt: this.salt, mine: this.mine }; }
  post(m) { this.mine.push(JSON.parse(JSON.stringify(m))); this.pipe.send(this.mine); }
  get over() { return !!this.g && this.g.S.win !== null; }
  get myTurn() { return !!this.g && !!this.g.d && this.g.d.who === this.seat && !this.stuck; }

  fail(why) { this.stuck = why; }
  pump() {
    if (this.stuck) return;
    try { this.step(); } catch (e) { this.fail('This game has come apart: ' + e.message); }
    this.change();
  }
  step() {
    const [hi, salt] = this.theirs;
    if (hi && !this.rival) {
      if (hi.v !== VERSION) return this.fail('Your rival has a different version of the game. Reload the page, both of you.');
      if (!str(hi.name, 40) || !Array.isArray(hi.home) || hi.home.length !== 2 || !hi.home.every((h) => Object.hasOwn(SCHOOLS, h)) || !str(hi.salt, 64) || !str(hi.lock, 64)) return this.fail('That isn’t a Grudge player.');
      this.rival = { name: hi.name.trim() || 'Rival', home: hi.home, salt: hi.salt, lock: hi.lock };
      if (this.seat === 0) this.call = hi.call === 'heads' ? 'heads' : 'tails';
    }
    if (this.rival && this.mine.length < 2) this.post({ t: 'salt', salt: this.salt });
    if (salt && !this.g && this.mine.length > 1) {
      if (!str(salt.salt, 64) || sha256('salt|' + salt.salt) !== this.rival.salt) return this.fail('Your rival changed their half of the coin flip.');
      const seed = sha256('seed|' + (this.seat ? salt.salt + '|' + this.salt : this.salt + '|' + salt.salt));
      this.coin = coinOf(seed); this.first = this.coin === this.call ? 1 : 0;
      const me = { name: this.name, home: this.deck.home, deck: this.deck, secret: this.secret }, them = { name: this.rival.name, home: this.rival.home, deck: null, secret: null };
      this.setup = { seed, first: this.first, players: this.seat ? [them, me] : [me, them] };
      this.g = new Game(this.setup); this.mi = 2; this.ti = 2;
    }
    if (!this.g) return;
    for (;;) {                                  // play out whatever has arrived
      const d = this.g.d, a = this.mine[this.mi], b = this.theirs[this.ti];
      if (this.over) break;
      if (a?.t === 'quit') { this.g.concede(this.seat); this.mi++; this.quit = this.seat; }
      else if (b?.t === 'quit') { this.g.concede(1 - this.seat); this.ti++; this.quit = 1 - this.seat; }
      else if (d.who === this.seat && a?.t === 'm') { this.need(this.g.submit(a.a)); this.mi++; }
      else if (d.who !== this.seat && b?.t === 'm') { this.need(this.g.submit(b.a, b.r || {})); this.ti++; }
      else break;
    }
    if (this.over) {
      if (!this.mine.some((m) => m.t === 'open')) this.post({ t: 'open', secret: this.secret, deck: this.deck });
      const o = this.theirs.find((m) => m.t === 'open');
      if (o && this.checked === null) this.checked = this.check(o);
    }
  }
  need(x) { if (x.error) throw new Error(x.error); }
  check(o) {
    if (!str(o.secret, 64) || deckProblems(o.deck).length) return 'Your rival’s deck breaks the deck rules.';
    if (lockOf(o.secret, o.deck) !== this.rival.lock) return 'Your rival’s deck isn’t the one they started with.';
    const players = this.setup.players.map((q, i) => (i === this.seat ? q : { ...q, deck: o.deck, secret: o.secret }));
    const bad = audit({ ...this.setup, players }, this.g.history, this.quit); return bad || '';
  }
  // Your move. Returns a sentence if the rules don't allow it.
  play(ans) {
    if (!this.myTurn) return 'It isn’t your turn.';
    const x = this.g.submit(ans); if (x.error) return x.error;
    this.mi++; this.post({ t: 'm', a: ans, r: x.reveal }); this.pump(); return null;
  }
  leave() { if (this.g && !this.over) { this.post({ t: 'quit' }); this.pump(); } }
  close() { this.stop?.(); this.pipe.close?.(); }
}
