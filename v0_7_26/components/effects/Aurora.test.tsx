// @vitest-environment jsdom
import React from 'react';
import Prando from 'prando';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Aurora from './Aurora';
import { createAuroraLayers, sampleAuroraTrack } from './auroraRenderer';
import { VfxContext, type VfxQuality } from '../contexts/vfx/vfxContext';

const gradient = { addColorStop: vi.fn() } satisfies CanvasGradient;
const context = {
  filter: '',
  fillStyle: '',
  globalAlpha: 1,
  scale: vi.fn(),
  translate: vi.fn(),
  transform: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  resetTransform: vi.fn(),
  setTransform: vi.fn(),
  clearRect: vi.fn(),
  drawImage: vi.fn(),
  fillRect: vi.fn(),
  createLinearGradient: () => gradient,
  createRadialGradient: () => gradient,
} satisfies Partial<CanvasRenderingContext2D>;
const getContext = vi.fn(() => context);
const callbacks = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
let originalContext: PropertyDescriptor | undefined;
let originalWidth: number;
let originalHeight: number;

beforeEach(() => {
  vi.clearAllMocks();
  callbacks.clear();
  originalWidth = window.innerWidth;
  originalHeight = window.innerHeight;
  originalContext = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext');
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: getContext,
  });
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    callbacks.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    callbacks.delete(id);
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (originalContext)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', originalContext);
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalWidth });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalHeight });
});

function scene(quality: VfxQuality) {
  return (
    <VfxContext.Provider
      value={{
        quality,
        setQuality: () => {},
        accessibilityMode: false,
        setAccessibilityMode: () => {},
      }}
    >
      <Aurora />
    </VfxContext.Provider>
  );
}

function frame() {
  const pending = [...callbacks.values()];
  callbacks.clear();
  act(() => {
    for (const callback of pending) callback(performance.now() + 1000);
  });
}

it('blends cached textures into one reduced-resolution canvas without rebaking each frame', () => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1920 });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1200 });
  const view = render(scene('high'));
  const canvas = view.container.querySelector('canvas');
  expect(canvas?.width).toBe(640);
  expect(canvas?.height).toBe(400);
  expect(view.container.children).toHaveLength(1);
  expect(view.container.querySelector('img')).toBeNull();
  const baked = getContext.mock.calls.length;
  frame();
  expect(context.setTransform).toHaveBeenCalledWith(1 / 3, 0, 0, 1 / 3, 0, 0);
  expect(context.drawImage).toHaveBeenCalledTimes(baked - 1);
  frame();
  expect(getContext).toHaveBeenCalledTimes(baked);
  view.rerender(scene('high'));
  expect(getContext).toHaveBeenCalledTimes(baked);
  view.unmount();
  fireEvent.resize(window);
  expect(getContext).toHaveBeenCalledTimes(baked);
  expect(callbacks.size).toBe(0);
});

it('bounds the output resolution independently of viewport size and device pixel ratio', () => {
  const view = render(scene('low'));
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 7680 });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 4320 });
  fireEvent.resize(window);
  const canvas = view.container.querySelector('canvas');
  expect(canvas?.width).toBe(768);
  expect(canvas?.height).toBe(432);
});

it('cancels drawing while off and restarts when enabled again', () => {
  const view = render(scene('off'));
  fireEvent.resize(window);
  expect(getContext).not.toHaveBeenCalled();
  expect(callbacks.size).toBe(0);
  view.rerender(scene('high'));
  expect(callbacks.size).toBe(1);
  view.rerender(scene('off'));
  const count = getContext.mock.calls.length;
  fireEvent.resize(window);
  expect(callbacks.size).toBe(0);
  expect(getContext).toHaveBeenCalledTimes(count);
  expect(view.container.children).toHaveLength(0);
  view.rerender(scene('low'));
  expect(callbacks.size).toBe(1);
});

it.each([
  { quality: 'low', count: 3 },
  { quality: 'medium', count: 5 },
  { quality: 'high', count: 8 },
] satisfies { quality: VfxQuality; count: number }[])(
  'preserves $count curtains and their top-centre pivots on $quality quality',
  ({ quality, count }) => {
    const layers = createAuroraLayers(quality, 1920, 1200, new Prando('test'));
    const curtains = layers.filter((layer) => layer.skews.length === 5);
    expect(curtains).toHaveLength(count);
    for (const layer of curtains) {
      expect(layer.originX).toBe(940);
      expect(layer.originY).toBeCloseTo(layer.y + layer.texture.padding);
    }
    for (const layer of layers) {
      expect(layer.texture.canvas.width).toBeLessThanOrEqual(512);
      expect(layer.texture.canvas.height).toBeLessThanOrEqual(512);
    }
  },
);

it('matches CSS easing, negative delays, keyframe endpoints, and alternate iterations', () => {
  expect(sampleAuroraTrack(0, 10, 0, [0, 1])).toBe(0);
  expect(sampleAuroraTrack(5, 10, 0, [0, 1])).toBeCloseTo(0.5);
  expect(sampleAuroraTrack(10, 10, 0, [0, 1])).toBe(1);
  expect(sampleAuroraTrack(15, 10, 0, [0, 1])).toBeCloseTo(0.5);
  expect(sampleAuroraTrack(20, 10, 0, [0, 1])).toBe(0);
  expect(sampleAuroraTrack(2.5, 10, 0, [0, 1])).toBeCloseTo(0.12916193);
  expect(sampleAuroraTrack(0, 10, 17.5, [0, 1])).toBeCloseTo(0.12916193);
  expect(sampleAuroraTrack(5, 10, 0, [0.4, 0.7, 0.5])).toBe(0.7);
  expect(sampleAuroraTrack(100000, 10, 17, [0.4])).toBe(0.4);
});
