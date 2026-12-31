import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import {
  loadRiverRenderer,
  tributaries,
} from '../../../../../screens/worldShaping/terrain/water/catchments';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { makeMaterialWash } from './materialWash';
import { createHabitats } from './habitat';
import { drawFlat, flatsReady } from './flats';
import { drawMirrorGlass, glassReady } from './glass';
import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import { offsets } from '../../../../../screens/worldShaping/terrain/hex';
import { underpaint } from '../heartland/heartland';
import { atlasBed } from '../atlasBed';
function basinsFor(cellsIn: PaintCell[], terrain: string) {
  const belongs = (c) => c?.terrain === terrain;
  const pending = new Set<PaintCell>(cellsIn.filter(belongs));
  const basins: {
    cells: PaintCell[];
    loops: Point[][];
    shoreGroves: PaintCell[];
    reflections?: Parameters<typeof drawMirrorGlass>[2];
  }[] = [];
  for (const origin of pending) {
    const cells = [origin];
    pending.delete(origin);
    for (const cell of cells) for (const n of cell.near) if (n && pending.delete(n)) cells.push(n);
    // Trace each exterior and island exactly once. Integer corner coordinates
    // avoid cracks where three cells meet in the projected plane.
    const edges = new Map();
    const corner = (cell, i: number) => [
      3 * cell.q + Math.round(2 * offsets[i][0]),
      cell.q + 2 * cell.r + Math.sign(offsets[i][1]),
    ];
    for (const cell of cells)
      for (const [side, n] of cell.near.entries()) {
        if (!belongs(n)) edges.set(corner(cell, side).join(','), corner(cell, (side + 1) % 6));
      }
    const loops: Point[][] = [];
    while (edges.size) {
      const points: Point[] = [];
      let key = edges.keys().next().value;
      while (edges.has(key)) {
        const [x, y] = edges.get(key);
        points.push([x / 2, (y * Math.sqrt(3) * scenePitch) / 2]);
        edges.delete(key);
        key = x + ',' + y;
      }
      // Shave the polygon corners into shorter facets inside the shore.
      loops.push(
        points.map(([x, y], i) => {
          const a = points[(i + points.length - 1) % points.length],
            b = points[(i + 1) % points.length];
          return [0.6 * x + 0.2 * (a[0] + b[0]), 0.6 * y + 0.2 * (a[1] + b[1])];
        }),
      );
    }
    const shoreGroves = [
      ...new Set(
        cells.flatMap((c) => c.near.filter((n): n is PaintCell => n?.terrain === 'crystal')),
      ),
    ];
    basins.push({ cells, loops, shoreGroves });
  }
  return basins;
}

export function mineralWorld(world: TerrainSurvey) {
  const cells = world.cells.map((c) => ({
    ...c,
    maze: false,
    terrain: world.mapping.terrain[c.river ? 'lake' : c.terrain === 'plain' ? 'plain' : c.feature],
  }));
  const byKey = new Map(cells.map((c) => [c.key, c]));
  for (const c of cells) {
    c.near = c.near.map((n) => n && byKey.get(n.key));
    c.maze = c.terrain === 'plain' && c.near.filter((n) => n?.terrain === 'crystal').length >= 2;
  }
  return { cells, byKey, mirrors: basinsFor(cells, 'mirror') };
}

let background: ReturnType<typeof makeMaterialWash> | undefined;
export async function illusion(world: TerrainSurvey, art: WorldAtlas): Promise<WorldLandscape> {
  const patch = mineralWorld(world);
  const [habitat, wash, renderer] = await Promise.all([
    createHabitats(patch),
    (background ??= makeMaterialWash(atlasBed(world.biome))),
    loadRiverRenderer(),
    flatsReady(),
    glassReady(),
  ]);
  const scenery = habitat.objects;
  scenery.sort((a, b) => a.z - b.z);
  const water = world.layout.sharedScenery ? tributaries(world, renderer).water : undefined;
  return {
    survey: patch,
    draw(ctx) {
      underpaint(ctx, art.land, world);
      wash(ctx);
      for (const c of patch.cells) {
        drawFlat(ctx, c, c.xy);
        habitat.drawBed(ctx, c);
      }
      if (!world.layout.sharedScenery)
        for (const b of patch.mirrors) drawMirrorGlass(ctx, b.loops, b.reflections);
    },
    scenery(ctx) {
      for (const prop of scenery) {
        ctx.save();
        prop.draw(ctx);
        ctx.restore();
      }
    },
    water,
  };
}
