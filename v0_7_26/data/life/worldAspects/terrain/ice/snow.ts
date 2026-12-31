import type { Ground } from '../../../../../screens/worldShaping/terrain/drawing';
import { atlasBitmap } from '../../../../../screens/worldShaping/terrain/image';
import bedURL from '../../../../../assets/worldShaping/terrain/ice/snow-bed.webp';
import bounds from '../../../../../assets/worldShaping/terrain/ice/snow-bed-bounds.json';

export async function makeSnowBed(world: Ground) {
  const image = await atlasBitmap(bedURL);
  const [left, top, right, bottom] = bounds;
  // Perimeter clipping belongs to the terrain renderer. The sample rectangle
  // stays fixed in projected world coordinates at every camera scale.
  return (ctx: CanvasRenderingContext2D, scale: number) => {
    if (scale > 0 && world.cells.length)
      ctx.drawImage(image, left, top, right - left, bottom - top);
  };
}
