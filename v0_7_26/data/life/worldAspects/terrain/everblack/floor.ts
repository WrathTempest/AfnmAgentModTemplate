import type { Ground } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { random } from '../../../../../screens/worldShaping/terrain/hex';
import pigmentURL from '../../../../../assets/worldShaping/terrain/everblack/ground-pigment.webp';
import centralHollow from '../../../../../assets/worldShaping/terrain/everblack/hollow-central.webp';
import westernHollow from '../../../../../assets/worldShaping/terrain/everblack/hollow-west.webp';
import easternHollow from '../../../../../assets/worldShaping/terrain/everblack/hollow-east.webp';

// This is the dry brush in the bare earth of worldMap/tiles/2_-3, separated
// from the local colour of the original painting. One image pixel stays the
// same size on the map regardless of the number of hexes in the province.
const pigmentDensity = 146;

// Three silt beds, each painted around its own contour and registered to an
// opening in the pillar seams. The damp edges are part of the walkable plain.
const hollows: [string, number, number, number, number][] = [
  [centralHollow, 6.84, -41.54, 6.21, 2.76],
  [westernHollow, -1.77, -43.73, 5.53, 2.45],
  [easternHollow, 17.21, -34.46, 5.93, 2.78],
];

function glaze(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  angle: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(width, height);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function paintWash(ctx: CanvasRenderingContext2D, col: number, row: number) {
  const cell = { q: col, r: row };
  const sample = (salt: number) => random(cell, salt);
  const x = (col + sample(17)) * 5.2;
  const y = (row + sample(33)) * 2.7;
  const color = sample(48) < 0.5 ? 'rgba(9,8,15,.82)' : 'rgba(64,45,51,.53)';
  glaze(
    ctx,
    x,
    y,
    2.4 + sample(49) * 5.5,
    0.85 + sample(50) * 1.8,
    (sample(51) - 0.5) * 0.48,
    color,
  );
}

// The blood-mire arena carries its colour in broad, overlapping passes. Keep
// the same broken bristle ends at the edge of each low-contrast wash here.
function paintSilt(ctx: CanvasRenderingContext2D, col: number, row: number) {
  const cell = { q: col, r: row };
  let salt = 732;
  const sample = () => random(cell, salt++);
  const x = (col + sample()) * 2.7,
    y = (row + sample()) * 1.45;
  const length = 0.9 + sample() * 3.3,
    breadth = 0.12 + sample() * 0.49;
  const slant = -0.18 + Math.sin(x * 0.27 + y * 0.18) * 0.16 + sample() * 0.11;
  const bend = (sample() - 0.5) * 0.18,
    shear = (sample() - 0.5) * 0.42;
  const tint = sample();
  const colors = tint < 0.42 ? [74, 57, 67] : tint < 0.72 ? [54, 45, 62] : [6, 7, 13];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(slant);
  const bristles = 19;
  let lastLeft = 0,
    lastRight = 0,
    lastY = 0;
  for (let n = 0; n <= bristles; n++) {
    const t = n / bristles;
    const left = length * (-0.53 + 0.31 * (1 - t) ** 2 + shear * t + sample() ** 2 * 0.25);
    const right = length * (0.5 - 0.19 * t ** 2 + shear * t - sample() ** 2 * 0.28);
    const by = (t - 0.5) * breadth;
    if (n) {
      const alpha = (0.14 + 0.14 * sample()) * Math.sin((Math.PI * (n - 0.5)) / bristles) ** 0.6;
      // Some bristles have picked up less pigment than their neighbours.
      const ink = ctx.createLinearGradient(lastLeft, 0, right, 0);
      ink.addColorStop(0, 'transparent');
      ink.addColorStop(0.27, 'rgba(' + colors.join(',') + ',' + alpha + ')');
      ink.addColorStop(0.7, 'rgba(' + colors.join(',') + ',' + alpha * 0.87 + ')');
      ink.addColorStop(1, 'transparent');
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(lastLeft, lastY);
      ctx.quadraticCurveTo(0, lastY + bend, lastRight, lastY);
      ctx.lineTo(right, by);
      ctx.quadraticCurveTo(0, by + bend, left, by);
      ctx.closePath();
      ctx.fill();
    }
    lastLeft = left;
    lastRight = right;
    lastY = by;
  }
  ctx.restore();
}

// Narrow broken lips on a yielding surface. Each group follows one shallow
// fold. Stroke ends taper individually and much of the bed shows between them.
function paintFold(ctx: CanvasRenderingContext2D, col: number, row: number) {
  const cell = { q: col, r: row };
  let salt = 91;
  const sample = () => random(cell, salt++);
  if (sample() < 0.39) return;
  const x = (col + sample()) * 2.0;
  const y = (row + sample()) * 1.13;
  const length = 0.28 + sample() ** 1.4 * 1.75;
  const width = 0.018 + sample() ** 2 * 0.13;
  const tilt = (sample() - 0.5) * 0.66;
  const bend = (sample() - 0.5) * length * 0.22;
  const kink = (sample() - 0.5) * length * 0.3;
  const ripple = (sample() - 0.5) * width * 0.9;
  const heightAt = (t: number) =>
    4 * t * (1 - t) * (bend + kink * (2 * t - 1) + ripple * Math.sin(t * 8.3));
  const strength = 0.16 + 0.3 * sample();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const band = (from, to, breadth: number, offset, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    const intervals = 15;
    for (let i = 0; i <= intervals; i++) {
      const f = i / intervals,
        t = from + (to - from) * f;
      const px = (t - 0.5) * length,
        py = heightAt(t) + offset;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = intervals; i >= 0; i--) {
      const f = i / intervals,
        t = from + (to - from) * f;
      const depth = Math.sin(Math.PI * f) * breadth * (0.75 + 0.25 * sample());
      ctx.lineTo((t - 0.5) * length, heightAt(t) + offset + depth);
    }
    ctx.closePath();
    ctx.fill();
  };
  band(0, 1, width, 0, 'rgba(8,7,13,' + strength + ')');
  band(0.06, 0.93, -width * 0.53, -0.001, 'rgba(91,69,76,.14)');
  if (sample() < 0.7) {
    const from = 0.06 + sample() * 0.5;
    band(
      from,
      from + 0.12 + sample() * 0.26,
      -0.006 - sample() * 0.012,
      -0.002,
      'rgba(111,88,92,.22)',
    );
  }
  if (sample() < 0.58) {
    const from = 0.08 + sample() * 0.37;
    band(from, from + 0.16 + sample() * 0.26, width * 0.19, width * 1.33, 'rgba(6,6,11,.29)');
  }
  ctx.restore();
}

export async function makeFloor(world: Ground) {
  const cells = world.cells;
  if (!cells.length) return { draw() {} };
  const xs = cells.map((cell) => cell.xy[0]),
    ys = cells.map((cell) => cell.xy[1]);
  const left = Math.floor(Math.min(...xs) - 1),
    right = Math.ceil(Math.max(...xs) + 1);
  const top = Math.floor(Math.min(...ys) - 1),
    bottom = Math.ceil(Math.max(...ys) + 1);
  const width = right - left,
    height = bottom - top;
  const ground = document.createElement('canvas');
  const density = 100;
  ground.width = width * density;
  ground.height = height * density;
  const brush = terrainContext(ground, { alpha: false });
  brush.setTransform(density, 0, 0, density, -left * density, -top * density);
  brush.fillStyle = '#201d24';
  brush.fillRect(left, top, width, height);
  for (let row = Math.floor(top / 2.7) - 3; row <= Math.ceil(bottom / 2.7) + 2; row++) {
    for (let col = Math.floor(left / 5.2) - 2; col <= Math.ceil(right / 5.2) + 1; col++)
      paintWash(brush, col, row);
  }
  for (let row = Math.floor(top / 1.45) - 2; row <= Math.ceil(bottom / 1.45) + 1; row++) {
    for (let col = Math.floor(left / 2.7) - 2; col <= Math.ceil(right / 2.7) + 1; col++)
      paintSilt(brush, col, row);
  }
  for (let row = Math.floor(top / 1.13) - 1; row <= Math.ceil(bottom / 1.13) + 1; row++) {
    for (let col = Math.floor(left / 2) - 1; col <= Math.ceil(right / 2) + 1; col++)
      paintFold(brush, col, row);
  }

  const pigment = new Image();
  pigment.src = pigmentURL;
  const banks = hollows.map(([url]) => {
    const image = new Image();
    image.src = url;
    return image;
  });
  await Promise.all([pigment, ...banks].map((image) => image.decode()));
  for (const [index, [, x, y, w, h]] of hollows.entries())
    brush.drawImage(banks[index], x, y, w, h);
  const grain = brush.createPattern(pigment, 'repeat');
  if (!grain) throw new Error('Could not create a terrain texture pattern.');
  grain.setTransform(new DOMMatrix().scale(1 / pigmentDensity));
  brush.fillStyle = grain;
  brush.fillRect(left, top, width, height);

  return {
    draw(ctx: CanvasRenderingContext2D, _scale: number) {
      ctx.drawImage(ground, left, top, width, height);
    },
  };
}
