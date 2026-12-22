/** Site name. Appended to every page title and used as `og:site_name`. */
export const SITE_NAME = "Temper";
/** The full name, as the logo spells it out. */
export const LOGO_NAME = "Temper Mettle";
/** Fallback meta description for pages that don't set their own. */
export const SITE_DESCRIPTION =
  "The studio of Josh Yu, a designer in Alberta. Home of Muscle Memories, a card game that plays like a fighting game, and of websites for creative businesses.";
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
  // Draft case studies stay out of the sitemap until the draft flag clears.
  "/work/network-of-applied-technologies",
];
