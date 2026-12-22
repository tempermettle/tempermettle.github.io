// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { SITE_URL } from "./src/consts.ts";
import { isNoindexRoute } from "./src/utils/seo.ts";

/**
 * The same three faces the game is set in: Instrument Serif for names and
 * numbers, IBM Plex Mono for text, and Inter for whatever is printed on a card.
 */

/**
 * @param {string} file
 * @param {number | string} weight
 * @param {"normal" | "italic"} style
 * @returns {{ weight: number | string, style: "normal" | "italic", src: [string] }}
 */
const face = (file, weight, style = "normal") => ({
  weight,
  style,
  src: [`./src/assets/fonts/${file}.woff2`],
});

export default defineConfig({
  site: SITE_URL,
  integrations: [
    sitemap({
      filter: (page) => !isNoindexRoute(new URL(page).pathname),
    }),
  ],
  fonts: [
    {
      name: "Instrument Serif",
      cssVariable: "--font-instrument-serif",
      provider: fontProviders.local(),
      options: {
        variants: [
          face("instrument-serif-latin-400-normal", 400),
          face("instrument-serif-latin-400-italic", 400, "italic"),
        ],
      },
    },
    {
      name: "IBM Plex Mono",
      cssVariable: "--font-plex-mono",
      provider: fontProviders.local(),
      options: {
        variants: [
          face("ibm-plex-mono-latin-400-normal", 400),
          face("ibm-plex-mono-latin-600-normal", 600),
        ],
      },
    },
    {
      name: "Inter",
      cssVariable: "--font-inter",
      provider: fontProviders.local(),
      options: { variants: [face("inter-latin-wght-normal", "100 900")] },
    },
  ],
  vite: { build: { cssTarget: "safari15.4" } },
});
