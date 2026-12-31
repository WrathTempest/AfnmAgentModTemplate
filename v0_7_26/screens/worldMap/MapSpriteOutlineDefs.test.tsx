// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MapSpriteOutlineDefs } from './MapSpriteOutlineDefs';

interface OutlineState {
  transform: number[];
}
const state = vi.hoisted(() => ({
  zoom: 0.3,
  notify: (_zoom: number) => {},
  unsubscribed: vi.fn(),
}));
vi.mock('reactflow', () => {
  const store = {
    getState: (): OutlineState => ({ transform: [0, 0, state.zoom] }),
    subscribe: (listener: (next: OutlineState, previous: OutlineState) => void) => {
      state.notify = (zoom: number) => {
        const previous = store.getState();
        state.zoom = zoom;
        listener(store.getState(), previous);
      };
      return () => {
        state.notify = () => {};
        state.unsubscribed();
      };
    },
  };
  return { useStoreApi: () => store };
});

beforeEach(() => {
  vi.useFakeTimers();
  state.zoom = 0.3;
  state.unsubscribed.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('updates the SVG at meaningful scale changes, settles exactly, and unsubscribes when closed', () => {
  const view = render(<MapSpriteOutlineDefs />);
  const morphology = view.container.querySelector('feMorphology');
  if (!morphology) throw new Error('Missing sprite outline');
  const radius = () => Number(morphology.getAttribute('radius'));
  const filter = view.container.querySelector('filter');
  if (!filter) throw new Error('Missing sprite filter');
  const expectUnclippedOutline = () => {
    const padding = -Number.parseFloat(filter.getAttribute('x') ?? '0');
    // 1% of the sprite width is one local pixel for the smallest (100px) sprite.
    expect(padding).toBeGreaterThan(radius());
    expect(Number.parseFloat(filter.getAttribute('width') ?? '0')).toBe(100 + padding * 2);
    expect(padding).toBeLessThan(50);
  };
  expect(radius()).toBeCloseTo(1 / 0.3);
  expectUnclippedOutline();
  act(() => {
    state.notify(0.305);
  });
  expect(radius()).toBeCloseTo(1 / 0.3);
  act(() => {
    vi.advanceTimersByTime(150);
  });
  expect(radius()).toBeCloseTo(1 / 0.305);
  act(() => {
    state.notify(0.1);
  });
  expect(radius()).toBe(10);
  expectUnclippedOutline();
  act(() => {
    state.notify(0.101);
  });
  expect(vi.getTimerCount()).toBe(1);
  view.unmount();
  expect(state.unsubscribed).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});
