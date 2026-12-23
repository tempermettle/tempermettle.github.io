/**
 * Takes two things from the mixtape, which is its own project, published from
 * its own repository at /mixtape/ on this same address:
 *
 * - The wall, the light and the tape's label, for the room on the home page.
 *   That way the two shelves are always in the same room. These are committed.
 * - A whole copy in public/mixtape, so the tab works on your own machine. This
 *   one is ignored by git. On the live site, the tab opens the live tape.
 *
 *   node scripts/sync-mixtape.mjs ../mixtape
 *
 * It takes the mixtape's last commit, so work in progress never lands here.
 */
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = fileURLToPath(new URL(".", import.meta.url));
const from = resolve(process.argv[2] ?? "../mixtape");
const to = resolve(here, "../public/mixtape");
const LEAVE = [
  "scripts",
  "README.md",
  "package.json",
  "package-lock.json",
  ".gitignore",
];

const work = mkdtempSync(join(tmpdir(), "mixtape-"));
const tar = execFileSync("git", ["-C", from, "archive", "HEAD"], {
  maxBuffer: 2 ** 28,
});
execFileSync("tar", ["-x", "-C", work], { input: tar });
for (const name of LEAVE)
  rmSync(join(work, name), { recursive: true, force: true });

const page = readFileSync(join(work, "index.html"), "utf8");
if (!page.includes('id="player"') || !existsSync(join(work, "tracks.json")))
  throw new Error(`${from} doesn't look like the mixtape`);

// The room on the home page.
const room = resolve(here, "../src/room");
for (const name of ["wall.js", "rooms.js", "tape.js"]) {
  const code = readFileSync(join(work, "js", name), "utf8");
  writeFileSync(
    join(room, "mixtape", name),
    `// Copied from the mixtape by scripts/sync-mixtape.mjs. Edit it there.\n// @ts-nocheck\n${code.replace("./vendor/three.min.js", "three")}`,
  );
}
for (const name of ["wood", "wood-normal", "wood-rough", "wall-normal"])
  await sharp(join(work, "assets", `${name}.jpg`))
    .webp({ quality: name.includes("normal") ? 88 : 76 })
    .toFile(join(room, "textures", `${name}.webp`));

rmSync(to, { recursive: true, force: true });
cpSync(work, to, { recursive: true });
rmSync(work, { recursive: true, force: true });
console.log("Copied the mixtape.");
