// Ways to carry two lists of messages between two browsers. A pipe is { send(myWholeList), listen(fn) -> stop, close() }.
import { botMove } from './bot.js'; import { Match } from './match.js';

// Both players in this page: the practice rival gets a match of its own, and never touches yours.
export function pair() {
  const logs = [[], []], subs = [null, null];
  const end = (i) => ({ send(l) { logs[i] = l.slice(); queueMicrotask(() => subs[1 - i]?.(logs[i])); }, listen(fn) { subs[i] = fn; queueMicrotask(() => fn(logs[1 - i])); return () => { subs[i] = null; }; } });
  return [end(0), end(1)];
}
export function practice(pipe, { name, deck, saved, wait = () => 900, ready = () => true, change }) {
  let timer = null, m = null;
  const go = () => { timer = null; if (!ready()) { timer = setTimeout(go, 300); return; } if (m.myTurn) { const bad = m.play(botMove(m.g)); if (bad) throw new Error(bad); } };
  const think = () => { change?.(); if (!timer && m?.myTurn) timer = setTimeout(go, wait(m)); };
  m = new Match({ seat: 0, name, deck, saved, pipe, change: think });
  think();
  return { m, close() { clearTimeout(timer); m.close(); } };
}

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => LETTERS[x % LETTERS.length]).join('');
export const cleanCode = (s) => String(s || '').toLowerCase().replace(/^.*join-/, '').replace(/[^a-z0-9]/g, '').slice(0, 6);

// Inside Claude: one small document per player, which the other one watches.
function claudeTable(db, uid) {
  const doc = (code, seat) => db.doc(`games/${code}/logs/${seat}`);
  return {
    kind: 'claude',
    async claim(code, seat) {                  // '' when the seat is yours
      const d = doc(code, seat);
      if (seat === 1 && !(await doc(code, 0).get()).exists) return 'There’s no game with that code.';
      const l = await d.acquire({ holder: uid + ':' + newCode(), ttlMs: 4000 }); if (!l.acquired) return 'Somebody else is sitting down right now. Try again in a few seconds.';
      const had = (await d.get()).data(); if (had?.by) return 'That game already has two players.';
      await d.set({ by: uid, log: '[]', at: Date.now() }); return '';
    },
    pipe(code, seat, status) {
      let next = null, busy = false, dead = false;
      const push = async () => { if (busy || dead) return; busy = true; while (next && !dead) { const l = next; next = null; try { await doc(code, seat).set({ by: uid, log: JSON.stringify(l), at: Date.now() }); status(''); } catch (e) { next = next || l; status(e.code === 'unavailable' || e.code === 'resource_exhausted' ? 'Your last move hasn’t gone through yet. Trying again.' : 'This page can’t save your moves. Ask the owner for editing access.'); await new Promise((r) => setTimeout(r, 2500)); } } busy = false; };
      return { send(l) { next = l.slice(); push(); }, close() { dead = true; },
        listen(fn) { return doc(code, 1 - seat).onSnapshot((s) => { try { fn(JSON.parse(s.data()?.log || '[]')); } catch { /* not a list yet */ } }, () => status('Lost the connection. Reload the page to pick the game back up.')); } };
    },
  };
}
// On its own server (server.mjs): the same two lists, over plain requests.
function serverTable() {
  const url = (code, seat) => `api/${code}/${seat}`, keys = {};
  const post = (code, seat, body) => fetch(url(code, seat), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return {
    kind: 'server',
    async claim(code, seat, key) { const r = await post(code, seat, { key, claim: true }); return r.ok ? '' : (await r.json()).error; },
    pipe(code, seat, status, key) {
      let next = null, busy = false, dead = false;
      const push = async () => { if (busy || dead) return; busy = true; while (next && !dead) { const l = next; next = null; try { const r = await post(code, seat, { key, log: l }); if (!r.ok) throw 0; status(''); } catch { next = next || l; status('Your last move hasn’t gone through yet. Trying again.'); await new Promise((r) => setTimeout(r, 2000)); } } busy = false; };
      return { send(l) { next = l.slice(); push(); }, close() { dead = true; },
        listen(fn) { const es = new EventSource(url(code, 1 - seat)); es.onmessage = (e) => { status(''); fn(JSON.parse(e.data)); }; es.onerror = () => status('Lost the connection. Trying again.'); return () => es.close(); } };
    },
  };
}
// On a plain web host (GitHub Pages): the two browsers connect straight to each other. PeerJS's free matchmaker
// introduces them by code and never sees a move. The lists live in the two browsers, so both pages have to stay open.
const loadPeer = () => new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('no peerjs')); document.head.append(s); });
function peerTable() {
  const rooms = new Map(), HOST = 'grudge-table-', opts = () => ({ debug: 0, ...(window.GRUDGE_PEER || {}) });
  const guestKey = (code, v) => { try { if (v) localStorage.setItem('grudge.guest', JSON.stringify([code, v])); const g = JSON.parse(localStorage.getItem('grudge.guest')); return g?.[0] === code ? g[1] : null; } catch { return null; } };
  function room(code, seat, key) {
    if (rooms.has(code)) return rooms.get(code);
    const r = { log: null, got: null, ear: null, tell: () => {}, seated: false, dead: false }; rooms.set(code, r);
    let peer = null, conn = null, heard = 0, again = null, guest = seat ? null : guestKey(code), answer = null;
    r.ready = new Promise((res) => { answer = (v) => { if (!v) r.seated = true; res(v); }; });
    const say = (c, o) => { try { if (c?.open) c.send(JSON.stringify(o)); } catch { /* the beat notices */ } };
    const retry = (ms) => { if (!r.dead && !again) again = setTimeout(() => { again = null; start(); }, ms); };
    const lost = (c) => { if (c !== conn || r.dead) return; conn = null; try { c.close(); } catch { /* already gone */ } r.tell('Lost your rival’s connection. If they come back, the game picks up where it was.'); if (seat) retry(1500); };
    r.send = () => { if (r.log) say(conn, { log: r.log }); };
    const take = (c) => { const old = conn; conn = c; heard = Date.now(); if (old && old !== c) old.close(); r.tell(''); r.send(); };
    const hook = (c) => {
      c.on('data', (d) => {
        let o; try { if (typeof d !== 'string' || d.length > 400000) return; o = JSON.parse(d); } catch { return; }
        if (!o || typeof o !== 'object') return;
        if (!seat && c !== conn) {                 // a stranger until they show a key: the first key to arrive gets the seat
          if (typeof o.key !== 'string' || o.key.length < 16 || o.key.length > 64) return;
          if (guest && guest !== o.key) { say(c, { no: 'That game already has two players.' }); setTimeout(() => c.close(), 1000); return; }
          if (!guest) { guest = o.key; guestKey(code, guest); }
          say(c, { in: 1 }); return take(c);
        }
        heard = Date.now();
        if (seat && o.no) { r.tell(String(o.no).slice(0, 80)); return answer(String(o.no).slice(0, 80)); }
        if (seat && o.in) { take(c); return answer(''); }
        if (Array.isArray(o.log)) { r.got = o.log; r.ear?.(r.got); }
      });
      c.on('close', () => lost(c)); c.on('error', () => lost(c));
    };
    function start() {
      if (r.dead) return;
      if (peer && !peer.destroyed && !peer.disconnected) { if (seat && !conn) call(); return; }
      if (peer && !peer.destroyed) peer.destroy();
      const p = peer = seat ? new window.Peer(opts()) : new window.Peer(HOST + code, opts());
      p.on('open', () => { if (p !== peer) return; if (seat) call(); else { if (!conn) r.tell(''); answer(''); } });
      p.on('connection', hook);
      p.on('disconnected', () => { if (p === peer && !r.dead && !p.destroyed) setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) p.reconnect(); }, 2000); });
      p.on('error', (e) => {
        if (p !== peer || r.dead) return;
        if (e.type === 'peer-unavailable') { if (r.seated) r.tell('Your rival’s page isn’t open. Waiting for them to come back.'); answer('There’s no game open with that code. Your rival has to keep their page open.'); if (r.seated) retry(4000); return; }
        if (e.type === 'unavailable-id' && !r.back) return answer('That code is taken. Try again.');
        if (!conn) r.tell('Can’t reach the matchmaker. Trying again.');
        if (p.destroyed || p.disconnected) { p.destroy(); peer = null; } retry(3000);
      });
    }
    function call() { const c = peer.connect(HOST + code, { reliable: true }); if (!c) return retry(3000); hook(c); c.on('open', () => say(c, { key })); setTimeout(() => { if (conn !== c && !r.dead && r.seated) { c.close(); retry(500); } }, window.GRUDGE_WAIT || 15000); }
    const beat = setInterval(() => { say(conn, {}); if (conn && Date.now() - heard > 20000) lost(conn); }, 4000);
    r.end = () => { if (r.dead) return; r.dead = true; clearTimeout(again); clearInterval(beat); rooms.delete(code); setTimeout(() => peer?.destroy(), 1500); };   // a last move still gets out
    r.start = start; return r;
  }
  return {
    kind: 'peer',
    async claim(code, seat, key) {
      const r = room(code, seat, key); r.start();
      const bad = await Promise.race([r.ready, new Promise((ok) => setTimeout(() => ok(seat ? 'Couldn’t connect to your rival. Some office and school networks block this. Try another network.' : 'Can’t reach the matchmaker right now. Try again in a minute.'), window.GRUDGE_WAIT || 20000))]);
      if (bad) r.end(); return bad;
    },
    pipe(code, seat, status, key) {
      const r = room(code, seat, key); r.tell = status; if (!r.seated) { r.back = r.seated = true; r.start(); }
      return { send(l) { r.log = l.slice(); r.send(); }, listen(fn) { r.ear = fn; if (r.got) queueMicrotask(() => fn(r.got)); return () => { r.ear = null; }; }, close: r.end };
    },
  };
}
// Which of the three this page can use, or null for practice only.
export async function findTable() {
  if (window.claude?.use) {
    const slow = new Promise((r) => setTimeout(() => r(null), 12000));
    const [db, user] = await Promise.race([Promise.all([window.claude.use('db'), window.claude.use('user')]), slow.then(() => [null, null])]);
    const uid = await user?.id?.(); return db && uid ? claudeTable(db, uid) : null;
  }
  try { const r = await fetch('api/ping'); if (r.ok && (await r.text()) === 'grudge') return serverTable(); } catch { /* no server */ }
  if (window.RTCPeerConnection) { try { await loadPeer(); return peerTable(); } catch { /* practice only */ } }
  return null;
}
