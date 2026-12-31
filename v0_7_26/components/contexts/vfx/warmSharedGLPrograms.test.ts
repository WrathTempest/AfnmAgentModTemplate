// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { warmSharedGLPrograms } from './warmSharedGLPrograms';
import type { SharedGLProgram } from './sharedGL';

const prepare = vi.hoisted(() =>
  vi.fn((_program: SharedGLProgram, _signal: AbortSignal) => Promise.resolve(true)),
);
const enabled = vi.hoisted(() => vi.fn(() => true));
vi.mock('./sharedGL', () => ({ prepareSharedGLProgram: prepare }));
vi.mock('./webglGate', () => ({ isWebGLEnabled: enabled }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  prepare.mockResolvedValue(true);
  enabled.mockReturnValue(true);
  vi.stubGlobal('requestIdleCallback', undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('yields between programs and warms the exact descriptors used by effects', async () => {
  const pending = warmSharedGLPrograms(new AbortController().signal);
  expect(prepare).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(50);
  expect(prepare).toHaveBeenCalledOnce();
  await vi.runAllTimersAsync();
  await pending;
  expect(prepare.mock.calls.map(([program]) => program)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ key: 'buttonShine' }),
      expect.objectContaining({ key: 'buttonShineText' }),
      expect.objectContaining({ key: 'lootBurst' }),
      expect.objectContaining({ key: 'cultivation-breakthrough' }),
    ]),
  );
  expect(prepare).toHaveBeenCalledTimes(7);
});

it('cancels idle work before creating any GL resources', async () => {
  const controller = new AbortController();
  const pending = warmSharedGLPrograms(controller.signal);
  controller.abort();
  await pending;
  expect(prepare).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('does no warmup when WebGL is disabled', async () => {
  enabled.mockReturnValue(false);
  const pending = warmSharedGLPrograms(new AbortController().signal);
  await vi.runAllTimersAsync();
  await pending;
  expect(prepare).not.toHaveBeenCalled();
});

it('stops after a context or shader preparation failure', async () => {
  prepare.mockResolvedValue(false);
  const pending = warmSharedGLPrograms(new AbortController().signal);
  await vi.runAllTimersAsync();
  await pending;
  expect(prepare).toHaveBeenCalledOnce();
});

it('uses and cancels native idle callbacks when available', async () => {
  const idle = vi.fn(() => 42);
  const cancel = vi.fn();
  vi.stubGlobal('requestIdleCallback', idle);
  vi.stubGlobal('cancelIdleCallback', cancel);
  const controller = new AbortController();
  const pending = warmSharedGLPrograms(controller.signal);
  expect(idle).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
  controller.abort();
  await pending;
  expect(cancel).toHaveBeenCalledExactlyOnceWith(42);
  expect(prepare).not.toHaveBeenCalled();
});
