import { describe, expect, it } from 'vitest';
import { getBuffCategory } from './buffCategory';
import type { Buff } from '../types/buff';
import type { CombatEntity } from '../types/entity';

const zeroEntity = {} as CombatEntity;

const makeBuff = (overrides: Partial<Buff> = {}): Buff => ({
  name: 'Test Buff',
  icon: '',
  canStack: true,
  stacks: 1,
  stats: undefined,
  ...overrides,
});

describe('getBuffCategory', () => {
  it('returns "dynamic" for a stackable buff with no applicationEntity', () => {
    const buff = makeBuff({ canStack: true });
    expect(getBuffCategory(buff)).toBe('dynamic');
  });

  it('returns "static" for a non-stacking buff with no applicationEntity', () => {
    const buff = makeBuff({ canStack: false });
    expect(getBuffCategory(buff)).toBe('static');
  });

  it('returns "affliction" for a buff applied by an opponent', () => {
    const buff = makeBuff({ applicationEntity: zeroEntity });
    expect(getBuffCategory(buff)).toBe('affliction');
  });
});