import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import {
  loadRiverRenderer,
  tributaries,
} from '../../../../../screens/worldShaping/terrain/water/catchments';
import { perimeter } from '../../../../../screens/worldShaping/terrain/perimeter';
import { createFlatScenery } from '../../../../../screens/worldShaping/terrain/mountains/scenery';
import { makeSoil } from './ground';
import { loadGroves, makeLayer } from './grove';
import { props, soilCells } from '../../../../../screens/worldShaping/terrain/relief';
export async function fate(world: TerrainSurvey, art: WorldAtlas): Promise<WorldLandscape> {
  for (const c of world.cells) {
    c.terrain =
      c.terrain === 'plain' ? world.mapping.terrain.plain : world.mapping.terrain[c.feature];
  }
  // Silk groves and mountain silhouettes follow the atlas. Its waterways
  // remain continuous through the grove, including narrow tributaries.
  const [soil] = await Promise.all([makeSoil({ cells: soilCells(world) }), loadGroves()]);
  const wood = world.layout.sharedScenery ? undefined : makeLayer(world);
  const mask =
    wood &&
    perimeter(
      world.cells.filter((c) => c.terrain === 'formation'),
      'fate',
    ).area;
  const ridges = world.layout.sharedScenery
    ? undefined
    : props(createFlatScenery(world, art.getImage));
  return {
    draw(ctx: CanvasRenderingContext2D) {
      soil(ctx);
      if (wood && mask) {
        ctx.save();
        ctx.clip(mask);
        wood(ctx);
        ctx.restore();
      }
    },
    scenery: ridges,
    water: tributaries(world, await loadRiverRenderer()).water,
  };
}
