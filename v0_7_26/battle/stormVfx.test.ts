// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

function fixture() {
  const canvas = document.createElement('canvas');
  const surface = document.createElement('canvas');
  const transform = { a: 2, b: 0, c: 0, d: 2, e: 1000, f: 500 };
  const target = {
    getTransform: () => transform,
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
  };
  // The battlefield context intentionally has no path or blur operations.
  // Every stroke and facet must be drawn on the small local surface.
  const context = () => ({
    getTransform: () => ({ ...transform }),
    drawImage: vi.fn(),
    globalAlpha: 1,
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    clip: vi.fn(),
    rect: vi.fn(),
    fillRect: vi.fn(),
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
  });
  const layer = context();
  const sourceLayers = [context(), context()];
  const sources = sourceLayers.map((source) => {
    const canvas = document.createElement('canvas');
    Object.defineProperty(canvas, 'getContext', { value: () => source });
    return canvas;
  });
  Object.defineProperty(canvas, 'getContext', { value: () => target });
  Object.defineProperty(surface, 'getContext', { value: () => layer });
  const create = vi
    .fn()
    .mockReturnValueOnce(surface)
    .mockReturnValueOnce(sources[0])
    .mockReturnValue(sources[1]);
  vi.stubGlobal('document', { createElement: create });
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Missing test context');
  return { ctx, surface, transform, target, layer, create, sourceLayers };
}

describe('Cloud mantle rendering', () => {
  it.each([false, true])(
    'keeps animated glow off the battlefield surface, frost=%s',
    async (frost) => {
      const { BattleStormMantles } = await import('./stormVfx');
      const { ctx, surface, transform, target, layer, create, sourceLayers } = fixture();
      const mantles = new BattleStormMantles();
      const entries = [{ seed: 42, stacks: 15, charge: 10, frost }];
      mantles.prepare(ctx, entries, 1);
      mantles.draw(ctx, 42, false);
      mantles.draw(ctx, 42, true);
      expect(create).toHaveBeenCalledTimes(2);
      expect(surface.width).toBe(384);
      expect(surface.height).toBe(240);
      expect(layer.clearRect).toHaveBeenCalledOnce();
      expect(target.drawImage).toHaveBeenLastCalledWith(
        surface,
        192,
        0,
        192,
        240,
        -48,
        -96,
        96,
        120,
      );
      expect(target.restore).toHaveBeenCalledTimes(2);

      transform.a = -3;
      transform.d = 3;
      mantles.prepare(ctx, entries, 3);
      mantles.draw(ctx, 42, true);
      expect(create).toHaveBeenCalledTimes(2);
      expect(surface.width).toBe(576);
      expect(surface.height).toBe(360);
      const drawing = frost ? layer : sourceLayers[0];
      expect(drawing.setTransform).toHaveBeenLastCalledWith(3, 0, 0, 3, 432, 288);
    },
  );

  it('prepares all front and back layers before copying any of them to the battlefield', async () => {
    const { BattleStormMantles } = await import('./stormVfx');
    const { ctx, surface, target, layer, create, sourceLayers } = fixture();
    const mantles = new BattleStormMantles();
    mantles.prepare(
      ctx,
      [
        { seed: 1, stacks: 10, charge: 5, frost: false },
        { seed: 2, stacks: 15, charge: 10, frost: true },
      ],
      1,
    );
    expect(create).toHaveBeenCalledTimes(3);
    expect(surface.width).toBe(384);
    expect(surface.height).toBe(480);
    expect(layer.clearRect).toHaveBeenCalledOnce();
    expect(layer.rect.mock.calls.length + sourceLayers[1].rect.mock.calls.length).toBe(4);
    // One composite supplies all storm shadows, another supplies all frost shadows.
    expect(layer.drawImage).toHaveBeenCalledTimes(2);
    expect(target.drawImage).not.toHaveBeenCalled();
    layer.stroke.mockClear();
    layer.fill.mockClear();
    for (const seed of [1, 2]) for (const front of [false, true]) mantles.draw(ctx, seed, front);
    expect(target.drawImage).toHaveBeenCalledTimes(4);
    expect(target.drawImage).toHaveBeenLastCalledWith(
      surface,
      192,
      240,
      192,
      240,
      -48,
      -96,
      96,
      120,
    );
    expect(layer.stroke).not.toHaveBeenCalled();
    expect(layer.fill).not.toHaveBeenCalled();
    expect(layer.clearRect).toHaveBeenCalledOnce();
    mantles.prepare(ctx, [], 2);
    mantles.draw(ctx, 1, false);
    expect(target.drawImage).toHaveBeenCalledTimes(4);
  });
});
