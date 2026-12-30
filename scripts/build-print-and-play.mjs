/**
 * Builds the older print and play PDFs, one per hero, from the game's own card data.
 *
 *   node scripts/build-print-and-play.mjs ../../muscle-memories-web
 *
 * The argument is a checkout of the Muscle Memories web app: its card data,
 * its pictures, its Inter font and its copy of Playwright are used. Files are written to
 * public/print-and-play/v24-13. This is the older edition, v24.13; the current
 * decks are the game's own files, cut up by split-print-and-play.py.
 *
 * Poker size, nine to a US Letter page, no gaps between cards. One copy of
 * every card: print once for Memento, twice for Instinct, three times for
 * Nostalgia. Cards only Nostalgia uses get their own sheet, printed once.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const game = resolve(process.argv[2] ?? "../../muscle-memories-web");
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  "../public/print-and-play/v24-13",
);
const { chromium } = createRequire(join(game, "x.js"))("@playwright/test");
const data = JSON.parse(readFileSync(join(game, "src/cards/mm.json"), "utf8"));
const inter = readFileSync(
  join(game, "src/fonts/inter-latin-wght-normal.woff2"),
).toString("base64");
const version = data.rulesVersion.replace("-", ".");
const cards = new Map(data.cards.map((card) => [card.id, card]));
const order = Object.keys(data.elements);
const byLetter = Object.fromEntries(
  Object.entries(data.elements).map(([name, el]) => [
    el.letter,
    { name, ...el },
  ]),
);

/** Things on the table besides cards. */
const NEED = {
  "anne-kerr": "One tether counter. A coin works.",
  "arielle-salt": "One blade counter. A coin works.",
  "art-tillery": "About 8 fuse counters. Beads or dice work.",
  "brie-auche": "About 10 crumb counters. Beads work.",
  "paul-ariety": "One magnet counter. A coin works.",
};

/** How each hero plays, in the site's voice. The simple line is the game's. */
const PLAN = {
  "drew-blood":
    "Fill your Memory with cheap attacks. Then cash it in with big swords, while your Blood is high.",
  "anne-kerr":
    "Tether first, then make them guess. You have heavy hits, attacks they can't react to, and counters for their turn.",
  "art-tillery":
    "Stick bombs on their wall, so they've spent cards blocking before you attack.",
  "arielle-salt":
    "Attack, Anchor, and attack again until the tank is empty. Then Refuel.",
  "brie-auche":
    "Put minions into the graveyard, by blocking with them or with Prep. Then Rise one every turn.",
  "paul-ariety":
    "Your Strikes make them spend their hand. Your Grabs punish them for having no Reaction left.",
  "cass-cade":
    "Load your wall with orbs and put ◆ Static cards into Memory. Then spend the wall in one long string.",
};

/** A picture from the game: a card id, arenas/<id> or heroes/<id>. */
const art = (name) =>
  `<img src="data:image/svg+xml;base64,${readFileSync(join(game, `src/cards/art/${name}.svg`)).toString("base64")}" alt="">`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const icon = (el, size) =>
  data.elements[el].icon.replace(
    "<svg",
    `<svg style="width:${size};height:${size}"`,
  );
const pip = (letter) =>
  letter === "R"
    ? '<span class="pip rec">R</span>'
    : `<span class="pip" style="background:${byLetter[letter].colour}">${letter}</span>`;
const pips = (s) =>
  s.replace(
    /(\{[A-Z]\})+/g,
    (run) =>
      `<span class="nw">${[...run.matchAll(/\{(.)\}/g)].map((m) => pip(m[1])).join("")}</span>`,
  );

/** Card text with its keywords in bold, each explained the first time. */
const SELF = new Set(["Rise", "Stale"]);
const words = Object.keys(data.keywords).sort((a, b) => b.length - a.length);
const pattern = new RegExp(
  `(?<![\\w-])(${words.join("|")})( \\d+)?(?![\\w-])`,
  "g",
);
const rules = (text, seen) =>
  pips(
    esc(text).replace(pattern, (all, word, n) => {
      if (SELF.has(word) || seen.has(word)) return `<b>${all}</b>`;
      seen.add(word);
      return `<b>${all}</b> <i>(${data.keywords[word].replace("top N cards", n?.trim() === "1" ? "top card" : "top N cards").replace(/\bN\b/, n?.trim() ?? "that many")})</i>`;
    }),
  );
const lead = (text) =>
  pips(esc(text)).replace(
    /^((?:Super: )?[^:.]{2,60}?)( - |: )/,
    (all, name, gap) =>
      `<b>${name}${gap === ": " ? ":" : ""}</b>${gap === ": " ? " " : gap}`,
  );

const cardFace = (id, only) => {
  const card = cards.get(id);
  const seen = new Set();
  const cost = "R".repeat(card.recovery) + card.startupPips.join("");
  const memory =
    card.memoryAbility &&
    `<p class="mem">${rules(card.memoryAbility, seen).replace(/^(◆[^:]*:)/, "<b>$1</b>")}</p>`;
  return `<div class="cell"><div class="card" style="--el:${data.elements[card.element].colour}">
    <div class="head">${card.icons.map((i) => icon(i, "4mm")).join("")}<span class="name">${esc(card.name)}</span>${card.memoryAbility ? '<span class="mark">◆</span>' : ""}</div>
    <div class="cost">${cost ? [...cost].map(pip).join("") : ""}${card.startup ? "" : '<span class="pip zero">0</span>'}</div>
    <div class="art">${art(id)}${only ? '<span class="tag">NOSTALGIA ONLY</span>' : ""}</div>
    <div class="text">${card.text.map((t) => `<p>${rules(t, seen)}</p>`).join("")}${memory || ""}${card.text.length || memory ? "" : '<p class="none">No effect.</p>'}</div>
    ${card.fuse ? `<div class="fuse"><b>FUSE ${card.fuse}</b>${"<span></span>".repeat(card.fuse)}</div>` : ""}
    <div class="foot"><span class="atk">${card.atk ?? ""}</span><span class="type">${esc(card.typeLine)}</span><span class="def">${card.def ?? ""}</span></div></div></div>`;
};

const heroFace = (hero, format) => {
  const f = hero[format];
  const size = f.deck.reduce((sum, [, n]) => sum + n, 0);
  return `<div class="cell"><div class="card hero ${format}">
    <div class="head">${hero.elements.map((e) => icon(e, "4mm")).join("")}<span class="name">${hero.name}</span><span class="mark small">${format.toUpperCase()} · ${size} CARDS</span></div>
    <div class="top">${art(`heroes/${hero.id}`)}<div class="stats">${["mettle", "grasp", "wall"].map((k) => `<div><span>${k[0].toUpperCase() + k.slice(1)}</span><b>${f[k]}</b></div>`).join("")}</div></div>
    <div class="text">${f.rules.map((r) => `<p>${lead(r)}</p>`).join("")}</div>
    <div class="foot"><span></span><span class="type">${hero.archetype} Hero · ${hero.elements.join(" + ")}</span><span></span></div></div></div>`;
};

const arenaFace = (arena) => `<div class="cell"><div class="card arena">
    <div class="head"><span class="name">${esc(arena.name)}</span></div><div class="cost"></div>
    <div class="art">${art(`arenas/${arena.id}`)}<span class="tag">ARENA · SHARED</span></div>
    <div class="text"><p><b>While active:</b> ${rules(arena.text, new Set())}</p><p class="mem"><b>Guard break</b> <i>(the defender's hand reaches 0 while defending; once per chain)</i><b>:</b> put this on the bottom of the arena deck. The next card is active.</p></div>
    <div class="foot"><span></span><span class="type">Arena</span><span></span></div></div></div>`;

const book = (hero) => {
  const memento = new Set(hero.memento.deck.map(([id]) => id));
  const list = hero.nostalgia.deck
    .map(([id]) => id)
    .sort(
      (a, b) =>
        order.indexOf(cards.get(a).element) -
          order.indexOf(cards.get(b).element) ||
        cards.get(a).startup - cards.get(b).startup ||
        a.localeCompare(b),
    );
  const extra = list.filter((id) => !memento.has(id));
  const copies = new Map(hero.nostalgia.deck);
  const rival = data.heroes.find(
    (h) => h.id === hero.memento.balancedAgainst,
  ).name;
  const [plan, simple] = hero.plan.split("Simple line: ");
  const text = list
    .map((id) => cards.get(id))
    .flatMap((c) => [...c.text, c.memoryAbility ?? ""])
    .concat(
      hero.nostalgia.rules,
      hero.arenas.map((a) => a.text),
    )
    .join(" ");
  const used = words
    .filter((w) => !SELF.has(w) && new RegExp(`(?<![\\w-])${w}`).test(text))
    .sort();
  const stats = (f) => `${f.mettle} / ${f.grasp} / ${f.wall}`;
  const lay = (faces) => {
    while (faces.length % 9) faces.push('<div class="cell blank"></div>');
    return Array.from(
      { length: faces.length / 9 },
      (_, i) =>
        `<div class="page"><div class="sheet">${faces.slice(i * 9, i * 9 + 9).join("")}</div></div>`,
    );
  };
  const main = lay([
    ...Object.keys(data.formats).map((f) => heroFace(hero, f)),
    ...hero.arenas.map(arenaFace),
    ...list.filter((id) => memento.has(id)).map((id) => cardFace(id, false)),
  ]);
  const only = lay(
    extra.flatMap((id) => Array(copies.get(id)).fill(cardFace(id, true))),
  );
  const last = 2 + main.length;
  const onlyPage = `page ${last + 1}`;
  const bombs = list.some((id) => cards.get(id).kind === "bomb");

  return `<div class="page doc"><h1>${hero.name}</h1>
  <p class="sub">Muscle Memories, print and play. Rules ${version}. ${hero.archetype}, ${hero.elements.join(" and ")}. Difficulty ${hero.stars} of 3.</p>
  <h2>Make the deck</h2>
  <p>Print pages 3 to ${last} on US Letter at 100%, single sided. Don't let the printer scale to fit. Cut on the grey lines. Slip an old playing card into the sleeve behind each one, and it shuffles like a real deck.${extra.length ? ` Skip ${onlyPage} unless you're playing Nostalgia.` : ""}</p>
  <p>Then find someone to sit across from, with a hero of their own. ${rival} is the closest match for a first game.</p>
  <h2>Three ways to play</h2>
  <table class="ways"><tr><th></th><th>Memento, the short game</th><th>Instinct, the middle game</th><th>Nostalgia, the full game</th></tr>
  <tr><td><b>Deck</b></td><td>20 cards, one of each.</td><td>40 cards, 2 of each.</td><td>60 cards, 3 of each${bombs ? ", but only 2 of each bomb" : ""}.</td></tr>
  <tr><td><b>Print</b></td><td>Once</td><td>Twice</td><td>Three times${extra.length ? `, plus ${onlyPage} once` : ""}</td></tr>
  <tr><td><b>Hero card</b></td><td>Gold border</td><td>Blue border</td><td>Black border</td></tr>
  <tr><td><b>Mettle / Grasp / Wall</b></td><td>${stats(hero.memento)}</td><td>${stats(hero.instinct)}</td><td>${stats(hero.nostalgia)}</td></tr>
  <tr><td><b>Deck runs out</b></td><td colspan="2">Shuffle your graveyard into a new deck. If both are empty, you don't draw.</td><td>Higher Mettle wins. Equal is a draw.</td></tr></table>
  <p class="note">Not sure? Play Memento. Printing more than once leaves you with spare hero and arena cards. Instinct is new, so its numbers may change.</p>
  <h2>How ${hero.name} plays</h2><p>${pips(esc(PLAN[hero.id] ?? plan.trim()))}</p><p><b>Simple line:</b> ${pips(esc(simple[0].toUpperCase() + simple.slice(1)))}</p>
  <h2>On the table</h2><p>${NEED[hero.id] ? `${NEED[hero.id]} And something` : "Something"} to track Mettle: a die, or pen and paper.</p>
  <p class="end">On your own tonight? There are lessons and three bots in the browser version: tempermettle.github.io/muscle-memories-web</p></div>
  <div class="page doc"><h1>Rules on one page</h1><p class="sub">Get the other fighter to 0 Mettle before they get you there. Mettle is your health.</p><div class="cols">
  <div><h3>Set up</h3><p>Put your hero card in front of you. Shuffle, then draw up to your Grasp, which is your hand size. No mulligan. For a first game, leave the arenas out. After that, shuffle both heroes' arena cards into one face-up deck. The top one applies to both of you.</p></div>
  <div><h3>Your turn</h3><p><b>1. Start.</b> Stand your fighter.</p><p><b>2. Main.</b> Play one Attack or Action from your hand or wall. That rests your fighter, so you'll have to stand again to play another.</p><p><b>3. End.</b> You may set 1 card face down into an empty wall slot. Draw up to your Grasp. After the very first turn, both players draw up.</p></div>
  <div><h3>Paying</h3><p><b>Startup</b> (round pips): for each pip, pitch a card of that element from your hand. Pitched cards go face up into your Memory.</p><p><b>Recovery</b> (square R pips): then put that many Memory cards on the bottom of your deck. If you can't pay, you can't play it.</p></div>
  <div><h3>Blocking</h3><p>Block with as many hand cards as you like, and add up their DEF. Damage is ATK minus DEF. Blockers go to the graveyard. Then the attacker and the defender may play Reactions.</p><p>Block from turn one. A Strike hits for about 7, and two cards stop it. Blocking part of it only saves damage. To stop what a card does on hit, block all of it.</p></div>
  <div><h3>Chain Link and supers</h3><p>After your attack connects (hit or blocked) or your Action resolves, put ${data.formats.memento.chainLink} Memory cards on the bottom of your deck to stand and go again. Each super costs ${data.formats.memento.super} Memory too.</p></div>
  <div><h3>Card types</h3><p><b>Reactions</b> answer something on the stack. The last one played resolves first. <b>Instants</b> can be played at any time and can't be answered. Wall cards play like hand cards but can't pitch or block. <b>◆ abilities</b> work from your Memory: pay, use, then the card goes to the graveyard. A ◆ Static stays on while the card is in Memory.</p></div>
  ${hero.special.length ? `<div><h3>${bombs ? "Bombs" : "Minions"}</h3>${hero.special.map((t) => `<p>${esc(t)}</p>`).join("")}</div>` : ""}</div>
  <h2>Keywords in this deck</h2><div class="cols">${used.map((w) => `<p><b>${w}${/\bN\b/.test(data.keywords[w]) ? " N" : ""}:</b> ${esc(data.keywords[w])}.</p>`).join("")}</div></div>${[...main, ...only].join("")}`;
};

const css = `@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${inter})}
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Inter,sans-serif;color:#1d1d1d}
.page{width:8.5in;height:11in;break-after:page;position:relative;overflow:hidden}.page:last-child{break-after:auto}
.doc{padding:.6in .7in;font-size:10pt;line-height:1.45}.doc h1{font-size:26pt;line-height:1.1;margin:0 0 4px}.sub{color:#555;margin:0 0 14px}.doc h2{font-size:12pt;margin:18px 0 6px;border-bottom:1px solid #333;padding-bottom:3px}.doc h3{font-size:10.5pt;margin:0 0 2px}.doc p{margin:0 0 6px}.cols{column-count:2;column-gap:.35in}.cols>*{break-inside:avoid;margin-bottom:9px}.end{margin-top:22px!important;color:#555}
table{border-collapse:collapse;width:100%}th{text-align:left;border-bottom:1px solid #999;padding:4px 6px}td{padding:4px 6px;border-bottom:.5px solid #ddd;vertical-align:top}
.ways td,.ways th{width:27%}.ways td:first-child,.ways th:first-child{width:19%}.note{margin-top:6px!important;color:#555}
.pip{display:inline-flex;align-items:center;justify-content:center;width:3.6mm;height:3.6mm;border-radius:50%;color:#fff;font-size:5.6pt;font-weight:700;margin-left:.4mm;vertical-align:-.6mm}.pip.zero{background:#fff;color:#666;border:1px solid #999}.pip.rec{background:#6f6f6f;border-radius:.8mm}.nw{white-space:nowrap}
.sheet{display:grid;grid-template-columns:repeat(3,63.42mm);grid-template-rows:repeat(3,88.82mm);position:absolute;left:12.82mm;top:6.47mm}.cell{width:63.42mm;height:88.82mm;border:.25mm solid #bdbdbd;padding:2.2mm}.blank{border-color:#eee}
.card{height:100%;border:.45mm solid var(--el,#333);border-radius:2.6mm;padding:2.1mm 2.3mm 1.6mm;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:1mm;padding-bottom:1.1mm;border-bottom:.25mm solid #ddd}.head svg{flex:none}.name{font-weight:700;font-size:8.6pt;white-space:nowrap}.mark{margin-left:auto;font-size:8pt;font-weight:800;color:#444}.mark.small{font-size:4.6pt;letter-spacing:.3px;white-space:nowrap}
.cost{height:4.6mm;display:flex;justify-content:flex-end;align-items:center;margin:.8mm 0 .6mm}
.art{position:relative;height:22mm;background:#f2f0ec;border-radius:.8mm;overflow:hidden;flex:none}.art img{display:block;width:100%;height:100%;object-fit:cover}.tag{position:absolute;right:1mm;bottom:1mm;padding:.4mm 1mm;border-radius:.6mm;background:#fff;font-size:4.6pt;letter-spacing:.5px;color:#444;font-weight:600}
.text{flex:1;padding-top:1.6mm;font-size:7.4pt;line-height:1.28;overflow:hidden;min-height:0}.text p{margin:0 0 1.1mm}.text i{color:#555}.text .none{color:#777;font-style:italic}.mem{border-top:.25mm dashed #ccc;padding-top:1mm}.text .pip{width:2.8mm;height:2.8mm;font-size:4.6pt;vertical-align:-.2mm}.text .nw{display:inline-flex;vertical-align:-.35mm}
.foot{display:flex;align-items:flex-end;justify-content:space-between;border-top:.25mm solid #ddd;padding-top:1mm}.atk,.def{font-weight:800;font-size:12pt;width:6mm;line-height:1}.atk{color:#b8391f}.def{color:#2f5f9e;text-align:right}.type{font-size:4.9pt;color:#555;font-weight:600}
.fuse{display:flex;align-items:center;gap:1mm;padding:.6mm 0;font-size:5pt;color:#b5452a}.fuse span{width:3.4mm;height:3.4mm;border-radius:50%;border:.3mm dashed #b5452a}
.hero{border:.8mm solid #1f1f1f;background:linear-gradient(#f3f1ec,#fff 40%)}.hero.memento{border-color:#b08a2e;background:linear-gradient(#fbf3dc,#fff 40%)}.hero.instinct{border-color:#2f6a8f;background:linear-gradient(#e6eff5,#fff 40%)}.arena{border:.8mm solid #8a6a2f}
.top{display:flex;gap:1.5mm;margin:1mm 0 0}.top img{width:9.6mm;height:12mm;border-radius:.8mm;flex:none}.stats{flex:1;display:flex;flex-direction:column;justify-content:space-between}.stats div{border:.3mm solid #ccc;border-radius:1mm;padding:.2mm 1.2mm;display:flex;justify-content:space-between;align-items:center;line-height:1.1}.stats span{font-size:5.4pt;color:#555}.stats b{font-size:8pt}`;

/** Shrinks any text that overruns its box, and reports what still doesn't fit. */
const fit = () => {
  const bad = [];
  const shrink = (el, over, from, to) => {
    let size = from;
    while (over() && size > to) el.style.fontSize = `${(size -= 0.1)}pt`;
    if (over())
      bad.push(`${el.className}: ${el.textContent.trim().slice(0, 40)}`);
    return size;
  };
  for (const t of document.querySelectorAll(".text")) {
    const size = shrink(t, () => t.scrollHeight > t.clientHeight + 0.5, 7.4, 5);
    if (size < 5.6)
      bad.push(
        `small ${size.toFixed(1)}pt: ${t.parentElement.querySelector(".name").textContent}`,
      );
  }
  for (const n of document.querySelectorAll(".name"))
    shrink(
      n,
      () => n.parentElement.scrollWidth > n.parentElement.clientWidth + 0.5,
      8.6,
      6,
    );
  for (const d of document.querySelectorAll(".doc"))
    shrink(d, () => d.scrollHeight > d.clientHeight + 0.5, 10, 7);
  return bad;
};

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
for (const hero of data.heroes) {
  const page = await browser.newPage();
  await page.setContent(
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>${hero.name}, Muscle Memories print and play</title><style>${css}</style><body>${book(hero)}</body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);
  const bad = await page.evaluate(fit);
  const path = join(out, `muscle-memories-${hero.id}.pdf`);
  await page.pdf({
    path,
    width: "8.5in",
    height: "11in",
    printBackground: true,
  });
  const pages = await page.locator(".page").count();
  console.log(
    `${hero.name}: ${pages} pages, ${Math.round(statSync(path).size / 1024)} KB${bad.length ? `, check: ${bad.join("; ")}` : ""}`,
  );
  await page.close();
}
await browser.close();
