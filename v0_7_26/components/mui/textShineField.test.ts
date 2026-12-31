import { describe, expect, it } from 'vitest';
import { createTextShineField } from './textShineField';

describe('text shine boundary', () => {
  for (const pixelRatio of [1, 2]) {
    it(`follows glyph contours and preserves counters at ${pixelRatio}x density`, () => {
      const width = 40 * pixelRatio;
      const data = new Uint8ClampedArray(width * width * 4);
      // An O-shaped glyph with a transparent counter and surrounding space.
      for (let y = 8 * pixelRatio; y < 32 * pixelRatio; y++) {
        for (let x = 8 * pixelRatio; x < 32 * pixelRatio; x++) {
          const inCounter =
            x >= 13 * pixelRatio &&
            x < 27 * pixelRatio &&
            y >= 13 * pixelRatio &&
            y < 27 * pixelRatio;
          if (!inCounter) data[(y * width + x) * 4 + 3] = 255;
        }
      }
      const field = createTextShineField({ width, height: width, data }, pixelRatio);
      const distance = (x: number, y: number) => {
        const index = (y * pixelRatio * width + x * pixelRatio) * 4;
        return (field.pixels[index] * 256 + field.pixels[index + 1] - 32768) / 256;
      };
      expect(field.cssHeight).toBe(40);
      expect(distance(10, 20)).toBeLessThan(0);
      expect(distance(20, 20)).toBeGreaterThan(0);
      expect(distance(0, 20)).toBeGreaterThan(0);
      expect(distance(0, 0)).toBeGreaterThan(distance(0, 20));
      expect(distance(6, 20)).toBeCloseTo(0.5 - 0.5 / pixelRatio);
    });
  }
});
