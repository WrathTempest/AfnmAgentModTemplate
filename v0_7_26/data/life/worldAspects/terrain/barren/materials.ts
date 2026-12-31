import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { WorldWater } from '../../../../../types/worldAspectRendering';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import soilURL from '../../../../../assets/worldShaping/terrain/atlas/ashen-soil.webp';
import rockURL from '../../../../../assets/worldShaping/terrain/atlas/ashen-crags.webp';
import fieldURL from '../../../../../assets/worldShaping/terrain/atlas/root-field.webp';
import { atlasBitmap, decodeBitmap } from '../../../../../screens/worldShaping/terrain/image';
import { groundVeins } from './veins';

const faces = [
  'ridge-spire',
  'ridge-buttress',
  'ridge-twins',
  'ridge-spur',
  'ridge-shoulder',
  'long-spur',
  'split-buttress',
  'table-crag',
  'stepped-scarp',
  'broken-saddle',
];

const formations: Partial<Record<string, number>> = {
  'ridge-saddle': 9,
  cleft: 2,
  crown: 0,
  'ridge-crags': 6,
};

export async function loadBarren() {
  const [soil, sheet, field] = await Promise.all([
    atlasBitmap(soilURL),
    atlasBitmap(rockURL),
    decodeBitmap(fieldURL, { premultiplyAlpha: 'none' }),
  ]);
  const relief = new Map<number, HTMLCanvasElement>();
  const w = sheet.width / 5,
    h = sheet.height / 4;
  const veins = groundVeins(field, soil);
  return {
    // Draw the survey once over transparent ground. Coordinates are the
    // same projected hex units used by the live water renderer.
    drawDryChannels(ctx: CanvasRenderingContext2D, streams: Iterable<WorldWater>) {
      const { a, d, e, f } = ctx.getTransform();
      const { width, height } = ctx.canvas;
      const left = -e / a,
        top = -f / d,
        w = width / a,
        h = height / d;
      const view = {
        w: width,
        h: height,
        x: left + w / 2,
        y: top + h / 2,
        scale: a,
        dryBed: true,
      };
      for (const river of streams) {
        ctx.save();
        river.draw(ctx, view, 0);
        ctx.restore();
      }
    },
    dryGround(ctx: CanvasRenderingContext2D, infested: boolean) {
      const { a, d, e, f } = ctx.getTransform();
      const left = -e / a,
        top = -f / d,
        w = ctx.canvas.width / a,
        h = ctx.canvas.height / d;
      if (infested) return veins(ctx, left, top / scenePitch, w, h / scenePitch);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-over';
      const paper = ctx.createPattern(soil, 'repeat');
      if (!paper) throw new Error('Missing soil pattern.');
      for (const [span, opacity] of [
        [6, 0.19],
        [32, 1],
      ]) {
        const size = span / soil.width;
        paper.setTransform(new DOMMatrix().scale(size, size * scenePitch));
        ctx.globalAlpha = opacity;
        ctx.fillStyle = paper;
        ctx.fillRect(left - 1, top - 1, w + 2, h + 2);
      }
      ctx.restore();
    },
    dormantRock(name: string, pixels: number, infested: boolean) {
      const slot = formations[name] ?? faces.indexOf(name);
      if (slot < 0) throw Error('Missing dormant rock ' + name);
      const index = slot + (infested ? faces.length : 0);
      let scale = 1;
      while (scale < 8 && w / scale > 2 * pixels) scale *= 2;
      const key = index * 16 + scale;
      const cached = relief.get(key);
      if (cached) return cached;
      const tile = document.createElement('canvas');
      tile.width = w / scale;
      tile.height = h / scale;
      const ctx = terrainContext(tile, { willReadFrequently: true });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        sheet,
        (index % 5) * w,
        Math.floor(index / 5) * h,
        w,
        h,
        0,
        0,
        tile.width,
        tile.height,
      );
      relief.set(key, tile);
      return tile;
    },
  };
}

// Both states share the exact same soil, watershed and skyline. The
// infection changes the material of the exposed bed as well as the soil.
export function material(
  world: TerrainSurvey,
  infested: boolean,
  stream: { streams: WorldWater[] },
  art: Awaited<ReturnType<typeof loadBarren>>,
) {
  const [x, z] = center(world.layout.anchor);
  return {
    channels: stream.streams,
    draw(ctx: CanvasRenderingContext2D) {
      ctx.save();
      ctx.translate(-x, -z * scenePitch);
      art.drawDryChannels(ctx, stream.streams);
      art.dryGround(ctx, infested);
      ctx.restore();
    },
  };
}
