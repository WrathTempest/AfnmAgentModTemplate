import { extractSpriteCell } from './spriteFrames';
import { bakedBeamGeometry } from './bakedCombatArt';
import { measureBeamRegistration } from './spriteRegistration';
export interface BeamSprite {
  cells: HTMLCanvasElement[];
  blend: (index: number, step: number) => HTMLCanvasElement;
  coreY: number;
  coreHeight: number;
}
export function prepareBeamBody(
  image: HTMLImageElement,
  columns = 4,
  rows = 1,
  count = 4,
): BeamSprite {
  const cells = Array.from({ length: count }, (_, index) =>
    extractSpriteCell(image, index % columns, Math.floor(index / columns), columns, rows),
  );
  const width = Math.min(...cells.map((cell) => cell.width));
  const height = Math.min(...cells.map((cell) => cell.height));
  const geometry =
    bakedBeamGeometry(image, columns, rows, count)?.value ??
    measureBeamRegistration(
      cells.map((cell) => {
        const ctx = cell.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Beam registration unavailable.');
        return ctx.getImageData(0, 0, width, height).data;
      }),
      width,
      height,
    );
  const { left, right, top, bottom } = geometry;
  const padding = 10,
    frameWidth = right - left + padding * 2 + 1;
  const frameHeight = bottom - top + padding * 2 + 1;
  const registered = cells.map((cell) => {
    const frame = document.createElement('canvas');
    frame.width = frameWidth;
    frame.height = frameHeight;
    const ctx = frame.getContext('2d');
    if (!ctx) throw new Error('Beam registration unavailable.');
    ctx.drawImage(
      cell,
      left,
      top,
      right - left + 1,
      bottom - top + 1,
      padding,
      padding,
      right - left + 1,
      bottom - top + 1,
    );
    return frame;
  });
  const blends = new Map<number, HTMLCanvasElement>();
  return {
    cells: registered,
    // The GPU mixes the registered cells directly. Only Canvas drawing needs
    // intermediate surfaces, and it creates each authored eighth-step on demand.
    blend(index, step) {
      const current = registered[index];
      const next = registered[(index + 1) % registered.length];
      if (!current || !next) throw new Error('Beam blend unavailable.');
      if (step === 0) return current;
      const key = index * 8 + step;
      const existing = blends.get(key);
      if (existing) return existing;
      const frame = document.createElement('canvas');
      frame.width = frameWidth;
      frame.height = frameHeight;
      const ctx = frame.getContext('2d');
      if (!ctx) throw new Error('Beam blend unavailable.');
      ctx.globalAlpha = 1 - step / 8;
      ctx.drawImage(current, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = step / 8;
      ctx.drawImage(next, 0, 0);
      blends.set(key, frame);
      return frame;
    },
    coreY: geometry.coreY,
    coreHeight: geometry.coreHeight,
  };
}
