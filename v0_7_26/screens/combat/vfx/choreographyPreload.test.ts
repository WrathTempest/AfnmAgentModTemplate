// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VfxSprite } from '../../../types/vfx';
import { ensureVfxSprite, choreographySheet, clearChoreographyArt } from './choreographyArt';
import { retainCombatVfxResources } from './vfxRenderer';
import { loadVfxImage } from './vfxImages';
import { registerBakedSpriteBounds } from './bakedCombatArt';

vi.mock('./vfxImages', () => ({
  clearVfxImages: vi.fn(),
  loadVfxImage: vi.fn(async () => {
    const image = document.createElement('img');
    image.width = 16;
    image.height = 16;
    return image;
  }),
}));
const sprite = (image: string): VfxSprite => ({
  name: image,
  image,
  kind: 'burst',
  columns: 1,
  rows: 1,
  frames: 1,
  content: { x: 1, y: 1, width: 12, height: 12 },
});
afterEach(() => {
  clearChoreographyArt();
  vi.clearAllMocks();
});

describe('prepared combat artwork', () => {
  it('prepares transparent glow cells once for both native and GPU sampling', async () => {
    const pixels = new Uint8ClampedArray(16 * 16 * 4);
    pixels.set([0, 0, 0, 255, 128, 64, 0, 255]);
    const Data = vi.fn<new () => ImageData>();
    const imageData = new Data();
    Object.defineProperty(imageData, 'data', { value: pixels });
    const Context = vi.fn<new () => CanvasRenderingContext2D>();
    const ctx = new Context();
    ctx.drawImage = vi.fn();
    ctx.getImageData = vi.fn(() => imageData);
    ctx.putImageData = vi.fn();
    const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
    try {
      const glow: VfxSprite = { ...sprite('black-matted-glow.png'), blend: 'screen' };
      await ensureVfxSprite(glow);
      const sheet = choreographySheet(glow);
      expect(sheet?.cells).toHaveLength(1);
      expect([...pixels.slice(0, 8)]).toEqual([0, 0, 0, 0, 255, 128, 0, 128]);
      expect(ctx.putImageData).toHaveBeenCalledOnce();
      await ensureVfxSprite({ ...glow, name: 'cloned glow' });
      expect(ctx.putImageData).toHaveBeenCalledOnce();
      // Physical sprites retain their original artwork and require no matte conversion.
      const physical = sprite('physical.png');
      await ensureVfxSprite(physical);
      expect(choreographySheet(physical)?.cells).toBeUndefined();
      expect(ctx.putImageData).toHaveBeenCalledOnce();
    } finally {
      canvas.mockRestore();
    }
  });

  it('uses baked bounds without creating a pixel-reading canvas', async () => {
    const url = 'https://example.com/baked-sprite.png';
    const definition: VfxSprite = { ...sprite(url), content: undefined };
    registerBakedSpriteBounds(url, 16, 16, 1, 1, 1, { left: 9, right: 14, top: 10, bottom: 15 });
    const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('Unexpected pixel read');
    });
    try {
      await ensureVfxSprite(definition);
      expect(choreographySheet(definition)?.content).toEqual({ x: 1, y: 2, width: 15, height: 14 });
      expect(canvas).not.toHaveBeenCalled();
    } finally {
      canvas.mockRestore();
    }
  });

  it('retains runtime registration for unknown or dimension-mismatched images', async () => {
    const url = 'https://example.com/replaced-sprite.png';
    registerBakedSpriteBounds(url, 32, 32, 1, 1, 1, { left: 1, right: 30, top: 1, bottom: 30 });
    const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('Runtime registration fallback');
    });
    try {
      for (const image of [url, 'https://example.com/mod-sprite.png']) {
        await expect(ensureVfxSprite({ ...sprite(image), content: undefined })).rejects.toThrow(
          'Runtime registration fallback',
        );
      }
      expect(canvas).toHaveBeenCalledTimes(2);
    } finally {
      canvas.mockRestore();
    }
  });

  it('keeps shared artwork until its final combat owner releases it', async () => {
    const releaseFirst = retainCombatVfxResources();
    const releaseSecond = retainCombatVfxResources();
    const definition = sprite('scoped.png');
    await ensureVfxSprite(definition);
    releaseFirst();
    expect(choreographySheet(definition)).toBeDefined();
    releaseSecond();
    releaseSecond();
    expect(choreographySheet(definition)).toBeUndefined();
    await ensureVfxSprite(definition);
    expect(loadVfxImage).toHaveBeenCalledTimes(2);
  });

  it('cannot overwrite a new registration with an old combat load', async () => {
    let finishOld: ((image: HTMLImageElement) => void) | undefined;
    vi.mocked(loadVfxImage).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishOld = resolve;
        }),
    );
    const definition = sprite('pending-scope.png');
    const old = ensureVfxSprite(definition);
    clearChoreographyArt();
    await ensureVfxSprite(definition);
    const current = choreographySheet(definition);
    const image = document.createElement('img');
    image.width = image.height = 16;
    finishOld?.(image);
    await old;
    expect(choreographySheet(definition)).toBe(current);
  });

  it('reuses artwork between nearby encounters and releases it after the idle grace period', async () => {
    vi.useFakeTimers();
    try {
      const definition = sprite('nearby-encounters.png');
      const first = retainCombatVfxResources(30_000);
      await ensureVfxSprite(definition);
      const sheet = choreographySheet(definition);
      first();
      vi.advanceTimersByTime(20_000);
      const second = retainCombatVfxResources(30_000);
      await ensureVfxSprite(definition);
      expect(choreographySheet(definition)).toBe(sheet);
      expect(loadVfxImage).toHaveBeenCalledOnce();
      vi.advanceTimersByTime(20_000);
      expect(choreographySheet(definition)).toBe(sheet);
      second();
      vi.advanceTimersByTime(29_999);
      expect(choreographySheet(definition)).toBe(sheet);
      vi.advanceTimersByTime(1);
      expect(choreographySheet(definition)).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });
  it('reuses preprocessing for cloned stance and saved-buff definitions', async () => {
    const first = sprite('shared.png');
    const clone = { ...sprite('shared.png'), name: 'another data instance' };
    await Promise.all([ensureVfxSprite(first), ensureVfxSprite(clone)]);
    expect(loadVfxImage).toHaveBeenCalledOnce();
    expect(choreographySheet(first)).toBeDefined();
    expect(choreographySheet(clone)).toBe(choreographySheet(first));
  });

  it('keeps different crop and pivot configurations independent on the same source image', async () => {
    const first = sprite('different-config.png');
    const second = { ...sprite('different-config.png'), pivot: { x: 2, y: 4 } };
    await Promise.all([ensureVfxSprite(first), ensureVfxSprite(second)]);
    expect(choreographySheet(second)).not.toBe(choreographySheet(first));
    expect(choreographySheet(second)?.pivot).toEqual({ x: 2, y: 4 });
    const ground: VfxSprite = { ...sprite('different-config.png'), kind: 'ground' };
    await ensureVfxSprite(ground);
    expect(choreographySheet(ground)?.pivot.y).toBeCloseTo(12.8);
    expect(choreographySheet(first)?.pivot.y).toBe(8);
  });

  it('allows a failed shared load to be retried', async () => {
    vi.mocked(loadVfxImage).mockRejectedValueOnce(new Error('Not ready'));
    await expect(ensureVfxSprite(sprite('retry.png'))).rejects.toThrow('Not ready');
    const retry = sprite('retry.png');
    await ensureVfxSprite(retry);
    expect(choreographySheet(retry)).toBeDefined();
    expect(loadVfxImage).toHaveBeenCalledTimes(2);
  });
});
