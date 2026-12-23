/**
 * Pages change without reloading, so the mixtape can play on. That means a
 * component's script only loads once, and has to be told about each new page.
 *
 * Runs `start` for the page on screen, then again after every page change.
 * Listeners on `window` or `document` take the signal, which fires as the page
 * they belong to leaves.
 */
export function onPage(start: (leaving: AbortSignal) => unknown): void {
  let page = new AbortController();
  start(page.signal);
  document.addEventListener("astro:before-swap", () => page.abort());
  document.addEventListener("astro:after-swap", () => {
    page = new AbortController();
    start(page.signal);
  });
}
