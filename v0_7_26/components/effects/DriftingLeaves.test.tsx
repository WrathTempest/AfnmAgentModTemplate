// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DriftingLeaves from './DriftingLeaves';
import { VfxContext, type VfxQuality } from '../contexts/vfx/vfxContext';

const drawImage = vi.fn();
const context = {
  scale: vi.fn(),
  beginPath: vi.fn(),
  roundRect: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  resetTransform: vi.fn(),
  clearRect: vi.fn(),
  setTransform: vi.fn(),
  drawImage,
} satisfies Partial<CanvasRenderingContext2D>;
const callbacks = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
let originalContext: PropertyDescriptor | undefined;

beforeEach(() => {
  vi.clearAllMocks();
  callbacks.clear();
  originalContext = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext');
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => context,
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
});

function frame() {
  const pending = [...callbacks.values()];
  callbacks.clear();
  for (const callback of pending) callback(performance.now() + 1000);
}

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
      <DriftingLeaves />
    </VfxContext.Provider>
  );
}

it.each([
  ['low', 8],
  ['medium', 12],
  ['high', 15],
] satisfies [VfxQuality, number][])(
  'draws the same %s leaf count and stops on close',
  (quality, count) => {
    const view = render(scene(quality));
    expect(view.container.querySelectorAll('canvas')).toHaveLength(1);
    expect(context.roundRect).toHaveBeenCalledOnce();
    frame();
    expect(drawImage).toHaveBeenCalledTimes(count);
    expect(context.setTransform).toHaveBeenCalledTimes(count);
    view.unmount();
    expect(callbacks.size).toBe(0);
  },
);

it('resizes the drawing surface and stops rendering when effects are turned off', () => {
  const view = render(scene('high'));
  const canvas = view.container.querySelector('canvas');
  expect(canvas?.width).toBe(Math.ceil(innerWidth * devicePixelRatio));
  fireEvent.resize(window);
  frame();
  expect(drawImage).toHaveBeenCalledTimes(15);
  expect(callbacks.size).toBe(1);
  view.rerender(scene('off'));
  expect(view.container.children).toHaveLength(0);
  expect(callbacks.size).toBe(0);
  fireEvent.resize(window);
  frame();
  expect(drawImage).toHaveBeenCalledTimes(15);
});

it('creates no rendering work when effects are off', () => {
  render(scene('off'));
  fireEvent.resize(window);
  frame();
  expect(drawImage).not.toHaveBeenCalled();
  expect(context.roundRect).not.toHaveBeenCalled();
});
