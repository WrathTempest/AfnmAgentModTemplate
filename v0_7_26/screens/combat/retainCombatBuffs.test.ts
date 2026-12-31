import { expect, it } from 'vitest';
import type { Buff } from '../../types/buff';
import { retainCombatBuffs } from './retainCombatBuffs';

const buff = (name: string, stacks = 1, uniqueId?: string): Buff => ({
  name,
  stacks,
  uniqueId,
  icon: '',
  stats: undefined,
  canStack: true,
});

it('preserves visual ordering and the live objects when incoming buffs reorder', () => {
  const a = buff('A'),
    b = buff('B'),
    c = buff('C');
  const updated = buff('A', 3);
  const next = retainCombatBuffs([a, b], [b, updated, c]);
  expect(next).toEqual([updated, b, c]);
  expect(next[0]).toBe(updated);
  expect(next[1]).toBe(b);
});

it('keeps vanished buffs at zero stacks without changing the prior state', () => {
  const a = buff('A', 3),
    b = buff('B');
  const next = retainCombatBuffs([a, b], [b]);
  expect(next[0]).toEqual({ ...a, stacks: 0 });
  expect(a.stacks).toBe(3);
  expect(retainCombatBuffs(next, [a, b])).toEqual([a, b]);
});

it('preserves separate same-name instances and replaces duplicate keys in place', () => {
  const a = buff('A', 1, 'first'),
    b = buff('A', 2, 'second');
  const updated = buff('A', 4, 'first');
  expect(retainCombatBuffs([a, b], [b, updated])).toEqual([updated, b]);
  expect(retainCombatBuffs([], [a, b, updated])).toEqual([updated, b]);
});
