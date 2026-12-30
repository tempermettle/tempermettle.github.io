import { reduced } from "@/scripts/motion.ts";
import { readyToTurn, turn, type Turn } from "@/scripts/turn.ts";

/** Turns to the deck and back, and works its keys from the tab. */
const HOME = "/mixtape/";

/** Same address, but not a page this site can change to without a reload. */
const ELSEWHERE =
  /^\/(muscle-memories-web|titan-quiz|studio|work|mixtape\/s)\/|\.(pdf|zip|png|jpe?g)$/;

type DeckWindow = Window & {
  gsap?: { ticker: { fps(rate: number): void } };
  tapePlayer?: { mute(on: boolean): void; waiting: boolean };
};

export function mixtape(): void {
  const wrap = document.querySelector<HTMLElement>(".mixtape_wrap");
  if (!wrap) return;
  const find = <T extends HTMLElement>(name: string) =>
    wrap.querySelector<T>(`.mixtape_${name}`)!;

  const panel = find("panel");
  const deck = find<HTMLIFrameElement>("deck");
  const tab = find("tab");
  const title = find("title");
  const artist = find("artist");
  const spotify = find<HTMLAnchorElement>("spotify");
  const key = find<HTMLButtonElement>("key");
  const skips = wrap.querySelectorAll<HTMLButtonElement>(".mixtape_skip");
  const mutes = wrap.querySelectorAll<HTMLButtonElement>(".mixtape_mute");
  let playing = false;
  let asked = 0; // when a song was last asked for, until it starts
  let patience = 0; // timer for a song that never starts
  let ready = false;
  let going = false;
  let move: Turn | null = null;
  let size = ""; // of the screen, when that turn was worked out
  let from: HTMLElement | null = null;

  const inside = <T extends HTMLElement>(selector: string) =>
    deck.contentDocument?.querySelector<T>(selector);

  const deckWindow = () => deck.contentWindow as DeckWindow | null;
  const isOpen = () => wrap.classList.contains("is-open");
  const fetchDeck = () => {
    if (!deck.src) deck.src = deck.dataset.src!;
  };
  // Nobody sees the deck while it's closed, so it needn't draw every frame.
  const pace = () => deckWindow()?.gsap?.ticker.fps(isOpen() ? 240 : 10);

  /** Resolves once the machine is built, or when that has taken too long. */
  const built = () =>
    new Promise<void>((done) => {
      const until = Date.now() + 3000;
      const look = () =>
        ready || Date.now() > until ? done() : setTimeout(look, 50);
      look();
    });

  /** Turns the viewer to the deck's wall, or back to the page's. */
  const look = async (toDeck: boolean) => {
    const now = `${window.innerWidth} ${window.innerHeight}`;
    if (move && size === now) return move.back();
    move?.stop();
    move = null;
    size = now;
    const next = reduced()
      ? null
      : await turn(panel, {
          from: toDeck ? 0 : 1,
          song: wrap.dataset.song,
          arrived(atDeck) {
            wrap.classList.toggle("is-there", atDeck);
            if (!atDeck) move = null;
            document.dispatchEvent(
              new Event(atDeck ? "mixtape:there" : "mixtape:back"),
            );
          },
        });
    move = next;
    // With no room to turn around in, one fades into the other.
    wrap.classList.toggle("is-plain", !next);
    if (!next) wrap.classList.toggle("is-there", toDeck);
  };

  const open = async (opener: HTMLElement | null) => {
    if (going) return;
    going = true;
    from = opener;
    fetchDeck();
    // Building it would make the turn stutter, so that comes first.
    wrap.classList.add("is-finding");
    const taken = opener?.dataset.object
      ? new Promise<void>((done) => {
          // From the shelf, you pick the tape up first.
          const detail = { opener, done };
          if (
            document.dispatchEvent(
              new CustomEvent("mixtape:take", { detail, cancelable: true }),
            )
          )
            done();
        })
      : null;
    await Promise.all([built(), reduced() || readyToTurn(), taken]);
    wrap.classList.remove("is-finding");
    wrap.classList.add("is-open");
    await look(true);
    going = false;
    pace();
    panel.inert = false;
    tab.inert = true;
    for (const el of document.body.children)
      if (el instanceof HTMLElement && el !== wrap) el.inert = true;
    document.documentElement.style.overflow = "hidden";
    panel.focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen() || going) return;
    wrap.classList.remove("is-open", "is-there");
    look(false);
    pace();
    panel.inert = true;
    tab.inert = false;
    for (const el of document.body.children)
      if (el instanceof HTMLElement && el !== wrap) el.inert = false;
    document.documentElement.style.overflow = "";
    (from?.isConnected ? from : find("open")).focus({ preventScroll: true });
  };

  /** Plays the song this many places along, over the turn of the tape. */
  const skip = (by: number) => {
    const songs = [
      ...(deck.contentDocument?.querySelectorAll<HTMLElement>(
        "#jcard [data-slug]",
      ) ?? []),
    ];
    const here = songs.findIndex((song) => song.ariaCurrent === "true");
    const next = songs.at((here + by) % songs.length);
    if (here < 0 || !next) return;
    ask();
    next.click();
    sync();
  };

  /** Asks for sound, and shows the deck if Spotify won't start without a click there. */
  const ask = () => {
    asked = Date.now();
    clearTimeout(patience);
    patience = window.setTimeout(() => {
      asked = 0;
      sync();
      if (deckWindow()?.tapePlayer?.waiting && !isOpen()) open(find("open"));
    }, 9000);
  };

  /** Copies what the deck is doing onto the tab. */
  const sync = () => {
    const playKey = inside("[data-key=play]");
    // The list marks the song even while the machine's own display is blank.
    const current = inside("#jcard [aria-current]");
    const song = current?.querySelector("b")?.textContent?.trim();
    if (!ready || !playKey || !song) return;
    const by = current?.querySelector("span")?.textContent ?? "";
    playing = playKey.getAttribute("aria-pressed") === "true";
    if (playing) asked = 0;
    const on = playing || asked > 0;
    wrap.classList.toggle("is-playing", on);
    key.setAttribute("aria-label", on ? "Pause the tape" : "Play the tape");

    // Until it has played once, the tab is only a way in.
    if (on && !wrap.classList.contains("has-played")) {
      wrap.classList.add("has-played");
      wrap.classList.remove("is-tucked");
    }
    if (!wrap.classList.contains("has-played")) return;
    title.textContent = song;
    // The deck only gives up like this when Spotify never loaded.
    const stuck = !on && inside("[data-note]")?.textContent;
    artist.textContent = stuck ? "Can't reach Spotify" : by;
    if (wrap.dataset.song !== current!.dataset.slug) {
      Object.assign(wrap.dataset, {
        song: current!.dataset.slug,
        name: song,
        by,
      });
      document.dispatchEvent(new Event("mixtape:song"));
    }
    find("open").title = `${title.textContent}, ${artist.textContent}`;
    const link = inside<HTMLAnchorElement>("a[href*='open.spotify.com/track']");
    if (link) spotify.href = link.href;

    // With the deck closed there's nobody to turn the tape over, so it turns itself.
    const songs = deck.contentDocument!.querySelectorAll("#jcard [data-slug]");
    const last = songs[songs.length - 1]?.ariaCurrent === "true";
    if (!on && !isOpen() && !last && inside(".room.ended")) skip(1);
  };

  const showMuted = () => {
    const muted = !!inside(":root[data-muted]");
    wrap.classList.toggle("is-muted", muted);
    for (const mute of mutes) {
      mute.hidden = !deckWindow()?.tapePlayer;
      mute.setAttribute("aria-pressed", String(muted));
    }
  };

  deck.addEventListener("load", () => {
    const room = inside(".room");
    if (!room) return;
    new MutationObserver(sync).observe(room, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-pressed", "aria-current", "data-side", "class"],
    });
    new MutationObserver(showMuted).observe(
      deck.contentDocument!.documentElement,
      { attributeFilter: ["data-muted"] },
    );
    deckWindow()!.addEventListener(
      "keydown",
      (event) => {
        // The deck's own list and sheet get the first Escape.
        const busy = room.matches(".list-open, .sheet-open");
        if (event.key === "Escape" && !busy) close();
      },
      true,
    );
    // The machine builds itself after the page has loaded.
    const started = () => {
      if (!room.classList.contains("ready"))
        return void setTimeout(started, 100);
      ready = true;
      wrap.classList.add("is-built");
      wrap.classList.remove("is-finding");
      pace();
      showMuted();
      if (asked) {
        ask();
        press();
      }
      sync();
    };
    started();
  });

  const press = () =>
    // Pressing play at the end of the tape starts it over.
    inside(".room.ended") ? skip(1) : inside("[data-key=play]")?.click();

  key.addEventListener("click", () => {
    if (!ready) {
      artist.textContent = "Finding the tape";
      wrap.classList.add("is-finding");
      asked = Date.now();
      fetchDeck();
    } else if (playing || asked) {
      asked = 0;
      clearTimeout(patience);
      inside("[data-key=stop]")?.click();
    } else {
      ask();
      press();
    }
    sync();
  });
  for (const button of skips)
    button.addEventListener("click", () => skip(Number(button.dataset.by)));
  for (const mute of mutes)
    mute.addEventListener("click", () =>
      deckWindow()?.tapePlayer?.mute(!wrap.classList.contains("is-muted")),
    );
  find("close").addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
  document.addEventListener("astro:before-swap", () => {
    close();
    move?.stop();
    move = null;
  });

  // A small screen has no corner to spare. The tab waits for the end of the
  // page, where the footer leaves it room. Once there's music, it also comes up
  // when you scroll back, and goes again as you read on.
  let last = window.scrollY;
  let touched = 0;
  const tuck = () => {
    const y = window.scrollY;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const on = wrap.matches(".has-played, .is-finding");
    if (y > end - 8) wrap.classList.remove("is-tucked");
    else if (!on || y > last + 8) wrap.classList.add("is-tucked");
    // The page moves itself back at times, as the quiz does. That isn't you.
    else if (y < last - 8 && Date.now() - touched < 1000)
      wrap.classList.remove("is-tucked");
    if (Math.abs(y - last) > 8) last = y;
  };
  const touch = () => (touched = Date.now());
  window.addEventListener("touchmove", touch, { passive: true });
  window.addEventListener("wheel", touch, { passive: true });
  window.addEventListener("scroll", tuck, { passive: true });
  // A page can grow without a scroll, and the body outlives every page.
  new ResizeObserver(tuck).observe(document.body);

  // A pointer heading for the tab is reason enough to go and fetch the deck.
  find("open").addEventListener(
    "pointerenter",
    () => {
      fetchDeck();
      if (!reduced()) readyToTurn();
    },
    { once: true },
  );

  // Ahead of the router, so a link to the mixtape opens it here instead.
  document.addEventListener(
    "click",
    (event) => {
      const link = (event.target as Element | null)?.closest?.("a");
      if (
        !link ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const sameSite = link.origin === location.origin;
      if (sameSite && link.pathname === HOME) {
        event.preventDefault();
        open(link);
      } else if (
        playing &&
        !link.target &&
        (!sameSite || ELSEWHERE.test(link.pathname))
      ) {
        // Leaving would stop the tape, so that page gets a tab of its own.
        link.target = "_blank";
        link.rel = "noopener";
      }
    },
    true,
  );
}
