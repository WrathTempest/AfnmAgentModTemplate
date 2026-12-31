import { describe, it, expect, vi } from 'vitest';
import type { PlayerEntity } from '../types/entity';
import type { Buff } from '../types/buff';
import type { ItemCorruption } from '../types/item';

// Mirrors the real Bloom Saturation / Bloom Corruption pair carried by
// Bloomvein Carapace. Rebuilt here rather than imported so the test does not
// pull the whole item catalogue in through the data barrels. Hoisted so the
// mock factory below (which vitest lifts above the imports) can see it.
const { corruption } = vi.hoisted(() => {
  const saturation: Buff = {
    name: 'Bloom Saturation',
    icon: '',
    canStack: true,
    stats: { barrierBleed: { value: 1, stat: undefined, scaling: 'stacks' } },
    stacks: 1,
    persistence: { persistAfterCombat: true, decayPerMonth: 1 },
  };
  const built: ItemCorruption = {
    name: 'Bloom Corruption',
    debuff: saturation,
    threshold: 9,
    countPerCombat: 1,
  };
  return { corruption: built };
});

vi.mock('../data/items/items', () => ({
  itemMap: {
    'Bloomvein Carapace (VI)': { name: 'Bloomvein Carapace (VI)', corruption },
  },
}));

import { corruptionCounterFlag, previewEquipmentCorruption } from './applyEquipmentCorruption';

const makePlayer = (): PlayerEntity =>
  ({
    clothing: { name: 'Bloomvein Carapace (VI)' },
    talismans: [],
    artefacts: [],
    monthBuffs: [],
  }) as unknown as PlayerEntity;

const counterFlag = corruptionCounterFlag(corruption);

describe('previewEquipmentCorruption', () => {
  it('ticks the counter for a fight the player took part in', () => {
    const [change] = previewEquipmentCorruption(makePlayer(), { [counterFlag]: 4 }, false);
    expect(change.beforeCounter).toBe(4);
    expect(change.afterCounter).toBe(5);
    expect(change.stacksGained).toBe(0);
  });

  it('rolls the counter over into a debuff stack at the threshold', () => {
    const [change] = previewEquipmentCorruption(makePlayer(), { [counterFlag]: 8 }, false);
    expect(change.afterCounter).toBe(0);
    expect(change.stacksGained).toBe(1);
    expect(change.afterStacks).toBe(1);
  });

  it('previews nothing for a solo lifeform incursion', () => {
    // The manifested figment fights alone, so the player's gear takes no wear.
    // The victory writeback skips every player-side change for these fights,
    // and the dialog used to advertise a corruption tick that never landed.
    expect(previewEquipmentCorruption(makePlayer(), { [counterFlag]: 4 }, true)).toEqual([]);
  });
});
