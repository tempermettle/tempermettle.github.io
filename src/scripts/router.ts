import { swapFunctions } from "astro:transitions/client";

/**
 * Changes pages around anything marked `data-keep`, which stays exactly where
 * it is in the document.
 *
 * Astro's own `transition:persist` lifts an element out and puts it back, and
 * a browser without `moveBefore` reloads an iframe when that happens. The
 * mixtape plays inside an iframe, so it must never be lifted.
 */
let toSection = false;

document.addEventListener("astro:before-swap", (event) => {
  toSection = event.navigationType !== "traverse" && !!event.to.hash;
  event.swap = () => {
    const next = event.newDocument;
    swapFunctions.deselectScripts(next);
    // The wall keeps its paint from one page to the next.
    const wall = document.documentElement.style.getPropertyValue("--wall");
    if (wall) next.documentElement.style.setProperty("--wall", wall);
    swapFunctions.swapRootAttributes(next);
    swapFunctions.swapHeadElements(next);
    const restoreFocus = swapFunctions.saveFocus();

    const kept = new Map(
      [
        ...document.body.querySelectorAll<HTMLElement>(":scope > [data-keep]"),
      ].map((el) => [el.dataset.keep, el]),
    );
    for (const node of [...document.body.childNodes])
      if (![...kept.values()].includes(node as HTMLElement)) node.remove();

    let last: ChildNode | null = null;
    for (const node of [...next.body.childNodes]) {
      const same =
        node instanceof HTMLElement && node.dataset.keep
          ? kept.get(node.dataset.keep)
          : undefined;
      if (!same) {
        if (last) last.after(node);
        else document.body.prepend(node);
      }
      last = same ?? node;
    }

    // Media parsed in another document never loads, so hand it over afresh.
    for (const media of document.body.querySelectorAll("video, audio")) {
      if (media.closest("[data-keep]")) continue;
      const fresh = document.createElement(media.localName);
      for (const { name, value } of media.attributes)
        fresh.setAttribute(name, value);
      fresh.innerHTML = media.innerHTML;
      media.replaceWith(fresh);
    }

    restoreFocus();
  };
});

// Astro scrolls to a section before the page's scripts have folded anything
// away, so it can land too far down. Go again once they have.
document.addEventListener("astro:page-load", () => {
  if (!toSection) return;
  toSection = false;
  document
    .getElementById(decodeURIComponent(location.hash.slice(1)))
    ?.scrollIntoView({ behavior: "instant" });
});
