import { describe, expect, it } from 'vitest';
import { decodeGroundMatte } from './groundMatte';

describe('ground texture matte', () => {
  it('removes the backing while preserving dark cuts, pale shards and jade pigment', () => {
    const pixels = new Uint8ClampedArray([
      255, 0, 255, 255, 0, 0, 0, 255, 240, 240, 240, 255, 80, 140, 90, 255,
    ]);
    decodeGroundMatte(pixels);
    expect(pixels[3]).toBe(0);
    expect([...pixels.slice(4)]).toEqual([0, 0, 0, 255, 240, 240, 240, 255, 80, 140, 90, 255]);
  });

  it('unmattes blended dark edges so they cannot leave a magenta fringe', () => {
    const pixels = new Uint8ClampedArray([128, 0, 128, 255]);
    decodeGroundMatte(pixels);
    expect([...pixels]).toEqual([0, 0, 0, 127]);
  });
});
