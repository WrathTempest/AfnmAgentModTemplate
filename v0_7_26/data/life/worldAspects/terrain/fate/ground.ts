import type { SoilCell } from '../../../../../screens/worldShaping/terrain/relief';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { makeBase } from './base';
import { unzlibSync } from 'fflate';
import deposited from '../../../../../assets/worldShaping/terrain/fate/brush.json';
import { offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

function makeBrushes() {
  const { w, h, count } = deposited;
  const values = unzlibSync(Uint8Array.from(atob(deposited.data), (c) => c.charCodeAt(0)));
  return Array.from({ length: count }, (_, index: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = terrainContext(canvas),
      image = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const amount = values[index * w * h + i] - 128,
        lit = amount > 0,
        k = i * 4;
      image.data[k] = lit ? 219 : 88;
      image.data[k + 1] = lit ? 148 : 51;
      image.data[k + 2] = lit ? 105 : 63;
      image.data[k + 3] = Math.min(150, Math.abs(amount) * 1.38);
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  });
}

export function makeSoil(world: { cells: SoilCell[] }) {
  const foundation = makeBase(world),
    brushes = makeBrushes(),
    marks: {
      x: number;
      y: number;
      w: number;
      h: number;
      angle: number;
      alpha: number;
      flip: number;
      image: HTMLCanvasElement;
    }[] = [],
    land = new Path2D();
  for (const cell of world.cells) {
    if (cell.biome !== 'fate') continue;
    const [x, y] = cell.xy;
    offsets.forEach(([dx, dz], i) =>
      i ? land.lineTo(x + dx, y + dz * scenePitch) : land.moveTo(x + dx, y + dz * scenePitch),
    );
    land.closePath();
    const population = 0.24 + 0.14 * Math.sin(0.64 * x - 0.43 * y + Math.cos(y * 0.71));
    if (random(cell, 143) > population) continue;
    const wx = x + (random(cell, 521) - 0.5) * 1.4,
      wy = y + (random(cell, 624) - 0.5) * 0.68;
    const w = 0.36 + 0.26 * random(cell, 414);
    marks.push({
      x: wx,
      y: wy,
      w,
      h: w * (0.23 + 0.08 * random(cell, 463)),
      angle: (random(cell, 817) - 0.5) * 0.41 + 0.11 * Math.sin(y * 0.75),
      alpha: 0.27 + 0.14 * random(cell, 506),
      flip: random(cell, 643) > 0.5 ? -1 : 1,
      image: brushes[Math.floor(random(cell, 902) * brushes.length)],
    });
  }
  return (ctx: CanvasRenderingContext2D) => {
    foundation(ctx);
    const m = ctx.getTransform(),
      left = -m.e / m.a,
      top = -m.f / m.d,
      right = left + ctx.canvas.width / m.a,
      bottom = top + ctx.canvas.height / m.d;
    ctx.save();
    ctx.clip(land);
    for (const mark of marks) {
      if (
        mark.x + mark.w < left ||
        mark.x - mark.w > right ||
        mark.y + mark.h < top ||
        mark.y - mark.h > bottom
      )
        continue;
      ctx.save();
      ctx.translate(mark.x, mark.y);
      ctx.rotate(mark.angle);
      ctx.scale(mark.flip, 1);
      ctx.globalAlpha *= mark.alpha;
      ctx.drawImage(mark.image, -mark.w / 2, -mark.h / 2, mark.w, mark.h);
      ctx.restore();
    }
    ctx.restore();
  };
}
