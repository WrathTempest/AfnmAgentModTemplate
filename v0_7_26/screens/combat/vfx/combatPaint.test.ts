import { afterEach, beforeEach, expect, it, vi } from 'vitest';

let next = 0;
let frames: Map<number, FrameRequestCallback>;
beforeEach(() => {
  vi.resetModules();
  frames = new Map();
  next = 0;
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn((callback: FrameRequestCallback) => {
      frames.set(++next, callback);
      return next;
    }),
  );
  vi.stubGlobal(
    'cancelAnimationFrame',
    vi.fn((handle: number) => frames.delete(handle)),
  );
});
afterEach(() => vi.unstubAllGlobals());

function tick(time: number) {
  const callbacks = [...frames.values()];
  frames.clear();
  callbacks.forEach((callback) => callback(time));
}

it('shares one native callback, retaining order and the same timestamp', async () => {
  const { requestCombatPaint } = await import('./combatPaint');
  const calls: [number, number][] = [];
  for (let index = 0; index < 20; index++) requestCombatPaint((time) => calls.push([index, time]));
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  tick(123);
  expect(calls).toEqual(Array.from({ length: 20 }, (_, index) => [index, 123]));
  expect(frames.size).toBe(0);
});

it('defers new work to the next frame and cancels layers during painting', async () => {
  const { requestCombatPaint, cancelCombatPaint } = await import('./combatPaint');
  const nextFrame = vi.fn();
  const cancelled = vi.fn();
  let other = 0;
  requestCombatPaint(() => {
    cancelCombatPaint(other);
    requestCombatPaint(nextFrame);
  });
  other = requestCombatPaint(cancelled);
  tick(100);
  expect(cancelled).not.toHaveBeenCalled();
  expect(nextFrame).not.toHaveBeenCalled();
  expect(frames.size).toBe(1);
  tick(116);
  expect(nextFrame).toHaveBeenCalledExactlyOnceWith(116);
  expect(frames.size).toBe(0);
});

it('cancels the native request after the last layer unmounts and wakes again', async () => {
  const { requestCombatPaint, cancelCombatPaint } = await import('./combatPaint');
  const a = requestCombatPaint(vi.fn());
  const b = requestCombatPaint(vi.fn());
  cancelCombatPaint(a);
  expect(frames.size).toBe(1);
  cancelCombatPaint(b);
  expect(frames.size).toBe(0);
  const callback = vi.fn();
  requestCombatPaint(callback);
  tick(200);
  expect(callback).toHaveBeenCalledExactlyOnceWith(200);
});

it('reports a failed layer without skipping the remaining layers', async () => {
  const { requestCombatPaint } = await import('./combatPaint');
  const report = vi.fn();
  vi.stubGlobal('reportError', report);
  const error = new Error('Layer failed');
  const callback = vi.fn();
  requestCombatPaint(() => {
    throw error;
  });
  requestCombatPaint(callback);
  tick(300);
  expect(report).toHaveBeenCalledExactlyOnceWith(error);
  expect(callback).toHaveBeenCalledExactlyOnceWith(300);
});
