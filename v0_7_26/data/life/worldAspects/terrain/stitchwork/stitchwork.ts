import type {
  PaintCell,
  TerrainSurvey,
} from '../../../../../screens/worldShaping/terrain/province';
import type { Point, Site } from '../../../../../screens/worldShaping/terrain/drawing';
import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import {
  bands,
  insetBeds,
  markGround,
  shapeTerrain,
} from '../../../../../screens/worldShaping/terrain/survey';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import { groundBounds } from '../../../../../screens/worldShaping/terrain/projection';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { perimeter } from '../../../../../screens/worldShaping/terrain/perimeter';
import { slate } from './slate';
import { makePlates } from './plates';
import { makeRidges } from './ridges';

export interface SlateCell extends PaintCell {
  stitchContact?: PaintCell;
  band?: number;
  bandStep?: number;
}
function position(cell: Pick<Site, 'q' | 'r'>): Point {
  const [x, z] = center(cell);
  return [x, z * scenePitch];
}

// Keep both the mountain profile and its threads inside the drawn bank.
// A terminal spur on a narrow point may need a smaller, untethered plate.
function positionRidges(cells, inside, ox: number, oy: number) {
  const tips = new Map();
  if (!inside) return tips;
  const fits = (u: number, v: number, s: number) =>
    inside(u - 0.96 * s, v) &&
    inside(u + 0.96 * s, v) &&
    inside(u - 0.48 * s, v + 0.55 * s) &&
    inside(u + 0.48 * s, v + 0.55 * s) &&
    inside(u - 0.48 * s, v - 0.55 * s) &&
    inside(u + 0.48 * s, v - 0.55 * s);
  for (const c of cells) {
    if (c.terrain !== 'reformingRidge') continue;
    const [x, y] = c.xy;
    if (fits(x - ox, y - oy, 1)) continue;
    const near = c.near
      .filter((n) => n && n.terrain !== 'lake' && !n.reserved)
      .sort((a, b) => Number(b.terrain === 'plain') - Number(a.terrain === 'plain'));
    const points = [[x, y]];
    for (const f of [0.15, 0.28, 0.43, 0.6]) {
      for (const n of near)
        if (f <= 0.43 || n.terrain === 'plain')
          points.push([x + (n.xy[0] - x) * f, y + (n.xy[1] - y) * f]);
    }
    for (const s of [1, 0.83, 0.68, 0.53, 0.38]) {
      const point = points.find(([u, v]) => fits(u - ox, v - oy, s));
      if (!point) continue;
      c.xy = point;
      if (s < 1) tips.set(c.key, { point, s });
      break;
    }
  }
  for (const c of cells)
    if (c.terrain === 'reformingRidge') {
      c.near = c.near.map((n) => (tips.has(c.key) || tips.has(n?.key) ? undefined : n));
    }
  return tips;
}

// Share the slate texture and its mip levels. The painter only needs
// the extremes of the survey to place its swatches in absolute map space.
let floor;

function slateFloor() {
  if (!floor) {
    // Cover the blend strip past the western and eastern columns too.
    const { left, right, top, bottom } = groundBounds;
    const bounds = [
      { xy: [1.5 * (left - 2), Math.sqrt(3) * (top - 3) * scenePitch] },
      { xy: [1.5 * (right + 2), Math.sqrt(3) * (bottom + 3) * scenePitch] },
    ];
    floor = slate(bounds, { faintInlay: true });
  }
  return floor;
}

export async function stitchwork(world: TerrainSurvey, art: WorldAtlas): Promise<WorldLandscape> {
  shapeTerrain(world);
  const tiles: SlateCell[] = world.cells;
  insetBeds(world, 'slateShelf');
  for (const [band, run] of bands(tiles.filter((c) => c.terrain === 'reformingRidge')).entries()) {
    for (const [i, c] of run.entries()) {
      c.band = band;
      c.bandStep = i;
    }
  }
  markGround(world);
  const { anchor } = world.layout;
  const [ox, oy] = position(anchor);
  const cells = world.cells.map((source) => {
    const q = source.q + anchor.q;
    const r = source.r + anchor.r;
    return { ...source, q, r, key: q + ',' + r, xy: position({ q, r }) };
  });
  const bySource = new Map(world.cells.map((source, i) => [source, cells[i]]));
  for (const cell of cells) cell.near = cell.near.map((n) => n && bySource.get(n));

  const tips = positionRidges(cells, world.layout.inside, ox, oy);
  const shelves = cells.filter((c) => c.terrain === 'slateShelf');
  const peaks = cells.filter((c) => c.terrain === 'reformingRidge');
  const [ground, plates, ridges] = await Promise.all([
    slateFloor(),
    shelves.length ? makePlates({ cells: cells }) : undefined,
    makeRidges({ cells }, art, null, { tileBound: true }),
  ]);
  const plateArea = perimeter(shelves, 'stitchwork').area;
  const ridgeArea = perimeter(peaks, 'stitchwork').area;
  const props = ridges.props.sort((a, b) => (a.sortZ ?? a.z) - (b.sortZ ?? b.z));

  return {
    draw(ctx: CanvasRenderingContext2D) {
      ctx.save();
      ctx.translate(-ox, -oy);
      ground(ctx);
      ctx.restore();
    },
    detail(ctx: CanvasRenderingContext2D, scale: number) {
      if (!plates) return;
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.clip(plateArea);
      plates.drawGround(ctx, scale);
      ctx.restore();
    },
    scenery(ctx: CanvasRenderingContext2D, scale, seconds = 0) {
      if (!props.length) return;
      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.clip(ridgeArea);
      for (const prop of props) {
        const tip = tips.get(prop.owner);
        if (!tip) prop.draw(ctx, scale, seconds);
        else {
          const {
            point: [x, y],
            s,
          } = tip;
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(s, s);
          ctx.translate(-x, -y);
          prop.draw(ctx, scale * s, seconds);
          ctx.restore();
        }
      }
      ctx.restore();
    },
    motion(ctx: CanvasRenderingContext2D, nav, seconds: number) {
      if (plates) {
        ctx.save();
        ctx.translate(-ox, -oy);
        ctx.clip(plateArea);
        plates.motion(ctx, seconds);
        ctx.restore();
      }
      if (ridges.motion) {
        ctx.save();
        ctx.translate(-ox, -oy);
        ctx.clip(ridgeArea);
        ridges.motion(ctx, seconds);
        ctx.restore();
      }
    },
  };
}
