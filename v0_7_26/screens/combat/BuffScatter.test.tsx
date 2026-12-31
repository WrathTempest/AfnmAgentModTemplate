// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoBuffScatter } from './BuffScatter';
import { useAnimationQueueEffect } from './useAnimationQueue';
import type { RenderBounds } from './RenderBounds';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

vi.mock('./useAnimationQueue', () => ({ useAnimationQueueEffect: vi.fn(() => []) }));
vi.mock('./MultiElementAttackComponent', () => ({
  MultiElementAttackComponent: vi.fn(() => null),
}));
vi.mock('./vfx/vfxImages', () => ({
  loadVfxImage: async () => Object.assign(new Image(), { width: 32, height: 32 }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, 'timeline');
});

it('stops empty layers, wakes on new stacks and shares one bounds read per frame', async () => {
  const context = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    clip: vi.fn(),
    drawImage: vi.fn(),
    restore: vi.fn(),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => context,
  });
  let time = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => time);
  const callbacks = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callbacks.set(++id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (handle: number) => callbacks.delete(handle));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const frame = (now: number) =>
    act(() => {
      time = now;
      const pending = [...callbacks.values()];
      callbacks.clear();
      pending.forEach((callback) => callback(time));
    });
  const enemyBounds = { current: {} satisfies RenderBounds };
  const view = (stacks: number) => (
    <MemoBuffScatter
      stacks={stacks}
      name="Petals"
      image="petal.png"
      enemyBounds={enemyBounds}
      needsFlip={false}
    />
  );
  const { container, rerender, unmount } = render(view(1));
  await act(async () => {
    await Promise.resolve();
  });
  frame(1000);
  expect(context.drawImage).toHaveBeenCalledTimes(1);
  rerender(view(0));
  frame(1250);
  expect(callbacks.size).toBe(0);
  expect(container.querySelector('canvas')?.width).toBe(1);
  rerender(view(2));
  expect(callbacks.size).toBe(1);
  frame(1500);
  expect(context.drawImage).toHaveBeenCalledTimes(3);
  const bounds = vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect');
  Object.defineProperty(document, 'timeline', { configurable: true, value: { currentTime: time } });
  for (const [props] of vi.mocked(MultiElementAttackComponent).mock.calls.slice(-2)) {
    if (typeof props.source !== 'function') throw new Error('Expected a lazy scatter source');
    props.source();
  }
  expect(bounds).toHaveBeenCalledTimes(1);
  unmount();
  expect(callbacks.size).toBe(0);
});

it('retains one scatter layer and existing emitters when stacks or art change', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const enemyBounds = { current: {} satisfies RenderBounds };
  const view = (stacks: number, image = 'petal.png') => (
    <MemoBuffScatter
      stacks={stacks}
      name="Petals"
      image={image}
      enemyBounds={enemyBounds}
      needsFlip={false}
    />
  );
  const { rerender, container } = render(view(3));
  const canvas = container.querySelector('canvas');
  expect(canvas).not.toBeNull();
  expect(container.querySelectorAll('img')).toHaveLength(0);
  expect(useAnimationQueueEffect).toHaveBeenCalledTimes(3);
  expect(
    vi.mocked(MultiElementAttackComponent).mock.calls.map(([props]) => props.emitterId),
  ).toEqual(['0', '1', '2']);
  rerender(view(4));
  expect(useAnimationQueueEffect).toHaveBeenCalledTimes(7);
  expect(
    vi
      .mocked(MultiElementAttackComponent)
      .mock.calls.slice(-4)
      .map(([props]) => props.audioGain),
  ).toEqual([0.5, 0.5, 0.5, 0.5]);
  expect(container.querySelectorAll('canvas')).toHaveLength(1);
  expect(container.querySelector('canvas')).toBe(canvas);
  rerender(view(4, 'other-petal.png'));
  expect(useAnimationQueueEffect).toHaveBeenCalledTimes(7);
  expect(container.querySelector('canvas')).toBe(canvas);
});
