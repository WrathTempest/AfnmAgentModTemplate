// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { SharedGLRegistration } from '../../../components/contexts/vfx/sharedGL';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { BreakthroughEffects } from './BreakthroughEffects';

const register = vi.hoisted(() => vi.fn());
vi.mock('../../../components/contexts/vfx/sharedGL', () => ({
  registerSharedGLEffectAsync: register,
}));
vi.mock('../../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('prepares the shader before activation and retains it until cultivation unmounts', async () => {
  const dispose = vi.fn();
  register.mockResolvedValue({ dispose });
  const view = render(
    <BreakthroughEffects active={false} major accessibilityMode={false} mask="body.png" />,
  );
  await act(async () => {});
  expect(register).toHaveBeenCalledOnce();
  expect(register).toHaveBeenCalledWith(
    expect.objectContaining({ width: 1, height: 1 }),
    expect.objectContaining({ key: 'cultivation-breakthrough', trackVisibility: false }),
    expect.any(AbortSignal),
  );
  expect(view.container.querySelector('canvas')).toBeNull();
  expect(dispose).not.toHaveBeenCalled();
  view.unmount();
  expect(dispose).toHaveBeenCalledOnce();
});

it('disposes a preload that completes after unmount', async () => {
  let complete: (value: SharedGLRegistration<null>) => void = () => {};
  register.mockReturnValue(
    new Promise<SharedGLRegistration<null>>((resolve) => {
      complete = resolve;
    }),
  );
  const view = render(
    <BreakthroughEffects active={false} major accessibilityMode={false} mask="body.png" />,
  );
  view.unmount();
  const dispose = vi.fn();
  await act(async () => complete({ dispose, invalidate: () => {}, state: null }));
  expect(dispose).toHaveBeenCalledOnce();
});

it('does not prepare shaders when effects are disabled', () => {
  render(<BreakthroughEffects active={false} major accessibilityMode mask="body.png" />);
  render(
    <VfxContext.Provider
      value={{
        quality: 'off',
        accessibilityMode: false,
        setQuality: () => {},
        setAccessibilityMode: () => {},
      }}
    >
      <BreakthroughEffects active={false} major accessibilityMode={false} mask="body.png" />
    </VfxContext.Provider>,
  );
  expect(register).not.toHaveBeenCalled();
});

it('keeps the backing store stable during the impact scale but responds to layout resizing', async () => {
  const observers: (() => void)[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        observers.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('devicePixelRatio', 1);
  let layoutSize = 800;
  let scale = 1;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(0, 0, layoutSize * scale, layoutSize * scale),
  );
  const surface = document.createElement('div');
  Object.defineProperties(surface, {
    clientWidth: { get: () => layoutSize },
    clientHeight: { get: () => layoutSize },
  });
  register.mockResolvedValue(null);
  const view = render(
    <BreakthroughEffects
      active
      major
      accessibilityMode={false}
      mask="body.png"
      surfaceRef={{ current: surface }}
    />,
  );
  await act(async () => {});
  const canvas = view.container.querySelector('canvas');
  expect(canvas?.width).toBe(800);
  for (const impactScale of [1.02, 1.045, 1.015, 0.99, 1]) {
    scale = impactScale;
    act(() => observers.forEach((resize) => resize()));
    expect(canvas?.width).toBe(800);
    expect(canvas?.height).toBe(800);
    expect(Number.parseFloat(canvas?.style.width ?? '')).toBeCloseTo(800 * scale, 2);
  }
  layoutSize = 900;
  act(() => observers.forEach((resize) => resize()));
  expect(canvas?.width).toBe(900);
  expect(canvas?.height).toBe(900);
});
