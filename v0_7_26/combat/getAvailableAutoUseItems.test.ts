import { describe, it, expect } from 'vitest';
import { getAvailableAutoUseItems } from './getAvailableAutoUseItems';
import { AutoUseItem, CombatEntity } from '../types/entity';
import { ItemDesc } from '../types/item';

// Minimal-but-valid CombatEntity stub: only the bits the gating path inspects
// before reaching the condition/variable evaluation. Constructing a full
// entity in unit tests is impractical because it fans out into buff indexes
// and equipment resolution. The early-return for the disabled flag must run
// before any of that, so this stub is enough to pin the behaviour.
const stubEntity = {} as CombatEntity;

describe('getAvailableAutoUseItems - enabled flag', () => {
  it('returns empty list when disabled', () => {
    const slots: AutoUseItem[] = [{ item: 'Pill' }];
    const result = getAvailableAutoUseItems(
      slots,
      stubEntity,
      undefined,
      [{ name: 'Pill', stacks: 3 }] as ItemDesc[],
      {},
      {},
      false,
    );
    expect(result).toEqual([]);
  });

  it('returns empty list when disabled even with multiple valid slots', () => {
    const slots: AutoUseItem[] = [{ item: 'Pill' }, { item: 'Elixir' }, { item: 'Tonic' }];
    const result = getAvailableAutoUseItems(
      slots,
      stubEntity,
      undefined,
      [
        { name: 'Pill', stacks: 5 },
        { name: 'Elixir', stacks: 2 },
        { name: 'Tonic', stacks: 1 },
      ] as ItemDesc[],
      {},
      {},
      false,
    );
    expect(result).toEqual([]);
  });
});
