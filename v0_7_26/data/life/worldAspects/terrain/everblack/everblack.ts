import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { WorldLandscape } from '../../../../../types/worldAspectRendering';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { makeFloor } from './floor';
import { reflectedLight } from './reflections';
import { makePillars } from './pillars';
import {
  fitUprights,
  props,
  register,
  soilCells,
} from '../../../../../screens/worldShaping/terrain/relief';
import { markGround, shapeTerrain } from '../../../../../screens/worldShaping/terrain/survey';

export async function everblack(world: TerrainSurvey): Promise<WorldLandscape> {
  shapeTerrain(world);
  const { q, r } = world.layout.anchor;
  markGround(world);
  const local = register(world, q, r);
  const seam = world.cells.filter((c) => c.terrain === 'goldPillar' || c.terrain === 'rubyPillar');

  const [floor, pillars] = await Promise.all([
    makeFloor({ cells: soilCells(world) }),
    makePillars(world),
  ]);
  const [x, z] = center({ q, r });
  const scenery = props(fitUprights(world, pillars, x, z * scenePitch));
  return {
    draw(ctx: CanvasRenderingContext2D, scale: number) {
      local(ctx, () => {
        floor.draw(ctx, scale);
        reflectedLight(ctx, seam);
      });
    },
    scenery(ctx: CanvasRenderingContext2D, scale: number) {
      local(ctx, () => scenery(ctx, scale));
    },
    motion(ctx: CanvasRenderingContext2D, nav, t: number) {
      local(ctx, () => scenery(ctx, nav.scale, t));
    },
  };
}
