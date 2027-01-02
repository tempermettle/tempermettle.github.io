/**
 * Social images for the 24 outcomes, drawn when the site is built.
 *
 * Text is set as shapes from the site's own font files, so it comes out the
 * same on any machine. fontkitten and sharp both arrive with Astro.
 */
import { readFile } from "node:fs/promises";
import type { APIRoute, GetStaticPaths } from "astro";
import { create, type Font } from "fontkitten";
import sharp from "sharp";
import {
  OUTCOMES,
  archetypeName,
  elementName,
  type Outcome,
} from "@/data/quiz.ts";

const SLATE = "#22262d";
const PANEL = "#2b3038";
const RULE = "#e3b02b";
const CHALK = "#f5f1e8";
const MUTED = "#b4bac4";

const font = async (file: string) =>
  create(await readFile(`src/assets/fonts/${file}.woff2`)) as Font;
const chalk = await font("cabin-sketch-700");
const sign = await font("barlow-condensed-700");
const sans = await font("barlow-body-400");

const widthOf = (face: Font, text: string, size: number) =>
  face
    .glyphsForString(text)
    .reduce((sum, glyph) => sum + glyph.advanceWidth, 0) *
  (size / face.unitsPerEm);

const line = (
  face: Font,
  text: string,
  size: number,
  x: number,
  y: number,
  color: string,
) => {
  const scale = size / face.unitsPerEm;
  let pen = 0;
  const shapes = face.glyphsForString(text).map((glyph) => {
    const shape = `<path transform="translate(${pen} 0)" d="${glyph.path.toSVG()}"/>`;
    pen += glyph.advanceWidth;
    return shape;
  });
  return `<g fill="${color}" transform="translate(${x} ${y}) scale(${scale} ${-scale})">${shapes.join("")}</g>`;
};

/** Breaks text into lines no wider than `width`. */
const wrap = (face: Font, text: string, size: number, width: number) =>
  text.split(" ").reduce<string[]>((lines, word) => {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && widthOf(face, longer, size) <= width)
      lines[lines.length - 1] = longer;
    else lines.push(word);
    return lines;
  }, []);

export const getStaticPaths = (() =>
  OUTCOMES.map((outcome) => ({
    params: { outcome: outcome.id },
    props: { outcome },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ outcome: Outcome }> = async ({ props }) => {
  const { outcome } = props;
  const icon = await readFile(
    `src/assets/game/elements/${outcome.element}.webp`,
  );
  const mark = (await sharp(icon).png().toBuffer()).toString("base64");
  const kind = `${elementName(outcome.element)} ${archetypeName(outcome.archetype)}`;
  const says = wrap(sign, outcome.line, 52, 960);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${SLATE}"/>
    <rect x="40" y="40" width="1120" height="550" rx="24" fill="${PANEL}" stroke="${RULE}" stroke-width="5"/>
    <image x="84" y="80" width="92" height="92" href="data:image/png;base64,${mark}"/>
    ${line(sans, kind, 30, 194, 136, MUTED)}
    ${line(chalk, outcome.name, Math.min(132, (132 * 1020) / widthOf(chalk, outcome.name, 132)), 86, 308, CHALK)}
    ${says.map((text, i) => line(sign, text, 52, 90, 396 + i * 60, CHALK)).join("")}
    ${line(sans, "Muscle Memories. Which fighter are you?", 26, 90, 542, MUTED)}
  </svg>`;

  const image = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/png" },
  });
};
