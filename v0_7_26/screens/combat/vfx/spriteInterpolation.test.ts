// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { spriteFrame, type SpriteAtlas } from './spriteInterpolation';

afterEach(() => vi.restoreAllMocks());

function atlas(): SpriteAtlas {
  const image = document.createElement('img');
  image.width = 640;
  image.height = 320;
  return { image, frames: 7, columns: 4, frameWidth: 160, frameHeight: 160 };
}

describe('sprite frame sampling', () => {
  it('samples single-frame loops directly at fractional times without repainting the same artwork', () => {
    const source = { ...atlas(), frames: 1 };
    const cell = document.createElement('canvas');
    const cells = [cell];
    const create = vi.spyOn(document, 'createElement');
    for (const phase of [0, 0.25, 1.75, -0.3, 1234.56]) {
      expect(spriteFrame(source, phase, true)).toEqual({ image: source.image, x: 0, y: 0 });
      expect(spriteFrame(cells, phase, true)).toEqual({ image: cell, x: 0, y: 0 });
    }
    expect(create).not.toHaveBeenCalled();
  });

  it('samples static particles directly without allocating or painting intermediate canvases', () => {
    const source = atlas();
    const create = vi.spyOn(document, 'createElement');
    for (let i = 0; i < 500; i++) {
      expect(spriteFrame(source, 0, true)).toEqual({ image: source.image, x: 0, y: 0 });
    }
    expect(create).not.toHaveBeenCalled();
  });

  it('locates atlas cells across rows and respects the declared frame count', () => {
    const source = atlas();
    expect(spriteFrame(source, 5)).toEqual({ image: source.image, x: 160, y: 160 });
    expect(spriteFrame(source, 99)).toEqual({ image: source.image, x: 320, y: 160 });
    expect(spriteFrame(source, -1)).toEqual({ image: source.image, x: 0, y: 0 });
    expect(spriteFrame(source, 7, true)).toEqual({ image: source.image, x: 0, y: 0 });
    expect(spriteFrame(source, -1, true)).toEqual({ image: source.image, x: 320, y: 160 });
  });

  it('keeps prepared aligned frames in their own coordinate system', () => {
    const cells = [document.createElement('canvas'), document.createElement('canvas')];
    const create = vi.spyOn(document, 'createElement');
    expect(spriteFrame(cells, 1)).toEqual({ image: cells[1], x: 0, y: 0 });
    expect(spriteFrame(cells, 2, true)).toEqual({ image: cells[0], x: 0, y: 0 });
    expect(create).not.toHaveBeenCalled();
  });

  it('keeps interpolation surfaces for fractional phases and non-integral cell sizes', () => {
    const source = atlas();
    const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const create = vi.spyOn(document, 'createElement');
    expect(spriteFrame(source, 1.5)).toBeUndefined();
    expect(create).toHaveBeenCalledWith('canvas');
    expect(context).toHaveBeenCalledWith('2d');
    create.mockClear();
    expect(spriteFrame({ ...source, frameWidth: 160.25 }, 1)).toBeUndefined();
    expect(create).toHaveBeenCalledWith('canvas');
  });

  it('does not draw empty atlases or frame lists', () => {
    const source = atlas();
    const create = vi.spyOn(document, 'createElement');
    expect(spriteFrame({ ...source, frames: 0 }, 0)).toBeUndefined();
    expect(spriteFrame([], 0)).toBeUndefined();
    expect(create).not.toHaveBeenCalled();
  });
});
