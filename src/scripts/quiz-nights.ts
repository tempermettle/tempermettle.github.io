/** The nights a visitor has played, kept in their own browser and nowhere else. */
export const NIGHTS_KEY = "mm-quiz:nights";

export interface Night {
  outcome: string;
  lean: string;
  date: string;
  /** The closest hero. Nights kept before this was added don't have one. */
  hero?: string;
  /** Whether that hero was close enough to call a match. */
  close?: boolean;
}

/** The hero from the most recent night, if there is one. */
export function lastMatch(): { hero: string; close: boolean } | null {
  try {
    const kept = JSON.parse(localStorage.getItem(NIGHTS_KEY) ?? "null");
    const last = Array.isArray(kept) ? (kept[0] as Night | null) : null;
    return typeof last?.hero === "string"
      ? { hero: last.hero, close: !!last.close }
      : null;
  } catch {
    return null;
  }
}
