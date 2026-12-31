import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { WorldAtlas } from '../../../../../types/worldAspectRendering';
import type { Relief } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { finishAt } from './boundary';

// Keep the original woodland silhouettes and ink strokes as the leaf pigment
// thins out. The crowns nearest to bare ground show the underpainting.
function tint(source: HTMLCanvasElement, finish: number) {
  const tile = document.createElement('canvas');
  tile.width = source.width;
  tile.height = source.height;
  const ink = terrainContext(tile, { willReadFrequently: true });
  ink.drawImage(source, 0, 0);
  const image = ink.getImageData(0, 0, tile.width, tile.height),
    p = image.data;
  for (let k = 0; k < p.length; k += 4) {
    if (!p[k + 3]) continue;
    const luma = 0.27 * p[k] + 0.58 * p[k + 1] + 0.15 * p[k + 2];
    const paper = 102 + 0.55 * luma;
    const light = Math.min(1, luma / 135);
    p[k] = paper + (p[k] + 10 * light - paper) * finish;
    p[k + 1] = paper + (p[k + 1] + 19 * light - paper) * finish;
    p[k + 2] = paper + 2 + (p[k + 2] - 5 * light - paper - 2) * finish;
  }
  ink.putImageData(image, 0, 0);
  return tile;
}

export function makeCopses(world: { cells: PaintCell[] }, art: WorldAtlas) {
  const out: Relief[] = [],
    palette = new Map();
  function stand(c, x: number, y: number, w: number, kind, seed: number, owners) {
    const stage = Math.round(8 * finishAt(x, y)),
      key = kind + stage;
    if (!palette.has(key)) palette.set(key, tint(art.getImage(kind), stage / 8));
    const image = palette.get(key),
      h = (w * image.height) / image.width;
    const flip = random(c, seed) < 0.5 ? -1 : 1;
    out.push({
      owner: c.key,
      cell: c,
      treeCells: owners,
      art: kind,
      x,
      z: y / scenePitch,
      width: w,
      height: h,
      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(flip, 1);
        ctx.drawImage(image, -w / 2, -h, w, h);
        ctx.restore();
      },
    });
  }
  for (const c of world.cells) {
    if (c.terrain !== 'forest') continue;
    const [x, y] = c.xy,
      adjacent = c.near.filter((n) => n?.biome === 'halfmade' && n.terrain === 'forest');
    const w = 0.67 + random(c, 371) * 0.34 + adjacent.length * 0.075;
    stand(
      c,
      x + (random(c, 201) - 0.5) * 0.38,
      y + 0.22 + (random(c, 457) - 0.5) * 0.2,
      w,
      random(c, 202) < 0.72 ? 'broadleaf' : 'stand-3',
      17,
      [c.key],
    );
    for (const [i, n] of adjacent.entries()) {
      if (!n || n.key <= c.key || random(c, 472 + i) < 0.12) continue;
      const width = 0.51 + random(c, 198 + i) * 0.4;
      stand(
        c,
        (x + n.xy[0]) * 0.5 + (random(c, 92 + i) - 0.5) * 0.18,
        (y + n.xy[1]) * 0.5 + width * 0.24 + (random(c, 235 + i) - 0.5) * 0.14,
        width,
        random(c, 570 + i) < 0.72 ? 'broadleaf' : 'stand-3',
        985 + i,
        [c.key, n.key],
      );
    }
  }
  return out;
}
