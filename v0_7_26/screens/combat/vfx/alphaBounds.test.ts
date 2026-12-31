import { describe, expect, it } from 'vitest';
import { measureAlphaBounds, type AlphaBounds } from './alphaBounds';

function referenceBounds(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  minimumAlpha: number,
  columns: number,
  rows: number,
  frames: number,
): AlphaBounds | undefined {
  const frameWidth = width / columns;
  const frameHeight = height / rows;
  let left = frameWidth;
  let right = -1;
  let top = frameHeight;
  let bottom = -1;
  for (let frame = 0; frame < frames; frame++)
    for (let y = 0; y < frameHeight; y++)
      for (let x = 0; x < frameWidth; x++) {
        const sx = (frame % columns) * frameWidth + x;
        const sy = Math.floor(frame / columns) * frameHeight + y;
        if ((pixels[(sy * width + sx) * 4 + 3] ?? 0) < minimumAlpha) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  return right < 0 ? undefined : { left, right, top, bottom };
}

describe('combat artwork alpha bounds', () => {
  it('preserves exact alpha thresholds, isolated pixels and empty images', () => {
    const pixels = new Uint8ClampedArray(8 * 6 * 4);
    expect(measureAlphaBounds(pixels, 8, 6, 17)).toBeUndefined();
    pixels[(2 * 8 + 3) * 4 + 3] = 17;
    pixels[(5 * 8 + 7) * 4 + 3] = 16;
    expect(measureAlphaBounds(pixels, 8, 6, 17)).toEqual({ left: 3, right: 3, top: 2, bottom: 2 });
    expect(measureAlphaBounds(pixels, 8, 6, 32)).toBeUndefined();
    pixels[(5 * 8 + 7) * 4 + 3] = 32;
    expect(measureAlphaBounds(pixels, 8, 6, 32)).toEqual({ left: 7, right: 7, top: 5, bottom: 5 });
  });

  it('combines frame-local bounds across rows and ignores unused atlas cells', () => {
    const pixels = new Uint8ClampedArray(12 * 8 * 4);
    for (const [x, y] of [
      [2, 2],
      [7, 1],
      [1, 7],
      [11, 7],
    ]) {
      pixels[(y * 12 + x) * 4 + 3] = 255;
    }
    expect(measureAlphaBounds(pixels, 12, 8, 17, 3, 2, 4)).toEqual({
      left: 1,
      right: 3,
      top: 1,
      bottom: 3,
    });
  });

  it('matches an exhaustive scan for varied sparse and opaque sprite atlases', () => {
    let randomState = 12728;
    const random = () => {
      randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
      return randomState / 0x100000000;
    };
    for (let sample = 0; sample < 150; sample++) {
      const columns = 1 + Math.floor(random() * 4);
      const rows = 1 + Math.floor(random() * 3);
      const width = columns * (1 + Math.floor(random() * 32));
      const height = rows * (1 + Math.floor(random() * 32));
      const frames = 1 + Math.floor(random() * columns * rows);
      const minimumAlpha = sample % 2 ? 17 : 32;
      const pixels = new Uint8ClampedArray(width * height * 4);
      for (let index = 3; index < pixels.length; index += 4) {
        pixels[index] = random() < (sample % 3 ? 0.8 : 0.02) ? Math.floor(random() * 256) : 0;
      }
      expect(
        measureAlphaBounds(pixels, width, height, minimumAlpha, columns, rows, frames),
      ).toEqual(referenceBounds(pixels, width, height, minimumAlpha, columns, rows, frames));
    }
  });
});
