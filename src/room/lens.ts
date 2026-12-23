import type { ObjectId } from "@/data/projects.ts";

/**
 * The sums that keep the page and the room in step. The lens never tilts: the
 * room turns about the middle of the view, and one unit is one CSS pixel there.
 * These numbers match the mixtape's own scene.
 */
export const LENS = 1400;
/** The shelf, front to back. */
export const LIP = 46;
export const BACK = -264;

export interface Spot {
  id: ObjectId;
  /** The middle of the spot along the front of the shelf. */
  x: number;
  /** The top of the board, down from the top of the picture. */
  floor: number;
  w: number;
}
export interface View {
  w: number;
  h: number;
  eyeX: number;
  eyeY: number;
  tilt: number;
  /** Where the two walls meet. */
  corner: number;
  small: boolean;
}
export interface Layout extends View {
  spots: Spot[];
}

/** Where the deck's own picture has its eye, its corner and its shelf. */
export interface Deck {
  eyeX: number;
  eyeY: number;
  corner: number;
  floor: number;
}

/** Where a point of the turned room lands on the page. */
export function toPage(v: View, x: number, y: number, z: number) {
  const X = x - v.eyeX;
  const s = Math.sin(v.tilt);
  const c = Math.cos(v.tilt);
  const scale = LENS / (LENS + X * s - z * c);
  return {
    x: v.eyeX + (X * c + z * s) * scale,
    y: v.eyeY + (y - v.eyeY) * scale,
    scale,
  };
}

/** And back again along the room, for a given depth. */
export function toRoom(v: View, x: number, z: number): number {
  const p = x - v.eyeX;
  const s = Math.sin(v.tilt);
  const c = Math.cos(v.tilt);
  return v.eyeX + (p * (LENS - z * c) - LENS * z * s) / (LENS * c - p * s);
}

/** Stands where the mixtape stands, so its corner is under this one. */
export function viewFor(w: number, h: number): View {
  const tall = window.innerHeight;
  const small = matchMedia(
    "(max-width: 699px), (max-width: 899px) and (orientation: portrait)",
  ).matches;
  const player = tall < 780 ? 80 : 152;
  const shelf = Math.min(180, Math.max(92, tall * 0.15));
  const tape = Math.min(
    350,
    Math.max(172, Math.min(w * 0.174, (tall - player - shelf - 146) / 2.26)),
  );
  const machine = small
    ? 0.97 * Math.min(540, w - 20)
    : Math.max(tape * 2.66, Math.min(650, w * 0.6));
  const eyeX = w / 2 - (small ? 0 : tape * 0.12);
  return {
    w,
    h,
    small,
    eyeX,
    eyeY: h / 2,
    tilt: ((small ? -14 : -31) * Math.PI) / 180,
    corner: eyeX - machine * (small ? 1 : 0.84),
  };
}
