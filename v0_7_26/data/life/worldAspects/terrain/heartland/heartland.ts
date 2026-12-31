import type { WorldAtlas, WorldLandscape } from '../../../../../types/worldAspectRendering';
import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import {
  loadRiverRenderer,
  tributaries,
} from '../../../../../screens/worldShaping/terrain/water/catchments';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { createFlatScenery } from '../../../../../screens/worldShaping/terrain/mountains/scenery';
import { loadGrass } from './grass';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import { atlasBed } from '../atlasBed';
let relief: ReturnType<typeof loadGrass> | undefined;
// Repeat a clean interior wash in world space so even the longest
// provinces have a continuous ground under the native grass and water.
let meadow;

export function underpaint(
  ctx: CanvasRenderingContext2D,
  land: HTMLImageElement,
  world: TerrainSurvey,
) {
  if (!meadow) {
    const tile = document.createElement('canvas');
    const w = 930,
      h = 430;
    tile.width = w * 2;
    tile.height = h * 2;
    const brush = terrainContext(tile);
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        brush.setTransform(dx, 0, 0, dy, w, h);
        brush.drawImage(land, 535, 812, w, h, 0, 0, w, h);
      }
    }
    meadow = ctx.createPattern(tile, 'repeat');
  }
  const [x, z] = center(world.layout.anchor);
  const { a, d, e, f } = ctx.getTransform();
  const base = new DOMMatrix().translate(-x, -z * scenePitch).scale(1 / 30, scenePitch / 30);
  ctx.save();
  // Two directions soften the mirrored edges in the pigment.
  for (const [angle, alpha] of [
    [-13, 1],
    [47, 0.42],
  ]) {
    meadow.setTransform(base.rotate(angle));
    ctx.fillStyle = meadow;
    ctx.globalAlpha = alpha;
    ctx.fillRect(-e / a, -f / d, ctx.canvas.width / a, ctx.canvas.height / d);
  }
  ctx.restore();
}

// Living World's grass sheet has one clearing for the pillar. Anchor
// the entire composition in world space, including all the small blades.
// Repeating the centre inside every patch leaves a bare spot in each.
export function pasture(
  ctx: CanvasRenderingContext2D,
  world: TerrainSurvey,
  grass: Awaited<ReturnType<typeof loadGrass>>,
) {
  if (!world.layout.sharedScenery) {
    grass(ctx);
    return;
  }
  const [x, z] = center(world.layout.anchor);
  ctx.save();
  ctx.translate(-x, -z * scenePitch);
  world.layout.meadow?.(ctx);
  const k = 2.18,
    w = 69,
    h = 70 * scenePitch;
  ctx.scale(k, k);
  const { a, d, e, f } = ctx.getTransform();
  const l = -e / a,
    r = (ctx.canvas.width - e) / a;
  const top = -f / d,
    b = (ctx.canvas.height - f) / d;
  // Original atlas coordinates run from -34 to 35 on both axes.
  for (
    let v = Math.ceil((top - 35 * scenePitch) / h);
    v <= Math.floor((b + 35 * scenePitch) / h);
    v++
  )
    for (let u = Math.ceil((l - 35) / w); u <= Math.floor((r + 34) / w); u++) {
      ctx.save();
      ctx.translate(u * w, v * h);
      grass(ctx);
      ctx.restore();
    }
  ctx.restore();
}

export async function createHeartland(
  world: TerrainSurvey,
  art: WorldAtlas,
): Promise<WorldLandscape> {
  const [grass, renderer] = await Promise.all([
    (relief ??= loadGrass(atlasBed(world.biome))),
    loadRiverRenderer(),
  ]);
  const scenery = world.layout.sharedScenery ? [] : createFlatScenery(world, art.getImage);
  scenery.sort((a, b) => (a.sortZ ?? a.z) - (b.sortZ ?? b.z));
  const water = tributaries(world, renderer);
  return {
    draw(ctx) {
      underpaint(ctx, art.land, world);
      pasture(ctx, world, grass);
      if (world.layout.sharedScenery) water.banks(ctx);
      else water.draw(ctx);
    },
    scenery(ctx, scale) {
      for (const prop of scenery) {
        ctx.save();
        prop.draw(ctx, scale);
        ctx.restore();
      }
    },
    water: water.water,
  };
}
