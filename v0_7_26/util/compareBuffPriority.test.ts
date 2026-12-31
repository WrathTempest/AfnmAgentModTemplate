import { describe, it, expect } from 'vitest';
import { compareBuffPriority } from './compareBuffPriority';
import type { Buff } from '../types/buff';

const makeBuff = (name: string, priority: number | undefined): Buff =>
  ({
    name,
    icon: '',
    canStack: false,
    stats: undefined,
    stacks: 1,
    priority,
  }) as unknown as Buff;

const sortedNames = (buffs: Buff[]): string[] =>
  [...buffs].sort(compareBuffPriority).map((b) => b.name);

describe('compareBuffPriority', () => {
  it('orders a HIGHER priority FIRST and a lower (or negative) priority LAST', () => {
    const buffs = [makeBuff('low', -5), makeBuff('high', 10), makeBuff('mid', 1)];

    expect(sortedNames(buffs)).toEqual(['high', 'mid', 'low']);
  });

  it('treats a missing priority as 0', () => {
    const buffs = [
      makeBuff('negative', -1),
      makeBuff('default', undefined),
      makeBuff('positive', 1),
    ];

    expect(sortedNames(buffs)).toEqual(['positive', 'default', 'negative']);
  });

  it('keeps insertion order for equal priorities (stable sort)', () => {
    const buffs = [makeBuff('first', 5), makeBuff('second', 5), makeBuff('third', 5)];

    expect(sortedNames(buffs)).toEqual(['first', 'second', 'third']);
  });

  it('returns a negative number when a outranks b', () => {
    expect(compareBuffPriority(makeBuff('a', 10), makeBuff('b', 1))).toBeLessThan(0);
  });
});
