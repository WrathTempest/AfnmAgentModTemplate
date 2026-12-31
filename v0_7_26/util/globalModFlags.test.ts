import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getGlobalModFlags,
  setGlobalModFlag,
  setAllGlobalModFlags,
  subscribeToGlobalModFlags,
} from './globalModFlags';

// Reset module state before each test
beforeEach(() => {
  setAllGlobalModFlags({});
});

// ---------------------------------------------------------------------------
// getGlobalModFlags
// ---------------------------------------------------------------------------

describe('getGlobalModFlags', () => {
  it('returns empty object after reset', () => {
    expect(getGlobalModFlags()).toEqual({});
  });

  it('reflects flags set via setGlobalModFlag', () => {
    setGlobalModFlag('someFlag', 42);
    expect(getGlobalModFlags()).toEqual({ someFlag: 42 });
  });
});

// ---------------------------------------------------------------------------
// setGlobalModFlag
// ---------------------------------------------------------------------------

describe('setGlobalModFlag', () => {
  it('adds a new flag', () => {
    setGlobalModFlag('health', 100);
    expect(getGlobalModFlags().health).toBe(100);
  });

  it('updates an existing flag', () => {
    setGlobalModFlag('power', 5);
    setGlobalModFlag('power', 10);
    expect(getGlobalModFlags().power).toBe(10);
  });

  it('preserves other flags when setting one', () => {
    setGlobalModFlag('a', 1);
    setGlobalModFlag('b', 2);
    const flags = getGlobalModFlags();
    expect(flags.a).toBe(1);
    expect(flags.b).toBe(2);
  });

  it('produces a new object (immutability)', () => {
    setGlobalModFlag('x', 1);
    const before = getGlobalModFlags();
    setGlobalModFlag('x', 2);
    const after = getGlobalModFlags();
    expect(before).not.toBe(after);
  });

  it('calls registered listeners', () => {
    const listener = vi.fn();
    subscribeToGlobalModFlags(listener);
    setGlobalModFlag('trigger', 1);
    expect(listener).toHaveBeenCalledOnce();
  });
});

// ---------------------------------------------------------------------------
// setAllGlobalModFlags
// ---------------------------------------------------------------------------

describe('setAllGlobalModFlags', () => {
  it('replaces all existing flags', () => {
    setGlobalModFlag('old', 99);
    setAllGlobalModFlags({ fresh: 7 });
    const flags = getGlobalModFlags();
    expect(flags.fresh).toBe(7);
    expect(flags.old).toBeUndefined();
  });

  it('clears all flags when given empty object', () => {
    setGlobalModFlag('toDelete', 1);
    setAllGlobalModFlags({});
    expect(getGlobalModFlags()).toEqual({});
  });

  it('calls registered listeners', () => {
    const listener = vi.fn();
    subscribeToGlobalModFlags(listener);
    setAllGlobalModFlags({ x: 1 });
    expect(listener).toHaveBeenCalledOnce();
  });
});

// ---------------------------------------------------------------------------
// subscribeToGlobalModFlags
// ---------------------------------------------------------------------------

describe('subscribeToGlobalModFlags', () => {
  it('returns an unsubscribe function', () => {
    const unsubscribe = subscribeToGlobalModFlags(() => {});
    expect(typeof unsubscribe).toBe('function');
  });

  it('listener is not called after unsubscribing', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToGlobalModFlags(listener);
    unsubscribe();
    setGlobalModFlag('shouldNotTrigger', 1);
    expect(listener).not.toHaveBeenCalled();
  });

  it('multiple listeners all receive updates', () => {
    const l1 = vi.fn();
    const l2 = vi.fn();
    subscribeToGlobalModFlags(l1);
    subscribeToGlobalModFlags(l2);
    setGlobalModFlag('multi', 3);
    expect(l1).toHaveBeenCalledOnce();
    expect(l2).toHaveBeenCalledOnce();
  });
});
