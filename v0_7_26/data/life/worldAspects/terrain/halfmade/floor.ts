import type { Ground } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasBitmap, atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import pigment from '../../../../../assets/worldShaping/terrain/halfmade/unfinished-grassland.webp';
import materials from '../../../../../assets/worldShaping/terrain/halfmade/floor-materials.webp';
import bounds from '../../../../../assets/worldShaping/terrain/halfmade/floor-bounds.json';
import { finishAt } from './boundary';

const [left, top, right, bottom] = bounds;

const patchSize = 4;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function sampler(image: CanvasImageSource, x: number, y: number, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = terrainContext(canvas, { willReadFrequently: true });
  ctx.drawImage(image, x, y, width, height, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height).data;
}

// Map additions only allocate material patches underneath newly exposed hexes.
// A remote island never allocates the intervening empty rectangle.
function neededPatches(cells: Ground['cells']) {
  const patches = new Map();
  for (const {
    xy: [x, y],
  } of cells) {
    if (x - 1 >= left && x + 1 <= right && y - 1 >= top && y + 1 <= bottom) continue;
    for (let row = Math.floor((y - 1) / patchSize); row <= Math.floor((y + 1) / patchSize); row++) {
      for (
        let col = Math.floor((x - 1) / patchSize);
        col <= Math.floor((x + 1) / patchSize);
        col++
      ) {
        const x0 = col * patchSize,
          y0 = row * patchSize;
        if (x0 >= left && x0 + patchSize <= right && y0 >= top && y0 + patchSize <= bottom)
          continue;
        patches.set(col + ',' + row, [x0, y0]);
      }
    }
  }
  return [...patches.values()];
}

async function makeExtensions(cells: Ground['cells'], painting: ImageBitmap) {
  const patches = neededPatches(cells);
  if (!patches.length) return [];
  const stock = await atlasImage(materials);
  const side = stock.width;
  const paper = sampler(stock, 0, 0, side, side * 2);
  const width = painting.width,
    height = painting.height;
  const rims = {
    west: sampler(painting, 0, 0, 1, height),
    east: sampler(painting, width - 1, 0, 1, height),
    north: sampler(painting, 0, 0, width, 1),
    south: sampler(painting, 0, height - 1, width, 1),
  };
  const density = 72,
    pixels = density * patchSize;
  return patches.map(([x0, y0]) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = pixels;
    const ctx = terrainContext(canvas);
    const output = ctx.createImageData(pixels, pixels);
    for (let row = 0; row < pixels; row++) {
      const y = y0 + (row + 0.5) / density;
      for (let col = 0; col < pixels; col++) {
        const x = x0 + (col + 0.5) / density;
        const dx = Math.max(0, left - x, x - right),
          dy = Math.max(0, top - y, y - bottom);
        if (dx === 0 && dy === 0) continue;
        // The same local painting supplies both materials. Its exposed ground
        // retains a little of the grass drawing for several rows past the edge.
        const sample =
          4 * (Math.floor((row * side) / pixels) * side + Math.floor((col * side) / pixels));
        const grey = sample + side * side * 4;
        const finish = finishAt(x, y);
        const brush = 0.048 * Math.sin(0.93 * x + 1.28 * y) + 0.018 * Math.sin(3.71 * x - 2.37 * y);
        const green = clamp((finish + brush - 0.49) * 34 + 0.5, 0, 1);
        const ghost = clamp((finish + 0.04) * 2.05, 0, 1) * (1 - green);
        const grassValue =
          0.32 * paper[sample] + 0.57 * paper[sample + 1] + 0.11 * paper[sample + 2] - 153;
        const pixel = (row * pixels + col) * 4;
        const distance = Math.hypot(dx, dy);
        let rim,
          cursor,
          fraction = 1;
        if (distance < 0.74) {
          fraction = distance / 0.74;
          fraction *= fraction * (3 - 2 * fraction);
          const vertical = dx >= dy;
          rim = vertical ? (x < left ? rims.west : rims.east) : y < top ? rims.north : rims.south;
          cursor = vertical
            ? clamp(Math.floor(((y - top) * height) / (bottom - top)), 0, height - 1)
            : clamp(Math.floor(((x - left) * width) / (right - left)), 0, width - 1);
        }
        for (let k = 0; k < 3; k++) {
          const value =
            paper[grey + k] * (1 - green) + paper[sample + k] * green + grassValue * ghost * 0.59;
          output.data[pixel + k] = rim
            ? rim[cursor * 4 + k] * (1 - fraction) + value * fraction
            : value;
        }
        output.data[pixel + 3] = 255;
      }
    }
    ctx.putImageData(output, 0, 0);
    return { canvas, x0, y0 };
  });
}

export async function makeFloor(world: Ground) {
  if (!world.cells.length) return { draw() {} };
  const ground = await atlasBitmap(pigment);
  const extensions = await makeExtensions(world.cells, ground);
  return {
    draw(ctx: CanvasRenderingContext2D, _scale: number) {
      for (const { canvas, x0, y0 } of extensions)
        ctx.drawImage(canvas, x0, y0, patchSize, patchSize);
      ctx.drawImage(ground, left, top, right - left, bottom - top);
    },
  };
}
