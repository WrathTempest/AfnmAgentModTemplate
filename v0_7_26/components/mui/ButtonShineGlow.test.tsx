// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ButtonShineGlow } from './ButtonShineGlow';

const renderer = vi.hoisted(() => ({
  register: vi.fn(),
  update: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock('./buttonShineRenderer', () => ({
  registerButtonShine: renderer.register,
  hexToVividRgb: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('matches the CSS radius at different button heights and pixel densities', () => {
  let height = 44;
  let resize: (() => void) | undefined;
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => height);
  vi.stubGlobal('devicePixelRatio', 2);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        resize = () => callback([], this);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  renderer.register.mockReturnValue({ update: renderer.update, dispose: renderer.dispose });

  const { rerender } = render(
    <button style={{ borderTopLeftRadius: '4px' }}>
      <ButtonShineGlow />
    </button>,
  );
  expect(renderer.register).toHaveBeenLastCalledWith(
    expect.any(HTMLCanvasElement),
    472,
    160,
    [200 / 80, 44 / 80],
    [1, 0.82, 0.35],
    'rect',
    8 / 80,
  );

  height = 84;
  rerender(
    <button style={{ borderTopLeftRadius: '12px' }}>
      <ButtonShineGlow />
    </button>,
  );
  act(() => resize?.());
  expect(renderer.update).toHaveBeenLastCalledWith(
    472,
    240,
    [200 / 120, 84 / 120],
    [1, 0.82, 0.35],
    'rect',
    24 / 120,
  );
});
