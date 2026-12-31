import type { SoilCell } from '../../../../../screens/worldShaping/terrain/relief';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { unzlibSync } from 'fflate';
import plates from '../../../../../assets/worldShaping/terrain/fate/paint.json';
import { offsets } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

const pigments = unzlibSync(Uint8Array.from(atob(plates.data), (c) => c.charCodeAt(0)));

const { w, h } = plates;

const base = [166, 85, 77];

const shadow = [92, 44, 61];

const warm = [223, 148, 99];

function makePrint(channel: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = terrainContext(canvas),
    im = g.createImageData(w, h);
  const fine = channel % 2;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = x + y * w,
        p = (pigments[k + channel * w * h] - 126) / 30;
      const rgb = p < 0 ? shadow : warm;
      // The feather only affects the sample boundary. Individual painted brush
      // edges remain as soft or as sharp as the original atlas artist made them.
      const xx = (x + 0.5) / w,
        yy = (y + 0.5) / h;
      const margin = Math.max(0, Math.min(1, xx * 6, (1 - xx) * 6, yy * 5, (1 - yy) * 5));
      im.data[4 * k] = rgb[0];
      im.data[4 * k + 1] = rgb[1];
      im.data[4 * k + 2] = rgb[2];
      im.data[4 * k + 3] =
        Math.min(70, (fine ? 7.7 : 15) * Math.abs(p)) * margin * margin * (3 - 2 * margin);
    }
  g.putImageData(im, 0, 0);
  return canvas;
}

function hash(x: number, y: number, s: number) {
  let n =
    Math.imul(x + 3121, 0x9e3779b1) ^ Math.imul(y + 317, 0x85ebca77) ^ Math.imul(s, 0xc2b2ae3d);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}

function samplePlate(
  ctx: CanvasRenderingContext2D,
  prints,
  pass,
  l: number,
  t: number,
  r: number,
  b: number,
) {
  const { dx, dy, fine } = pass;
  for (let j = Math.floor(t / dy) - 2; j <= Math.ceil(b / dy) + 1; j++) {
    for (let i = Math.floor(l / dx) - 2; i <= Math.ceil(r / dx) + 1; i++) {
      const s = (fine ? 811 : 35) + pass.seed;
      const px = (i + 0.16 + hash(i, j, s) * 0.68) * dx,
        py = (j + 0.13 + hash(i, j, s + 1) * 0.69) * dy;
      const width = dx * (1.43 + 0.85 * hash(i, j, s + 2)),
        height = dy * (1.47 + 0.96 * hash(i, j, s + 3));
      const index = Math.floor(hash(i, j, s + 4) * 4) * 2 + (fine ? 1 : 0);
      if (
        px - width * 0.6 > r ||
        px + width * 0.6 < l ||
        py + height * 0.7 < t ||
        py - height * 0.7 > b
      )
        continue;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((hash(i, j, s + 16) - 0.5) * 0.4);
      ctx.scale(hash(i, j, s + 9) < 0.5 ? -1 : 1, hash(i, j, s + 8) < 0.35 ? -1 : 1);
      ctx.drawImage(prints[index], -0.5 * width, -0.5 * height, width, height);
      ctx.restore();
    }
  }
}

export function makeBase(world: { cells: SoilCell[] }) {
  const cells = world.cells.filter((c) => c.biome === 'fate');
  if (!cells.length) return () => {};
  const prints = Array.from({ length: 8 }, (_, i) => makePrint(i)),
    land = new Path2D();
  for (const c of cells) {
    const [x, y] = c.xy;
    offsets.forEach(([a, b], i) =>
      i ? land.lineTo(x + a, y + scenePitch * b) : land.moveTo(x + a, y + scenePitch * b),
    );
    land.closePath();
  }
  const passes = [
    { dx: 3.25, dy: 1.43, seed: 6 },
    { dx: 1.22, dy: 0.59, seed: 17, fine: true },
    { dx: 0.59, dy: 0.36, seed: 41, fine: true },
  ];
  return (ctx: CanvasRenderingContext2D) => {
    const tr = ctx.getTransform();
    const l = -tr.e / tr.a,
      t = -tr.f / tr.d,
      r = l + ctx.canvas.width / tr.a,
      b = t + ctx.canvas.height / tr.d;
    ctx.save();
    ctx.clip(land);
    ctx.fillStyle = 'rgb(' + base.join(',') + ')';
    ctx.fillRect(l, t, r - l, b - t);
    for (const pass of passes) samplePlate(ctx, prints, pass, l, t, r, b);
    ctx.restore();
  };
}
