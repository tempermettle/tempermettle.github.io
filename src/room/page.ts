import { navigate } from "astro:transitions/client";
import { PROJECTS, type ObjectId } from "@/data/projects.ts";
import { rafLoop, reduced } from "@/scripts/motion.ts";
import {
  BACK,
  LENS,
  LIP,
  toPage,
  toRoom,
  viewFor,
  type Layout,
  type View,
} from "./lens.ts";
import type { Room } from "./scene.ts";
import { setRoom } from "./now.ts";

/** How long a thing takes to come off the shelf and stand in front of you. */
const TAKE = 1.05;

/** What the page before this one had on its stage, to be put back. */
let returning: ObjectId | null = null;
document.addEventListener("astro:before-preparation", (event) => {
  const { from, to } = event;
  returning =
    to.pathname === "/"
      ? (PROJECTS.find((p) => p.id !== "tape" && p.href === from.pathname)
          ?.id ?? null)
      : null;
});
document.addEventListener("astro:before-swap", ({ newDocument }) => {
  if (!returning || reduced()) return;
  newDocument.querySelector(".shelf-main_wrap")?.classList.add("is-taking");
  newDocument
    .querySelector(`[data-stage="${returning}"]`)
    ?.classList.add("is-shown");
});

/** Gets the next page and the pictures it opens with, so it arrives whole. */
async function fetchAhead(href: string) {
  try {
    const page = new DOMParser().parseFromString(
      await (await fetch(href)).text(),
      "text/html",
    );
    const boards = [...page.querySelectorAll<HTMLElement>("[data-board]")];
    const props = [
      ...page.querySelectorAll<HTMLImageElement>("[data-stage] img"),
    ];
    await Promise.all([
      ...boards.map((node) => {
        const image = new Image();
        image.src = node.dataset.board!;
        return image.decode();
      }),
      ...props.map(({ src, srcset, sizes }) =>
        Object.assign(new Image(), { sizes, srcset, src }).decode(),
      ),
    ]);
  } catch {
    // The page will load them itself.
  }
}

/** Puts the page's title and links in the room, then draws the room. */
export async function openRoom(
  wrap: HTMLElement,
  leaving: AbortSignal,
): Promise<void> {
  const find = <T extends HTMLElement>(name: string) =>
    wrap.querySelector<T>(`.shelf-main_${name}`)!;
  const canvas = find<HTMLCanvasElement>("room");
  const title = find("title");
  const list = find("list");
  const items = [...wrap.querySelectorAll<HTMLElement>("[data-object]")];
  const rows = [...wrap.querySelectorAll<HTMLElement>("[data-for]")];
  const still = reduced();
  let room: Room | null = null;

  /** Offsets ignore transforms, so this is where the page alone puts it. */
  const spot = (node: HTMLElement) => {
    let x = 0;
    let y = 0;
    for (
      let n: HTMLElement | null = node;
      n && n !== wrap;
      n = n.offsetParent as HTMLElement | null
    ) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y, w: node.offsetWidth, h: node.offsetHeight };
  };
  /** The same turn as the room, seen from the same place. */
  const lean = (node: HTMLElement, view: View, z: number) => {
    const at = spot(node);
    node.style.transformOrigin = `${view.eyeX - at.x}px ${view.eyeY - at.y}px`;
    // While you're turning around, `--turn` says how far you've got.
    node.style.transform = `var(--turn, perspective(${LENS}px)) rotateY(${view.tilt}rad) translateZ(${z}px)`;
  };

  function place(): Layout {
    for (const node of [title, list]) node.removeAttribute("style");
    wrap.style.removeProperty("--start");
    wrap.style.removeProperty("--drop");
    const view = viewFor(wrap.clientWidth, wrap.offsetHeight);

    // Nothing stands left of the corner: that's inside the other wall.
    const edge = view.small
      ? -Infinity
      : toPage(view, view.corner + 24, 0, BACK / 2).x;
    // Stretch the shelf so that, turned, it still fills the same width.
    const flat = spot(list);
    const from = Math.max(flat.x, edge);
    const left = toRoom(view, from, LIP);
    const right = toRoom(view, flat.x + flat.w, LIP);
    list.style.marginLeft = `${left - flat.x}px`;
    list.style.width = `${right - left}px`;
    const floors = items.map((item) => spot(item)).map((s) => s.y + s.h);
    const first = Math.min(...floors);
    const last = Math.max(...floors);
    view.eyeY = view.small ? (first + last) / 2 - 120 : last - 300;

    // The title goes as large as the wall allows.
    const sign = spot(title);
    // Its size changes below, and that mustn't push the shelf about.
    title.style.height = `${sign.h}px`;
    const start = Math.max(
      toRoom(view, sign.x, BACK),
      view.small ? -Infinity : view.corner + 24,
    );
    const begin = toPage(view, start, 0, BACK).x;
    wrap.style.setProperty("--start", `${begin - sign.x}px`);
    const room = view.w - (view.small ? 16 : 40);
    let size = parseFloat(getComputedStyle(title).fontSize);
    const inFlow = getComputedStyle(title).position === "relative";
    const { scale } = toPage(view, start, 0, BACK);
    let most = view.small ? Infinity : view.eyeY * 0.37;
    if (inFlow) most = Math.min(most, (size * 1.1) / scale);
    for (let i = 0; i < 4; i++) {
      const end = toPage(view, start + title.offsetWidth, 0, BACK);
      size *= Math.min(1.25, (room - begin) / (end.x - begin));
      size = Math.min(size, most);
      title.style.fontSize = `${size}px`;
    }
    // Its offsets, undone, so that it lands where the page put it.
    // It climbs to the right, so keep that end clear of the menu too.
    const far = toPage(view, start + title.offsetWidth, 0, BACK).scale;
    const top =
      view.eyeY +
      Math.max((sign.y - view.eyeY) / scale, (72 - view.eyeY) / far);
    const drop = view.eyeY + (top - view.eyeY) * scale - sign.y;
    wrap.style.setProperty("--drop", `${Math.round(drop)}px`);
    wrap.dataset.eye = String(view.eyeY);
    title.style.left = `${start - (inFlow ? sign.x : 0)}px`;
    title.style.top = `${top - (inFlow ? sign.y : 0)}px`;
    lean(title, view, BACK + 1);
    lean(list, view, 0);

    return {
      ...view,
      spots: items.map((item, i) => {
        const at = spot(item);
        return {
          id: item.dataset.object as ObjectId,
          x: at.x + at.w / 2,
          floor: floors[i],
          w: at.w,
        };
      }),
    };
  }

  /** Lays each link over its own model, however far back that stands. */
  function cover(layout: Layout) {
    items.forEach((item, i) => {
      const { x, floor } = layout.spots[i];
      const depth = room!.things[item.dataset.object as ObjectId].depth;
      const at = toRoom(layout, toPage(layout, x, floor, LIP).x, depth);
      const grab = item.querySelector<HTMLElement>(".shelf-main_grab")!;
      grab.style.transform = `translate3d(${at - x}px, 0, ${depth}px)`;
    });
  }

  // Something coming back from its own page waits in the middle of this one.
  const back = still ? null : returning;
  returning = null;
  const spots = new Map(
    [...wrap.querySelectorAll<HTMLElement>("[data-stage]")].map((node) => [
      node.dataset.stage as ObjectId,
      node,
    ]),
  );
  let layout = place();
  const style = getComputedStyle(document.documentElement);
  try {
    const { createRoom } = await import("./scene.ts");
    if (leaving.aborted) return;
    room = await createRoom(canvas, {
      title: wrap.dataset.title!,
      cards: wrap.dataset.cards!.split(" "),
      fonts: {
        display: style.getPropertyValue("--display-family"),
        card: style.getPropertyValue("--card-family"),
      },
    });
  } catch (error) {
    console.warn("The room can't be drawn here.", error);
    for (const node of [title, list]) node.removeAttribute("style");
    wrap.classList.add("is-flat");
    wrap.classList.remove("is-taking");
    for (const node of spots.values()) node.classList.remove("is-shown");
    return;
  }
  if (leaving.aborted) return room.dispose();
  const { things, build, lightFor, drift, touch, render } = room;
  leaving.addEventListener("abort", () => {
    setRoom(null);
    room?.dispose();
  });

  const redo = () => {
    layout = place();
    build(layout);
    cover(layout);
    for (const thing of Object.values(things)) {
      thing.pose(0);
      thing.lift(0);
    }
    // Whatever was on its way carries on in the new layout.
    if (act && act.id !== "tape") {
      act.move = room!.stage(act.id, mark(act.id));
      act.move(act.at);
    } else act = null;
    setRoom({ room: room!, layout, wrap });
  };
  /** Where the next page will have it, from the same stylesheet. */
  const mark = (id: ObjectId) => {
    const { x, y, w } = spot(spots.get(id)!);
    return { x: x + w / 2, top: y, w };
  };
  /** The thing being taken off the shelf, or put back. */
  let act: {
    id: ObjectId;
    move(t: number): void;
    at: number;
    want: 0 | 1;
    done?(): void;
  } | null = null;
  await document.fonts.ready;
  redo();

  // The light is whatever the tape's current song calls for.
  const tape = document.querySelector<HTMLElement>(".mixtape_wrap");
  const now = wrap.querySelector<HTMLElement>("[data-now]");
  let song = tape?.dataset.song ?? "mess-u-made";
  let light = lightFor(song);
  let shade = 1;
  light(1);
  const hear = () => {
    if (now && tape?.dataset.name) {
      now.querySelector("b")!.textContent = tape.dataset.name;
      now.querySelector("span")!.textContent = tape.dataset.by ?? "";
    }
    if (!tape?.dataset.song || tape.dataset.song === song) return;
    song = tape.dataset.song;
    light = lightFor(song);
    shade = still ? 1 : 0;
    light(shade);
  };
  hear();
  document.addEventListener("mixtape:song", hear, { signal: leaving });

  // Picking things up ---------------------------------------------------------
  const holds = new Map(
    items.map((item) => [
      item.dataset.object as ObjectId,
      { want: 0, at: 0, speed: 0 },
    ]),
  );
  for (const node of [...items, ...rows]) {
    const id = (node.dataset.object ?? node.dataset.for) as ObjectId;
    const row = rows.find((r) => r.dataset.for === id);
    const hold = (on: boolean) => () => {
      if (act) return;
      holds.get(id)!.want = on ? 1 : 0;
      row?.classList.toggle("is-held", on);
    };
    node.addEventListener("pointerenter", hold(true));
    node.addEventListener("pointerleave", hold(false));
    node.addEventListener("focus", hold(true));
    node.addEventListener("blur", hold(false));
  }

  // Clicked while the last thing was still being put back.
  let next: [ObjectId, string] | null = null;
  const take = (id: ObjectId, href: string) => {
    const ahead = fetchAhead(href);
    holds.get(id)!.want = 1;
    wrap.classList.add("is-taking");
    window.scrollTo({ top: 0, behavior: "smooth" });
    act = {
      id,
      move: room!.stage(id, mark(id)),
      at: 0,
      want: 1,
      done: async () => {
        await Promise.race([
          ahead,
          new Promise((late) => setTimeout(late, 1500)),
        ]);
        if (!leaving.aborted) navigate(href);
      },
    };
  };
  if (!still)
    wrap.addEventListener(
      "click",
      (event) => {
        const link = (event.target as Element).closest<HTMLAnchorElement>("a");
        const id = (link?.dataset.object ?? link?.dataset.for) as ObjectId;
        if (!link || !spots.has(id)) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        if (!act) take(id, link.href);
        else if (!act.want) next = [id, link.href];
      },
      { capture: true, signal: leaving },
    );
  // The tape comes with you as you turn around to the deck.
  document.addEventListener(
    "mixtape:take",
    (event) => {
      if (act || still) return;
      event.preventDefault();
      const { w, h, small } = layout;
      const wide = Math.min(small ? w * 0.62 : 440, w * 0.62);
      holds.get("tape")!.want = 1;
      wrap.classList.add("is-taking");
      act = {
        id: "tape",
        move: room!.hold("tape", {
          x: w / 2,
          top:
            window.scrollY + Math.min(h, window.innerHeight) * 0.5 - wide / 3,
          w: wide,
        }),
        at: 0,
        want: 1,
        done: (event as CustomEvent).detail.done,
      };
    },
    { signal: leaving },
  );
  const drop = () => {
    if (act?.id === "tape") act.want = 0;
  };
  document.addEventListener("mixtape:back", drop, { signal: leaving });
  document.addEventListener(
    "mixtape:there",
    () => {
      if (act?.id !== "tape") return;
      act.move(0);
      act = null;
      holds.get("tape")!.want = 0;
      // Back as it was by the time you turn round again.
      wrap.classList.remove("is-taking");
    },
    { signal: leaving },
  );

  let seen = true;
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
  });
  watch.observe(wrap);
  const resize = new ResizeObserver(() => {
    if (wrap.clientWidth !== layout.w || wrap.offsetHeight !== layout.h) redo();
  });
  resize.observe(wrap);
  leaving.addEventListener("abort", () => {
    watch.disconnect();
    resize.disconnect();
  });

  const settle = () => {
    if (render() && !act)
      document.documentElement.style.setProperty("--wall", room!.wallColour());
  };
  if (back && spots.has(back)) {
    act = { id: back, move: room.stage(back, mark(back)), at: 1, want: 0 };
    act.done = () => {
      holds.get(back)!.want = 0;
    };
    Object.assign(holds.get(back)!, { at: 1, want: 1 });
    act.move(1);
  }
  settle();
  wrap.classList.add("is-ready");
  if (back)
    setTimeout(() => {
      spots.get(back)?.classList.remove("is-shown");
      waiting = false;
    }, 420);

  /** Until the picture that held its place has faded into the real one. */
  let waiting = !!back;
  let last = performance.now();
  rafLoop(() => {
    const time = performance.now();
    const seconds = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (!seen || tape?.classList.contains("is-there")) return;

    for (const [id, hold] of holds) {
      const thing = things[id];
      if (hold.want && !still && thing.spin) {
        thing.spin(seconds);
        touch();
      }
      if (hold.at === hold.want && !hold.speed) continue;
      if (act?.id === id && act.at) continue;
      if (still) hold.at = hold.want;
      else {
        hold.speed += (150 * (hold.want - hold.at) - 19 * hold.speed) * seconds;
        hold.at += hold.speed * seconds;
        if (
          Math.abs(hold.want - hold.at) < 0.001 &&
          Math.abs(hold.speed) < 0.01
        ) {
          hold.at = hold.want;
          hold.speed = 0;
        }
      }
      thing.lift(hold.at);
      touch();
    }
    if (act && !waiting && act.at !== act.want) {
      // It leaves the shelf once it has been picked up.
      if (act.at || holds.get(act.id)!.at > 0.9) {
        const by = seconds / TAKE;
        act.at = act.want ? Math.min(1, act.at + by) : Math.max(0, act.at - by);
        act.move(act.at);
      }
      // The writing on the wall waits until it's out of the way.
      if (!act.want && act.at < 0.35) wrap.classList.remove("is-taking");
      if (act.at === act.want) {
        const { done } = act;
        if (!act.want) {
          holds.get(act.id)!.want = 0;
          act = null;
        }
        done?.();
        if (next && !act) {
          take(...next);
          next = null;
        }
      }
    }
    if (shade < 1) {
      shade = Math.min(1, shade + seconds / 10);
      light(0.5 - Math.cos(shade * Math.PI) / 2);
    }
    if (!still && tape?.classList.contains("is-playing")) drift(seconds);
    settle();
  }, leaving);
}
