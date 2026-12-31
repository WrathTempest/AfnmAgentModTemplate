import type { Ground, Point } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import { random } from '../../../../../screens/worldShaping/terrain/hex';
import toothURL from '../../../../../assets/worldShaping/terrain/emberdrift/ash-sinter.webp';

// Grain, fallen shale, and drift lengths are measured on the map. Neighbouring
// cells share a single unbroken bed, including the material underneath lakes.
function wash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  width: number,
  slope: number,
  sweep: number,
  ink: string,
  rand: () => number,
) {
  const count = 10,
    rim: Point[] = [],
    foot: Point[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const dx = (t - 0.5) * length;
    const bend = Math.sin(Math.PI * t);
    const center = y + dx * slope + bend * sweep;
    const w = bend * width * (0.72 + 0.28 * rand());
    rim.push([x + dx, center - w * rand()]);
    foot.push([x + dx, center + w]);
  }
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(...rim[0]);
  for (const point of rim.slice(1)) ctx.lineTo(...point);
  for (const point of foot.reverse()) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function paintParcel(ctx: CanvasRenderingContext2D, col: number, row: number) {
  let sequence = 919;
  const rand = () => random({ q: col, r: row }, sequence++);
  const x = (col + rand()) * 1.8,
    y = (row + rand()) * 1.25;
  const wind = -0.12 + 0.16 * Math.sin(0.37 * x - 0.43 * y);
  const pigment = rand();
  if (pigment < 0.52) {
    const len = 0.45 + rand() * 1.5,
      w = 0.018 + rand() * 0.045;
    const sweep = (rand() - 0.58) * 0.16;
    const color = pigment < 0.31 ? 'rgba(91,57,64,.19)' : 'rgba(177,111,85,.20)';
    wash(ctx, x, y, len, w, wind, sweep, color, rand);
    // Broken wisps taper out in the same direction as the deposited ash.
    const lines = 1 + Math.floor(rand() * 5);
    for (let i = 0; i < lines; i++) {
      const d = (rand() - 0.5) * len;
      const sy = y + d * wind + sweep + (rand() - 0.5) * 0.2;
      const ink = rand() < 0.65 ? 'rgba(83,54,56,.19)' : 'rgba(195,147,121,.20)';
      wash(
        ctx,
        x + d,
        sy,
        0.1 + rand() * 0.4,
        0.003 + rand() * 0.01,
        wind + 0.07 * (rand() - 0.5),
        sweep * 0.13,
        ink,
        rand,
      );
    }
  }
  if (pigment > 0.78 || pigment < 0.16) {
    const count = 3 + Math.floor(rand() * 21);
    for (let i = 0; i < count; i++) {
      const dx = (rand() + rand() - 1) * 0.51;
      const dy = (rand() + rand() - 1) * 0.13 + wind * dx;
      const width = 0.008 + rand() * rand() * 0.032;
      const height = 0.003 + width * 0.26;
      const bx = x + dx,
        by = y + dy;
      ctx.fillStyle = rand() < 0.68 ? 'rgba(69,46,53,.51)' : 'rgba(213,164,136,.56)';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + width * 0.63, by - height);
      ctx.lineTo(bx + width, by - height * 0.34);
      ctx.lineTo(bx + width * 0.3, by + height * 0.27);
      ctx.fill();
    }
  }
}

export async function makeAsh(world: Ground & { detail: boolean }) {
  if (!world.cells.length) return () => {};
  const xs = world.cells.map((c) => c.xy[0]);
  const ys = world.cells.map((c) => c.xy[1]);
  const left = Math.floor(Math.min(...xs) - 1),
    right = Math.ceil(Math.max(...xs) + 1);
  const top = Math.floor(Math.min(...ys) - 0.7),
    bottom = Math.ceil(Math.max(...ys) + 0.7);
  const density = world.detail ? 102 : 48,
    width = right - left,
    height = bottom - top;
  const paint = document.createElement('canvas');
  paint.width = width * density;
  paint.height = height * density;
  const ctx = terrainContext(paint, { alpha: false });
  const tooth = await atlasImage(toothURL);
  ctx.setTransform(density, 0, 0, density, -left * density, -top * density);
  const powder = ctx.createPattern(tooth, 'repeat');
  if (!powder) throw new Error('Could not create a terrain texture pattern.');
  powder.setTransform(new DOMMatrix().scale(1 / 120));
  ctx.fillStyle = powder;
  ctx.fillRect(left, top, width, height);
  for (let row = Math.floor(top / 1.25) - 1; row <= Math.ceil(bottom / 1.25); row++) {
    for (let col = Math.floor(left / 1.8) - 1; col <= Math.ceil(right / 1.8); col++) {
      paintParcel(ctx, col, row);
    }
  }
  return function draw(ctx: CanvasRenderingContext2D, _scale: number) {
    ctx.drawImage(paint, left, top, width, height);
  };
}
