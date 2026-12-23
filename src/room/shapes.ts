import * as T from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Small shape and canvas helpers for the room. Units are CSS pixels, y up. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function rounded<P extends T.Path>(target: P, box: Box, r: number): P {
  const { x, y, w, h } = box;
  const right = x + w;
  const top = y + h;
  target.moveTo(x + r, y);
  target.lineTo(right - r, y);
  target.absarc(right - r, y + r, r, -Math.PI / 2, 0, false);
  target.lineTo(right, top - r);
  target.absarc(right - r, top - r, r, 0, Math.PI / 2, false);
  target.lineTo(x + r, top);
  target.absarc(x + r, top - r, r, Math.PI / 2, Math.PI, false);
  target.lineTo(x, y + r);
  target.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return target;
}

export const circle = (x: number, y: number, r: number): T.Path =>
  new T.Path().absarc(x, y, r, 0, Math.PI * 2, true);

/** A slab with softened edges whose front face sits at z = 0. */
export function slab(
  shape: T.Shape,
  depth: number,
  bevel: number,
): T.BufferGeometry {
  const raw = new T.ExtrudeGeometry(shape, {
    depth: Math.max(0.1, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
  return toCreasedNormals(raw, 0.5).translate(0, 0, -depth + bevel);
}

/** A flat face with its picture stretched exactly across the box. */
export function face(shape: T.Shape, box: Box): T.BufferGeometry {
  const geo = new T.ShapeGeometry(shape, 14);
  const at = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (at.getX(i) - box.x) / box.w, (at.getY(i) - box.y) / box.h);
  return geo;
}

export function paint(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  scale = 1,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  draw(ctx);
  return canvas;
}

export function picture(canvas: HTMLCanvasElement): T.CanvasTexture {
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
