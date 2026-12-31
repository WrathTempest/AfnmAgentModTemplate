// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BattleBarArtwork, barrierBarColours } from './barStyle';

function fixture() {
  const targetCanvas = document.createElement('canvas');
  const layerCanvas = document.createElement('canvas');
  const transform = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const context = () => ({
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    setTransform: vi.fn(),
    getTransform: vi.fn(() => ({ ...transform })),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  });
  const target = context();
  const layer = context();
  Object.defineProperty(targetCanvas, 'getContext', { value: () => target });
  Object.defineProperty(layerCanvas, 'getContext', { value: () => layer });
  const create = vi.fn(() => layerCanvas);
  vi.stubGlobal('document', { createElement: create });
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) throw new Error('Missing test context');
  const fill = {
    x: 20,
    y: 30,
    width: 56,
    height: 5,
    ratio: 0.5,
    colours: barrierBarColours,
    time: 1,
    seed: 1,
  };
  return {
    artwork: new BattleBarArtwork(),
    ctx,
    fill,
    target,
    layer,
    layerCanvas,
    create,
    transform,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('battle bar artwork', () => {
  it('reuses the complete fill only after its values have settled', () => {
    const { artwork, ctx, fill, target, layer, create } = fixture();
    artwork.draw(ctx, fill);
    expect(create).not.toHaveBeenCalled();
    artwork.draw(ctx, fill);
    artwork.draw(ctx, { ...fill, time: 2 });
    expect(create).toHaveBeenCalledTimes(1);
    expect(target.createLinearGradient).toHaveBeenCalledTimes(1);
    expect(layer.createLinearGradient).toHaveBeenCalledTimes(1);
    expect(target.drawImage).toHaveBeenCalledTimes(2);
  });

  it('keeps changing fills native and reuses its surface after settling again', () => {
    const { artwork, ctx, fill, target, layer, create } = fixture();
    for (const ratio of [0.5, 0.6, 0.7]) artwork.draw(ctx, { ...fill, ratio });
    expect(create).not.toHaveBeenCalled();
    artwork.draw(ctx, { ...fill, ratio: 0.7 });
    artwork.draw(ctx, { ...fill, ratio: 0.8 });
    artwork.draw(ctx, { ...fill, ratio: 0.8 });
    expect(target.createLinearGradient).toHaveBeenCalledTimes(4);
    expect(layer.createLinearGradient).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('copies at integer device pixels and rebuilds for subpixel movement or zoom', () => {
    const { artwork, ctx, fill, target, layer, layerCanvas, transform, create } = fixture();
    artwork.draw(ctx, fill);
    artwork.draw(ctx, fill);
    artwork.draw(ctx, { ...fill, x: fill.x + 10 });
    expect(target.drawImage).toHaveBeenLastCalledWith(layerCanvas, 29, 29);
    expect(layer.createLinearGradient).toHaveBeenCalledTimes(1);
    transform.e += 0.25;
    artwork.draw(ctx, fill);
    artwork.draw(ctx, fill);
    transform.a = transform.d = 2;
    artwork.draw(ctx, fill);
    artwork.draw(ctx, fill);
    expect(layer.createLinearGradient).toHaveBeenCalledTimes(3);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('paints trails and translucent or rotated bars natively', () => {
    const { artwork, ctx, fill, target, transform, create } = fixture();
    artwork.draw(ctx, { ...fill, afterimage: true });
    target.globalAlpha = 0.5;
    artwork.draw(ctx, fill);
    target.globalAlpha = 1;
    artwork.draw(ctx, fill, true);
    transform.b = 1;
    artwork.draw(ctx, fill);
    expect(target.createLinearGradient).toHaveBeenCalledTimes(4);
    expect(create).not.toHaveBeenCalled();
  });

  it('bounds retained fills as new units and barrier tiers appear', () => {
    const { artwork, ctx, fill, create } = fixture();
    for (let seed = 0; seed <= 256; seed++) artwork.draw(ctx, { ...fill, seed });
    artwork.draw(ctx, { ...fill, seed: 0 });
    expect(create).not.toHaveBeenCalled();
    artwork.draw(ctx, { ...fill, seed: 0 });
    expect(create).toHaveBeenCalledTimes(1);
  });
});
