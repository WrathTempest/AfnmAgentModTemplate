import type { VfxSprite } from '../../../types/vfx';
import { extractSpriteCell } from './spriteFrames';
import { bakedAlignmentGeometry } from './bakedCombatArt';
import { measureAlignmentRegistration } from './spriteRegistration';

/** Align animated masses without trimming different frames to different sizes. */
export function alignVfxFrames(image: HTMLImageElement, definition: VfxSprite) {
  const alignment = definition.alignFrames;
  if (!alignment) return;
  const cells = Array.from({ length: definition.frames }, (_, index) =>
    extractSpriteCell(
      image,
      index % definition.columns,
      Math.floor(index / definition.columns),
      definition.columns,
      definition.rows,
    ),
  );
  const firstCell = cells[0];
  if (!firstCell) throw new Error('Empty aligned VFX sprite: ' + definition.name);
  const registration =
    bakedAlignmentGeometry(definition, image)?.value ??
    measureAlignmentRegistration(
      cells.map((cell) => {
        const ctx = cell.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('VFX frame alignment unavailable');
        return {
          pixels: ctx.getImageData(0, 0, cell.width, cell.height).data,
          width: cell.width,
          height: cell.height,
        };
      }),
      alignment,
    );
  const { scale, left, top, right, bottom } = registration;
  return {
    pivot: { x: -left, y: -top },
    frames: cells.map((cell, index) => {
      const frame = registration.centers[index];
      if (!frame) throw new Error('Missing aligned VFX frame: ' + definition.name);
      const canvas = document.createElement('canvas');
      canvas.width = right - left;
      canvas.height = bottom - top;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('VFX frame alignment unavailable');
      ctx.drawImage(
        cell,
        -frame.x * scale - left,
        -frame.y * scale - top,
        cell.width * scale,
        cell.height * scale,
      );
      return canvas;
    }),
  };
}
