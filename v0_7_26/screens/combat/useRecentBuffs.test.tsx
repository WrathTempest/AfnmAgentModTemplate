// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useRecentBuffs } from './useRecentBuffs';

describe('useRecentBuffs endure priority', () => {
  it('keeps every endure buff ahead of ordinary buffs when the row is full', () => {
    const buffs = [
      { name: 'Ordinary guard', stacks: 1, canStack: false },
      { name: 'Last Bastion', stacks: 1, canStack: false, endurePercent: 0.35 },
      { name: 'Second Wind', stacks: 1, canStack: false, endurePercent: 0.25 },
    ];

    const { result } = renderHook(() => useRecentBuffs(buffs, 1, 0, 1));

    expect(result.current.shownEndure.map((buff) => buff.name)).toEqual([
      'Last Bastion',
      'Second Wind',
    ]);
    expect(result.current.shownStatic).toEqual([]);
    expect(result.current.allStatic.map((buff) => buff.name)).toEqual([
      'Last Bastion',
      'Second Wind',
      'Ordinary guard',
    ]);
    expect(result.current.hidden).toBe(1);
  });
});
