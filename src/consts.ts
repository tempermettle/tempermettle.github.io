/** Site name. Appended to every page title and used as `og:site_name`. */
export const SITE_NAME = "Temper";
/** The full name, as the logo spells it out. */
export const LOGO_NAME = "Temper Mettle";
/** Fallback meta description for pages that don't set their own. */
export const SITE_DESCRIPTION =
  "Things Josh Yu wanted to exist: a card game that plays like a fighting game, a mixtape in a working deck, a quiz with 24 endings, and four songs written in code.";
/** Canonical origin. Resolves canonical URLs, social images, and the sitemap. */
export const SITE_URL = "https://tempermettle.github.io";
/** BCP 47 locale tag used to format dates and numbers. */
export const SITE_LOCALE = "en-CA";
/**
 * Routes kept out of search results. Each is excluded from the sitemap and
 * served with a `robots: noindex, nofollow` tag, so the two can't disagree.
 *
 * Surrounding slashes are optional: `"/thanks"`, `"thanks"` and `"/thanks/"`
 * all match the same route.
 */
export const NOINDEX_ROUTES: string[] = [
  "/404",
  // Client work and services: open to anyone with the link, not on the shelf.
  "/studio",
  "/work/electronic-north",
  "/work/evaluation-capacity-network",
  "/work/network-of-applied-technologies",
];
