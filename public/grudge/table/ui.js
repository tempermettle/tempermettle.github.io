// The page: draws whatever the match says and turns taps into moves.
import { CARDS as C, FLAVOUR, SCHOOLS, SINS, KINDS, POS } from './cards.js';
import { card, fam, fams, arena, atHaunt, freeHaunts, cost, power, sideOf, total, spellPower, deckProblems, TRACK, PRIZES, RITUALS } from './engine.js';
import { STARTERS, starter } from './decks.js';
import { Match, VERSION } from './match.js';
import { pair, practice, findTable, newCode, cleanCode } from './pipes.js';
import { secret } from './rand.js';
import { LEVELS } from './rules.js';
import { LESSONS, Lesson } from './lessons.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), sheet = $('#sheet');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rich = (s) => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');
const few = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('grudge.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { v === null ? localStorage.removeItem('grudge.' + k) : localStorage.setItem('grudge.' + k, JSON.stringify(v)); } catch { /* private window: it just won't be remembered */ } } };
const plural = (n, w, ws = w + 's') => `${n} ${n === 1 ? w : ws}`;
const and = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1));

const st = { view: 'home', name: store.get('name', ''), deckId: store.get('deck', 's1'), mine: store.get('decks', []), match: null, bot: null, code: '', key: '', kind: '', u: {}, un: -1, note: '', status: '', peek: null, table: undefined, busy: '', edit: null, filter: 'All', level: 'fundamental', seen: 0, over: false, call: null };
const decks = () => [...STARTERS, ...st.mine];
const deckNow = () => decks().find((d) => d.id === st.deckId) || STARTERS[0];

// ---------- pieces
const ic = (n, cls = '') => `<i class="ic ${cls}" style="background-position:${POS[n]}" aria-hidden="true"></i>`;
const btn = (label, act, o = {}) => `<button class="b ${o.cls || ''}" data-a="${esc(act)}" data-k="${esc(o.k || act)}" ${o.off ? 'aria-disabled="true"' : ''} ${o.on !== undefined ? `aria-pressed="${!!o.on}"` : ''} ${o.card ? `data-card="${esc(o.card)}"` : ''}>${label}</button>`;
const pips = (n, cls = '') => `<span class="pip ${cls}">${n}</span>`;
// The frame goes by type and the light behind the drawing by school, the same as the printed cards.
const FRAME = { hex: '#2C8A57', ward: '#BC3A84', charm: '#2A6FBE', circle: '#6B4699', familiar: '#BF6D2A', haunt: '#1F7F86' }, BOX = { hex: '#EAF5EC', ward: '#FAE9F2', charm: '#E8F1FB', circle: '#F0EAF8', familiar: '#FBEBD6', haunt: '#E6F3F2' };
const tone = (n) => FRAME[C[n].t];
const skin = (n) => { const c = C[n], s = SCHOOLS[c.school] || (c.t === 'haunt' ? ['#5B2A6E', '#FFB46B'] : ['#4B5468', '#B9C4D8']); return `--f:${tone(n)};--x:${BOX[c.t]};--s:${s[0]};--l:${s[1]}`; };
const orb = (s) => (s ? `<u class="orb" style="--s:${SCHOOLS[s][0]};--l:${SCHOOLS[s][1]}">${ic(s)}</u>` : '<u class="orb any"></u>');
const typeLine = (c) => (c.t === 'familiar' ? `${c.kind} familiar` : c.t[0].toUpperCase() + c.t.slice(1)) + (c.t === 'circle' || c.t === 'haunt' ? '' : `, ${c.school || 'unschooled'}`);
const costWord = (c) => (c.t === 'hex' || c.t === 'ward' ? 'Bury' : 'Seethe');
const plain = { 'Spit': 'It’s free.', 'Clapped Erasers': 'That’s all it does.', 'Evil Eye': 'That’s all it does.', 'Everything I Never Said': 'That’s all it does.', 'Road Flare': 'That’s all it does.', 'The Small Print': 'That’s all it does.' };
const textOf = (n) => rich(C[n].text || plain[n] || '');
// Seethe is drawn as symbols: one school mark for each mark, then a dashed ring for each other card. Bury stays a number.
const price = (n, k) => { const c = C[n], y = c.t === 'familiar' || c.t === 'charm'; return `<span class="see" role="img" aria-label="${costWord(c)} ${k ?? c.cost}">${y ? '' : `<b class="cost ${k > c.cost ? 'more' : ''}">${k ?? c.cost}</b>`}${c.school ? orb(c.school).repeat(c.marks) : ''}${y ? orb().repeat(c.cost - c.marks) : ''}</span>`; };
const powText = (c) => (c.t === 'charm' ? (c.power > 0 ? '+' : '−') + Math.abs(c.power) : c.power);

function face(n, f) {                            // the whole card, big
  const c = C[n]; let more = '';
  if (f) {
    const S = st.match.g.S, side = S.clash && sideOf(S, f.own).includes(f) ? sideOf(S, f.own) : [f], p = power(S, f, side, !!S.clash && S.clash.by !== f.own);
    more = `<div class="more">${p.why.length ? `<p>${p.base} printed${p.why.map(([v, w]) => `, ${v > 0 ? '+' : '−'}${Math.abs(v)} ${esc(w)}`).join('')}. That’s <b>${p.n} Power</b>.</p>` : ''}
      <p>${f.bind.length ? `Bound with ${and(f.bind.map((b) => (b === 'pip' ? 'a pip' : S.name[b])))}.` : 'No bindings. It goes home at the Toll.'}</p>${f.charm !== null ? `<p>Wearing the ${f.charmName}. ${textOf(f.charmName)}</p>` : ''}</div>`;
  }
  const free = c.t === 'haunt' || c.t === 'circle', kind = [c.kind && c.t === 'familiar' ? c.kind : c.t[0].toUpperCase() + c.t.slice(1), ...(c.t === 'haunt' ? [] : [c.school || 'Unschooled']), ...(c.t === 'familiar' && /\*Company/.test(c.text) ? ['Company'] : [])].join(' / ');
  return `<div class="face" style="${skin(n)}"><h3><span>${esc(n)}</span>${c.t === 'haunt' ? '' : orb(c.school)}</h3><p class="pr">${free ? '' : `${costWord(c)} ${price(n)}`}</p>
    <div class="art">${ic(n)}</div><div class="bx"><p class="ty">[${kind}]</p><p class="tx">${c.t === 'haunt' ? '<b>At the Wake, if you have a familiar here:</b> ' : ''}${textOf(n)}</p>${FLAVOUR[n] ? `<p class="fv">${esc(FLAVOUR[n])}</p>` : ''}${c.power !== undefined ? `<p class="pw">Power <b>${powText(c)}</b></p>` : ''}</div></div>${more}`;
}
const row = (n, act, o = {}) => btn(`${ic(n)}<span><b>${esc(n)}</b><small>${o.sub ?? textOf(n)}</small></span>${o.end ?? ''}`, act, { ...o, cls: 'row ' + (o.cls || ''), card: n });

// ---------- names in the log
function tell(l) {
  const m = st.match, you = l.p === m.seat, nm = l.p === null ? '' : m.g.S.p[l.p].name, other = m.g.S.p[1 - (l.p ?? 0)].name;
  const w = { '{P}': you ? 'You' : nm, '{P’s}': you ? 'Your' : nm + '’s', '{their}': you ? 'your' : 'their', '{theirs}': you ? other + '’s' : 'your', '{go}': you ? 'go' : 'goes', '{they}': you ? 'you' : 'they', '{have}': 'have' };
  return l.t.replace(/\{.+?\}/g, (k) => w[k] ?? k).replace(/(: )Your/, '$1your').replace(/(: )You\b/, '$1you');
}

// ---------- the table
const phase = () => {
  const m = st.match, g = m.g, d = g?.d; if (!d) return 'none';
  if (d.who !== m.seat || m.talking) return 'wait'; if (d.k !== 'ritual' && d.k !== 'act') return d.k; return st.u.mode || d.k;
};
const need = () => { const S = st.match.g.S, p = st.match.seat, u = st.u; return cost(S, p, u.mode === 'use' ? S.name[u.f] : u.mode === 'flip' ? S.name[S.p[p].wards[u.h]] : S.name[u.c]); };
const paid = () => (st.u.pay?.length || 0) + (st.u.pip || 0);
const myWards = () => st.match.g.S.p[st.match.seat].wards;

function lit(f) {                                // can this familiar be tapped for something right now?
  const S = st.match.g.S, p = st.match.seat, d = st.match.g.d, u = st.u;
  switch (phase()) {
    case 'pick': return d.type === 'fam' && d.from.includes(f.id);
    case 'block': return d.from.includes(f.id);
    case 'clash': return f.own === p && f.at === 'a' && f.up;
    case 'send': return f.own === p && f.at !== 'a';
    case 'charm': return u.c !== undefined && f.charm === null && (f.own === p) === (S.name[u.c] !== 'Fat Leech');
    case 'ritual': return f.own === p && (f.at !== 'a' || f.up);
    default: return false;
  }
}
const chosen = (f) => { const u = st.u, h = phase(); return h === 'pick' ? u.v?.includes(f.id) : h === 'charm' ? u.f === f.id : ['clash', 'send', 'block'].includes(h) ? u.fs?.includes(f.id) : false; };

function unit(f, small) {
  const S = st.match.g.S, cl = S.clash, inn = cl && [...cl.atk, ...cl.def].includes(f.id), side = inn ? sideOf(S, f.own) : phase() === 'clash' && st.u.fs?.includes(f.id) ? st.u.fs.map((i) => fam(S, i)) : phase() === 'block' && st.u.fs?.includes(f.id) ? st.u.fs.map((i) => fam(S, i)) : [f];
  const n = power(S, f, side, (inn && cl.by !== f.own) || phase() === 'block').n, l = lit(f), on = chosen(f);
  return `<button class="unit ${small ? 'small' : ''} ${f.up ? '' : 'rest'} ${inn ? 'in' : ''} ${l ? 'lit' : ''} ${on ? 'on' : ''} ${cl && !inn ? 'out' : ''}" data-a="fam:${f.id}" data-k="fam${f.id}" data-card="${esc(f.n)}" data-fam="${f.id}" ${l ? `aria-pressed="${!!on}"` : ''} aria-label="${esc(f.n)}, Power ${n}, ${f.up ? 'standing' : 'resting'}, ${plural(f.bind.length, 'binding')}${f.tok ? (f.tok > 0 ? ', focused' : ', unfocused') : ''}${f.charm !== null ? ', wearing ' + f.charmName : ''}">
    ${ic(f.n)}<b>${esc(f.n)}</b>${small ? '' : `<small>${f.up ? '' : 'Resting. '}${f.bind.length ? plural(f.bind.length, 'binding') : 'No bindings'}</small>`}<span class="pow">${n}</span>
    <span class="tags">${f.tok ? `<em class="${f.tok > 0 ? 'spark' : 'damp'}">${f.tok > 0 ? 'Focused' : 'Unfocused'}</em>` : ''}${f.charm !== null ? `<em class="charm">${esc(f.charmName)}</em>` : ''}</span></button>`;
}
function haunt(p, i) {
  const m = st.match, S = m.g.S, q = S.p[p], f = atHaunt(S, p, i), w = q.wards[i], mine = p === m.seat, h = phase(), d = m.g.d, n = q.haunts[i];
  const can = (h === 'pick' && d.type === (mine ? 'myhaunt' : 'theirhaunt') && d.from.includes(i)) || (mine && h === 'ward' && st.u.c !== undefined && w === null) || (mine && h === 'use' && st.u.f !== undefined && st.u.at === undefined && !f);
  const flip = mine && w !== null && h === 'act' && S.clash?.by !== p;
  return `<div class="haunt ${can ? 'lit' : ''}">${f ? unit(f, true) : can ? '' : `<span class="empty">${ic(n)}</span>`}
    ${can ? `<button class="here" data-a="haunt:${i}" data-k="h${i}">Here</button>` : ''}
    <div class="hn" data-card="${esc(n)}" tabindex="0"><b>${esc(n.replace(/^The /, ''))}</b><small>${esc(C[n].text)}</small></div>
    ${w === null ? '' : flip ? `<button class="wtag lit ${st.u.h === i ? 'on' : ''}" data-a="flip:${i}" data-k="w${i}" data-card="${esc(S.name[w])}">${esc(S.name[w])}</button>` : `<span class="wtag" ${mine ? `data-card="${esc(S.name[w])}" tabindex="0"` : ''}>${mine ? esc(S.name[w]) : 'A ward'}</span>`}</div>`;
}
function circleRow(p) {
  const m = st.match, q = m.g.S.p[p], mine = p === m.seat, h = phase();
  return `<div class="circles">${KINDS.map((k) => {
    const l = q.circ.filter((c) => c.k === k), up = l.filter((c) => c.up).length, can = mine && up && (h === 'ritual' || (h === 'use' && st.u.i === undefined));
    const txt = !l.length ? 'None yet' : up === l.length ? (l.length > 1 ? `${l.length} ready` : 'Ready') : up ? `${up} of ${l.length} ready` : 'Used today';
    return `<${can ? 'button' : 'div'} class="circle ${l.length ? '' : 'none'} ${l.length && !up ? 'used' : ''} ${can ? 'lit' : ''} ${l.length > 1 ? 'pair' : ''}" ${can ? `data-a="circle:${k}" data-k="c${k}"` : 'tabindex="0"'} data-card="${k} Circle">${ic(k + ' Circle')}<b>${k}</b><small>${txt}</small>${l.length > 1 ? '<em>Focused</em>' : ''}</${can ? 'button' : 'div'}>`;
  }).join('')}</div>`;
}
function stats(p) {
  const S = st.match.g.S, q = S.p[p], mine = p === st.match.seat;
  return `<div class="who ${mine ? 'me' : 'rv'}"><h2>${mine ? 'You' : esc(q.name)}</h2><p class="homes">${q.home.map((h) => `<span>${ic(h)}${h}</span>`).join('')}</p>
    <p class="st"><span>${pips(q.pips)} ${q.pips === 1 ? 'pip' : 'pips'}</span>${mine ? '' : `<span>${plural(q.hand.length, 'card')} in hand</span><button class="link" data-a="pile:${p}:gr" data-k="rgr">Grudge ${q.gr.length}</button><button class="link" data-a="pile:${p}:disc" data-k="rdi">Discard ${q.disc.length}</button>`}</p>
    <div class="prizes" role="img" aria-label="${plural(q.prize.length, 'prize card')} left">${Array.from({ length: PRIZES }, (_, i) => `<i class="${i < q.prize.length ? 'has' : ''}"></i>`).join('')}</div><p class="pl">${plural(q.prize.length, 'prize card')} left</p></div>`;
}
function track() {
  const m = st.match, t = m.seat ? -m.g.S.track : m.g.S.track;
  return `<div class="track" role="img" aria-label="The tracker is ${t === 0 ? 'in the middle' : `${Math.abs(t)} toward ${t > 0 ? 'you' : 'your rival'}`}. ${TRACK} wins.">${[3, 2, 1, 0, -1, -2, -3].map((i) => `<i class="${i > 0 ? 'rv' : i < 0 ? 'me' : ''} ${-t === i ? 'now' : ''} ${Math.abs(i) === 3 ? 'end' : ''}">${Math.abs(i) === 3 && -t !== i ? (i > 0 ? 'They win' : 'You win') : ''}</i>`).join('')}</div>`;
}
function sins() {
  const S = st.match.g.S, h = phase();
  return `<div class="sins">${Object.keys(SINS).map((s) => {
    const x = S.sins[s], can = x.up && (h === 'clash' || (h === 'ritual' && arena(S, st.match.seat).some((f) => f.up))), hot = S.clash?.sin === s;
    return `<button class="sin ${x.up ? '' : 'down'} ${can ? 'lit' : ''} ${(h === 'clash' && st.u.sin === s) || hot ? 'on' : ''}" data-a="sin:${s}" data-k="s${s}" ${can ? '' : 'aria-disabled="true"'} aria-pressed="${st.u.sin === s || hot}" aria-label="${s}, ${x.up ? 'face up' : 'used today'}, ${plural(x.pips, 'pip')}. ${esc(SINS[s])}"><span>${ic(s)}<b>${s}</b></span><small>${hot ? 'Fighting for this' : x.up ? esc(shortSin[s]) : 'Used today'}</small>${x.pips ? pips(x.pips) : ''}</button>`;
  }).join('')}</div>`;
}
const shortSin = { Wrath: 'Focus yours or unfocus theirs', Pride: 'Bind one from your Grudge', Greed: 'Draw 3 cards', Lust: 'Move yours in, or theirs out', Envy: 'Discard a rival’s binding', Gluttony: 'Take 4 from your Grudge', Sloth: 'Stand yours up or rest theirs' };

function hand() {
  const m = st.match, S = m.g.S, q = S.p[m.seat], h = phase(), u = st.u;
  const order = S.clash ? { hex: 0, ward: 1, charm: 2, circle: 3 } : { circle: 0, charm: 1, ward: 2, hex: 3 }, l = q.hand.slice().sort((a, b) => order[card(S, a).t] - order[card(S, b).t] || S.name[a].localeCompare(S.name[b]));
  return l.map((id) => {
    const n = S.name[id], c = C[n], paying = (h === 'use' && u.at !== undefined) || (h === 'charm' && u.f !== undefined && id !== u.c);
    const can = paying || (h === 'act' && c.t === 'hex') || (h === 'cast' && c.t === 'hex') || (['ritual', 'chalk', 'ward', 'charm'].includes(h) && (c.t === 'circle' || (c.t === 'ward' && q.wards.includes(null)) || (c.t === 'charm' && S.f.some((f) => f.charm === null && (f.own === m.seat) === (n !== 'Fat Leech')))) && !(h !== 'ritual' && c.t !== { chalk: 'circle', ward: 'ward', charm: 'charm' }[h])) || (h === 'pick' && ((m.g.d.type === 'ward' && c.t === 'ward') || m.g.d.type === 'hand'));
    const tag = u.pay?.includes(id) ? 'Paying' : u.bind?.includes(id) ? 'Binding' : u.c === id ? 'This one' : u.v?.includes(id) ? 'This one' : '';
    const k = c.t === 'circle' ? null : cost(S, m.seat, n);
    const pw = S.clash && c.t === 'hex' ? spellPower(S, m.seat, n) : powText(c);
    return `<button class="card ${can ? 'lit' : ''} ${tag ? 'on' : ''}" style="${skin(n)}" data-a="hand:${id}" data-k="hd${id}" data-card="${esc(n)}" aria-label="${esc(n)}, ${typeLine(c)}${k === null ? '' : `, costs ${k}`}. ${esc((c.text || '').replace(/\*/g, ''))}">
      <b>${esc(n)}</b><span class="art">${ic(n)}${k === null ? '' : price(n, k)}</span><span class="tx">${c.t === 'circle' ? `Summon one ${c.kind} a day.` : textOf(n)}</span><span class="tag">${tag || (c.t === 'circle' ? 'Free to chalk' : c.t[0].toUpperCase() + c.t.slice(1))}${c.power === undefined ? '' : `<strong>${pw}</strong>`}</span></button>`;
  }).join('');
}

// ---------- the panel: what you can do, in words
const h2 = (t) => `<h2>${t}</h2>`;
const taught = () => store.get('lessons', []);
const coach = (m) => `<div class="coach"><p class="lt">${esc(m.L.name)}<progress max="${m.L.steps.length}" value="${m.i}" aria-label="How far through"></progress></p><p class="cs">${rich(m.say.replaceAll('**', '*'))}</p>${m.talking ? btn(m.step.next || 'Next', 'next', { cls: 'main' }) : ''}</div>`;
function panel() {
  const m = st.match; if (st.kind !== 'lesson' || m.stuck) return moves();
  if (m.done) return btn('See what’s next', 'showover', { cls: 'main' });
  return coach(m) + (!m.talking ? moves() : m.g.S.clash ? clashScore() : '');
}
function moves() {
  const m = st.match, g = m.g, S = g.S, p = m.seat, q = S.p[p], d = g.d, h = phase(), u = st.u, rv = esc(S.p[1 - p].name);
  if (m.stuck) return h2('The game stopped') + `<p>${esc(m.stuck)}</p>` + btn('Back to the start', 'home', { cls: 'main' });
  if (!d) return h2(S.win === p ? 'You won' : 'You lost') + btn('See how it ended', 'showover', { cls: 'main' });
  const back = btn('Do something else', 'back'), res = S.result ? result() : '';
  if (h === 'wait') return (S.clash ? clashScore() : res) + h2(S.clash ? { block: `${rv} is choosing blockers`, act: `${rv}’s go` }[d.k] || `${rv} is choosing` : d.k === 'pick' ? `${rv} is choosing` : `${rv}’s turn`) + `<p class="dim">${S.clash && d.k === 'act' ? 'They can cast a hex, flip a ward or pass.' : ''}</p><p class="dots" aria-hidden="true"><i></i><i></i><i></i></p>`;
  if (h === 'ritual') {
    const has = (t) => q.hand.some((i) => card(S, i).t === t), fight = arena(S, p).some((f) => f.up) && Object.values(S.sins).some((s) => s.up);
    const acts = [['clash', 'Declare a clash', fight], ['send', 'Send a wave', fams(S, p).some((f) => f.at !== 'a')], ['use', 'Use a circle', q.circ.some((c) => c.up)], ['chalk', 'Chalk a circle', has('circle')], ['ward', 'Set a ward', has('ward') && q.wards.includes(null)], ['charm', 'Play a charm', q.hand.some((i) => card(S, i).t === 'charm' && S.f.some((f) => f.charm === null && (f.own === p) === (S.name[i] !== 'Fat Leech')))], ['draw', 'Draw a card', q.deck.length + q.disc.length > 0], ['brood', 'Brood', q.gr.length > 0]];
    return res + h2(`Your turn. ${q.rit === 1 ? 'Last ritual' : `${q.rit} rituals left`}.`) + `<div class="acts">${acts.map(([k, n, ok]) => btn(n, 'act:' + k, { off: !ok, cls: k === 'clash' && ok ? 'main' : '' })).join('')}</div><p class="dim">${hint(q, S, fight)}</p>`;
  }
  if (h === 'chalk') return h2('Chalk a circle') + (u.c === undefined ? '<p>Pick a circle from your hand.</p>' : `<p>${esc(S.name[u.c])}. It’s free, and you can use it straight away.</p>${q.circ.some((c) => c.k === card(S, u.c).kind) ? `<p>You’ve one out already, so your ${card(S, u.c).kind}s will arrive focused.</p>` : ''}` + btn('Chalk it', 'go', { cls: 'main' })) + back;
  if (h === 'ward') return h2('Set a ward') + (u.c === undefined ? '<p>Pick a ward from your hand.</p>' : `<p>Which haunt holds ${esc(S.name[u.c])}? ${rv} sees a ward, not which one.</p><div class="acts">${[0, 1, 2].filter((i) => q.wards[i] === null).map((i) => btn(esc(q.haunts[i].replace(/^The /, '')), 'haunt:' + i, { k: 'ph' + i })).join('')}</div>`) + back;
  if (h === 'send') return h2('Send a wave') + `<p>Tap who’s going. Nothing fights yet.</p>` + btn(u.fs.length ? `Send ${esc(and(u.fs.map((i) => fam(S, i).n)))}` : 'Pick somebody', 'go', { cls: 'main', off: !u.fs.length }) + back;
  if (h === 'clash') {
    const s = u.fs.map((i) => fam(S, i)), sum = s.reduce((a, f) => a + power(S, f, s, false).n, 0), def = arena(S, 1 - p).filter((f) => f.up), dn = def.reduce((a, f) => a + power(S, f, def, true).n, 0);
    return h2('Declare a clash') + `<p><b>1.</b> Tap who’s fighting. ${s.length ? `<span class="p1">${esc(and(s.map((f) => f.n)))}, ${sum} Power</span>` : ''}</p><p><b>2.</b> Tap a sin to fight for. ${u.sin ? `<span class="p1">${u.sin}${S.sins[u.sin].pips ? `, and its ${plural(S.sins[u.sin].pips, 'pip')}` : ''}</span>` : ''}</p>
      ${u.sin ? `<p class="dim">If you win: ${esc(SINS[u.sin])}</p>` : ''}<p class="dim">${def.length ? `${rv} can block with up to ${dn}, plus hexes and wards.` : `${rv} has nobody standing to block, but can still cast hexes and flip wards.`}</p>` + btn(!s.length ? 'Pick who’s fighting' : !u.sin ? 'Pick a sin' : `Fight for ${u.sin}`, 'go', { cls: 'main', off: !s.length || !u.sin }) + back;
  }
  if (h === 'brood') return h2('Brood') + (u.take === undefined ? '<p>Take which card back into your hand?</p>' : `<p>You’re taking ${esc(S.name[u.take])}. Now pick one to put on the bottom of your deck.</p>`) + `<div class="rows">${q.gr.filter((i) => i !== u.take).map((i) => row(S.name[i], 'brood:' + i)).join('')}</div>` + back;
  if (h === 'use') return usePanel(back);
  if (h === 'charm') {
    if (u.c === undefined) return h2('Play a charm') + '<p>Pick a charm from your hand.</p>' + back;
    if (u.f === undefined) return h2(esc(S.name[u.c])) + `<p>${S.name[u.c] === 'Fat Leech' ? 'Tap a rival familiar to put it on.' : 'Tap one of your familiars.'} Each one can wear one charm.</p>` + back;
    return h2(`${esc(S.name[u.c])} on ${esc(fam(S, u.f).n)}`) + payLine('hand') + btn('Play it', 'go', { cls: 'main', off: paid() !== need() }) + back;
  }
  // in a clash, or answering a card
  const score = S.clash ? clashScore() : res;
  if (h === 'block') return score + h2(`${rv} is attacking for ${total(S, 1 - p)}`) + `<p>Tap who’s blocking: all of them, some or none. Whoever blocks rests after, unless a card says otherwise.</p>` + btn(u.fs.length ? `Block with ${esc(and(u.fs.map((i) => fam(S, i).n)))}` : 'Don’t block', 'go', { cls: 'main' });
  if (h === 'act') {
    const can = q.hand.some((i) => card(S, i).t === 'hex'), w = S.clash.by !== p && q.wards.some((x) => x !== null);
    return score + h2('Your go') + `<p>${can || w ? `${can ? 'Tap a hex in your hand' : ''}${can && w ? ', or tap ' : w ? 'Tap ' : ''}${w ? 'one of your wards to flip it' : ''}. Or pass.` : 'You’ve no hexes to cast, so all you can do is pass.'} ${S.clash.passes ? `${rv} just passed, so if you pass too, that’s the clash.` : ''}</p>` + btn('Pass', 'pass', { cls: can || w ? '' : 'main' });
  }
  if (h === 'cast' || h === 'flip') { const n = h === 'cast' ? S.name[u.c] : S.name[myWards()[u.h]]; return score + h2(`${esc(n)}, for ${spellPower(S, p, n, u.pay.length)}`) + `<p>${textOf(n)}</p>` + payLine('gr') + btn(h === 'cast' ? 'Cast it' : 'Flip it', 'go', { cls: 'main', off: paid() !== need() }) + btn('Don’t', 'back'); }
  return score + pickPanel(d);
}
function hint(q, S, fight) {
  const p = st.match.seat; if (!q.circ.length) return 'Start by chalking a circle. It’s how familiars get here.';
  if (q.circ.some((c) => c.up) && !S.f.some((f) => f.own === p)) return 'You’ve a circle ready. Use it to summon somebody.';
  if (!fight && fams(S, p).some((f) => f.at !== 'a')) return 'Your familiars are on haunts. Send them to the arena before they can fight or block.';
  return 'You can tap cards, circles and familiars too.';
}
function payLine(list) {
  const S = st.match.g.S, q = S.p[st.match.seat], u = st.u, n = need(), left = n - paid(), w = list === 'gr' ? 'Bury' : 'Seethe';
  if (!n) return '<p>It’s free.</p>';
  return `<p><b>${w} ${n}.</b> ${left > 0 ? `${list === 'gr' ? 'Pick cards from your Grudge' : 'Tap cards in your hand'}${q.pips ? ' or spend pips' : ''}. ${left} to go.` : 'Paid.'}</p>` + pipLine('pip', left > 0)
    + (list === 'gr' ? `<div class="rows">${q.gr.map((i) => row(S.name[i], 'pay:' + i, { on: u.pay.includes(i), sub: typeLine(card(S, i)) })).join('') || '<p class="dim">Your Grudge is empty.</p>'}</div>` : '');
}
const pipLine = (k, more) => { const q = st.match.g.S.p[st.match.seat], u = st.u, left = q.pips - (u.pip || 0) - (u.bpip || 0); return q.pips ? `<div class="pl2">${btn(`${pips(left)} Spend a pip`, k + ':1', { off: !more || !left })}${u[k] ? btn(`Take back ${u[k]}`, k + ':0') : ''}</div>` : ''; };
function usePanel(back) {
  const m = st.match, S = m.g.S, p = m.seat, q = S.p[p], u = st.u;
  if (u.i === undefined) return h2('Use a circle') + `<div class="acts">${KINDS.filter((k) => q.circ.some((c) => c.k === k && c.up)).map((k) => btn(k, 'circle:' + k, { k: 'pc' + k })).join('')}</div>` + back;
  const k = q.circ[u.i].k;
  if (u.f === undefined) return h2(`Summon a ${k}`) + `<div class="rows">${q.fdeck.filter((i) => card(S, i).kind === k).map((i) => { const n = S.name[i], c = cost(S, p, n), ok = q.hand.length + q.pips >= c; return row(n, 'summon:' + i, { off: !ok, sub: `<span class="pr">${price(n, c)} Seethe ${c}</span>${textOf(n)}`, end: `<span class="pow">${C[n].power}</span>` }); }).join('') || `<p>Every ${k} you have is already out.</p>`}</div>` + back;
  const n = S.name[u.f];
  if (u.at === undefined) return h2(`Where does ${esc(n)} go?`) + `<div class="acts">${freeHaunts(S, p).map((i) => btn(esc(q.haunts[i].replace(/^The /, '')), 'haunt:' + i, { k: 'ph' + i })).join('')}</div>` + back;
  const done = paid() === need(), b = u.bind.length + u.bpip;
  return h2(`Summon ${esc(n)}`) + payLine('hand') + (done ? `<p><b>Bindings: ${b} of 2.</b> ${b < 2 ? 'Tap up to 2 more cards or pips to slide under it. Each one keeps it here another night.' : 'That’s the most it can start with.'}</p>${b < 2 || u.bpip ? pipLine('bpip', b < 2) : ''}` : '') + btn('Summon it', 'go', { cls: 'main', off: !done }) + back;
}
function pickPanel(d) {
  const S = st.match.g.S, u = st.u, one = d.max === 1 && d.min === 1; let l;
  const label = { myhaunt: (i) => S.p[st.match.seat].haunts[i], theirhaunt: (i) => S.p[1 - st.match.seat].haunts[i], mycircle: (i) => S.p[st.match.seat].circ[i].k + ' Circle', theircircle: (i) => S.p[1 - st.match.seat].circ[i].k + ' Circle', top: () => 'Your top card' }[d.type];
  const from = d.type === 'ward' ? d.from.filter((i) => card(S, i).t === 'ward') : d.type === 'deck' ? d.from.filter((i, x, a) => card(S, i).t === 'circle' && a.findIndex((j) => S.name[j] === S.name[i]) === x) : d.from;
  if (d.type === 'fam') l = from.map((i) => { const f = fam(S, i); return row(f.n, 'pick:' + i, { on: u.v.includes(i), sub: `${f.own === st.match.seat ? 'Yours' : 'Theirs'}, ${plural(f.bind.length, 'binding')}${f.tok ? (f.tok > 0 ? ', focused' : ', unfocused') : ''}` }); });
  else if (label) l = from.map((i) => row(label(i), 'pick:' + i, { on: u.v.includes(i) }));
  else l = from.map((i) => row(S.name[i], 'pick:' + i, { on: u.v.includes(i) }));
  return h2(esc(d.why)) + `<p>${esc(d.text)}</p><div class="rows">${l.join('') || '<p class="dim">Nothing fits.</p>'}</div>` + (one ? '' : btn(u.v.length ? 'That’s it' : d.may ? 'Skip it' : `Pick ${d.min}`, 'go', { cls: 'main', off: u.v.length < d.min }));
}
function clashScore() {
  const S = st.match.g.S, cl = S.clash, me = st.match.seat;
  const col = (p, c) => { const s = sideOf(S, p); return `<div class="${c}"><b>${p === me ? 'You' : esc(S.p[p].name)}</b><strong>${total(S, p)}</strong>${s.map((f) => { const x = power(S, f, s, cl.by !== p); return `<small>${esc(f.n)} ${x.n}${x.n !== x.base ? ` (${x.base} printed)` : ''}</small>`; }).join('')}${cl.cards[p].map((h) => `<small>${esc(h.name)} +${h.n}</small>`).join('')}${s.length || cl.cards[p].length ? '' : '<small>Nobody</small>'}</div>`; };
  return `<div class="score" aria-label="The clash for ${cl.sin}">${col(me, 'me')}${col(1 - me, 'rv')}</div>`;
}
function result() {
  const S = st.match.g.S, r = S.result, me = r.by === st.match.seat, w = r.tie ? null : r.won === me;
  return `<p class="res ${w === null ? '' : w ? 'me' : 'rv'}">${r.tie ? `${r.sin} was a tie at ${r.A}.` : `${w ? 'You' : esc(S.p[1 - st.match.seat].name)} won the ${r.sin} clash, ${Math.max(r.A, r.D)} to ${Math.min(r.A, r.D)}.`}</p>`;
}
const ritTokens = (p) => { const q = st.match.g.S.p[p]; return `<div class="rits ${p === st.match.seat ? 'me' : 'rv'}"><span>${Array.from({ length: RITUALS }, (_, i) => `<i class="${i < q.rit ? 'has' : ''}"></i>`).join('')}</span><small>${p === st.match.seat ? 'You' : esc(q.name)}: ${q.rit} left</small></div>`; };

function tableView() {
  const m = st.match, S = m.g.S, p = m.seat, r = 1 - p, q = S.p[p];
  return `<div class="table ${S.clash ? 'clashing' : ''}"><h1 class="vh">Grudge, the table</h1>
  <aside class="rail">${stats(r)}${track()}${stats(p)}</aside>
  <section class="board">
    <div class="line rv">${circleRow(r)}<div class="haunts">${[0, 1, 2].map((i) => haunt(r, i)).join('')}</div></div>
    <div class="arena rv"><h3>${esc(S.p[r].name)}’s arena</h3>${arena(S, r).map((f) => unit(f)).join('')}</div>
    ${sins()}
    <div class="arena me"><h3>Your arena</h3>${arena(S, p).map((f) => unit(f)).join('')}</div>
    <div class="line me">${circleRow(p)}<div class="haunts">${[0, 1, 2].map((i) => haunt(p, i)).join('')}</div></div>
    <div class="low"><div class="hand" data-scroll="hand">${hand() || '<p class="dim">Your hand is empty.</p>'}</div>
      <div class="piles">${pile(p, 'gr', 'Grudge', q.gr.length, q.gr.length ? S.name[q.gr.at(-1)] + ' on top' : 'Empty')}<div class="pile"><b>Spell deck</b><small>${plural(q.deck.length, 'card')}</small></div>${pile(p, 'fdeck', 'Familiars', q.fdeck.length, `${q.fdeck.length} at home`)}${pile(p, 'disc', 'Discard', q.disc.length, plural(q.disc.length, 'card'))}</div></div>
  </section>
  <aside class="panel"><div class="top"><span>Day ${S.day}</span><span><button class="link" data-a="help" data-k="help">Rules</button><button class="link" data-a="leave" data-k="leave">Leave</button></span></div>
    <div class="ritrow">${ritTokens(p)}${ritTokens(r)}</div>${st.status ? `<p class="warn">${esc(st.status)}</p>` : ''}
    <div class="do" aria-live="polite" data-scroll="do">${panel()}${st.note ? `<p class="warn">${esc(st.note)}</p>` : ''}</div>
    <div class="log" ${st.kind === 'lesson' ? 'hidden' : ''} data-scroll="log" tabindex="0" role="log" aria-label="What’s happened">${S.log.slice(-60).map((l, i, a) => `${!i || a[i - 1].day !== l.day ? `<h4>Day ${l.day || 1}</h4>` : ''}<p>${esc(tell(l))}</p>`).join('')}</div>
    <div class="peek" hidden></div></aside></div>`;
}
const pile = (p, z, n, len, sub) => `<button class="pile" data-a="pile:${p}:${z}" data-k="pl${z}" ${len ? '' : 'aria-disabled="true"'}><b>${n}</b><small>${esc(sub)}</small></button>`;

// ---------- other screens
const credit = '<p class="credit">Card drawings are built from icons at <a href="https://game-icons.net">game-icons.net</a>, used under CC BY 3.0.</p>';
const nameField = () => `<label class="fl">Your name<input id="name" maxlength="24" autocomplete="nickname" value="${esc(st.name)}" placeholder="What should they call you?"></label>`;
function deckPick() {
  return `<fieldset class="dp"><legend>Your deck</legend>${decks().map((d) => { const bad = deckProblems(d.deck).length; return btn(`<span class="hs">${d.deck.home.map((h) => ic(h)).join('')}</span><span><b>${esc(d.name)}</b><small>${bad ? 'Not finished yet' : and(d.deck.home)}</small></span>`, 'deck:' + d.id, { on: d.id === deckNow().id, cls: 'dk', off: bad }); }).join('')}</fieldset>`;
}
// How to play: three levels, as a page of its own or on top of a game.
const fillRules = (h) => h.replace(/\{\{(.+?)\}\}/g, (_, n) => ic(n)).replace('<!--sins-->', `<ul class="pics">${Object.keys(SINS).map((s) => `<li>${ic(s)}<span><b>${s}.</b> ${esc(SINS[s])}</span></li>`).join('')}</ul>`).replace('<!--haunts-->', `<ul class="pics">${Object.keys(C).filter((n) => C[n].t === 'haunt').map((n) => `<li>${ic(n)}<span><b>${esc(n)}.</b> ${esc(C[n].text)}</span></li>`).join('')}</ul>`);
function learn(inGame) {
  const i = Math.max(0, LEVELS.findIndex((l) => l.id === st.level)), l = LEVELS[i], next = LEVELS[i + 1];
  return `<div class="learn"><h1>How to play</h1><nav class="lv" aria-label="Levels">${LEVELS.map((x, n) => btn(`<span><b>${n + 1}. ${x.name}</b><small>${x.line}</small></span>`, 'level:' + x.id, { on: x === l })).join('')}</nav>
    ${inGame ? '' : `<div class="tryit"><p><b>${taught().includes(l.id) ? 'Play it again' : 'Learn it by playing'}: ${LESSONS[i].name}</b><small>${LESSONS[i].line}</small></p>${btn('Start the lesson', 'lesson:' + i, { cls: 'main' })}</div>`}
    <div class="rules">${fillRules(l.html)}</div><div class="bb">${next ? btn(`Next: ${next.name}`, 'level:' + next.id, { k: 'nextlv' }) : ''}${inGame ? btn('Back to the game', 'close', { cls: 'main' }) : btn('Play the practice rival', 'practice') + btn('Back to the start', 'home')}</div></div>`;
}
const views = {
  learn: () => learn(false),
  home: () => { const s = store.get('match', null), nl = LESSONS.find((l) => !taught().includes(l.id)); return `<div class="home"><div class="hero"><h1>Grudge</h1><p>You both learned from the same teacher, who died without saying which of you was the favourite.</p>
    <div class="bb">${s ? btn('Back to your game', 'resume', { cls: 'main big' }) : ''}${nl ? btn(taught().length ? `Lesson ${LESSONS.indexOf(nl) + 1}: ${nl.name}` : 'Learn by playing', 'lesson:' + LESSONS.indexOf(nl), { k: 'learnplay', cls: s ? 'big' : 'main big' }) : ''}${btn('Play the practice rival', 'practice', { cls: s || nl ? 'big' : 'main big' })}${btn('Play a person', 'online', { cls: 'big' })}${btn('Build a deck', 'build', { cls: 'big' })}${btn('How to play', 'help', { cls: 'big' })}</div></div>
    <div class="gang" aria-hidden="true">${['Furnace Hound', 'The Dog Walker', 'Counted Sheep', 'Bin Raccoon', 'Substitute Teacher', 'Lab Rat', 'The Sandman', 'Junkyard Dog', 'Undertow'].map((n) => ic(n)).join('')}</div>${credit}</div>`; },
  practice: () => `<div class="set"><h1>Practice</h1><p>The rival is quick and not very sly. It plays by the same rules, and it can’t see your hand.</p>${deckPick()}
    <fieldset class="dp"><legend>Their deck</legend>${STARTERS.map((d) => btn(`<span class="hs">${d.deck.home.map((h) => ic(h)).join('')}</span><span><b>${esc(d.name)}</b><small>${and(d.deck.home)}</small></span>`, 'rdeck:' + d.id, { on: st.rdeck === d.id, cls: 'dk' })).join('')}${btn('<span><b>Surprise me</b><small>Any two schools</small></span>', 'rdeck:any', { on: st.rdeck === 'any', cls: 'dk' })}</fieldset>
    <div class="bb">${btn('Flip for who goes first', 'startbot', { cls: 'main big' })}${btn('Back', 'home', { cls: 'big' })}</div></div>`,
  online: () => { const t = st.table; return `<div class="set"><h1>Play a person</h1>${t === undefined ? '<p>Checking the line…</p>' : t === null ? `<p>This page can’t carry a game between two people from where you’ve opened it. You can still play the practice rival.</p>${btn('Play the practice rival', 'practice', { cls: 'main' })}` : `
    <p>You both need to be here at the same time. A game runs about six days, with three rituals each a day.${t.kind === 'claude' ? ' They need this page shared with them, and permission to change it.' : t.kind === 'peer' ? ' Your two browsers connect straight to each other, which can show each of you the other’s internet address, so play with people you know.' : ''}</p>${nameField()}${deckPick()}
    <div class="two"><section><h2>Start a game</h2><p>You get a code to send them. They call the coin.</p>${btn('Get a code', 'host', { cls: 'main', off: !!st.busy })}</section>
    <section><h2>Join one</h2><label class="fl">The code they sent<input id="code" maxlength="60" autocapitalize="off" autocomplete="off" spellcheck="false" value="${esc(st.code)}"></label><p>Call the coin:</p><div class="bb">${btn('Heads', 'call:heads', { on: st.call === 'heads' })}${btn('Tails', 'call:tails', { on: st.call === 'tails' })}</div>${btn('Sit down', 'join', { cls: 'main', off: !!st.busy })}</section></div>`}
    ${st.busy ? `<p>${esc(st.busy)}</p>` : ''}${st.note ? `<p class="warn">${esc(st.note)}</p>` : ''}${btn('Back', 'home')}</div>`; },
  waiting: () => `<div class="set mid"><h1>${st.match.stuck ? 'That didn’t work' : 'Waiting for your rival'}</h1>${st.match.stuck ? `<p>${esc(st.match.stuck)}</p>` : st.match.seat ? '<p>You’re in. Your half of the coin is on its way to them.</p>' : `<p>Send them this code. They open the game, choose Play a person and type it in.${st.kind === 'claude' ? '' : ' Or send them the link.'}</p><p class="code">${esc(st.code)}</p>${btn(st.kind !== 'claude' ? 'Copy a link' : 'Copy the code', 'copy', { cls: 'main' })}<p class="dim">Keep this page open.</p>`}${st.status ? `<p class="warn">${esc(st.status)}</p>` : ''}${st.note ? `<p>${esc(st.note)}</p>` : ''}${btn('Give up on this game', 'drop')}</div>`,
  coin: () => `<div class="set mid coinv"><h1 id="ct" aria-live="polite">${st.match ? 'It’s in the air' : 'Call it'}</h1><div class="stage"><div class="toss"><div class="coin">${Array.from({ length: 9 }, (_, i) => `<i style="transform:translateZ(${i - 4}px)"></i>`).join('')}<b class="hd">${ic('Basement Vampire')}<span>Heads</span></b><b class="tl">${ic('Lab Rat')}<span>Tails</span></b></div></div><div class="shade"></div></div>
    <p id="cs">${st.match ? '' : 'Win it and you go first.'}</p><div class="bb" id="cb">${st.match ? '' : btn('Heads', 'flipbot:heads', { cls: 'main big' }) + btn('Tails', 'flipbot:tails', { cls: 'main big' })}</div></div>`,
  table: tableView,
  build: buildView,
};
function buildView() {
  const e = st.edit, d = e.deck, bad = deckProblems(d), count = (n) => (C[n].t === 'familiar' ? +d.familiars.includes(n) : d.spells.filter((x) => x === n).length), max = (n) => (C[n].t === 'familiar' ? 1 : C[n].t === 'circle' ? 4 : 2);
  const tabs = ['All', 'In your deck', ...Object.keys(SCHOOLS), 'Unschooled'];
  const list = Object.keys(C).filter((n) => C[n].t !== 'haunt' && (st.filter === 'All' || (st.filter === 'In your deck' ? count(n) : (C[n].school || 'Unschooled') === st.filter)));
  const groups = [['familiar', 'Familiars'], ['circle', 'Circles'], ['hex', 'Hexes'], ['charm', 'Charms'], ['ward', 'Wards']];
  return `<div class="build"><header><h1 class="vh">Build a deck</h1><label class="fl">Deck name<input id="dname" maxlength="30" value="${esc(e.name)}"></label><p class="cnt"><b class="${d.familiars.length === 12 ? 'ok' : ''}">${d.familiars.length} of 12 familiars</b><b class="${d.spells.length === 40 ? 'ok' : ''}">${d.spells.length} of 40 spells</b></p><div class="bb">${btn('Save', 'savedeck', { cls: 'main' })}${st.mine.some((x) => x.id === e.id) ? btn('Delete', 'deldeck') : ''}${btn('Back', 'home')}</div></header>
    <p class="msg">${bad.length ? esc(bad[0]) : 'It’s ready to play.'}${st.note ? ' ' + esc(st.note) : ''}</p>
    <fieldset class="homes2"><legend>Home schools. Cards from anywhere else cost 1 more for each mark.</legend>${Object.keys(SCHOOLS).map((s) => btn(`${ic(s)}${s}`, 'homes:' + s, { on: d.home.includes(s), cls: 'sc' })).join('')}</fieldset>
    <div class="bb start">${btn('Fill it from your home schools', 'fill', { off: d.home.length !== 2 })}${btn('Empty it', 'empty')}</div>
    <nav class="tabs" aria-label="Which cards to show" data-scroll="tabs">${tabs.map((t) => btn(t, 'filter:' + t, { on: st.filter === t })).join('')}</nav>
    ${groups.map(([t, title]) => { const l = list.filter((n) => C[n].t === t); return l.length ? `<h2>${title}</h2><div class="lib">${l.map((n) => { const k = count(n), c = C[n], off = c.school && !d.home.includes(c.school); return `<div class="lc ${k ? 'has' : ''}" style="--f:${tone(n)}" data-card="${esc(n)}">${ic(n)}<div><b>${esc(n)}</b><small>${typeLine(c)}${t === 'circle' ? '' : `. ${costWord(c)} ${c.cost + (off ? c.marks : 0)}`}${c.power !== undefined ? `. Power ${powText(c)}` : ''}</small><p>${textOf(n)}</p></div><span class="ct">${btn('−', 'less:' + n, { off: !k })}<b aria-label="${k} in the deck">${k}</b>${btn('+', 'more:' + n, { off: k >= max(n) })}</span></div>`; }).join('')}</div>` : ''; }).join('')}</div>`;
}
function overSheet() {
  if (st.kind === 'lesson') { const m = st.match, k = m.n + 1, nx = LESSONS[k]; return `<div class="over"><h1>${nx ? 'Nicely done' : 'You win'}</h1><p>${esc(m.L.done)}</p><div class="bb">${nx ? btn(`Lesson ${k + 1}: ${nx.name}`, 'lesson:' + k, { cls: 'main big' }) + btn('Play the practice rival', 'practice', { cls: 'big' }) : btn('Play the practice rival', 'practice', { cls: 'main big' })}${btn(`Read the ${{ fundamental: 'fundamentals', basic: 'basics', advanced: 'advanced rules' }[m.L.id]}`, 'read:' + m.L.id, { cls: 'big' })}${btn('Back to the start', 'home', { cls: 'big' })}</div></div>`; }
  const m = st.match, S = m.g.S, won = S.win === m.seat, rv = S.p[1 - m.seat].name;
  const how = { track: won ? 'You pulled the tracker all the way to your end.' : `${rv} pulled the tracker all the way to their end.`, prize: won ? `${rv} had to take a prize card and had none left.` : 'You had to take a prize card and had none left.', concede: won ? `${rv} left the table.` : 'You left the table.' }[S.how];
  return `<div class="over"><h1>${won ? 'You win' : `${esc(rv)} wins`}</h1><p>${esc(how)}</p><p class="dim">Day ${S.day}. ${st.kind === 'bot' ? '' : m.checked === null ? 'Waiting for their deck so we can check it.' : m.checked === '' ? 'Both decks opened and checked. Every card was real.' : `Their deck didn’t check out. ${esc(m.checked)}`}</p><div class="bb">${st.kind === 'bot' ? btn('Play again', 'again', { cls: 'main big' }) : btn('Another game', 'online', { cls: 'main big' })}${btn('Look at the table', 'close', { cls: 'big' })}${btn('Back to the start', 'home', { cls: 'big' })}</div></div>`;
}

// ---------- drawing
let holding = false;
function draw() {
  if (holding) return;
  const m = st.match;
  if (m?.g && st.view === 'table' && st.un !== m.g.S.n) { fresh(); }
  const k = document.activeElement?.dataset?.k, id = document.activeElement?.id, sel = document.activeElement?.selectionStart, sc = {};
  app.querySelectorAll('[data-scroll]').forEach((e) => { sc[e.dataset.scroll] = [e.scrollLeft, e.scrollTop, e.scrollHeight - e.clientHeight - e.scrollTop < 40]; });
  app.className = 'v-' + st.view + (st.kind === 'lesson' ? ' lesson' : ''); app.innerHTML = views[st.view]();
  app.querySelectorAll('[data-scroll]').forEach((e) => { const s = sc[e.dataset.scroll]; if (e.dataset.scroll === 'log') e.scrollTop = !s || s[2] ? 1e6 : s[1]; else if (s && e.dataset.scroll !== 'do') { e.scrollLeft = s[0]; e.scrollTop = s[1]; } else if (s && st.un === st.lastDo) e.scrollTop = s[1]; });
  st.lastDo = st.un;
  if (id && $('#' + id)) { const e = $('#' + id); e.focus({ preventScroll: true }); try { e.setSelectionRange(sel, sel); } catch { /* not a text field */ } } else if (k) (app.querySelector(`[data-k="${CSS.escape(k)}"]`) || $('.panel .b.main') || document.body).focus?.({ preventScroll: true });
  if ((st.kind === 'lesson' ? m?.done : m?.over) && st.view === 'table' && !st.over) { st.over = true; setTimeout(() => open(overSheet, 'over'), 700); }
  else if (sheet.dataset.kind === 'over' && !sheet.hidden) sheet.firstElementChild.innerHTML = overSheet();
  paintPeek(); if (st.kind === 'lesson') point(); else aim();
}
// In a lesson, light up what to tap, and bring it into view on a phone.
function point() {
  const m = st.match; if (st.view !== 'table' || !m || m.done) return;
  const l = m.keys.flatMap((k) => [...app.querySelectorAll(`[data-k="${CSS.escape(k)}"]`)]); l.forEach((e) => e.classList.add('glow'));
  const e = l[0], key = m.i + (l[0]?.dataset.k || ''); if (e && st.aim !== key && innerWidth <= 999 && !e.closest('.panel')) e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: few.matches ? 'auto' : 'smooth' });
  if (e && st.aim !== key && e.closest('.panel')) e.scrollIntoView({ block: 'nearest' }); st.aim = key;
}
// On a phone, bring the part of the table you need above the panel.
function aim() {
  if (st.view !== 'table' || !st.match.g || innerWidth > 999) { st.aim = ''; return; }
  const h = phase(), u = st.u, d = st.match.g.d;
  const to = h === 'chalk' || h === 'act' || h === 'cast' || (['ward', 'charm'].includes(h) && u.c === undefined) || (h === 'use' && u.at !== undefined) || (h === 'charm' && u.f !== undefined) || (h === 'pick' && ['hand', 'ward'].includes(d.type)) ? '.low' : h === 'clash' ? (u.fs.length ? '.sins' : '.arena.me') : h === 'block' ? '.arena.me' : h === 'send' || h === 'ward' || (h === 'use' && u.f !== undefined) ? '.line.me' : h === 'charm' ? (st.match.g.S.name[u.c] === 'Fat Leech' ? '.arena.rv' : '.arena.me') : st.match.g.S.clash ? '.arena.rv' : '';
  const key = to + st.un; if (to && st.aim !== key) $(to).scrollIntoView({ block: 'end', behavior: few.matches ? 'auto' : 'smooth' }); st.aim = key;
}
// A new decision: forget half-made choices, set sensible starting ones, and answer the questions that have only one answer.
function fresh() {
  const m = st.match, S = m.g.S, d = m.g.d; st.un = S.n; st.note = ''; st.u = { mode: null, v: [], fs: [], pay: [], pip: 0, bind: [], bpip: 0 };
  const days = S.log.filter((l) => l.day > st.seen); if (S.day > st.seen) { if (st.seen) dayCard(S); st.seen = S.day; } void days;
  if (!d || d.who !== m.seat || st.kind === 'lesson') return;
  if (d.k === 'pick') {
    const from = d.type === 'ward' ? d.from.filter((i) => card(S, i).t === 'ward') : d.type === 'deck' ? d.from.filter((i) => card(S, i).t === 'circle') : d.from;
    const only = d.may ? (from.length ? null : []) : d.from.length === d.min && !['peek'].includes(d.type) ? d.from : null;
    if (only) setTimeout(() => { if (m.g.d === d) send({ v: only }); }, 350);
  }
}
function dayCard(S) {
  const t = S.log.filter((l) => l.day === S.day - 1 && l.t.startsWith('The Toll')).at(-1);
  const e = document.createElement('div'); e.className = 'day'; e.innerHTML = `<b>Day ${S.day}</b><span>${esc(t ? t.t : '')}</span>`; document.body.append(e); setTimeout(() => e.remove(), few.matches ? 1800 : 2600);
}
function send(ans) { const bad = st.match.play(ans); if (bad) { st.note = bad; draw(); } }

let peeked = null;
function paintPeek() {
  const e = $('.peek'); if (!e) return; const p = peeked; if (!p || (p.f !== undefined && !fam(st.match.g.S, p.f))) { e.hidden = true; return; }
  e.innerHTML = face(p.n, p.f !== undefined ? fam(st.match.g.S, p.f) : null); e.hidden = false;
}
const spot = (t) => { const e = t.closest?.('[data-card]'); return e && { n: e.dataset.card, f: e.dataset.fam ? Number(e.dataset.fam) : undefined }; };
app.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; peeked = spot(e.target) || null; paintPeek(); });
app.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { peeked = spot(e.target) || null; paintPeek(); } });
app.addEventListener('contextmenu', (e) => { const p = spot(e.target); if (p && matchMedia('(hover: none)').matches) { e.preventDefault(); openCard(p); } });
const openCard = (p) => open(() => `<div class="one">${face(p.n, p.f !== undefined && st.match?.g ? fam(st.match.g.S, p.f) : null)}${btn('Close', 'close', { cls: 'main' })}</div>`, 'card');

let backTo = null;
function open(fn, kind) { if (sheet.hidden) backTo = document.activeElement?.dataset?.k; sheet.dataset.kind = kind; sheet.innerHTML = `<div class="box" role="dialog" aria-modal="true" tabindex="-1">${fn()}</div>`; sheet.hidden = false; app.inert = true; sheet.firstElementChild.focus(); }
function shut() { sheet.hidden = true; sheet.innerHTML = ''; app.inert = false; if (backTo) app.querySelector(`[data-k="${CSS.escape(backTo)}"]`)?.focus({ preventScroll: true }); }
sheet.addEventListener('click', (e) => { if (e.target === sheet) shut(); });
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!sheet.hidden) shut(); else if (st.view === 'table' && st.u.mode) act.back(); });

// ---------- the coin
async function flip() {
  const m = st.match; st.view = 'coin'; holding = false; draw(); holding = true;
  const coin = $('.coin'), toss = $('.toss'), shade = $('.shade'), turn = m.coin === 'tails' ? 180 : 0, mine = m.first === m.seat;
  if (few.matches) { coin.style.transform = `rotateX(${turn}deg)`; await coin.animate([{ opacity: 0 }, { opacity: 1 }], 300).finished; }
  else {
    const T = 2300, up = 'cubic-bezier(.2,.7,.4,1)', down = 'cubic-bezier(.6,0,.85,.4)', H = Math.min(230, innerHeight * 0.24);
    toss.animate([{ transform: 'translateY(0) scale(1)', easing: 'ease-out' }, { transform: 'translateY(14px) scale(.97)', offset: 0.07, easing: up }, { transform: `translateY(-${H}px) scale(1.16)`, offset: 0.44, easing: down }, { transform: 'translateY(0) scale(1)', offset: 0.8, easing: up }, { transform: 'translateY(-26px) scale(1.02)', offset: 0.87, easing: down }, { transform: 'translateY(0)', offset: 0.94, easing: up }, { transform: 'translateY(-6px)', offset: 0.97, easing: down }, { transform: 'translateY(0)' }], { duration: T, fill: 'forwards' });
    shade.animate([{ transform: 'scale(1)', opacity: 0.6 }, { transform: 'scale(.45)', opacity: 0.2, offset: 0.44, easing: down }, { transform: 'scale(1)', opacity: 0.6, offset: 0.8 }, { transform: 'scale(1)', opacity: 0.6 }], { duration: T });
    const end = 360 * 6 + turn;
    await coin.animate([{ transform: 'rotateX(0) rotateZ(0)' }, { transform: 'rotateX(0) rotateZ(0)', offset: 0.07 }, { transform: `rotateX(${end - 22}deg) rotateZ(7deg)`, offset: 0.8, easing: 'ease-out' }, { transform: `rotateX(${end + 14}deg) rotateZ(3deg)`, offset: 0.87 }, { transform: `rotateX(${end - 5}deg) rotateZ(0)`, offset: 0.94 }, { transform: `rotateX(${end}deg)` }], { duration: T, fill: 'forwards' }).finished;
  }
  if (st.match !== m || !$('.coin')) { holding = false; return; }
  const who = m.seat === 1 ? 'You' : m.rival.name;
  $('#ct').textContent = m.coin === 'heads' ? 'Heads' : 'Tails';
  $('#cs').textContent = `${who} called ${m.call}. ${mine ? 'You go first.' : `${m.rival.name} goes first.`}`;
  $('.stage').classList.add('done'); $('#cb').innerHTML = btn('Take your seat', 'sit', { cls: 'main big' }); $('#cb button').focus();
}

// ---------- starting and saving
function changed() {
  const m = st.match; if (!m) return;
  if (st.kind === 'lesson') { if (m.done && !taught().includes(m.L.id)) store.set('lessons', [...taught(), m.L.id]); return draw(); }
  if (m.g || st.kind !== 'bot') store.set('match', m.over && m.checked !== null ? null : saved());
  if (st.view === 'waiting' && m.g) { flip(); return; }
  if (m.stuck && st.view === 'coin') { holding = false; st.view = m.g ? 'table' : 'waiting'; }
  draw();
}
const saved = () => ({ kind: st.kind, code: st.code, key: st.key, me: st.match.save(), bot: st.bot?.m.save() });
function clear() { st.match?.close(); st.bot?.close(); st.match = st.bot = null; st.over = false; st.un = -1; st.seen = 0; st.status = ''; st.note = ''; holding = false; }
const ready = () => st.view === 'table';
const pace = (m) => { const d = m.g.d; return d.k === 'pick' ? 700 : d.k === 'act' ? 1300 : d.k === 'block' ? 1300 : 1100; };
function startBot(call, s) {
  clear(); st.kind = 'bot'; const [a, b] = pair(), names = Object.keys(SCHOOLS), any = () => { const x = names.slice().sort(() => Math.random() - 0.5); return starter(x[0], x[1], 'B'); };
  const deck = s ? s.bot.deck : st.rdeck === 'any' ? any() : STARTERS.find((d) => d.id === st.rdeck).deck;
  st.bot = practice(a, { name: 'Rival', deck, saved: s?.bot, ready, wait: pace });
  st.match = new Match({ seat: 1, name: 'You', deck: deckNow().deck, call, pipe: b, saved: s?.me, change: () => queueMicrotask(changed) });
}
function startLesson(n) {
  shut(); clear(); st.kind = 'lesson'; st.match = new Lesson(n, { u: () => st.u, change: () => queueMicrotask(changed) });
  st.u = { mode: null, v: [], fs: [], pay: [], pip: 0, bind: [], bpip: 0 }; st.seen = st.match.g.S.day; st.aim = ''; st.view = 'table'; draw(); scrollTo(0, 0);
}
const status = (t) => { if (st.status !== t) { st.status = t; if (!holding) draw(); } };
function startNet(seat, s) {
  st.kind = st.table.kind; const pipe = st.table.pipe(st.code, seat, status, st.key);
  st.match = new Match({ seat, name: st.name.trim() || (seat ? 'Guest' : 'Host'), deck: deckNow().deck, call: st.call, pipe, saved: s?.me, change: () => queueMicrotask(changed) });
}
async function resume() {
  const s = store.get('match', null) || hotSave; if (!s) return act.home();
  if (s.kind === 'bot') { startBot(null, s); st.view = 'waiting'; const m = st.match; for (let i = 0; i < 50 && !m.g; i++) await new Promise((r) => setTimeout(r, 20)); }
  else {
    clear(); st.busy = 'Finding your game…'; st.view = 'online'; draw(); await line(); st.busy = '';
    if (!st.table) { st.note = 'Can’t reach your game from here.'; return draw(); }
    st.code = s.code; st.key = s.key; startNet(s.me.seat, s); for (let i = 0; i < 150 && !st.match.g; i++) await new Promise((r) => setTimeout(r, 20));
  }
  const m = st.match; if (!m) return; holding = false; st.view = m.g ? 'table' : 'waiting'; if (m.g) st.seen = m.g.S.day; draw();
}
async function line() { if (st.table === undefined || st.table === null) { try { st.table = await findTable(); } catch { st.table = null; } } if (st.view === 'online') draw(); }
const goodDeck = () => { if (deckProblems(deckNow().deck).length) st.deckId = 's1'; };

const toggle = (l, x, max = 99) => (l.includes(x) ? l.filter((y) => y !== x) : l.length < max ? [...l, x] : max === 1 ? [x] : l);
const mode = (m, o = {}) => { st.u = { mode: m, v: [], fs: [], pay: [], pip: 0, bind: [], bpip: 0, ...o }; st.note = ''; };
const act = {
  home() { shut(); clear(); st.view = 'home'; draw(); },
  lesson(n) { startLesson(Number(n)); },
  next() { if (Date.now() - (st.nextAt || 0) < 350) return; st.nextAt = Date.now(); st.match.next(); },   // a double click shouldn't skip a page
  read(id) { shut(); clear(); st.level = id; st.view = 'learn'; draw(); scrollTo(0, 0); },
  practice() { shut(); clear(); st.rdeck = st.rdeck || 's2'; goodDeck(); st.view = 'practice'; draw(); },
  startbot() { clear(); st.view = 'coin'; draw(); },
  flipbot(c) { st.view = 'waiting'; startBot(c); },
  again() { shut(); act.startbot(); },
  sit() { holding = false; st.view = 'table'; draw(); },
  resume,
  online() { shut(); clear(); goodDeck(); st.view = 'online'; draw(); line(); },
  call(c) { st.call = c; draw(); },
  deck(id) { st.deckId = id; store.set('deck', id); draw(); },
  rdeck(id) { st.rdeck = id; draw(); },
  async host() { st.busy = 'Setting up…'; st.note = ''; draw(); st.code = newCode(); await seat(0); },
  async join() {
    st.code = cleanCode(st.code); if (st.code.length !== 6) { st.note = 'That code should be 6 letters and numbers.'; return draw(); }
    if (!st.call) { st.note = 'Call the coin first. Heads or tails?'; return draw(); }
    st.busy = 'Sitting down…'; st.note = ''; draw(); await seat(1);
  },
  async copy() { const t = st.kind !== 'claude' ? location.href.split('#')[0] + '#join-' + st.code : st.code; try { await navigator.clipboard.writeText(t); st.note = 'Copied.'; } catch { st.note = t; } draw(); },
  drop() { store.set('match', null); act.home(); },
  leave() { if (st.kind === 'lesson') return open(() => `<h2>Leave the lesson?</h2><p>You can start it again whenever you like.</p><div class="bb">${btn('Keep going', 'close', { cls: 'main' })}${btn('Back to the start', 'home')}</div>`, 'leave'); open(() => `<h2>Leave the table?</h2><p>${st.kind === 'bot' ? 'You can go back to the start and pick this game up later, or give it up.' : `If you give up, ${esc(st.match.g.S.p[1 - st.match.seat].name)} wins.`}</p><div class="bb">${btn('Keep playing', 'close', { cls: 'main' })}${st.match.over ? '' : btn('Give up', 'quit')}${btn('Back to the start', 'home')}</div>`, 'leave'); },
  quit() { shut(); st.match.leave(); },
  close: shut, showover() { open(overSheet, 'over'); },
  help() { if (st.view === 'table') return open(() => learn(true), 'rules'); st.view = 'learn'; draw(); scrollTo(0, 0); },
  level(id) { st.level = id; if (st.view === 'learn') { draw(); scrollTo({ top: 0 }); } else { open(() => learn(true), 'rules'); } },
  pile(a) { const [p, z] = a.split(':'), S = st.match.g.S, l = S.p[p][z]; if (!l.length) return; const mine = Number(p) === st.match.seat, t = { gr: 'Grudge', disc: 'discard pile', fdeck: 'familiars at home' }[z]; open(() => `<h2>${mine ? 'Your' : esc(S.p[p].name) + '’s'} ${t}</h2><div class="rows still">${l.slice().reverse().map((i) => `<div class="b row">${ic(S.name[i])}<span><b>${esc(S.name[i])}</b><small>${typeLine(card(S, i))}. ${textOf(S.name[i])}</small></span></div>`).join('')}</div>${btn('Close', 'close', { cls: 'main' })}`, 'pile'); },
  // ----- in a game
  back() { mode(null); draw(); },
  act(k) {
    const S = st.match.g.S, p = st.match.seat; if (k === 'draw') return send({ do: 'draw' });
    const one = (t) => { const l = S.p[p].hand.filter((i) => card(S, i).t === t); return l.length === 1 ? { c: l[0] } : {}; };
    if (k === 'send') mode(k, { fs: fams(S, p).filter((f) => f.at !== 'a').map((f) => f.id) });
    else if (k === 'clash') { const l = arena(S, p).filter((f) => f.up); mode(k, { fs: l.length === 1 ? [l[0].id] : [] }); }
    else if (k === 'use') { mode(k); const l = KINDS.filter((x) => S.p[p].circ.some((c) => c.k === x && c.up)); if (l.length === 1) return act.circle(l[0]); }
    else mode(k, { chalk: one('circle'), ward: one('ward'), charm: one('charm') }[k] || {});
    draw();
  },
  circle(k) { mode('use', { i: st.match.g.S.p[st.match.seat].circ.findIndex((c) => c.k === k && c.up) }); draw(); },
  summon(id) {
    const S = st.match.g.S, p = st.match.seat, u = st.u, free = freeHaunts(S, p); u.f = Number(id);
    if (!free.length) { u.f = undefined; st.note = 'Your haunts are full. Send somebody to the arena first.'; } else { st.note = ''; if (free.length === 1) u.at = free[0]; } draw();
  },
  haunt(i) {
    const u = st.u, h = phase(), at = Number(i);
    if (h === 'ward') return send({ do: 'ward', c: u.c, at });
    if (h === 'use') { u.at = at; return draw(); }
    if (h === 'pick') return act.pick(i);
  },
  fam(id) {
    id = Number(id); const f = fam(st.match.g.S, id), u = st.u, h = phase(); if (!f) return;
    if (!lit(f)) { if (matchMedia('(hover: none)').matches) openCard({ n: f.n, f: id }); return; }
    if (h === 'pick') return act.pick(id);
    if (h === 'ritual') { mode(f.at === 'a' ? 'clash' : 'send', { fs: [id] }); return draw(); }
    if (h === 'charm') { u.f = id; u.pay = []; u.pip = 0; return draw(); }
    u.fs = toggle(u.fs, id); draw();
  },
  sin(s) { const h = phase(); if (h === 'ritual') mode('clash', { sin: s }); else if (h === 'clash') st.u.sin = s; draw(); },
  hand(id) {
    id = Number(id); const S = st.match.g.S, t = card(S, id).t, u = st.u, h = phase();
    if ((h === 'use' && u.at !== undefined) || (h === 'charm' && u.f !== undefined && id !== u.c)) {
      if (u.pay.includes(id)) u.pay = u.pay.filter((x) => x !== id); else if (u.bind.includes(id)) u.bind = u.bind.filter((x) => x !== id);
      else if (paid() < need()) u.pay = [...u.pay, id]; else if (h === 'use' && u.bind.length + u.bpip < 2) u.bind = [...u.bind, id];
      return draw();
    }
    if (h === 'pick' && (st.match.g.d.type === 'hand' || (st.match.g.d.type === 'ward' && t === 'ward'))) return act.pick(id);
    if ((h === 'act' || h === 'cast' || h === 'flip') && t === 'hex') { mode('cast', { c: id }); return draw(); }
    if (['ritual', 'chalk', 'ward', 'charm'].includes(h) && t !== 'hex') { mode({ circle: 'chalk', ward: 'ward', charm: 'charm' }[t], { c: id }); return draw(); }
    if (matchMedia('(hover: none)').matches) openCard({ n: S.name[id] });
    else if (h === 'ritual' && t === 'hex') { st.note = 'Hexes are for clashes. Hold on to it, or pay with it.'; draw(); }
  },
  flip(i) { mode('flip', { h: Number(i) }); draw(); },
  pay(id) { id = Number(id); const u = st.u; if (u.pay.includes(id)) u.pay = u.pay.filter((x) => x !== id); else if (paid() < need()) u.pay = [...u.pay, id]; draw(); },
  pip(n) { const u = st.u; if (n === '1') u.pip++; else u.pip = 0; draw(); },
  bpip(n) { const u = st.u; if (n === '1') u.bpip++; else u.bpip = 0; draw(); },
  brood(id) { const u = st.u, q = st.match.g.S.p[st.match.seat]; id = Number(id); if (u.take === undefined) { if (q.gr.length === 1) return send({ do: 'brood', take: id, bury: null }); u.take = id; return draw(); } send({ do: 'brood', take: u.take, bury: id }); },
  pick(x) { const d = st.match.g.d, u = st.u; x = Number(x); if (d.max === 1 && d.min === 1) return send({ v: [x] }); u.v = toggle(u.v, x, d.max); draw(); },
  pass() { send({ do: 'pass' }); },
  go() {
    const u = st.u, h = phase();
    if (h === 'pick') return send({ v: u.v }); if (h === 'block') return send({ f: u.fs });
    if (h === 'chalk') return send({ do: 'chalk', c: u.c }); if (h === 'send') return send({ do: 'send', f: u.fs });
    if (h === 'clash') return send({ do: 'clash', f: u.fs, sin: u.sin });
    if (h === 'use') return send({ do: 'use', i: u.i, f: u.f, at: u.at, pay: u.pay, pip: u.pip, bind: u.bind, bpip: u.bpip });
    if (h === 'charm') return send({ do: 'charm', c: u.c, f: u.f, pay: u.pay, pip: u.pip });
    if (h === 'cast') return send({ do: 'hex', c: u.c, pay: u.pay, pip: u.pip }); if (h === 'flip') return send({ do: 'ward', h: u.h, pay: u.pay, pip: u.pip });
  },
  // ----- the deck builder
  build() { const d = deckNow(), own = st.mine.includes(d); st.edit = JSON.parse(JSON.stringify(own ? d : { id: 'd' + secret().slice(0, 8), name: 'My deck', deck: d.deck })); st.note = ''; st.filter = 'In your deck'; st.view = 'build'; draw(); scrollTo(0, 0); },
  homes(s) { const d = st.edit.deck; d.home = d.home.includes(s) ? d.home.filter((x) => x !== s) : [...d.home, s].slice(-2); draw(); },
  fill() { const e = st.edit; if (e.deck.home.length === 2) e.deck = starter(...e.deck.home, 'A'); draw(); },
  empty() { st.edit.deck.spells = []; st.edit.deck.familiars = []; st.filter = 'All'; draw(); },
  filter(f) { st.filter = f; draw(); },
  more(n) { const d = st.edit.deck; (C[n].t === 'familiar' ? d.familiars : d.spells).push(n); st.note = ''; draw(); },
  less(n) { const d = st.edit.deck, l = C[n].t === 'familiar' ? d.familiars : d.spells; l.splice(l.lastIndexOf(n), 1); st.note = ''; draw(); },
  savedeck() { const e = st.edit; e.name = e.name.trim() || 'My deck'; st.mine = [...st.mine.filter((x) => x.id !== e.id), JSON.parse(JSON.stringify(e))]; store.set('decks', st.mine); if (!deckProblems(e.deck).length) act.deck(e.id); st.note = 'Saved in this browser.'; draw(); },
  deldeck() { st.mine = st.mine.filter((x) => x.id !== st.edit.id); store.set('decks', st.mine); act.home(); },
};
async function seat(n) {
  st.key = secret(); let bad; try { bad = await st.table.claim(st.code, n, st.key); } catch { bad = 'This page can’t save moves for you. If it’s shared with you, ask the owner for editing access.'; }
  st.busy = ''; if (bad) { st.note = bad; return draw(); } st.view = 'waiting'; startNet(n); draw();
}
addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b || (!app.contains(b) && !sheet.contains(b))) return;
  if (b.getAttribute('aria-disabled') === 'true') return;
  if (st.kind === 'lesson' && st.view === 'table' && app.contains(b) && !['help', 'leave', 'showover', 'pile'].includes(b.dataset.a.split(':')[0]) && !st.match.keys.includes(b.dataset.k)) { st.note = st.match.talking ? 'Read this first, then press the button.' : 'Not that one yet. Tap what’s glowing.'; draw(); return; }
  const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i); act[k]?.(i < 0 ? undefined : b.dataset.a.slice(i + 1));
});
addEventListener('input', (e) => { const v = e.target.value; if (e.target.id === 'name') { st.name = v; store.set('name', v); } if (e.target.id === 'code') st.code = v; if (e.target.id === 'dname') st.edit.name = v; });

// A new version of the page reloads it. This carries the game and any half-built deck across.
let hotSave = null;
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ view: st.view, match: st.match && st.kind !== 'lesson' && !st.match.over ? saved() : null, edit: st.edit, code: st.code, name: st.name }));
function boot(d = {}) {
  const j = /^#join-([a-z0-9]{6})$/i.exec(location.hash); const fits = (x) => x?.me?.mine?.[0]?.v === VERSION; hotSave = fits(d.match) ? d.match : null;
  if (!fits(store.get('match', null))) store.set('match', null);      // a game from before a rules change can't be finished
  if (d.name) st.name = d.name;
  if (hotSave && ['table', 'coin', 'waiting'].includes(d.view)) return resume();
  if (d.view === 'build' && d.edit) { st.edit = d.edit; st.view = 'build'; return draw(); }
  if (location.hash === '#learn') return startLesson(0);
  if (location.hash === '#how-to-play') { st.view = 'learn'; return draw(); }
  if (j) { st.code = j[1].toLowerCase(); return store.get('match', null)?.code === st.code ? resume() : act.online(); }
  draw();
}
if (hot?.ready) hot.ready((d) => boot(d || {})); else boot();
