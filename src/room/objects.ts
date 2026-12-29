import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { drawLabel, LABEL, reelRadius, WINDOW } from "./mixtape/tape.js";
import type { ObjectId } from "@/data/projects.ts";
import { circle, face, paint, picture, rounded, slab } from "./shapes.ts";

/**
 * The things on the shelf. Each stands on y = 0 with its middle at x = 0, and
 * is measured like its drawing in ShelfObject.astro, where a spot is 300 wide.
 */
export interface Thing {
  group: T.Group;
  /** How far back on the shelf it stands. */
  depth: number;
  /** Moves it, from 0 at rest to 1 picked up. */
  lift(amount: number): void;
  /** Its front's width, how high it stands, and which way it faces on stage. */
  size: { w: number; top: number; turn: number };
  /** Moves it from how it stands on the shelf, 0, to how it's shown, 1. */
  pose(amount: number): void;
  /** Runs while someone is holding it. */
  spin?(seconds: number): void;
}

export interface Materials {
  wood: T.Material;
  brass: T.Material;
  steel: T.Material;
  shell: T.Material;
  paper: T.Material;
  clear: T.Material;
  dark: T.Material;
}

export interface Fonts {
  display: string;
  card: string;
}

type Made = Record<ObjectId, Thing>;
const { PI, cos, sin } = Math;

const ELEMENTS = [
  "#c8402f",
  "#4d8a3a",
  "#2f6db5",
  "#7d8792",
  "#1f1f1f",
  "#7a4bb3",
];
const BANDS: [string, number][] = [
  ["#3a1fb8", 58],
  ["#111111", 46],
  ["#e6192e", 38],
  ["#ff8a1f", 34],
  ["#1fa3ff", 27],
  ["#ffb3cf", 21],
  ["#c8f31d", 16],
];

export function add(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  at: [number, number, number] = [0, 0, 0],
  cast = true,
): T.Mesh {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const print = (map: T.Texture, roughness = 0.8) =>
  new T.MeshStandardMaterial({
    map,
    roughness,
    envMapIntensity: 0.6,
    color: "#c6bdad", // the lamp is bright, so print starts a little dim
  });

/** Paper is never one flat colour. */
function fibres(ctx: CanvasRenderingContext2D, w: number, h: number) {
  for (let i = 0; i < (w * h) / 60; i++) {
    ctx.fillStyle = i % 2 ? "rgb(90 60 25 / 5%)" : "rgb(255 250 235 / 7%)";
    ctx.fillRect(Math.random() * w, Math.random() * h, 2 + (i % 7), 1);
  }
}

function deckBox(m: Materials, fonts: Fonts, cards: T.Texture[]): Thing {
  const W = 192;
  const H = 212;
  const D = 62;
  const group = new T.Group();
  const board = new T.MeshPhysicalMaterial({
    color: "#38332a",
    roughness: 0.62,
    clearcoat: 0.2,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.8,
  });
  const box = { x: -W / 2, y: 0, w: W, h: H };
  const outline = () => {
    // The front, with a thumb hole in the top edge.
    const s = new T.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(W / 2, H);
    s.lineTo(30, H);
    s.absarc(0, H, 30, 0, PI, true);
    s.lineTo(-W / 2, H);
    s.closePath();
    return s;
  };
  add(group, slab(outline(), 4, 1), board, [0, 0, D / 2]);
  const front = picture(
    paint(
      W,
      H,
      (c) => {
        c.fillStyle = "#38332a";
        c.fillRect(0, 0, W, H);
        c.strokeStyle = "#b39a5e";
        c.lineWidth = 1.4;
        c.strokeRect(11, 38, W - 22, H - 49);
        c.lineWidth = 0.6;
        c.strokeRect(14.5, 41.5, W - 29, H - 56);
        c.fillStyle = "#efe6d0";
        c.textAlign = "center";
        c.font = `46px ${fonts.display}`;
        c.fillText("Muscle", W / 2, 96);
        c.fillText("Memories", W / 2, 138);
        ELEMENTS.forEach((colour, i) => {
          c.save();
          c.translate(W / 2 + (i - 2.5) * 24, 172);
          c.rotate(PI / 4);
          c.fillStyle = colour;
          c.strokeStyle = "#b39a5e";
          c.lineWidth = 0.9;
          c.fillRect(-6, -6, 12, 12);
          c.strokeRect(-6, -6, 12, 12);
          c.restore();
        });
      },
      4,
    ),
  );
  add(
    group,
    face(outline(), box),
    print(front, 0.6),
    [0, 0, D / 2 + 0.3],
    false,
  );
  add(group, new T.BoxGeometry(W, H, 3), board, [0, H / 2, -D / 2]);
  for (const side of [-1, 1])
    add(group, new T.BoxGeometry(3, H, D - 2), board, [
      side * (W / 2 - 1.5),
      H / 2,
      0,
    ]);

  const hand = new T.Group();
  group.add(hand);
  const spots = [
    { x: -11, turn: 7, y: 106, z: -14 },
    { x: 11, turn: -7, y: 108, z: -5 },
    { x: 0, turn: 0, y: 122, z: 6 },
  ];
  const made = spots.map((spot, i) => {
    const card = new T.Group();
    const size = { x: -66, y: 0, w: 132, h: 189 };
    add(
      card,
      slab(rounded(new T.Shape(), size, 7), 1.6, 0.3),
      m.paper,
      [0, 0, -0.4],
    );
    const art = new T.MeshStandardMaterial({
      map: cards[i],
      color: "#b5ada0",
      roughness: 0.55,
      envMapIntensity: 0.5,
      transparent: true,
    });
    add(
      card,
      face(rounded(new T.Shape(), size, 7), size),
      art,
      [0, 0, 0],
      false,
    );
    card.position.set(spot.x, spot.y, spot.z);
    card.rotation.z = (spot.turn * PI) / 180;
    hand.add(card);
    return card;
  });
  group.rotation.y = 0.16;
  return {
    group,
    depth: -70,
    size: { w: W, top: H, turn: 0.2 },
    lift(a) {
      made.forEach((card, i) => {
        card.position.y = spots[i].y + a * (i === 2 ? 34 : 18);
        card.rotation.z = (spots[i].turn * (1 + a * 0.5) * PI) / 180;
      });
    },
    // The cards go down in the box. The page deals them out again.
    pose(a) {
      this.lift(1 - a);
      hand.position.y = -118 * a;
      hand.visible = a < 0.995;
    },
  };
}

function cassette(m: Materials, title: string): Thing {
  const group = new T.Group();
  const u = 262 / 1004;
  const tape = new T.Group();
  const body = new T.Group();
  body.scale.setScalar(u);
  body.position.y = 319 * u;
  tape.add(body);
  group.add(tape);

  const X = (x: number) => x - 502;
  const Y = (y: number) => 319 - y;
  const outline = { x: -502, y: -319, w: 1004, h: 638 };
  const win = {
    x: X(WINDOW.x),
    y: Y(WINDOW.y + WINDOW.h),
    w: WINDOW.w,
    h: WINDOW.h,
  };
  const pegs = [
    [318, 592, 20],
    [686, 592, 20],
    [413, 589, 16],
    [591, 589, 16],
  ].map(([x, y, r]) => circle(X(x), Y(y), r));

  const shell = rounded(new T.Shape(), outline, 24);
  shell.holes.push(rounded(new T.Path(), win, WINDOW.r), ...pegs);
  add(body, slab(shell, 24, 5), m.shell, [0, 0, 50]);
  add(
    body,
    slab(rounded(new T.Shape(), outline, 24), 60, 5),
    m.shell,
    [0, 0, -10],
  );
  const ring = rounded(new T.Shape(), outline, 22);
  ring.holes.push(
    rounded(new T.Path(), { x: -474, y: -291, w: 948, h: 582 }, 10),
  );
  add(body, slab(ring, 38, 0), m.shell, [0, 0, 27]);
  const heads = new T.Shape();
  heads.moveTo(X(176), Y(632));
  heads.lineTo(X(828), Y(632));
  heads.lineTo(X(790), Y(520));
  heads.lineTo(X(214), Y(520));
  heads.closePath();
  heads.holes.push(...pegs);
  add(body, slab(heads, 16, 4), m.shell, [0, 0, 62]);

  const label = {
    x: X(LABEL.x),
    y: Y(LABEL.y + LABEL.h),
    w: LABEL.w,
    h: LABEL.h,
  };
  const sticker = rounded(new T.Shape(), label, LABEL.r);
  sticker.holes.push(
    rounded(
      new T.Path(),
      { x: win.x - 9, y: win.y - 9, w: win.w + 18, h: win.h + 18 },
      34,
    ),
  );
  const drawn = drawLabel(
    { title, format: "C90", sides: { A: {}, B: {} } },
    "A",
  );
  add(
    body,
    face(sticker, label),
    print(picture(drawn), 0.82),
    [0, 0, 51],
    false,
  );
  add(
    body,
    face(rounded(new T.Shape(), win, WINDOW.r), win),
    m.clear,
    [0, 0, 42],
    false,
  );

  const spools = [290, 714].map((x, i) => {
    const spool = new T.Group();
    spool.position.set(X(x), Y(310), 0);
    const pack = reelRadius(i ? 0.04 : 0.96) * 10;
    add(
      body,
      new T.CylinderGeometry(pack, pack, 36, 64).rotateX(PI / 2),
      m.dark,
      [X(x), Y(310), 8],
      false,
    );
    const disc = new T.Shape().absarc(0, 0, 107, 0, PI * 2, false) as T.Shape;
    const eye = new T.Path();
    const p = (r: number, a: number): [number, number] => [
      cos(a) * r,
      sin(a) * r,
    ];
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3;
      if (k) eye.lineTo(...p(45, a + 0.13));
      else eye.moveTo(...p(45, 0.13));
      for (let q = 1; q <= 6; q++)
        eye.lineTo(...p(45, a + 0.13 + (q * (PI / 3 - 0.26)) / 6));
      eye.lineTo(...p(28, a + PI / 3 - 0.18));
      eye.lineTo(...p(28, a + PI / 3 + 0.18));
    }
    eye.closePath();
    disc.holes.push(eye);
    const hub = new T.MeshPhysicalMaterial({
      color: "#e3d8c0",
      roughness: 0.4,
    });
    add(spool, slab(disc, 20, 2), hub, [0, 0, 38], false);
    add(
      spool,
      new T.CylinderGeometry(50, 50, 2, 32).rotateX(PI / 2),
      m.dark,
      [0, 0, 20],
      false,
    );
    body.add(spool);
    return spool;
  });
  for (const [x, y] of [
    [34, 34],
    [970, 34],
    [34, 604],
    [970, 604],
  ])
    add(
      body,
      new T.CylinderGeometry(12, 13, 4, 20).rotateX(PI / 2),
      m.steel,
      [X(x), Y(y), 51],
      false,
    );
  tape.position.z = 12;
  tape.rotation.x = -0.1;

  group.rotation.y = 0.1;

  return {
    group,
    depth: -48,
    size: { w: 262, top: 166, turn: 0 },
    pose() {
      this.lift(1);
    },
    lift(a) {
      tape.position.y = a * 20;
      tape.position.z = 12 + a * 16;
      tape.rotation.x = -0.1 * (1 - a);
    },
    spin(seconds) {
      spools[0].rotation.z += seconds * 2.2;
      spools[1].rotation.z += seconds * 3.6;
    },
  };
}

function clipboard(m: Materials, fonts: Fonts): Thing {
  const group = new T.Group();
  const board = new T.Group();
  const size = { x: -93, y: 0, w: 186, h: 286 };
  add(board, slab(rounded(new T.Shape(), size, 9), 9, 2), m.wood);

  const sheet = { x: -80, y: 12, w: 160, h: 252 };
  const page = picture(
    paint(
      sheet.w,
      sheet.h,
      (c) => {
        c.fillStyle = "#f3ecd9";
        c.fillRect(0, 0, sheet.w, sheet.h);
        fibres(c, sheet.w, sheet.h);
        c.fillStyle = "#231b12";
        c.font = `28px ${fonts.display}`;
        c.fillText("Which fighter", 14, 56);
        c.fillText("are you?", 14, 83);
        [122, 152, 182, 212].forEach((y, i) => {
          c.strokeStyle = "#231b12";
          c.lineWidth = 1.5;
          c.strokeRect(15, y, 13, 13);
          c.fillStyle = "#23263c55";
          c.fillRect(40, y + 5, [92, 76, 98, 64][i], 3.4);
        });
        c.strokeStyle = "#b5371f";
        c.lineWidth = 3.4;
        c.lineCap = c.lineJoin = "round";
        c.beginPath();
        c.moveTo(15, 156);
        c.lineTo(21, 165);
        c.lineTo(35, 143);
        c.stroke();
      },
      4,
    ),
  );
  // Two sheets, the under one a little askew, so it reads as a pad.
  const under = add(
    board,
    new T.PlaneGeometry(sheet.w, sheet.h),
    m.paper,
    [1.5, sheet.y + sheet.h / 2 - 2, 0.6],
    false,
  );
  under.rotation.z = -0.015;
  const top = add(
    board,
    new T.PlaneGeometry(sheet.w, sheet.h, 1, 12),
    print(page, 0.9),
    [0, sheet.y + sheet.h / 2, 1.4],
    false,
  );
  const flat = (top.geometry.attributes.position.array as Float32Array).slice();

  const clip = new T.Shape();
  clip.moveTo(-57, 246);
  clip.lineTo(57, 246);
  clip.lineTo(57, 268);
  clip.lineTo(42, 274);
  clip.absarc(0, 276, 40, 0, PI, false);
  clip.lineTo(-57, 268);
  clip.closePath();
  clip.holes.push(circle(0, 296, 8));
  const metal = new T.Group();
  add(metal, slab(clip, 9, 2.5), m.steel, [0, 0, 11]);
  add(metal, new RoundedBoxGeometry(122, 9, 13, 3, 3), m.steel, [0, 248, 8]);
  board.add(metal);
  board.rotation.x = -0.15;
  group.add(board);

  const pencil = new T.Group();
  const yellow = new T.MeshPhysicalMaterial({
    color: "#c98f22",
    roughness: 0.42,
    clearcoat: 0.5,
    flatShading: true,
  });
  const bare = new T.MeshStandardMaterial({ color: "#d8b98a", roughness: 0.8 });
  const rubber = new T.MeshStandardMaterial({
    color: "#b8604f",
    roughness: 0.9,
  });
  add(pencil, new T.CylinderGeometry(7, 7, 150, 6), yellow, [0, 95, 0]);
  add(pencil, new T.CylinderGeometry(7.4, 7.4, 12, 20), m.brass, [0, 14, 0]);
  add(pencil, new T.CylinderGeometry(6.6, 6.6, 9, 20), rubber, [0, 4.5, 0]);
  add(pencil, new T.CylinderGeometry(2, 7, 18, 20), bare, [0, 179, 0]);
  add(pencil, new T.CylinderGeometry(0.3, 2, 6, 12), m.dark, [0, 191, 0]);
  pencil.position.set(104, 0, 12);
  pencil.rotation.set(-0.17, 0, 0.09);
  group.add(pencil);
  group.rotation.y = 0.08;

  return {
    group,
    depth: -196,
    size: { w: 186, top: 286, turn: 0 },
    // The page is a much bigger clipboard, so its clip is smaller beside it.
    pose(a) {
      this.lift(1 - a);
      board.rotation.x *= 1 - a;
      board.position.z *= 1 - a;
      metal.scale.setScalar(1 - 0.5 * a);
      metal.position.y = 286 * 0.5 * a;
      pencil.position.y = -420 * a;
    },
    lift(a) {
      board.rotation.x = -0.15 + a * 0.1;
      board.position.z = a * 26;
      // The corner of the page comes up.
      const at = top.geometry.attributes.position;
      for (let i = 0; i < at.count; i++) {
        const down = 0.5 - flat[i * 3 + 1] / sheet.h;
        at.setZ(i, a * down ** 3 * 34);
      }
      at.needsUpdate = true;
      top.geometry.computeVertexNormals();
    },
  };
}

function sleeve(m: Materials, fonts: Fonts): Thing {
  const group = new T.Group();
  const S = 240;
  const cover = picture(
    paint(
      S,
      S,
      (c) => {
        let y = 0;
        for (const [colour, h] of BANDS) {
          c.fillStyle = colour;
          c.fillRect(0, y, S, h + 1);
          y += h;
        }
        c.fillStyle = "#fff";
        c.font = `800 27px ${fonts.card}`;
        c.letterSpacing = "-0.8px";
        c.fillText("No sweat,", 14, 39);
        c.fillText("no tears", 14, 90);
        // Years of being pulled out of a shelf.
        const worn = c.createRadialGradient(120, 120, 88, 120, 120, 176);
        worn.addColorStop(0, "rgb(255 245 220 / 0%)");
        worn.addColorStop(1, "rgb(255 245 220 / 16%)");
        c.fillStyle = worn;
        c.fillRect(0, 0, S, S);
      },
      4,
    ),
  );
  const stock = new T.MeshStandardMaterial({
    color: "#d8ccb0",
    roughness: 0.85,
  });
  const lean = new T.Group();
  add(lean, new T.BoxGeometry(S, S, 1.6), stock, [0, S / 2, 3.2]);
  add(
    lean,
    new T.PlaneGeometry(S, S),
    new T.MeshPhysicalMaterial({
      map: cover,
      color: "#9c958a",
      roughness: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
      envMapIntensity: 0.6,
    }),
    [0, S / 2, 4.2],
    false,
  );
  add(lean, new T.BoxGeometry(S, S, 1.6), stock, [0, S / 2, -3.2]);

  const record = new T.Group();
  const grooves = new T.CanvasTexture(
    paint(512, 512, (c) => {
      c.fillStyle = "#777";
      c.fillRect(0, 0, 512, 512);
      for (let r = 250; r > 88; r -= 2) {
        const v = 90 + Math.random() * 90;
        c.strokeStyle = `rgb(${v} ${v} ${v})`;
        c.beginPath();
        c.arc(256, 256, r, 0, PI * 2);
        c.stroke();
      }
    }),
  );
  const vinyl = new T.MeshPhysicalMaterial({
    color: "#15120f",
    roughness: 0.42,
    bumpMap: grooves,
    bumpScale: 0.8,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
  });
  add(record, new T.CylinderGeometry(113, 113, 2.4, 96).rotateX(PI / 2), vinyl);
  const spot = new T.MeshStandardMaterial({ color: "#c8f31d", roughness: 0.7 });
  add(
    record,
    new T.CylinderGeometry(38, 38, 2.8, 48).rotateX(PI / 2),
    spot,
    [0, 0, 0],
    false,
  );
  record.position.y = 164;
  lean.add(record);
  lean.rotation.x = -0.14;
  group.add(lean);
  group.rotation.y = 0.05;
  void m;

  return {
    group,
    depth: -206,
    size: { w: S, top: 323, turn: 0.05 },
    pose(a) {
      this.lift(1);
      lean.position.z = 14 * (1 - a);
      lean.rotation.x = -0.14 * (1 - a);
    },
    lift(a) {
      record.position.y = 164 + a * 46;
      lean.position.z = a * 14;
    },
    spin(seconds) {
      record.rotation.z -= seconds * 1.6;
    },
  };
}

/** A framed slate with the game's name chalked on it, and the chalk beside it. */
function slate(m: Materials): Thing {
  const group = new T.Group();
  const W = 204;
  const H = 252;
  const RIM = 14;
  const lean = new T.Group();
  const outer = { x: -W / 2, y: 0, w: W, h: H };
  const inner = { x: -W / 2 + RIM, y: RIM, w: W - RIM * 2, h: H - RIM * 2 };
  const rim = rounded(new T.Shape(), outer, 6);
  rim.holes.push(rounded(new T.Path(), inner, 2));
  add(lean, slab(rim, 13, 2.5), m.wood, [0, 0, 6]);
  add(lean, new T.BoxGeometry(W - 6, H - 6, 3), m.dark, [0, H / 2, -5.5]);

  const CHALK = "#f1ebdc";
  const drawn = picture(
    paint(
      inner.w,
      inner.h,
      (c) => {
        c.fillStyle = "#23262b";
        c.fillRect(0, 0, inner.w, inner.h);
        // Wiped with a sleeve more than once.
        for (let i = 0; i < 26; i++) {
          const x = Math.random() * inner.w;
          const y = Math.random() * inner.h;
          const smear = c.createRadialGradient(x, y, 2, x, y, 30 + (i % 5) * 9);
          smear.addColorStop(0, "rgb(241 235 220 / 5%)");
          smear.addColorStop(1, "rgb(241 235 220 / 0%)");
          c.fillStyle = smear;
          c.fillRect(0, 0, inner.w, inner.h);
        }
        c.fillStyle = c.strokeStyle = CHALK;
        c.lineCap = c.lineJoin = "round";
        c.textAlign = "center";
        c.font = "400 60px Hand";
        c.fillText("Grudge", inner.w / 2, 62);
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(30, 76);
        c.quadraticCurveTo(inner.w / 2, 70, inner.w - 28, 78);
        c.stroke();
        // A summoning circle, drawn twice because the first one wobbled.
        const cx = inner.w / 2;
        const cy = 148;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(cx, cy, 50, 0.2, PI * 2 + 0.05);
        c.stroke();
        c.globalAlpha = 0.55;
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(cx + 1.5, cy - 1, 52.5, 51, 0.3, 0, PI * 2);
        c.stroke();
        c.globalAlpha = 1;
        c.strokeStyle = "#ff8f6b";
        c.lineWidth = 2.6;
        c.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = PI / 2 + (k * PI * 2) / 3;
          c[k ? "lineTo" : "moveTo"](cx + cos(a) * 50, cy + sin(a) * 50);
        }
        c.closePath();
        c.stroke();
        c.strokeStyle = CHALK;
        for (const turn of [-0.42, 0, 0.42]) {
          const a = -PI / 2 + turn;
          c.beginPath();
          c.moveTo(cx + cos(a) * 58, cy + sin(a) * 58);
          c.lineTo(cx + cos(a) * 72, cy + sin(a) * 72);
          c.stroke();
        }
      },
      4,
    ),
  );
  add(
    lean,
    new T.PlaneGeometry(inner.w, inner.h),
    print(drawn, 0.95),
    [0, H / 2, -3.6],
    false,
  );
  lean.rotation.x = -0.14;
  group.add(lean);

  const stick = new T.Group();
  const white = new T.MeshStandardMaterial({ color: "#e9e2d2", roughness: 1 });
  add(
    stick,
    new T.CylinderGeometry(6.5, 6, 58, 14).rotateZ(PI / 2),
    white,
    [0, 6.5, 0],
  );
  stick.position.set(74, 0, 26);
  stick.rotation.y = 0.5;
  group.add(stick);
  group.rotation.y = 0.07;

  return {
    group,
    depth: -150,
    size: { w: W, top: H, turn: 0 },
    // On its page the slate stands square, and the chalk stays on the shelf.
    pose(a) {
      this.lift(1 - a);
      lean.rotation.x *= 1 - a;
      lean.position.z *= 1 - a;
      stick.position.y = -420 * a;
      stick.visible = a < 0.995;
    },
    lift(a) {
      lean.rotation.x = -0.14 + a * 0.1;
      lean.position.z = a * 24;
      // The chalk rolls a little when the slate moves.
      stick.position.x = 74 + a * 16;
      stick.rotation.y = 0.5 - a * 0.35;
    },
  };
}

export const makeThings = (
  m: Materials,
  fonts: Fonts,
  cards: T.Texture[],
  title: string,
): Made => ({
  game: deckBox(m, fonts, cards),
  tape: cassette(m, title),
  quiz: clipboard(m, fonts),
  lanes: sleeve(m, fonts),
  grudge: slate(m),
});
