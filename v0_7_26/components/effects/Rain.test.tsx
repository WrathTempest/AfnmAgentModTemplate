// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Rain from './Rain';
import { VfxContext, type VfxQuality } from '../contexts/vfx/vfxContext';
import { registerSharedGLEffect } from '../contexts/vfx/sharedGL';

vi.mock('../contexts/vfx/sharedGL', () => ({ registerSharedGLEffect: vi.fn(() => null) }));

const drawImage = vi.fn();
const gradient = { addColorStop: vi.fn() } satisfies CanvasGradient;
const context = {
  createLinearGradient: vi.fn(() => gradient),
  globalAlpha: 1,
  ellipse: vi.fn(),
  beginPath: vi.fn(),

  fill: vi.fn(),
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
  vi.mocked(registerSharedGLEffect).mockReturnValue(null);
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
      <Rain />
    </VfxContext.Provider>
  );
}

it.each([
  ['low', 25],
  ['medium', 50],
  ['high', 80],
] satisfies [VfxQuality, number][])(
  'draws the same %s rain count and stops on close',
  (quality, count) => {
    const view = render(scene(quality));
    expect(view.container.querySelectorAll('canvas')).toHaveLength(1);
    expect(context.ellipse).toHaveBeenCalledOnce();
    frame();
    expect(drawImage).toHaveBeenCalledTimes(count);
    expect(context.setTransform).toHaveBeenCalledOnce();
    expect(context.globalAlpha).toBe(0.5);
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, 'rgba(13, 65, 148, 0)');
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, 'rgba(66, 134, 199, 1)');
    for (const draw of drawImage.mock.calls) expect(draw.slice(-2)).toEqual([5, 50]);
    expect(context.ellipse).toHaveBeenCalledWith(10, 100, 10, 100, 0, 0, Math.PI * 2);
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
  expect(drawImage).toHaveBeenCalledTimes(80);
  expect(callbacks.size).toBe(1);
  view.rerender(scene('off'));
  expect(view.container.children).toHaveLength(0);
  expect(callbacks.size).toBe(0);
  fireEvent.resize(window);
  frame();
  expect(drawImage).toHaveBeenCalledTimes(80);
});

it('creates no rendering work when effects are off', () => {
  render(scene('off'));
  fireEvent.resize(window);
  frame();
  expect(drawImage).not.toHaveBeenCalled();
  expect(context.ellipse).not.toHaveBeenCalled();
});

it('uses a single shared GPU registration with no particle DOM or per-drop frame callbacks', () => {
  const dispose = vi.fn();
  vi.mocked(registerSharedGLEffect).mockReturnValue({ dispose, invalidate: vi.fn(), state: null });
  const view = render(scene('high'));
  expect(view.container.children).toHaveLength(1);
  expect(registerSharedGLEffect).toHaveBeenCalledOnce();
  expect(drawImage).not.toHaveBeenCalled();
  expect(callbacks.size).toBe(0);
  fireEvent.resize(window);
  expect(dispose).toHaveBeenCalledOnce();
  expect(registerSharedGLEffect).toHaveBeenCalledTimes(2);
  view.rerender(scene('off'));
  expect(dispose).toHaveBeenCalledTimes(2);
  expect(callbacks.size).toBe(0);
});

it('keeps rain moving with the canvas fallback if the shared GPU context is lost', () => {
  const dispose = vi.fn();
  vi.mocked(registerSharedGLEffect).mockReturnValue({ dispose, invalidate: vi.fn(), state: null });
  const view = render(scene('high'));
  const effect = vi.mocked(registerSharedGLEffect).mock.calls[0][1];
  act(() => effect.onLost?.());
  expect(dispose).toHaveBeenCalledOnce();
  frame();
  expect(drawImage).toHaveBeenCalledTimes(80);
  view.unmount();
  expect(callbacks.size).toBe(0);
});
