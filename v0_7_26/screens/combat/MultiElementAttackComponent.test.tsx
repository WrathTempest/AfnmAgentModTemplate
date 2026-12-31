// @vitest-environment jsdom
import { act, cleanup, render, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AnimationQueueContext, useAnimationQueueManager } from './useAnimationQueue';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';

const attack = vi.hoisted(() => vi.fn(() => null));
vi.mock('./AnimatedAttackComponent', () => ({ default: attack }));
vi.mock('./vfx/useQueuedTechniqueVfx', () => ({ useQueuedTechniqueVfx: () => {} }));
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

it('resolves mounted source and target bounds on the first attack without a parent render', () => {
  const manager = renderHook(useAnimationQueueManager).result.current;
  let sourceBounds: DOMRect | undefined;
  let targetBounds: DOMRect | undefined;
  const source = vi.fn(() => sourceBounds);
  const target = vi.fn(() => targetBounds);
  render(
    <AnimationQueueContext.Provider value={manager}>
      <MultiElementAttackComponent keyBase={['player']} source={source} target={target} />
    </AnimationQueueContext.Provider>,
  );
  expect(source).not.toHaveBeenCalled();
  expect(target).not.toHaveBeenCalled();
  sourceBounds = new DOMRect(10, 20, 30, 40);
  targetBounds = new DOMRect(100, 20, 30, 40);
  act(() => manager.addAnimation('player_attack'));
  act(() => vi.advanceTimersToNextFrame());
  expect(source).toHaveBeenCalledOnce();
  expect(target).toHaveBeenCalledOnce();
  expect(attack).toHaveBeenCalledWith(
    expect.objectContaining({ source: sourceBounds, target: targetBounds }),
    undefined,
  );
});

it('waits safely for missing bounds and retains concrete rectangle support', () => {
  const manager = renderHook(useAnimationQueueManager).result.current;
  let targetBounds: DOMRect | undefined;
  const source = new DOMRect(10, 20, 30, 40);
  render(
    <AnimationQueueContext.Provider value={manager}>
      <MultiElementAttackComponent
        keyBase={['player']}
        source={source}
        target={() => targetBounds}
      />
    </AnimationQueueContext.Provider>,
  );
  act(() => manager.addAnimation('player_attack'));
  act(() => vi.advanceTimersToNextFrame());
  expect(attack).not.toHaveBeenCalled();
  targetBounds = new DOMRect(100, 20, 30, 40);
  act(() => manager.addAnimation('player_attack'));
  act(() => vi.advanceTimersToNextFrame());
  expect(attack).toHaveBeenCalledWith(
    expect.objectContaining({ source, target: targetBounds }),
    undefined,
  );
});
