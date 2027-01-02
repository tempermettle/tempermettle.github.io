import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import wallNormal from "./textures/wall-normal.webp?url";
import wood from "./textures/wood.webp?url";
import woodNormal from "./textures/wood-normal.webp?url";
import woodRough from "./textures/wood-rough.webp?url";
import hand from "@/assets/fonts/covered-by-your-grace.woff2?url";
import chalk from "@/assets/fonts/cabin-sketch-700.woff2?url";
import plate from "@/assets/fonts/barlow-600.woff2?url";
import markUrl from "@/assets/grudge/mark.webp?url";
import type { ObjectId } from "@/data/projects.ts";
import { PATTERNS, roomFor } from "./mixtape/rooms.js";
import { createWall } from "./mixtape/wall.js";
import { add, makeThings, type Thing } from "./objects.ts";
import {
  BACK,
  LENS,
  LIP,
  toPage,
  toRoom,
  type Deck,
  type Layout,
} from "./lens.ts";
import { paint, picture } from "./shapes.ts";

/**
 * The room the mixtape sits in, seen from where the deck is behind you.
 *
 * It works the way the mixtape's own scene does: the page lays itself out, one
 * unit is one CSS pixel at z = 0, the lens is shifted rather than tilted, and
 * the room is turned by `tilt`. Page elements given the same turn in CSS land
 * exactly on the models. The wall, the light and the corner come from the
 * mixtape, so the two shelves share a room, and `look` can turn from one to
 * the other. A `bare` room is only the walls, for pages with no shelf.
 *
 * At rest this side has no walls at all: the things stand on a rooftop, with
 * the page's city behind it. The walls come up round you as you turn.
 */
export type Room = Awaited<ReturnType<typeof createRoom>>;

export async function createRoom(
  canvas: HTMLCanvasElement,
  options: {
    title: string;
    cards: string[];
    fonts: { display: string; card: string };
    bare?: boolean;
  },
) {
  const { bare = false } = options;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const loader = new T.TextureLoader();
  const photo = async (url: string, size: number, colour = false) => {
    const t = await loader.loadAsync(url);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.setScalar(1 / size);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (colour) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // The label's drawing code asks for its fonts by these names.
  const named = (name: string, url: string, weight: string) =>
    new FontFace(name, `url(${url})`, { weight })
      .load()
      .then((font) => document.fonts.add(font));
  // Only the font itself. The stand-in listed after it borrows Arial, and a
  // device without Arial would fail the load and never see the room.
  const ready = (size: string, family: string) =>
    document.fonts.load(`${size} ${family.split(",")[0]}`);
  const mark = new Image();
  mark.src = markUrl;
  const [wallN, grain, grainN, grainR, ...cards] = await Promise.all([
    photo(wallNormal, 900),
    photo(wood, 760, true),
    ...(bare
      ? []
      : [
          photo(woodNormal, 760),
          photo(woodRough, 760),
          ...options.cards.map((url) => photo(url, 1, true)),
          named("Hand", hand, "400"),
          named("Chalk", chalk, "700"),
          mark.decode(),
          named("Plate", plate, "600"),
          ready("40px", options.fonts.display),
          ready("800 27px", options.fonts.card),
        ]),
  ]).then((all) => all.filter((t) => t instanceof T.Texture));

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, 1, 100, 6000);

  // What the metal and varnish reflect: a warm room, and three soft lights.
  const around = new T.Scene();
  around.background = new T.Color("#5d4c3a");
  const glow = new T.CanvasTexture(
    paint(128, 128, (c) => {
      const f = c.createRadialGradient(64, 64, 6, 64, 64, 64);
      f.addColorStop(0, "#fff");
      f.addColorStop(0.55, "#aaa");
      f.addColorStop(1, "#000");
      c.fillStyle = f;
      c.fillRect(0, 0, 128, 128);
    }),
  );
  const softbox = (
    [w, h]: [number, number],
    at: [number, number, number],
    bright: number,
    warm: string,
  ) => {
    const box = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        alphaMap: glow,
        transparent: true,
        side: T.DoubleSide,
        color: new T.Color(warm).multiplyScalar(bright),
      }),
    );
    box.position.set(...at);
    box.lookAt(0, 0, 0);
    around.add(box);
  };
  softbox([13, 7], [-3, 5.4, 6], 2.5, "#ffe6c2");
  softbox([12, 9], [-3.5, 1, 8], 0.8, "#ffe9cc");
  softbox([22, 22], [0, -8, 7], 1.2, "#ffe2bd");
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(around, 0.02, 0.1, 100).texture;
  pmrem.dispose();

  const timber = {
    map: grain,
    ...(!bare && { normalMap: grainN, roughnessMap: grainR }),
    specularIntensity: 0.3,
  };
  const iron = new T.MeshStandardMaterial({
    color: "#3a2f27",
    roughness: 0.6,
    metalness: 0.4,
    envMapIntensity: 0.7,
  });
  const shade = new T.MeshBasicMaterial({
    color: "#2a2412",
    transparent: true,
    depthWrite: false,
    opacity: 0.34,
    alphaMap: new T.CanvasTexture(
      paint(128, 64, (c) => {
        c.fillStyle = "#000";
        c.fillRect(0, 0, 128, 64);
        c.filter = "blur(9px)";
        c.fillStyle = "#fff";
        c.fillRect(22, 20, 84, 24);
      }),
    ),
  });
  const contact = shade.clone();
  contact.color.set("#160c06");
  contact.opacity = 0.62;
  const materials = {
    wood: new T.MeshPhysicalMaterial({
      ...timber,
      color: "#d9c3a4",
      roughness: 1,
      envMapIntensity: 1.1,
    }),
    brass: new T.MeshPhysicalMaterial({
      color: "#c2a06a",
      metalness: 1,
      roughness: 0.4,
    }),
    steel: new T.MeshPhysicalMaterial({
      color: "#cfc2a4",
      metalness: 1,
      roughness: 0.42,
    }),
    shell: new T.MeshPhysicalMaterial({
      color: "#3d2a1f",
      roughness: 0.46,
      specularIntensity: 0.6,
      envMapIntensity: 0.8,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
    }),
    paper: new T.MeshStandardMaterial({
      color: "#d8cba9",
      roughness: 0.94,
      envMapIntensity: 0.6,
    }),
    clear: new T.MeshPhysicalMaterial({
      color: "#f3f6f1",
      roughness: 0.06,
      transparent: true,
      opacity: 0.09,
      envMapIntensity: 2,
      depthWrite: false,
    }),
    dark: new T.MeshStandardMaterial({ color: "#1d1410", roughness: 0.6 }),
  };
  const things = bare
    ? null
    : makeThings(materials, options.fonts, cards, options.title, mark);

  const wall = createWall(wallN);
  if (!bare) wall.material.transparent = wall.far.transparent = true;
  /** How much of the walls there is, 0 to 1. */
  const enclose = (amount: number) => {
    if (bare) return;
    world.visible = cornerWall.visible = amount > 0;
    wall.material.opacity = wall.far.opacity = amount;
  };

  // The building under the things, in the same colours as the ones behind it.
  const slab = new T.MeshStandardMaterial({
    color: "#434b5a",
    roughness: 0.95,
    normalMap: wallN,
    normalScale: new T.Vector2(0.5, 0.5),
    envMapIntensity: 0.5,
  });
  const PANES = [912, 1000] as const;
  const front = new T.CanvasTexture(
    paint(...PANES, (c) => {
      c.fillStyle = "#181a2b";
      c.fillRect(0, 0, ...PANES);
      let seed = 11;
      const roll = () =>
        ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      for (let x = 24; x < PANES[0]; x += 76)
        for (let y = 30; y < PANES[1]; y += 100) {
          const lit = roll() < 0.34;
          c.globalAlpha = lit ? 0.4 + roll() * 0.5 : 1;
          c.fillStyle = lit ? "#e8b95a" : "#11121e";
          c.fillRect(x, y, 32, 48);
        }
    }),
  );
  front.wrapS = front.wrapT = T.RepeatWrapping;
  front.colorSpace = T.SRGBColorSpace;
  const facade = new T.MeshBasicMaterial({ map: front, toneMapped: false });
  const gable = new T.MeshBasicMaterial({
    color: "#0f101a",
    toneMapped: false,
  });
  const lamp = new T.SpotLight("#ffd9a6", 5, 0, 0.72, 0.9, 0);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.intensity = 0.5;
  lamp.shadow.radius = 9;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 1.2;
  const fill = new T.DirectionalLight("#a9bdbd", 0.5);
  const room = new T.Group();
  const inner = new T.Group();
  const world = new T.Group();
  /** What sinks out of sight when something takes the stage. */
  const board = new T.Group();
  const cornerWall = new T.Group();
  const across = new T.Group();
  room.add(inner);
  scene.add(room);
  inner.add(lamp, lamp.target, fill, fill.target);
  inner.add(world, board, cornerWall, across);
  for (const thing of Object.values(things ?? {})) inner.add(thing.group);

  // The window between the two shelves, and the day outside it.
  const painted = new T.MeshStandardMaterial({
    color: "#9c8f6c",
    // Lit from the glass, whichever way the lamp happens to face.
    emissive: "#a5976f",
    emissiveIntensity: 0.5,
    roughness: 0.7,
    envMapIntensity: 0.6,
  });
  const day = new T.MeshBasicMaterial({
    map: picture(
      paint(256, 384, (c) => {
        const sky = c.createLinearGradient(0, 0, 0, 384);
        sky.addColorStop(0, "#fffbea");
        sky.addColorStop(0.6, "#fdf0c8");
        sky.addColorStop(1, "#dfe0ae");
        c.fillStyle = sky;
        c.fillRect(0, 0, 256, 384);
        c.filter = "blur(14px)";
        for (const [x, y, size, colour] of [
          [20, 360, 84, "#a9b57c"],
          [120, 392, 80, "#97a76c"],
          [226, 352, 92, "#b3bb84"],
          [246, 236, 40, "#c9cc98"],
        ] as const) {
          c.fillStyle = colour;
          c.beginPath();
          c.arc(x, y, size, 0, Math.PI * 2);
          c.fill();
        }
      }),
    ),
  });
  const halo = new T.MeshBasicMaterial({
    color: "#ffe9b4",
    transparent: true,
    opacity: 0.4,
    alphaMap: glow,
    depthWrite: false,
  });
  // The lamp here doesn't reach the deck's shelf, which has a lamp of its own.
  const litShelf = new T.MeshStandardMaterial({
    map: grain,
    emissive: new T.Color(0.17, 0.077, 0.034),
    roughness: 0.6,
  });
  const sunny = new T.MeshBasicMaterial({
    color: "#dbdcae",
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });

  let layout: Layout | null = null;
  let sun = { x: 0, y: 0, k: 1 };
  let dirty = true;
  let shadows = true;

  /** A plank with the grain running along it. */
  function plankOf(long: number, deep: number, seed: number) {
    const plank = new RoundedBoxGeometry(long, 24, deep, 4, 3);
    const { uv, position, normal } = plank.attributes;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        position.getX(i) + seed,
        Math.abs(normal.getY(i)) > 0.6 ? position.getZ(i) : position.getY(i),
      );
    return plank;
  }

  /** Puts the eye's own height at this distance down the picture. */
  function aim(horizon: number) {
    const l = layout!;
    const n = camera.near / LENS;
    camera.projectionMatrix.makePerspective(
      -l.eyeX * n,
      (l.w - l.eyeX) * n,
      horizon * n,
      (horizon - l.h) * n,
      camera.near,
      camera.far,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  /**
   * Builds the wall between this shelf and the deck's, `total` radians to the
   * right. Where it meets the deck it is the deck's own end wall, lit the same,
   * so the two pictures join. `deck` is where the deck's picture has things.
   */
  function reach(total: number, deck: Deck) {
    const l = layout!;
    const spin = (x: number, z: number, a: number): [number, number] => [
      x * Math.cos(a) + z * Math.sin(a),
      z * Math.cos(a) - x * Math.sin(a),
    ];
    // Everything here is measured from the eye, along the room's own walls.
    const home = (x: number, z: number) => spin(x, z, -total - l.tilt);
    const rear = l.small ? -134 : BACK;
    const [cx, cz] = spin(deck.corner - deck.eyeX, rear, l.tilt);
    const end = home(cx, cz - LENS);
    const [dx, dz] = home(...spin(0, 1, l.tilt));
    const wallZ = BACK - LENS * Math.cos(l.tilt);
    const yaw = (x: number, z: number) => {
      const [a, b] = spin(x, z, l.tilt);
      return Math.atan2(a, -b);
    };
    // Follow the deck's end wall back until it meets this one.
    const s = (wallZ - end[1]) / dz;
    let start: [number, number] = [end[0] + dx * s, wallZ];
    const edge = Math.atan((l.w - l.eyeX) / LENS);
    const met = yaw(...start);
    if (!(s > 0 && met > edge + 0.1 && met < total * 0.6)) {
      const a = Math.max(edge + 0.06, total * 0.4) + l.tilt;
      start = [-wallZ * Math.tan(a), wallZ];
    }

    const eye = [l.eyeX - LENS * Math.sin(l.tilt), LENS * Math.cos(l.tilt)];
    const at = ([x, z]: number[]) => [x + eye[0], z + eye[1]];
    const [ax, az] = at(start);
    const [bx, bz] = at(end);
    const long = Math.hypot(bx - ax, bz - az);
    const geo = new T.PlaneGeometry(long, 5000);
    const { position, normal, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      const t = position.getX(i) / long + 0.5;
      position.setX(i, ax + (bx - ax) * t);
      position.setZ(i, az + (bz - az) * t);
      normal.setXYZ(i, 1, 0, 0);
      uv.setXY(i, uv.getX(i) * long, uv.getY(i) * 5000);
    }
    across.traverse((o) => o instanceof T.Mesh && o.geometry.dispose());
    across.clear();
    // The start of the deck's own wall, up to where its picture begins.
    const [ex, ez] = home(...spin(1, 0, l.tilt));
    const last = new T.PlaneGeometry(2400, 5000);
    const flat = last.attributes;
    for (let i = 0; i < flat.position.count; i++) {
      const t = flat.position.getX(i) + 1200;
      flat.position.setX(i, bx + ex * t);
      flat.position.setZ(i, bz + ez * t);
      flat.normal.setXYZ(i, 1, 0, 0);
      flat.uv.setXY(i, t, flat.uv.getY(i) * 5000);
    }
    add(
      across,
      last,
      wall.far,
      [0, wall.farOff.value.y + deck.eyeY - l.eyeY, 0],
      false,
    ).receiveShadow = false;
    add(
      across,
      geo,
      wall.far,
      [0, wall.farOff.value.y + deck.eyeY - l.eyeY, 0],
      false,
    ).receiveShadow = false;

    // The sun reaches that one, and its shelf runs into the corner.
    const front = new T.Group();
    front.position.set(bx, -l.eyeY + deck.eyeY - deck.floor, bz);
    front.rotation.y = Math.atan2(-ez, ex);
    add(front, new T.PlaneGeometry(2400, 5000), sunny, [1200, 500, 1], false);
    const lip = l.small ? 22 : LIP;
    add(front, plankOf(2400, lip - rear, deck.floor), litShelf, [
      1200,
      -12,
      (lip - rear) / 2,
    ]);
    across.add(front);

    // The window stands square to you, or as near as the wall allows.
    const along = [(bx - ax) / long, (bz - az) / long];
    const foot = (eye[0] - ax) * along[0] + (eye[1] - az) * along[1];
    const mid = Math.min(long * 0.72, Math.max(long * 0.3, foot));
    const away = Math.abs((eye[0] - ax) * along[1] - (eye[1] - az) * along[0]);
    const high = away * (l.small ? 0.4 : 0.56);
    const broad = high * (l.small ? 0.56 : 0.74);
    const frame = new T.Group();
    frame.position.set(
      ax + along[0] * mid,
      -l.eyeY + high * 0.1,
      az + along[1] * mid,
    );
    frame.rotation.y = Math.atan2(-along[1], along[0]);
    const thick = high * 0.03;
    const bar = (w: number, h: number, x: number, y: number, z = 0) =>
      add(frame, new T.BoxGeometry(w, h, thick), painted, [
        x,
        y,
        thick / 2 + z,
      ]);
    add(
      frame,
      new T.PlaneGeometry(broad * 2.3, high * 1.9),
      halo,
      [0, 0, 1],
      false,
    );
    add(frame, new T.PlaneGeometry(broad, high), day, [0, 0, 2], false);
    for (const side of [-1, 1]) {
      bar(
        thick * 1.7,
        high + thick * 3.4,
        (side * (broad + thick * 1.7)) / 2,
        0,
        4,
      );
      bar(broad, thick * 1.7, 0, (side * (high + thick * 1.7)) / 2, 4);
      bar(broad, thick * 0.7, 0, (side * high) / 6);
    }
    bar(thick * 0.8, high, 0, 0);
    const sill = new RoundedBoxGeometry(
      broad * 1.24,
      thick * 1.1,
      thick * 4,
      3,
      3,
    );
    add(frame, sill, painted, [0, -high / 2 - thick * 2, thick * 2]);
    frame.traverse((o) => (o.castShadow = o.receiveShadow = false));
    across.add(frame);
  }

  /**
   * Brings one thing off the shelf to stand in front of you, where the next
   * page has a place for it: `x` across, `top` down and `w` wide, in pixels.
   * Returns a function that goes from the shelf, 0, to there, 1.
   */
  function stage(id: ObjectId, spot: { x: number; top: number; w: number }) {
    const l = layout!;
    const thing = things![id];
    const { group, size } = thing;
    const from = group.position.clone();
    const scale = group.scale.x;
    const turned = group.rotation.y;
    const k = spot.w / size.w;
    const to = new T.Vector3(spot.x, -(spot.top + size.top * k), 0);
    const rest = Object.entries(things!)
      .filter(([other]) => other !== id)
      .map(([, other]) => ({
        at: other.group.position,
        y: other.group.position.y,
      }));
    const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
    return (t: number) => {
      const a = ease(Math.min(1, t));
      const drop = -l.h * 1.15 * ease(Math.min(1, t * 1.15));
      group.position.lerpVectors(from, to, a);
      group.position.z += Math.sin(a * Math.PI) * 170;
      group.position.y += Math.sin(a * Math.PI) * 30;
      group.scale.setScalar(scale + (k - scale) * a);
      group.rotation.y = turned + (size.turn - turned) * a;
      thing.pose(a);
      for (const { at, y } of rest) at.y = y + drop;
      board.position.y = drop;
      // You square up to the wall as you take it, and the corner falls away.
      room.rotation.y = l.tilt * (1 - a);
      scene.environmentRotation.y = room.rotation.y + 0.35;
      cornerWall.position.x = -l.w * 0.6 * a;
      dirty = shadows = true;
    };
  }

  /** Set while something is held out in front of you, as you turn. */
  let carried: ((yaw: number) => void) | null = null;
  /**
   * Picks one thing up and holds it in the middle of your view, with the room
   * left as it is. Works like `stage`, and it stays with you through `look`.
   */
  function hold(id: ObjectId, spot: { x: number; top: number; w: number }) {
    const l = layout!;
    const thing = things![id];
    const { group, size } = thing;
    const from = group.position.clone();
    const scale = group.scale.x;
    const turned = group.rotation.y;
    const k = spot.w / size.w;
    // Near enough to you that nothing on the wall can get in front of it.
    const near = 0.55;
    const y = l.eyeY - (spot.top + size.top * k);
    const place = (yaw: number) => {
      const a = -yaw - l.tilt;
      const x = spot.x - l.eyeX;
      const down = l.h * 1.1 * Math.min(1, yaw / 1.3) ** 2;
      return new T.Vector3(
        l.eyeX -
          LENS * Math.sin(l.tilt) +
          (x * Math.cos(a) - LENS * Math.sin(a)) * near,
        -l.eyeY + (y - down) * near,
        LENS * Math.cos(l.tilt) - (LENS * Math.cos(a) + x * Math.sin(a)) * near,
      );
    };
    const to = place(0);
    carried = (yaw) => {
      group.position.copy(place(yaw));
      group.rotation.y = -yaw - l.tilt;
    };
    return (t: number) => {
      const a = t * t * (3 - 2 * t);
      group.position.lerpVectors(from, to, a);
      group.scale.setScalar(scale + (k * near - scale) * a);
      group.rotation.y = turned + (-l.tilt - turned) * a;
      thing.pose(a);
      if (!t) carried = null;
      dirty = shadows = true;
    };
  }

  function build(l: Layout) {
    for (const group of [world, board, cornerWall, across]) {
      group.traverse((o) => o instanceof T.Mesh && o.geometry.dispose());
      group.clear();
      group.position.set(0, 0, 0);
    }
    layout = l;
    across.visible = false;
    camera.rotation.y = 0;
    carried = null;
    room.position.x = l.eyeX;
    inner.position.x = -l.eyeX;
    room.rotation.y = l.tilt;
    scene.environmentRotation.y = l.tilt + 0.35;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(l.w, l.h, false);
    camera.position.set(l.eyeX, -l.eyeY, LENS);
    aim(l.eyeY);

    const floors = [...new Set(l.spots.map((s) => s.floor))];
    const low = Math.max(...floors, l.h * 0.7);
    const plane = (geo: T.BufferGeometry, by: [number, number]) => {
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, uv.getX(i) * by[0], uv.getY(i) * by[1]);
      return geo;
    };
    const wide = new T.PlaneGeometry(6000, 5000);
    add(
      world,
      plane(wide, [6000, 5000]),
      wall.material,
      [l.w / 2, -low + 500, BACK],
      false,
    );
    const end = new T.PlaneGeometry(5000, 5000).rotateY(Math.PI / 2);
    add(
      cornerWall,
      plane(end, [5000, 5000]),
      wall.far,
      [l.corner, -low + 500, BACK + 2500],
      false,
    );

    const deep = LIP - BACK;
    // The building starts just left of the first thing, and never ends.
    // On a phone it fills the width, so its edge is out of sight.
    const left = l.small
      ? -700
      : l.spots.length
        ? Math.min(...l.spots.map((s) => s.x - s.w * 0.62))
        : 0;
    const LONG = 5200;
    const TALL = 3000;
    /** A face of it, hung from `top`, with `mat` on. */
    const face = (top: number, z: number) => {
      const geo = new T.PlaneGeometry(LONG, TALL);
      const { uv } = geo.attributes;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          (uv.getX(i) * LONG) / PANES[0],
          1 + ((uv.getY(i) - 1) * TALL) / PANES[1],
        );
      add(
        board,
        geo,
        facade,
        [left + LONG / 2, -top - TALL / 2, z],
        false,
      ).receiveShadow = false;
      add(
        board,
        new T.PlaneGeometry(z - BACK + 400, TALL).rotateY(-Math.PI / 2),
        gable,
        [left, -top - TALL / 2, (z + BACK - 400) / 2],
        false,
      ).receiveShadow = false;
    };
    const roof = Math.min(...floors);
    // On a phone the upper floors are balconies, so their wall is set back.
    if (floors.length > 1) face(roof - 30, BACK);
    if (floors.length) face(low + 22, LIP - 10);
    for (const floor of floors) {
      add(board, plankOf(LONG, deep, floor), slab, [
        left + LONG / 2 - 14,
        -floor - 12,
        BACK + deep / 2,
      ]);
      if (floor === low) continue;

      const row = l.spots.filter((s) => s.floor === floor);
      const first = row[0].x;
      const last = row[row.length - 1].x;
      const reach = deep * 0.8;
      const drop = l.small ? 70 : 120;
      for (const at of [0, 1, 2.1, 3.2]) {
        const bracket = new T.Group();
        bracket.position.set(
          first + (last - first) * at + row[0].w * 0.42,
          -floor - 24,
          BACK,
        );
        const bar = (len: number, y: number, z: number, turn: number) => {
          const geo = new RoundedBoxGeometry(13, 5, len, 2, 1.5);
          add(bracket, geo, iron, [0, y, z]).rotation.x = turn;
        };
        bar(reach, -3, reach / 2, 0);
        bar(drop, -drop / 2, 3, Math.PI / 2);
        bar(
          Math.hypot(reach * 0.8, drop * 0.8),
          -drop * 0.45,
          reach * 0.42,
          -Math.atan2(drop * 0.8, reach * 0.8),
        );
        board.add(bracket);
      }
    }

    // Each thing goes wherever makes it stand over its own name, seen from here.
    for (const spot of l.spots) {
      const { group, depth } = things![spot.id];
      const at = toPage(l, spot.x, spot.floor, LIP).x;
      group.position.set(toRoom(l, at, depth), -spot.floor, depth);
      group.scale.setScalar(spot.w / 268);
      // Where it touches the board.
      const [wide, deep] = {
        game: [250, 120],
        tape: [330, 90],
        quiz: [270, 50],
        lanes: [300, 50],
        grudge: [250, 110],
      }[spot.id];
      const k = spot.w / 268;
      add(
        board,
        new T.PlaneGeometry(wide * k, deep * k).rotateX(-Math.PI / 2),
        contact,
        [group.position.x, -spot.floor + 0.6, depth],
        false,
      ).receiveShadow = false;
    }

    const u = wall.u;
    const S = (Math.max(l.w, l.h) / 2) * 1.15;
    const half = l.w / 2 / S;
    u.uOff.value.set(l.w / 2, -low + 500);
    wall.farOff.value.set(0, -low + 500);
    u.uScale.value = S;
    u.uMid.value.set(l.w / 2, -l.h / 2);
    sun =
      half > 0.7
        ? { x: Math.min(0.62, half * 0.74), y: 0.16, k: 1.4 }
        : { x: 0.12, y: 0.5, k: 0.8 };
    placeSun();

    const cx = l.eyeX;
    const cy = -low + 260;
    const far = Math.max(l.w, l.h, 900);
    lamp.position.set(cx - far * 0.5, cy + far * 0.85, far * 0.95);
    lamp.target.position.set(cx + far * 0.05, cy - 20, 0);
    const cam = lamp.shadow.camera;
    cam.near = far * 0.4;
    cam.far = far * 2.8;
    fill.position.set(cx + 900, cy + 300, 900);
    fill.target.position.set(cx, cy, 0);
    enclose(0);
    dirty = shadows = true;
  }

  // Light ------------------------------------------------------------------
  const colour = (hex: string) => new T.Color(hex);
  const now = {
    sky: colour("#fff"),
    glow: colour("#fff"),
    lamp: colour("#fff"),
    sun: [0, 0, 0],
    power: 5,
    w: PATTERNS.map(() => 0),
  };
  function placeSun() {
    const [x, y, lean] = now.sun;
    wall.u.uAt.value.set(sun.x + x * sun.k, sun.y + y * sun.k);
    wall.u.uLean.value = lean;
  }
  /** Returns a function that goes from the light as it is to a song's, 0 to 1. */
  function lightFor(slug: string) {
    const to = roomFor({ slug });
    const [kind, glowing, strength] = to.light;
    const from = {
      ...now,
      sky: now.sky.clone(),
      glow: now.glow.clone(),
      lamp: now.lamp.clone(),
    };
    const goal = {
      sky: colour(to.sky),
      glow: colour(glowing),
      lamp: colour(to.lamp[0]),
      w: PATTERNS.map((name: string) => (name === kind ? strength : 0)),
    };
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    return (t: number) => {
      for (const k of ["sky", "glow", "lamp"] as const)
        now[k].lerpColors(from[k], goal[k], t);
      now.power = mix(from.power, to.lamp[1], t);
      now.sun = from.sun.map((a, i) => mix(a, to.sun[i], t));
      now.w = from.w.map((a, i) => mix(a, goal.w[i], t));
      wall.u.uSky.value.copy(now.sky);
      wall.u.uGlow.value.copy(now.glow);
      wall.u.uW.value = now.w;
      placeSun();
      lamp.color.copy(now.lamp);
      lamp.intensity = now.power;
      fill.color.copy(now.sky);
      fill.intensity = 0.32 * now.power;
      scene.environmentIntensity = 0.42 + 0.065 * now.power;
      dirty = true;
    };
  }

  return {
    things: things as Record<ObjectId, Thing>,
    build,
    lightFor,
    reach,
    stage,
    hold,
    /** Turns to the right, with the eye's height `horizon` down the picture. */
    look(yaw: number, horizon: number) {
      across.visible = yaw > 0;
      enclose(Math.min(1, yaw / 0.6));
      camera.rotation.y = -yaw;
      carried?.(yaw);
      aim(horizon);
      dirty = true;
    },
    /** Hides all but one thing, or all but the wall, to take its picture. */
    alone(id: ObjectId | null) {
      enclose(id ? 0 : 1);
      for (const group of [board, cornerWall, across]) group.visible = false;
      for (const [other, thing] of Object.entries(things!))
        thing.group.visible = other === id;
      dirty = shadows = true;
    },
    /** Leaves, blinds and water move a little while there's music on. */
    drift(seconds: number) {
      wall.u.uT.value += seconds;
      dirty = true;
    },
    touch() {
      dirty = shadows = true;
    },
    render() {
      if (!dirty || !layout) return false;
      renderer.shadowMap.needsUpdate = shadows;
      dirty = shadows = false;
      renderer.render(scene, camera);
      return true;
    },
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
