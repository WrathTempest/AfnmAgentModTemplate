import { describe, expect, it } from 'vitest';
import { measureAlignmentRegistration, measureBeamRegistration } from './spriteRegistration';

describe('baked combat sprite registration', () => {
  it('preserves beam crop padding and density-weighted core placement', () => {
    const pixels = new Uint8ClampedArray(8 * 6 * 4);
    for (let y = 1; y <= 4; y++)
      for (let x = 1; x <= 6; x++) pixels[(y * 8 + x) * 4 + 3] = [0, 64, 128, 255, 64][y];
    expect(measureBeamRegistration([pixels, pixels], 8, 6)).toEqual({
      left: 1,
      right: 6,
      top: 1,
      bottom: 4,
      coreY: 11.5,
      coreHeight: 6,
    });
    expect(() => measureBeamRegistration([new Uint8ClampedArray(8 * 6 * 4)], 8, 6)).toThrow(
      'Empty beam',
    );
  });

  it('aligns dense masses and ignores sparse outlier rows', () => {
    const cells = [new Uint8ClampedArray(6 * 6 * 4), new Uint8ClampedArray(6 * 6 * 4)];
    for (let index = 0; index < cells.length; index++)
      for (let y = 1 + index * 2; y <= 2 + index * 2; y++)
        for (let x = 1 + index * 2; x <= 2 + index * 2; x++)
          cells[index][(y * 6 + x) * 4 + 3] = 255;
    cells[0][5 * 4 + 3] = 200;
    expect(
      measureAlignmentRegistration(
        cells.map((pixels) => ({ pixels, width: 6, height: 6 })),
        {
          alphaThreshold: 160,
          rowDensity: 0.65,
          contentWidth: 4,
          padding: 1,
        },
      ),
    ).toEqual({
      left: -8,
      top: -8,
      right: 10,
      bottom: 10,
      scale: 2,
      centers: [
        { x: 1.5, y: 1.5, width: 2, canvasWidth: 6, canvasHeight: 6 },
        { x: 3.5, y: 3.5, width: 2, canvasWidth: 6, canvasHeight: 6 },
      ],
    });
  });

  it('uses each extracted cell dimension when rounding produces unequal frames', () => {
    const cells = [6, 7].map((width) => ({
      width,
      height: 6,
      pixels: new Uint8ClampedArray(width * 6 * 4),
    }));
    for (const cell of cells)
      for (let y = 1; y <= 2; y++)
        for (let x = 1; x <= 2; x++) cell.pixels[(y * cell.width + x) * 4 + 3] = 255;
    const measured = measureAlignmentRegistration(cells, {
      alphaThreshold: 160,
      rowDensity: 0.65,
      contentWidth: 4,
      padding: 1,
    });
    expect(measured.left).toBe(-4);
    expect(measured.right).toBe(12);
  });
});
