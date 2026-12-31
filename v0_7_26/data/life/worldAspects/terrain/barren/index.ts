import { customTerrain } from '../../../../../screens/worldShaping/terrain/paint';
import {
  loadRiverRenderer,
  tributaries,
} from '../../../../../screens/worldShaping/terrain/water/catchments';
import { material, loadBarren } from './materials';
import { surface } from '../heartland';
import type { WorldScenery } from '../../../../../types/worldScenery';

import { loadDormantForest } from './dormant';

async function loadArt() {
  const [ground, forest] = await Promise.all([loadBarren(), loadDormantForest()]);
  return { ...ground, forest };
}
let loading: ReturnType<typeof loadArt> | undefined;
function assets() {
  return (loading ??= loadArt());
}

function barren(biome: string, infested: boolean, cliff: WorldScenery['cliff']) {
  let art: Awaited<ReturnType<typeof loadArt>>;
  async function preload() {
    [art] = await Promise.all([assets(), loadRiverRenderer()]);
  }
  return customTerrain(
    {
      ...surface,
      biome,
      mapColor: infested ? '#8b4148' : '#c6c0ae',
      water: { tags: [], material: surface.water.material },
      dryBed: true,
      preload,
      scenery: {
        summits: true,
        dry: {
          channels: (ctx, streams) => art.drawDryChannels(ctx, streams),
          ground: (ctx) => art.dryGround(ctx, infested),
        },
        woodland: { palette: (seed) => art.forest(seed, infested) },
        rock: (name, pixels) => art.dormantRock(name, pixels, infested),
        cliff,
        mist: 0.58,
      },
    },
    async (world) => {
      await preload();
      return material(world, infested, tributaries(world, await loadRiverRenderer()), art);
    },
  );
}
export const unshapedLandscape = barren('unshaped', false, { tint: [0.82, 0.81, 0.9] });
export const infestedLandscape = barren('infested', true, { tint: [0.74, 0.58, 0.6] });
