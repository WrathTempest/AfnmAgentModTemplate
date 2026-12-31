import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { WorldLandscape } from '../../../../../types/worldAspectRendering';
import { type ForgeCell, makeForgeSurface } from './surface';
import { makeFormations } from './formations';
import { makeFoldBeds } from './folds';
import { fitUprights, props } from '../../../../../screens/worldShaping/terrain/relief';
import {
  bands,
  markGround,
  shapeTerrain,
} from '../../../../../screens/worldShaping/terrain/survey';
function markFolds(cells: ForgeCell[]) {
  const seams = cells.filter((c) => c.terrain === 'temperingSeam');
  for (const c of seams)
    c.forgeLinks = c.near.flatMap((n, i) => (n?.terrain === 'temperingSeam' ? [i] : []));
  for (const [group, run] of bands(cells.filter((c) => c.terrain === 'temperingIron')).entries()) {
    for (const [i, c] of run.entries()) {
      c.forgeRange = group;
      c.forgeHeight = Math.max(
        c.prominence,
        0.46 + 0.54 * Math.sin((Math.PI * (i + 0.32)) / (run.length - 0.32)) ** 2,
      );
    }
  }
}

export async function tempering(world: TerrainSurvey): Promise<WorldLandscape> {
  shapeTerrain(world);
  markFolds(world.cells);
  markGround(world);
  const [ground, folds, iron] = await Promise.all([
    makeForgeSurface(world),
    makeFoldBeds(world),
    makeFormations(world),
  ]);
  const ironwork = props(fitUprights(world, iron));
  return {
    draw(ctx: CanvasRenderingContext2D, _scale: number) {
      ground.drawGround(ctx);
      folds(ctx);
    },
    scenery: ironwork,
    motion(ctx: CanvasRenderingContext2D, nav, t: number) {
      ground.drawMotion(ctx, nav, t);
      ironwork(ctx, nav.scale, t);
    },
  };
}
