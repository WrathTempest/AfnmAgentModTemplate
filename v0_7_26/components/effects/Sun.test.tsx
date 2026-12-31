// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Sun from './Sun';
import { VfxContext, type VfxQuality } from '../contexts/vfx/vfxContext';

const gradient = { addColorStop: vi.fn() } satisfies CanvasGradient;
const context = {
  filter: '',
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  createLinearGradient: vi.fn(() => gradient),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  closePath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
} satisfies Partial<CanvasRenderingContext2D>;
let originalContext: PropertyDescriptor | undefined;
const encode = vi.fn(() => 'data:image/png;base64,c3Vu');

beforeEach(() => {
  vi.clearAllMocks();
  originalContext = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext');
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => context,
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(encode);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (originalContext)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', originalContext);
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
      <Sun />
    </VfxContext.Provider>
  );
}

it('bakes the sun once and animates cached images without live blur filters', () => {
  const view = render(scene('high'));
  expect(encode).toHaveBeenCalledTimes(7);
  for (const canvas of encode.mock.contexts) {
    if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Expected a sprite canvas');
    expect(canvas.width).toBeLessThanOrEqual(775);
    expect(canvas.height).toBeLessThanOrEqual(775);
  }
  const images = view.container.querySelectorAll('img');
  expect(images).toHaveLength(7);
  expect(view.container.querySelector('canvas')).toBeNull();
  for (const image of images) {
    expect(image.src).toBe('data:image/png;base64,c3Vu');
    expect(getComputedStyle(image).filter).not.toContain('blur');
  }
  const beams = [...images].filter((image) => image.style.transformOrigin !== '');
  expect(beams).toHaveLength(5);
  for (const beam of beams) {
    expect(beam.style.transformOrigin).toBe('50% 9vw');
    expect(beam.style.top).toBe('-14vw');
    expect(beam.style.right).toBe('-14vw');
  }
  view.rerender(scene('high'));
  expect(encode).toHaveBeenCalledTimes(7);
  fireEvent.resize(window);
  expect(encode).toHaveBeenCalledTimes(14);
  view.unmount();
  fireEvent.resize(window);
  expect(encode).toHaveBeenCalledTimes(14);
});

it.each(['low', 'medium'] satisfies VfxQuality[])(
  'preserves five beams and the glow without the pulse on %s quality',
  (quality) => {
    const view = render(scene(quality));
    expect(view.container.querySelectorAll('img')).toHaveLength(6);
    expect(encode).toHaveBeenCalledTimes(6);
  },
);

it('creates no sprites or resize work while VFX is off', () => {
  const view = render(scene('off'));
  fireEvent.resize(window);
  expect(encode).not.toHaveBeenCalled();
  view.rerender(scene('high'));
  expect(encode).toHaveBeenCalledTimes(7);
  view.rerender(scene('off'));
  expect(view.container.children).toHaveLength(0);
  fireEvent.resize(window);
  expect(encode).toHaveBeenCalledTimes(7);
});
