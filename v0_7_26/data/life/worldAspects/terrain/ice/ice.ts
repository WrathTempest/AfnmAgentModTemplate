import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import { makeSnowBed } from './snow';
import { makeRanges } from './ranges';
import snowBounds from '../../../../../assets/worldShaping/terrain/ice/snow-bed-bounds.json';

export async function ice(world: TerrainSurvey, art: WorldAtlas): Promise<WorldLandscape> {
  for (const c of world.cells) c.terrain = world.mapping.terrain[c.feature];
  const [bed, peaks] = await Promise.all([
    makeSnowBed(world),
    world.layout.sharedScenery ? undefined : makeRanges(world, art),
  ]);
  const xs = world.cells.map((c) => c.xy[0]),
    ys = world.cells.map((c) => c.xy[1]);
  // Keep the source registration whenever the province fits. Very wide
  // lobes can exceed the snow sheet after projection, so expand only the
  // paper underpainting. Actual glacier features keep their exact hexes.
  const [left, top, right, bottom] = snowBounds;
  const x0 = Math.min(...xs) - 3,
    x1 = Math.max(...xs) + 3;
  const y0 = Math.min(...ys) - 3,
    y1 = Math.max(...ys) + 3;
  const sx = Math.max(1, (x1 - x0) / (right - left));
  const sy = Math.max(1, (y1 - y0) / (bottom - top));
  return {
    draw(ctx: CanvasRenderingContext2D, scale) {
      ctx.save();
      ctx.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5);
      ctx.scale(sx, sy);
      ctx.translate(-(left + right) * 0.5, -(top + bottom) * 0.5);
      bed(ctx, scale);
      ctx.restore();
    },
    scenery: peaks,
  };
}
