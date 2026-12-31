import { describe, expect, it } from 'vitest';
import { glowAlpha } from './glowAlpha';

describe('glows on transparent combat layers', () => {
  it('removes an opaque black matte without fading the luminous pixels', () => {
    const pixels = new Uint8ClampedArray([0, 0, 0, 255, 128, 64, 0, 255, 255, 255, 255, 255]);
    glowAlpha(pixels);
    expect([...pixels]).toEqual([0, 0, 0, 0, 255, 128, 0, 128, 255, 255, 255, 255]);
  });

  it('preserves premultiplied colour and existing opacity without introducing fringes', () => {
    const pixels = new Uint8ClampedArray([32, 64, 128, 100, 200, 70, 10, 0]);
    const before = pixels.slice();
    glowAlpha(pixels);
    for (let channel = 0; channel < 3; channel++)
      expect(
        Math.abs((pixels[channel] * pixels[3] - before[channel] * before[3]) / 255),
      ).toBeLessThan(1);
    expect([...pixels.slice(4)]).toEqual([0, 0, 0, 0]);
    const prepared = pixels.slice();
    glowAlpha(pixels);
    expect(pixels).toEqual(prepared);
  });

  it('leaves the underlying background untouched at black pixels, including beyond the floor', () => {
    const pixels = new Uint8ClampedArray([0, 0, 0, 255]);
    glowAlpha(pixels);
    for (const background of [0, 40, 160, 255])
      expect(pixels[0] * (pixels[3] / 255) + background * (1 - pixels[3] / 255)).toBe(background);
  });
});
