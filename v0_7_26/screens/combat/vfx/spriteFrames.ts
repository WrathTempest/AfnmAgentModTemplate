import { combatDrawSource } from './combatBitmap';
export interface PreparedAnimation {
  frames: HTMLCanvasElement[];
  extent: number;
  pivot?: { x: number; y: number };
}

export function extractSpriteCell(
  image: HTMLImageElement,
  column: number,
  row: number,
  columns: number,
  rows: number,
) {
  const left = Math.round((column * image.width) / columns);
  const top = Math.round((row * image.height) / rows);
  const right = Math.round(((column + 1) * image.width) / columns);
  const bottom = Math.round(((row + 1) * image.height) / rows);
  const canvas = document.createElement('canvas');
  canvas.width = right - left;
  canvas.height = bottom - top;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Animation frame extraction unavailable.');
  ctx.drawImage(
    combatDrawSource(image),
    left,
    top,
    canvas.width,
    canvas.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return canvas;
}

/** One scale and pivot for the entire animation, with transparent space beyond every cell. */
export function prepareAnimationSheet(image: HTMLImageElement): PreparedAnimation {
  const cells = Array.from({ length: 6 }, (_, column) => extractSpriteCell(image, column, 0, 6, 1));
  const padding = 16;
  const width = Math.max(...cells.map((cell) => cell.width)) + padding * 2;
  const height = Math.max(...cells.map((cell) => cell.height)) + padding * 2;
  let extent = 1;
  const frames = cells.map((cell) => {
    const frame = document.createElement('canvas');
    frame.width = width;
    frame.height = height;
    const ctx = frame.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Animation frame registration unavailable.');
    ctx.drawImage(cell, (width - cell.width) / 2, (height - cell.height) / 2);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if ((pixels[(y * width + x) * 4 + 3] ?? 0) > 32)
          extent = Math.max(extent, Math.abs(x - width / 2) * 2, Math.abs(y - height / 2) * 2);
    return frame;
  });
  return { frames, extent };
}
