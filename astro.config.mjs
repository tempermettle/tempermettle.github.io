// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { SITE_URL } from "./src/consts.ts";
import { isNoindexRoute } from "./src/utils/seo.ts";

/**
 * The site is set in Grudge's faces: Cabin Sketch for names, Barlow Condensed
 * for headings and buttons, and Barlow to read. Instrument Serif and Inter stay
 * for what's printed on the older things, such as Muscle Memories' box.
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
      name: "Barlow",
      cssVariable: "--font-barlow",
      provider: fontProviders.local(),
      options: {
        variants: [
          face("barlow-body-400", 400),
          face("barlow-body-400-italic", 400, "italic"),
          face("barlow-body-700", 700),
        ],
      },
    },
    {
      // Headings and buttons. It only comes in bold, whatever weight is asked.
      name: "Barlow Condensed Bold",
      cssVariable: "--font-sign",
      provider: fontProviders.local(),
      options: { variants: [face("barlow-condensed-700", "100 900")] },
    },
    {
      name: "Inter",
      cssVariable: "--font-inter",
      provider: fontProviders.local(),
      options: { variants: [face("inter-latin-wght-normal", "100 900")] },
    },
    {
      // The hand on the mixtape's label, and on the tape along the shelf.
      name: "Covered By Your Grace",
      cssVariable: "--font-hand",
      provider: fontProviders.local(),
      options: { variants: [face("covered-by-your-grace", 400)] },
    },
    {
      // Grudge's own lettering, and every page's title.
      name: "Cabin Sketch",
      cssVariable: "--font-chalk",
      provider: fontProviders.local(),
      options: { variants: [face("cabin-sketch-700", "100 900")] },
    },
    {
      // Stamped on the mixtape's machine, and used all through its room.
      name: "Barlow Condensed",
      cssVariable: "--font-plate",
      provider: fontProviders.local(),
      options: { variants: [face("barlow-500", 500), face("barlow-600", 600)] },
    },
  ],
  vite: { build: { cssTarget: "safari15.4" } },
});
