import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import mineral from '../../../../../assets/worldShaping/terrain/spectralAir/scoured-mineral.webp';

const pixelsPerUnit = 116;

export async function makeFloor(world: { cells: { xy: number[] }[] }) {
  if (!world.cells.length) return { draw() {} };
  const painting = await atlasImage(mineral);
  const width = painting.width / pixelsPerUnit;
  const height = painting.height / pixelsPerUnit;
  const xs = world.cells.map((c) => c.xy[0]);
  const ys = world.cells.map((c) => c.xy[1]);
  const left = Math.min(...xs) - 1,
    top = Math.min(...ys) - 1;
  const right = Math.max(...xs) + 1,
    bottom = Math.max(...ys) + 1;

  // Each mip covers the same patch of world. The fine shale drawing stays
  // registered through camera travel and also paints newly added cells.
  const levels: { pattern: CanvasPattern; density: number }[] = [];
  let image: HTMLCanvasElement | HTMLImageElement = painting;
  const brush = terrainContext(document.createElement('canvas'));
  while (true) {
    const pattern = brush.createPattern(image, 'repeat');
    if (!pattern) throw new Error('Could not create a terrain texture pattern.');
    pattern.setTransform(new DOMMatrix().scale(width / image.width, height / image.height));
    levels.push({ pattern, density: image.width / width });
    if (image.width < 110) break;
    const half = document.createElement('canvas');
    half.width = Math.ceil(image.width / 2);
    half.height = Math.ceil(image.height / 2);
    const ctx = terrainContext(half);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, half.width, half.height);
    image = half;
  }
  return {
    draw(ctx: CanvasRenderingContext2D, scale: number) {
      const density = Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || scale;
      const material = levels.findLast((level) => level.density >= density) || levels[0];
      ctx.fillStyle = material.pattern;
      ctx.fillRect(left, top, right - left, bottom - top);
    },
  };
}
