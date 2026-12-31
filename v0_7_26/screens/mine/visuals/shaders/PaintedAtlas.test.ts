import { describe, expect, it } from 'vitest';
import { wrapPaintedPixels } from './PaintedAtlas';

function painting(): ImageData {
  const width = 64,
    height = 64,
    data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      data[at] = x * 3;
      data[at + 1] = y * 3;
      data[at + 2] = (x + y) % 128;
      data[at + 3] = 173;
    }
  return { width, height, data, colorSpace: 'srgb' };
}

describe('painted background edge wrapping', () => {
  it('preserves the interior artwork and its colour without a reflection', () => {
    const image = painting(),
      original = new Uint8ClampedArray(image.data);
    wrapPaintedPixels(image);
    for (let y = 8; y < 56; y++)
      for (let x = 8; x < 56; x++) {
        const at = (y * 64 + x) * 4;
        expect(image.data.slice(at, at + 4)).toEqual(original.slice(at, at + 4));
      }
    expect(image.data[(32 * 64 + 16) * 4]).not.toBe(image.data[(32 * 64 + 47) * 4]);
  });
  it('joins opposite edges without flattening the painting or changing alpha', () => {
    const image = painting();
    wrapPaintedPixels(image);
    for (let i = 0; i < 64; i++)
      for (let c = 0; c < 3; c++) {
        expect(
          Math.abs((image.data[i * 64 * 4 + c] ?? 0) - (image.data[(i * 64 + 63) * 4 + c] ?? 0)),
        ).toBeLessThan(15);
        expect(
          Math.abs((image.data[i * 4 + c] ?? 0) - (image.data[(63 * 64 + i) * 4 + c] ?? 0)),
        ).toBeLessThan(15);
      }
    for (let i = 3; i < image.data.length; i += 4) expect(image.data[i]).toBe(173);
  });
});
