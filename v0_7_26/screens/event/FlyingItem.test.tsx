// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FlyingItem, type FlyingItemDesc } from './FlyingItem';

vi.mock('../../util/getFullItem', () => ({
  getFullItem: () => ({ icon: '/reward.png', rarity: 'resplendent' }),
}));

const flight: FlyingItemDesc = {
  id: 'reward',
  itemDesc: { name: 'reward', stacks: 1 },
  startX: 600,
  startY: 400,
  targetX: 60,
  targetY: 700,
  controlX: 400,
  controlY: 300,
  duration: 300,
  rotation: 40,
};

describe('reward flight shared by events and mystical regions', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('starts at the selected tile and shrinks into the inventory anchor once', () => {
    const onDone = vi.fn();
    const { container } = render(<FlyingItem desc={flight} size={96} onDone={onDone} />);
    const tile = container.querySelector('img')?.parentElement;
    expect(tile?.style.transform).toBe('translate(552px, 352px)');
    expect(tile?.style.width).toBe('96px');
    act(() => vi.advanceTimersByTime(160));
    expect(tile?.style.transform).not.toBe('translate(552px, 352px)');
    expect(onDone).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(160));
    expect(tile?.style.transform).toContain('translate(12px, 652px)');
    expect(tile?.style.opacity).toBe('0');
    expect(onDone).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(500));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('cancels the animation on unmount', () => {
    const onDone = vi.fn();
    const { unmount } = render(<FlyingItem desc={flight} onDone={onDone} />);
    unmount();
    act(() => vi.advanceTimersByTime(500));
    expect(onDone).not.toHaveBeenCalled();
  });
});
