import { afterEach, expect, it, vi } from 'vitest';
import { createMapSettleTimer } from './mapSettleTimer';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('settles 150ms after held input ends without replacing a native timer every frame', () => {
  vi.useFakeTimers();
  const schedule = vi.spyOn(globalThis, 'setTimeout');
  const cancel = vi.spyOn(globalThis, 'clearTimeout');
  const onSettle = vi.fn();
  const timer = createMapSettleTimer(150, onSettle);
  for (let frame = 0; frame < 360; frame++) {
    timer.schedule();
    vi.advanceTimersByTime(16);
    expect(onSettle).not.toHaveBeenCalled();
  }
  expect(schedule.mock.calls.length).toBeLessThan(50);
  expect(cancel).not.toHaveBeenCalled();
  vi.advanceTimersByTime(133);
  expect(onSettle).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(onSettle).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
  timer.schedule();
  timer.cancel();
  vi.advanceTimersByTime(200);
  expect(onSettle).toHaveBeenCalledOnce();
});
