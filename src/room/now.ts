import type { Room } from "./scene.ts";
import type { Layout } from "./lens.ts";

/** The room on this page, while there is one, for the turn to look around. */
export interface Here {
  room: Room;
  layout: Layout;
  wrap: HTMLElement;
}
let here: Here | null = null;

export const roomHere = () => here;
export const setRoom = (next: Here | null) => {
  here = next;
};
