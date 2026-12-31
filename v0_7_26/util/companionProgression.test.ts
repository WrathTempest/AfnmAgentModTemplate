import { describe, expect, it } from 'vitest';
import {
  getCompanionAidMultiplier,
  getCompanionCapacity,
  getCompanionCapacityCharismaRequirement,
  getNextCompanionCapacityRequirement,
} from './companionProgression';
import { getExpectedCharisma } from './getExpectedCharisma';

describe('companion progression', () => {
  it('unlocks slots at the realm-derived Charisma thresholds', () => {
    expect(getCompanionCapacity(659, 'qiCondensation')).toBe(1);
    expect(getCompanionCapacity(660, 'qiCondensation')).toBe(2);
    expect(getCompanionCapacity(1319, 'lifeFlourishing')).toBe(2);
    expect(getCompanionCapacity(1320, 'lifeFlourishing')).toBe(3);
  });

  it('continues unlocking slots from Charisma without a maximum', () => {
    expect(getCompanionCapacity(2639, 'mundane')).toBe(3);
    expect(getCompanionCapacity(2640, 'mundane')).toBe(4);
    expect(getCompanionCapacity(5279, 'soulAscension')).toBe(4);
    expect(getCompanionCapacity(5280, 'mundane')).toBe(5);
    expect(getCompanionCapacity(10560, 'mundane')).toBe(6);
  });

  it('returns only the next party-size requirement', () => {
    expect(getNextCompanionCapacityRequirement(659)).toEqual({ capacity: 2, charisma: 660 });
    expect(getNextCompanionCapacityRequirement(660)).toEqual({ capacity: 3, charisma: 1320 });
    expect(getNextCompanionCapacityRequirement(2640)).toEqual({ capacity: 5, charisma: 5280 });
    expect(getNextCompanionCapacityRequirement(5280)).toEqual({ capacity: 6, charisma: 10560 });
  });

  it('derives every slot from one uncapped expected-Charisma equation', () => {
    expect(getCompanionCapacityCharismaRequirement(2)).toBe(
      getExpectedCharisma('qiCondensation'),
    );
    for (let capacity = 3; capacity <= 10; capacity++) {
      expect(getCompanionCapacityCharismaRequirement(capacity)).toBe(
        getCompanionCapacityCharismaRequirement(capacity - 1) * 2,
      );
    }
  });

  it('matches aid to the expected Charisma equation at five percent per realm step', () => {
    expect(getCompanionAidMultiplier(0, 'qiCondensation')).toBe(1);
    expect(getCompanionAidMultiplier(220, 'bodyForging')).toBeCloseTo(1.05);
    expect(getCompanionAidMultiplier(440, 'meridianOpening')).toBeCloseTo(1.1);
    expect(getCompanionAidMultiplier(660, 'qiCondensation')).toBeCloseTo(1.15);
  });

  it('uses diminishing returns above the expected Charisma for the current realm', () => {
    expect(getCompanionAidMultiplier(880, 'meridianOpening')).toBeCloseTo(1 + 0.1 * Math.SQRT2);
    expect(getCompanionAidMultiplier(1760, 'meridianOpening')).toBeCloseTo(1.2);
  });

});
