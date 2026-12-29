// The practice rival. It scores what it could do and takes the best one. It only looks at what a player in its seat could see.
import { CARDS as C, SINS } from './cards.js';
import { card, fam, fams, arena, atHaunt, freeHaunts, cost, power, kinds, company, sideOf, total, spellPower } from './engine.js';

const top = (l, f) => l.reduce((b, x) => (b === undefined || f(x) > f(b) ? x : b), undefined);
const EXTRA = { 'Crossing Guard': 1.5, 'Short Fuse': 0.8, 'Quicksilver': 0.8, 'Mosquito': 1, 'Corner Spider': 1.5, 'Bin Raccoon': 1.2, 'Sleepwalker': 2.5, 'Furnace Hound': 0.5 };
const val = (f) => C[f.n].power + 2 * f.tok + (f.charm !== null ? C[f.charmName].power : 0) + 1.5 * f.bind.length;

export function botMove(g, rnd = Math.random) {
  const S = g.S, d = g.d, p = d.who, me = S.p[p], rv = S.p[1 - p];
  const nm = (id) => S.name[id], have = (k) => me.circ.filter((c) => c.k === k).length;
  const keep = (id) => { const c = C[nm(id)]; if (c.t === 'circle') return have(c.kind) === 0 ? 2.5 : have(c.kind) === 1 ? 2 : 0.5; return c.t === 'hex' ? 1 + c.power * 0.35 : 2.2; };
  const cheap = (l) => l.slice().sort((a, b) => keep(a) - keep(b));
  // cards first or pips first: pips are the better bindings to keep for hexes, so pay with them only when cards are good
  const payWith = (l, n) => { const c = cheap(l), pip = Math.min(me.pips, Math.max(0, n - c.length, Math.min(n, me.pips))); return n - pip > c.length ? null : { pip, pay: c.slice(0, n - pip) }; };

  if (d.k === 'pick') return { v: pick() };
  if (d.k === 'block') return { f: block() };
  if (d.k === 'act') return act();
  return ritual();

  function pick() {
    const n = d.max, from = d.from, F = (id) => fam(S, id), mine = (id) => F(id).own === p;
    if (d.type === 'fam') {
      const score = (id) => {
        const f = F(id), v = val(f);
        if (d.why === 'Pride' || d.why === 'Cross My Heart') return C[f.n].power - 4 * f.bind.length + (f.at === 'a' ? 1 : 0);
        if (d.why === 'Wrath') return (mine(id) ? 0.5 : 0) + C[f.n].power * 0.2 + 2 * f.bind.length;
        if (d.why === 'Lust') return (mine(id) ? me.rit > 0 : f.up) ? v : v * 0.3;
        if (d.why === 'Sloth') return (mine(id) ? me.rit > 0 : rv.rit > 0) ? v : v * 0.3;
        if (d.why === 'Lead into Gold') return (mine(id) ? -f.tok : f.tok) * 100 + v;
        if (/binding from a rival/.test(d.text)) return C[f.n].power + (f.bind.length === 1 ? 10 : 0);
        if (d.why === 'Corner Spider') return f.bind.length ? v : -1;
        return v;
      };
      const l = from.slice().sort((a, b) => score(b) - score(a));
      return d.may ? l.slice(0, n).filter((id) => score(id) > 0) : l.slice(0, n);
    }
    if (d.type === 'ward') return from.filter((id) => C[nm(id)].t === 'ward').slice(0, 1);
    if (d.type === 'deck') { const l = from.filter((id) => C[nm(id)].t === 'circle'); return l.length ? [top(l, keep)] : []; }
    if (['grudge', 'peek', 'discard'].includes(d.type)) { const l = cheap(from).reverse(); return d.why === 'Pride' || d.why === 'Cross My Heart' ? l.slice(-n) : l.slice(0, n); }
    if (d.type === 'hand') return cheap(from).slice(0, n);
    return from.slice(0, n);
  }

  function block() {
    const cl = S.clash, a = total(S, 1 - p), l = d.from.map((id) => fam(S, id)).sort((x, y) => val(x) - val(y));
    const one = l.find((f) => power(S, f, [f], true).n >= a); if (one) return [one.id];
    const all = l.reduce((n, f) => n + power(S, f, l, true).n, 0);
    return l.length && all + 4 >= a ? l.map((f) => f.id) : [];
  }

  function act() {
    const cl = S.clash, def = cl.by !== p, gap = total(S, 1 - p) - total(S, p), need = def ? gap : gap + 1;
    if (need <= 0) return { do: 'pass' };
    const o = [], mine = sideOf(S, p), theirs = sideOf(S, 1 - p);
    const add = (id, a) => {
      const n = nm(id), k = cost(S, p, n), pay = payWith(me.gr, k); if (!pay) return;
      let v = spellPower(S, p, n, pay.pay.length);
      if (n === 'Fan the Flames') v += 2 * mine.some((f) => f.tok < 1);
      if (n === 'Promise Kept') v += 2 * mine.some((f) => f.tok < 1 && f.bind.length);
      if (n === 'Water It Down') v += 2 * theirs.some((f) => f.tok > -1);
      if (n === 'I’ll Take That') v += theirs.some((f) => f.tok === 1) ? 2 + 2 * mine.some((f) => f.tok < 1) : 0;
      if (n === 'Lead into Gold') v += 4 * (theirs.some((f) => f.tok === 1) || mine.some((f) => f.tok === -1));
      if (n === 'Reel It In') v += Math.max(0, ...fams(S, p).filter((f) => f.at !== 'a' && f.up).map((f) => power(S, f, [...mine, f], def).n));
      if (n === 'Clothesline' && freeHaunts(S, 1 - p).length) v += Math.max(0, ...theirs.map((f) => power(S, f, theirs, false).n));
      if (v > 0) o.push({ v, c: k * 0.35 + (a.do === 'hex' ? keep(id) : 1), a: { ...a, ...pay } });
    };
    for (const id of me.hand) if (card(S, id).t === 'hex') add(id, { do: 'hex', c: id });
    if (def) me.wards.forEach((id, h) => { if (id !== null) add(id, { do: 'ward', h }); });
    const ok = o.filter((x) => x.v >= need); if (ok.length) return top(ok, (x) => -x.c).a;
    const reach = o.map((x) => x.v).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0);
    return reach >= need ? top(o, (x) => x.v - x.c).a : { do: 'pass' };
  }

  function worth(s) {
    const mine = fams(S, p), rf = fams(S, 1 - p), P = (f) => C[f.n].power, mx = (l) => Math.max(0, ...l);
    return { Wrath: () => 2.2 + 0.6 * mx([...mine, ...rf].map((f) => f.bind.length)), Pride: () => (me.gr.length && mine.length ? 2.8 : 0), Greed: () => 2.4,
      Gluttony: () => 0.85 * Math.min(4, me.gr.length), Envy: () => mx([...rf.filter((f) => f.bind.length === 1).map((f) => 0.4 * P(f)), rf.some((f) => f.bind.length) ? 1.2 : 0]),
      Sloth: () => (me.rit > 1 ? mx(arena(S, p).map((f) => 0.36 * P(f))) : mx([0.8, ...arena(S, 1 - p).filter((f) => f.up).map((f) => 0.45 * P(f))])),
      Lust: () => mx([...mine.filter((f) => f.at !== 'a' && me.rit > 1).map((f) => 0.4 * P(f)), ...arena(S, 1 - p).filter((f) => f.up && freeHaunts(S, 1 - p).length).map((f) => 0.4 * P(f))]) }[s]();
  }

  function ritual() {
    const o = [[0.9, { do: 'draw' }]], free = freeHaunts(S, p);
    for (const c of new Set(me.hand)) {
      const x = card(S, c), n = nm(c);
      if (x.t === 'circle') { const h = have(x.kind); o.push([2.6 - 1.4 * h - 0.15 * me.circ.length + (h === 1 ? 0.8 * me.fdeck.filter((f) => C[nm(f)].kind === x.kind).length / 3 : 0), { do: 'chalk', c }]); }
      if (x.t === 'ward') { const i = me.wards.indexOf(null); if (i >= 0) o.push([2.1 - 0.3 * me.wards.filter((w) => w !== null).length, { do: 'ward', c, at: i }]); }
      if (x.t === 'charm') {
        const pay = payWith(me.hand.filter((i) => i !== c), cost(S, p, n)), f = top((n === 'Fat Leech' ? fams(S, 1 - p) : fams(S, p)).filter((f) => f.charm === null), (f) => C[f.n].power * 0.2 + 2 * f.bind.length + f.up);
        if (pay && f) o.push([-0.2 + 0.8 * Math.abs(x.power) * (1 + f.bind.length) + (n === 'Short Leash' && f.at !== 'a' ? 1.2 : 0) + (n === 'Promise Ring' ? 1 : 0), { do: 'charm', c, f: f.id, ...pay }]);
      }
    }
    if (me.gr.length) { const l = cheap(me.gr); o.push([0.8 + 0.1 * keep(l[l.length - 1]), { do: 'brood', take: l[l.length - 1], bury: l.length > 1 ? l[0] : null }]); }
    me.circ.forEach((c, i) => {
      if (!c.up) return; const two = have(c.k) > 1;
      const at = free[0]; if (at === undefined) return;
      for (const f of me.fdeck) {
        const x = C[nm(f)]; if (x.kind !== c.k) continue;
        const k = cost(S, p, nm(f)), pay = payWith(me.hand, k); if (!pay) continue;
        const rest = cheap(me.hand.filter((h) => !pay.pay.includes(h)));
        for (let nb = 0; nb <= Math.min(2, rest.length + me.pips - pay.pip); nb++) {
          const bpip = Math.min(nb, me.pips - pay.pip), bonus = two ? 2.7 : 0;
          o.push([0.62 * x.power - 0.75 * k + nb * (0.28 * x.power - 0.75) + bonus + 0.8 * (!['Short Fuse', 'Furnace Hound'].includes(nm(f)) && !!x.school), { do: 'use', i, f, at, ...pay, bpip, bind: rest.slice(0, nb - bpip) }]);
        }
      }
    });
    const home = fams(S, p).filter((f) => f.at !== 'a');
    if (home.length) o.push([0.33 * home.reduce((a, f) => a + C[f.n].power + 2 * f.tok, 0) * (me.rit > 1 ? 1.2 : 0.7), { do: 'send', f: home.map((f) => f.id) }]);
    const up = arena(S, p).filter((f) => f.up).sort((a, b) => val(b) - val(a)).slice(0, 5), sins = Object.keys(SINS).filter((s) => S.sins[s].up);
    if (up.length && sins.length) {
      const dv = arena(S, 1 - p).filter((f) => f.up), dn = dv.reduce((a, f) => a + power(S, f, dv, true).n, 0), wards = rv.wards.filter((w) => w !== null).length;
      const hex = me.hand.filter((c) => card(S, c).t === 'hex' && cost(S, p, nm(c)) <= me.gr.length + me.pips).map((c) => card(S, c).power).sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a + b, 0);
      const theirs = Math.min(5, 0.35 * rv.hand.length) + Math.min(3, 0.3 * rv.gr.length), sin = top(sins, (s) => worth(s) + 0.9 * S.sins[s].pips + rnd() * 1.2);
      const lead = p === 0 ? S.track : -S.track, pips = 0.9 * S.sins[sin].pips;
      for (let m = 1; m < 1 << up.length; m++) {
        const t = up.filter((_, i) => (m >> i) & 1), tot = t.reduce((a, f) => a + power(S, f, t, false).n, 0), chance = 1 / (1 + Math.exp(-(tot + hex - dn - 1.8 * Math.sqrt(wards) - theirs + 5) / 3));
        const win = 5 + worth(sin) + pips + (lead >= 2 ? 8 : 0) + (rv.prize.length ? 0 : 8), lose = 3 - pips + (me.prize.length ? 0 : 9);
        const tired = t.slice(1).filter((f) => !company(f)).reduce((a, f) => a + 0.15 * C[f.n].power, 0), ex = t.length > 1 ? t.reduce((a, f) => a + (EXTRA[f.n] || 0), 0) : 0;
        o.push([chance * win - (1 - chance) * lose - tired + ex, { do: 'clash', f: t.map((f) => f.id), sin }]);
      }
    }
    return top(o.map((x) => [x[0] + rnd() * 0.3, x[1]]), (x) => x[0])[1];
  }
}
