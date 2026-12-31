// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { createElement, Profiler, StrictMode, useContext } from 'react';
import {
  AnimationQueueContext,
  useAnimationQueue,
  useAnimationQueueEffect,
  useAnimationQueueManager,
} from './useAnimationQueue';
import type { CombatVfxCue } from '../../types/combatVfx';
import { qiVfx } from '../../data/vfx/techniques/qi';
import { qiContactVfx } from '../../data/vfx/actions/qi-contact';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { techniqueVfxLifetime } from './vfx/techniquePlayback';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('authored combat VFX lifetime', () => {
  it('keeps fast projectiles alive until their readable contact animation has finished', () => {
    vi.useFakeTimers();
    const cue: CombatVfxCue = {
      attack: true,
      technique: {
        name: 'Single shot',
        type: 'none',
        icon: '',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
        vfx: [{ name: 'single-shot', attack: [qiContactVfx], support: [] }],
      },
    };
    const manager = renderHook(useAnimationQueueManager, {
      wrapper: ({ children }) => {
        const defaults = useContext(CombatContext);
        return createElement(
          CombatContext.Provider,
          { value: { ...defaults, speedMult: 0.16 } },
          children,
        );
      },
    }).result.current;
    act(() => manager.addAnimation('player_vfx', cue));
    act(() => vi.advanceTimersByTime(100));
    expect(manager.getSnapshot('player_vfx')).toHaveLength(1);
    act(() => vi.advanceTimersByTime(100));
    expect(manager.getSnapshot('player_vfx')).toHaveLength(0);
  });

  it('keeps a long mod release alive beyond the old fixed queue timeout', () => {
    vi.useFakeTimers();
    const action = qiVfx.attack[0];
    if (!action) throw new Error('Missing fixture action');
    const cue: CombatVfxCue = {
      attack: true,
      technique: {
        name: 'Long mod beam',
        type: 'none',
        icon: '',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
        vfx: [{ name: 'mod/long-beam', attack: [{ ...action, duration: 10 }], support: [] }],
      },
    };
    const { result } = renderHook(() => useAnimationQueueManager());
    act(() => result.current.addAnimation('player_vfx', cue));
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.getSnapshot('player_vfx')).toHaveLength(1);
    act(() => vi.advanceTimersByTime(4000));
    expect(result.current.getSnapshot('player_vfx')).toHaveLength(0);
  });
});

describe('animation subscriptions', () => {
  it('keeps queued animations while hidden', () => {
    vi.useFakeTimers();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const managerHook = renderHook(useAnimationQueueManager);
    const manager = managerHook.result.current;
    const consumer = renderHook(() => useAnimationQueue(['enemy', 'attack']), {
      wrapper: ({ children }) =>
        createElement(AnimationQueueContext.Provider, { value: manager }, children),
    });

    act(() => manager.addAnimation('enemy_attack'));
    act(() => vi.advanceTimersToNextFrame());
    expect(manager.getSnapshot('enemy_attack')).toHaveLength(1);
    expect(consumer.result.current).toHaveLength(1);

    hidden.mockReturnValue(true);
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(manager.getSnapshot('enemy_attack')).toHaveLength(1);
    expect(consumer.result.current).toHaveLength(1);
    act(() => manager.addAnimation('enemy_attack'));
    act(() => vi.advanceTimersToNextFrame());
    expect(manager.getSnapshot('enemy_attack')).toHaveLength(2);

    hidden.mockReturnValue(false);
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    act(() => manager.addAnimation('enemy_attack'));
    act(() => vi.advanceTimersToNextFrame());
    expect(manager.getSnapshot('enemy_attack')).toHaveLength(3);
    expect(consumer.result.current).toHaveLength(3);
  });

  it('keeps fast VFX alive through the last scatter delay and releases the delay on unmount', () => {
    vi.useFakeTimers();
    const manager = renderHook(useAnimationQueueManager, {
      wrapper: ({ children }) => {
        const defaults = useContext(CombatContext);
        return createElement(
          CombatContext.Provider,
          { value: { ...defaults, speedMult: 0.16 } },
          children,
        );
      },
    }).result.current;
    const changed = vi.fn();
    const consumer = renderHook(() => useAnimationQueueEffect(['player', 'vfx'], changed, 250), {
      wrapper: ({ children }) =>
        createElement(AnimationQueueContext.Provider, { value: manager }, children),
    });
    const cue: CombatVfxCue = {
      attack: true,
      technique: {
        name: 'Fast contact',
        type: 'none',
        icon: '',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
        vfx: [{ name: 'fast-contact', attack: [qiContactVfx], support: [] }],
      },
    };
    manager.addAnimation('player_vfx', cue);
    act(() => vi.advanceTimersByTime(250));
    expect(manager.getSnapshot('player_vfx')).toHaveLength(1);
    expect(changed.mock.lastCall?.[0]).toHaveLength(1);
    act(() => vi.advanceTimersByTime(Math.ceil(techniqueVfxLifetime(cue, 0.16))));
    expect(manager.getSnapshot('player_vfx')).toHaveLength(0);
    consumer.unmount();
    manager.addAnimation('player_vfx', cue);
    act(() => vi.advanceTimersByTime(Math.ceil(techniqueVfxLifetime(cue, 0.16))));
    expect(manager.getSnapshot('player_vfx')).toHaveLength(0);
  });

  it('expires a group with one timer and one notification per animation key', () => {
    vi.useFakeTimers();
    const manager = renderHook(useAnimationQueueManager).result.current;
    const listener = vi.fn();
    const unsubscribe = manager.subscribe('player_bump', listener);
    for (let i = 0; i < 25; i++) manager.addAnimation('player_bump');
    manager.addAnimation('enemy_bump');
    expect(vi.getTimerCount()).toBe(2); // One expiry timer and one shared publication frame.
    expect(manager.getSnapshot('player_bump')).toHaveLength(25);
    act(() => vi.advanceTimersToNextFrame());
    listener.mockClear();
    act(() => vi.advanceTimersByTime(1000));
    expect(listener).toHaveBeenCalledOnce();
    expect(manager.getSnapshot('player_bump')).toHaveLength(0);
    expect(manager.getSnapshot('enemy_bump')).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
    unsubscribe();
  });

  it('keeps later entries alive until their own deadline', () => {
    vi.useFakeTimers();
    const manager = renderHook(useAnimationQueueManager).result.current;
    manager.addAnimation('player_bump');
    act(() => vi.advanceTimersByTime(200));
    manager.addAnimation('player_bump');
    act(() => vi.advanceTimersByTime(800));
    expect(manager.getSnapshot('player_bump')).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(1);
    act(() => vi.advanceTimersByTime(200));
    expect(manager.getSnapshot('player_bump')).toHaveLength(0);
  });

  it('coalesces queued changes into one React commit per display frame', () => {
    vi.useFakeTimers();
    const manager = renderHook(() => useAnimationQueueManager());
    const commit = vi.fn();
    const consumer = renderHook(() => useAnimationQueue(['player', 'attack']), {
      wrapper: ({ children }) =>
        createElement(
          AnimationQueueContext.Provider,
          { value: manager.result.current },
          createElement(Profiler, { id: 'animation', onRender: commit }, children),
        ),
    });
    commit.mockClear();
    act(() => manager.result.current.addAnimation('player_attack'));
    act(() => manager.result.current.addAnimation('player_attack'));
    expect(commit).not.toHaveBeenCalled();
    act(() => vi.advanceTimersToNextFrame());
    expect(consumer.result.current).toHaveLength(2);
    expect(commit).toHaveBeenCalledOnce();
    commit.mockClear();
    act(() => vi.advanceTimersByTime(1000));
    expect(consumer.result.current).toHaveLength(0);
    expect(commit).toHaveBeenCalledOnce();
  });

  it('delays appearances without rendering or leaving a stale entry after removal', () => {
    vi.useFakeTimers();
    const manager = renderHook(() => useAnimationQueueManager());
    const commit = vi.fn();
    const consumer = renderHook(() => useAnimationQueue(['player', 'buff', 'Petal', 'bump'], 150), {
      wrapper: ({ children }) =>
        createElement(
          StrictMode,
          null,
          createElement(
            AnimationQueueContext.Provider,
            { value: manager.result.current },
            createElement(Profiler, { id: 'delayed', onRender: commit }, children),
          ),
        ),
    });
    commit.mockClear();
    act(() => manager.result.current.addAnimation('player_buff_Petal_bump'));
    act(() => vi.advanceTimersByTime(149));
    expect(consumer.result.current).toHaveLength(0);
    expect(commit).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(11));
    expect(consumer.result.current).toHaveLength(1);
    expect(commit).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(850));
    expect(consumer.result.current).toHaveLength(0);
    expect(commit).toHaveBeenCalledTimes(2);
  });

  it('cancels a delayed appearance when its source expires or the subscriber unmounts', () => {
    vi.useFakeTimers();
    const manager = renderHook(() => useAnimationQueueManager());
    const consumer = renderHook(() => useAnimationQueue(['player', 'attack'], 1500), {
      wrapper: ({ children }) =>
        createElement(AnimationQueueContext.Provider, { value: manager.result.current }, children),
    });
    act(() => manager.result.current.addAnimation('player_attack'));
    act(() => vi.advanceTimersByTime(2000));
    expect(consumer.result.current).toHaveLength(0);
    act(() => manager.result.current.addAnimation('player_attack'));
    consumer.unmount();
    expect(vi.getTimerCount()).toBe(1);
  });
});
