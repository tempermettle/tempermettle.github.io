import { roomHere } from "@/room/now.ts";
import { LENS, viewFor, type Deck } from "@/room/lens.ts";
import type { Room } from "@/room/scene.ts";

/**
 * Turns the viewer around, from the page's wall to the deck's on the opposite
 * side of the room.
 *
 * Everything between is the real room, drawn as you go: the rest of the shelf,
 * the corner, the side wall with its window. What's on the page and on the deck
 * are flat pictures seen from the lens's own distance, so swinging them around
 * the eye is exactly what turning your head would do to them.
 */
const TIME = 1900;
const DEG = Math.PI / 180;

export interface Turn {
  /** Goes the other way, from wherever it has got to. */
  back(): void;
  /** Drops everything where it stands. */
  stop(): void;
}

let walls: Promise<Room | null> | null = null;
let drawn = "";

/** The bare walls, for a page with no room of its own. */
async function bareWalls(): Promise<Room | null> {
  const canvas = document.querySelector<HTMLCanvasElement>(".mixtape_walls");
  if (!canvas) return null;
  walls ??= import("@/room/scene.ts")
    .then(({ createRoom }) =>
      createRoom(canvas, {
        bare: true,
        title: "",
        cards: [],
        fonts: { display: "serif", card: "serif" },
      }),
    )
    .catch(() => null);
  const room = await walls;
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  if (room && drawn !== `${w} ${h}`) {
    drawn = `${w} ${h}`;
    // Seen square on, with the corner behind you out of sight.
    room.build({ ...viewFor(w, h), tilt: 0, corner: -4000, spots: [] });
  }
  return room;
}

/** Fetches whatever a turn from this page will need. */
export const readyToTurn = async () => {
  if (!roomHere()) await bareWalls();
};

/** Reads the machine's place off the deck's page, the way its room does. */
function lookAt(panel: HTMLElement, w: number, h: number): Deck {
  const { eyeX, corner, small } = viewFor(w, h);
  let unit = panel
    .querySelector("iframe")
    ?.contentDocument?.querySelector<HTMLElement>(".unit");
  if (!unit?.offsetWidth) return { eyeX, eyeY: h / 2, corner, floor: h * 0.82 };
  const { offsetWidth: wide, offsetHeight: high } = unit;
  let x = 0;
  let y = 0;
  while (unit) {
    x += unit.offsetLeft;
    y += unit.offsetTop;
    unit = unit.offsetParent as HTMLElement | null;
  }
  const middle = x + wide / 2;
  return {
    eyeX: middle,
    eyeY: y + high * 0.42,
    corner: middle - wide * (small ? 1 : 0.84),
    floor: y + high,
  };
}

/** Narrow screens see less of the room, so they turn less far in the time. */
const totalFor = (w: number) =>
  Math.min(180, Math.max(84, (Math.atan(w / 2 / LENS) / DEG) * 2 * 5.2));

/** Resolves to nothing if there's no room to turn around in. */
export async function turn(
  deck: HTMLElement,
  {
    from = 0,
    song,
    arrived,
  }: { from?: 0 | 1; song?: string; arrived(atDeck: boolean): void },
): Promise<Turn | null> {
  const here = roomHere();
  const flat = document.querySelector(".shelf-main_wrap.is-flat");
  const room = here?.room ?? (flat ? null : await bareWalls());
  if (!room) return null;

  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const total = totalFor(w);
  const { eyeX } = viewFor(w, h);
  const top = here ? here.wrap.getBoundingClientRect().top : 0;
  const eyeY = top + (here ? here.layout.eyeY : h / 2);
  const to = lookAt(deck, w, h);
  room.reach(total * DEG, to);
  if (!here) room.lightFor(song ?? "mess-u-made")(1);

  // The page's own flat things. The room's title is painted on its wall.
  const parts = [...document.body.children].filter(
    (node): node is HTMLElement =>
      node instanceof HTMLElement &&
      !node.dataset.keep &&
      !(here && node.tagName === "MAIN") &&
      !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(node.tagName) &&
      !node.className.includes("cursor"),
  );
  if (here)
    parts.push(...here.wrap.querySelectorAll<HTMLElement>("[data-turn]"));
  for (const node of parts) {
    const box = node.getBoundingClientRect();
    node.style.transformOrigin = `${eyeX - box.left}px ${eyeY - box.top}px`;
  }
  deck.style.transformOrigin = `${to.eyeX}px ${to.eyeY}px`;
  const root = document.documentElement;
  root.classList.add("is-turning");

  const swing = (angle: number, drop: number) =>
    `translateY(${drop}px) perspective(${LENS}px) translateZ(${LENS}px) rotateY(${angle}deg) translateZ(${-LENS}px)`;
  let way: 1 | -1 = from ? -1 : 1;
  let at: number = from;
  let last = 0;
  let frame = 0;

  const show = () => {
    const eased = at * at * at * (at * (at * 6 - 15) + 10);
    const angle = total * eased;
    // Your eye goes from this shelf's height to the deck's.
    const eye = eyeY + (to.eyeY - eyeY) * eased;
    room.look(angle * DEG, eye - top);
    room.render();
    const move = swing(angle, eye - eyeY);
    here?.wrap.style.setProperty("--turn", move);
    for (const node of parts) {
      // Nothing hangs below the shelf's wall, so what's under it goes.
      if (here && node.tagName === "FOOTER")
        node.style.opacity = String(Math.max(0, 1 - at * 8));
      node.style.transform = move;
      node.style.visibility = angle < 80 ? "" : "hidden";
    }
    deck.style.transform = swing(angle - total, eye - to.eyeY);
    deck.style.visibility = total - angle < 80 ? "visible" : "hidden";
  };
  const tidy = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const node of [...parts, deck])
      for (const name of [
        "transform",
        "transform-origin",
        "visibility",
        "opacity",
      ])
        node.style.removeProperty(name);
    here?.wrap.style.removeProperty("--turn");
    root.classList.remove("is-turning");
  };
  const step = (now: number) => {
    // A slow frame holds the turn up rather than skipping part of it.
    const gone = last ? Math.min(34, now - last) : 0;
    last = now;
    at = Math.min(1, Math.max(0, at + (way * gone) / TIME));
    show();
    if (at === (way > 0 ? 1 : 0)) {
      frame = 0;
      if (way < 0) {
        room.look(0, eyeY - top);
        room.render();
        tidy();
      }
      return arrived(way > 0);
    }
    frame = requestAnimationFrame(step);
  };
  const go = () => {
    last = 0;
    if (!frame) frame = requestAnimationFrame(step);
  };
  show();
  go();
  return {
    back() {
      way = way > 0 ? -1 : 1;
      go();
    },
    stop: tidy,
  };
}
