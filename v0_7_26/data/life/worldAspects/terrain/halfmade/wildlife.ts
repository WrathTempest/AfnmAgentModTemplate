import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import { distance, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { finishAt } from './boundary';
import gnawlingURL from '../../../../../assets/worldShaping/terrain/halfmade/wildlife/gnawling.webp';
import mothURL from '../../../../../assets/worldShaping/terrain/halfmade/wildlife/moth.webp';

const tile = 192;

const clamp = (value) => Math.max(0, Math.min(1, value));

const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

async function load(url: string) {
  const image = await atlasImage(url);
  return image;
}

function chooseClearings(world: { cells: PaintCell[] }) {
  const candidates = world.cells.filter(
    (c) =>
      c.claimable &&
      c.terrain === 'plain' &&
      !c.poi &&
      !c.pillar &&
      finishAt(c.xy[0], c.xy[1]) > 0.38,
  );
  if (!candidates.length) return [];
  // Focal point of the painted clearing, in the registered pattern's coordinates.
  const view = [34.9, 11.3];
  const preference = (c) =>
    Math.hypot(c.xy[0] - view[0], c.xy[1] - view[1]) +
    Math.abs(0.72 - finishAt(c.xy[0], c.xy[1])) * 1.65;
  candidates.sort((a, b) => preference(a) - preference(b));
  const sites = [candidates[0]];
  candidates.sort((a, b) => random(a, 917) - random(b, 917));
  for (const c of candidates) {
    if (sites.length >= Math.min(9, Math.ceil(candidates.length / 15))) break;
    if (sites.every((other) => distance(c, other) >= 3)) sites.push(c);
  }
  return sites;
}

function inkShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  opacity: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width * 0.43, width * 0.086);
  const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  wash.addColorStop(0, 'rgba(43,47,40,' + opacity + ')');
  wash.addColorStop(1, 'rgba(43,47,40,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function pup(
  cell: PaintCell,
  index: number,
  young,
  image: HTMLImageElement,
  reduced: MediaQueryList,
) {
  const [cx, cy] = cell.xy;
  const direction = random(cell, 202) > 0.5 ? 1 : -1;
  const groupY = (random(cell, 972) - 0.5) * 0.12;
  const x = cx + (young ? -0.2 : 0.08) * direction;
  const y = cy + groupY + (young ? 0.082 : -0.026);
  const size = (young ? 0.2 : 0.29) + 0.024 * random(cell, young ? 77 : 72);
  const duration = 26 + 7 * random(cell, 700);
  const offset = (index === 0 ? 6.4 : random(cell, 399) * duration) - (young ? 1.45 : 0);
  const phase = random(cell, young ? 86 : 83);
  return {
    x,
    z: y / scenePitch,
    width: 1.04,
    height: 0.56,
    owner: cell.key,
    art: 'halfmade-gnawling',
    draw(ctx: CanvasRenderingContext2D, scale: number, seconds = 0) {
      const t = reduced.matches ? 9.2 : (((seconds + offset) % duration) + duration) % duration;
      if (t >= 18.35) return;
      let col,
        row,
        travel = 0,
        visible = 1,
        bob = 0;
      if (t < 2.65 || t >= 15.3) {
        const vanish = t < 2.65 ? 1 - smooth(t / 2.65) : smooth((t - 15.3) / 3.05);
        const frame = Math.round(vanish * 19);
        row = 2 + Math.floor(frame / 10);
        col = frame % 10;
        travel = t < 2.65 ? -0.24 : 0.26;
        visible = 1 - vanish;
      } else if (t < 7.15 || t >= 12.35) {
        const first = t < 7.15;
        const leg = first ? (t - 2.65) / 4.5 : (t - 12.35) / 2.95;
        travel = first ? -0.24 + 0.31 * smooth(leg) : 0.07 + 0.19 * smooth(leg);
        const stride = smooth(leg) * (first ? 3 : 2);
        col = Math.floor(10 * ((stride + phase) % 1));
        row = 0;
        bob = 0.013 * Math.sin(stride * Math.PI) ** 2;
      } else {
        const lift = smooth((t - 7.15) / 0.8) * smooth((12.35 - t) / 0.85);
        row = 1;
        col = Math.round(9 * lift);
        travel = 0.07;
      }
      const px = x + direction * travel,
        py = y - travel * 0.082;
      inkShadow(ctx, px, py, size, visible * 0.32);
      ctx.save();
      ctx.translate(px, py - bob);
      ctx.scale(direction, 1);
      ctx.drawImage(
        image,
        tile * col,
        tile * row,
        tile,
        tile,
        -size * 0.5,
        -size * 0.8,
        size,
        size * 0.865,
      );
      ctx.restore();
    },
  };
}

function moth(cell: PaintCell, image: HTMLImageElement, reduced: MediaQueryList) {
  const [cx, cy] = cell.xy;
  const phase = random(cell, 299) * 14;
  const direction = random(cell, 302) > 0.5 ? 1 : -1;
  const x = cx + 0.31 * direction,
    y = cy - 0.13;
  return {
    x,
    z: y / scenePitch,
    width: 0.53,
    height: 0.32,
    owner: cell.key,
    art: 'halfmade-moth',
    draw(ctx: CanvasRenderingContext2D, scale: number, seconds = 0) {
      const t = reduced.matches ? 4 : (seconds + phase) % 23;
      if (t > 16) return;
      const wing = reduced.matches ? 0 : Math.floor(t * 6.2) % 6;
      const strength = smooth(t / 2.1) * smooth((16 - t) / 2.85) * 0.9;
      const px = x + direction * (0.11 * Math.sin(t * 0.48) + 0.043 * Math.sin(t * 0.81));
      const py = y + 0.038 * Math.sin(t * 0.54 + phase) + 0.013 * Math.sin(t * 1.35);
      ctx.save();
      ctx.globalAlpha *= strength;
      ctx.translate(px, py);
      ctx.rotate(0.17 * Math.sin(t * 0.49 + phase));
      ctx.scale(direction, 1);
      ctx.drawImage(image, tile * wing, 0, tile, tile, -0.087, -0.12, 0.174, 0.142);
      ctx.restore();
    },
  };
}

export async function makeWildlife(world: { cells: PaintCell[] }) {
  const sites = chooseClearings(world);
  if (!sites.length) return [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const [pelt, wings] = await Promise.all([load(gnawlingURL), load(mothURL)]);
  return sites.flatMap((cell, i: number) => {
    const group = [pup(cell, i, false, pelt, reduced)];
    if (i % 4 === 0) group.push(pup(cell, i, true, pelt, reduced));
    if (i % 3 === 0) group.push(moth(cell, wings, reduced));
    return group;
  });
}
