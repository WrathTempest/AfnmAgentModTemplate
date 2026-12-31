// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Snow from './Snow';
import { VfxContext, type VfxQuality } from '../contexts/vfx/vfxContext';
import { createBlurredGradientSprite } from './effectSprites';

vi.mock('../../util/inlineKeyframeAnimation', () => ({
  inlineKeyframeAnimation: () => () => undefined,
}));

const context = {
  filter: '',
  fillStyle: '',
  scale: vi.fn(),
  translate: vi.fn(),
  createLinearGradient: () => ({ addColorStop: vi.fn() }),
  fillRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
} satisfies Partial<CanvasRenderingContext2D>;
const getContext = vi.fn(() => context);
const encode = vi.fn(() => 'data:image/png;base64,c25vdw==');
let originalContext: PropertyDescriptor | undefined;

beforeEach(() => {
  vi.clearAllMocks();
  originalContext = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext');
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: getContext,
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(encode);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (originalContext)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', originalContext);
});

function scene(Effect: typeof Snow, quality: VfxQuality) {
  return (
    <VfxContext.Provider
      value={{
        quality,
        setQuality: () => {},
        accessibilityMode: false,
        setAccessibilityMode: () => {},
      }}
    >
      <Effect />
    </VfxContext.Provider>
  );
}

it.each([Snow])(
  'bakes bounded images once, rebuilds on resize, and releases its listener',
  (Effect) => {
    const view = render(scene(Effect, 'high'));
    const count = encode.mock.calls.length;
    expect(count).toBeGreaterThan(0);
    expect(view.container.querySelectorAll('img')).toHaveLength(count);
    for (const canvas of encode.mock.contexts) {
      if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Expected a sprite canvas');
      expect(canvas.width).toBeLessThanOrEqual(512);
      expect(canvas.height).toBeLessThanOrEqual(512);
    }
    for (const element of view.container.querySelectorAll('*')) {
      expect(getComputedStyle(element).filter).not.toContain('blur');
    }
    view.rerender(scene(Effect, 'high'));
    expect(encode).toHaveBeenCalledTimes(count);
    fireEvent.resize(window);
    expect(encode.mock.calls.length).toBeGreaterThan(count);
    const resizedCount = encode.mock.calls.length;
    view.unmount();
    fireEvent.resize(window);
    expect(encode).toHaveBeenCalledTimes(resizedCount);
  },
);

it.each([Snow])('does no baking or resize work with VFX off', (Effect) => {
  const view = render(scene(Effect, 'off'));
  fireEvent.resize(window);
  expect(encode).not.toHaveBeenCalled();
  view.rerender(scene(Effect, 'high'));
  const count = encode.mock.calls.length;
  expect(count).toBeGreaterThan(0);
  view.rerender(scene(Effect, 'off'));
  fireEvent.resize(window);
  expect(view.container.children).toHaveLength(0);
  expect(encode).toHaveBeenCalledTimes(count);
});

it.each([
  { quality: 'low', flakes: 50, images: 1 },
  { quality: 'medium', flakes: 100, images: 5 },
  { quality: 'high', flakes: 200, images: 7 },
] satisfies { quality: VfxQuality; flakes: number; images: number }[])(
  'preserves snow particle and layer counts on $quality quality',
  ({ quality, flakes, images }) => {
    const view = render(scene(Snow, quality));
    expect(view.container.querySelectorAll('img')).toHaveLength(images);
    expect(view.container.children).toHaveLength(flakes + images);
  },
);

it('bounds texture memory at large resolutions while preserving blur padding and dimensions', () => {
  const sprite = createBlurredGradientSprite(7680, 200, 40, [
    { offset: 0, color: 'transparent' },
    { offset: 1, color: 'white' },
  ]);
  expect(sprite).toMatchObject({ width: 7920, height: 440, padding: 120 });
  expect(context.scale).toHaveBeenCalledWith(512 / 7920, 512 / 7920);
  expect(context.filter).toBe(`blur(${40 * (512 / 7920)}px)`);
});
