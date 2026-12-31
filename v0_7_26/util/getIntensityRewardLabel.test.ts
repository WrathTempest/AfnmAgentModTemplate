import { describe, expect, it } from 'vitest';
import { getIntensityRewardLabel } from './getIntensityRewardLabel';

describe('getIntensityRewardLabel', () => {
  it('labels a social-stat reward with its stat name', () => {
    expect(getIntensityRewardLabel({ intensity: 60, socialStat: 'pillReplication', amount: 1 })).toBe(
      'Pill Replication',
    );
  });

  it('labels a physical-stat reward with its stat name', () => {
    expect(getIntensityRewardLabel({ intensity: 90, physicalStat: 'dantian', amount: 2 })).toBe(
      'Dantian',
    );
  });

  it('labels a technique-unlock reward with the technique key', () => {
    expect(getIntensityRewardLabel({ intensity: 30, unlockTechnique: 'Some Technique' })).toBe(
      'Some Technique',
    );
  });

  it('labels a crafting-technique reward with the technique key', () => {
    expect(
      getIntensityRewardLabel({
        intensity: 100,
        unlockCraftingTechnique: 'Some Crafting Technique',
      }),
    ).toBe('Some Crafting Technique');
  });

  it('labels a minor-aspect reward with its display name', () => {
    expect(getIntensityRewardLabel({ intensity: 40, minorAspectId: 'sunderedSky' })).toBe(
      'Sundered Sky',
    );
  });

  it('falls back to the aspect id when the configured aspect is unknown', () => {
    expect(getIntensityRewardLabel({ intensity: 40, minorAspectId: 'unknownAspect' })).toBe(
      'unknownAspect',
    );
  });

  it('labels an item reward with the item name', () => {
    expect(getIntensityRewardLabel({ intensity: 120, reward: { name: 'Some Item' } })).toBe(
      'Some Item',
    );
  });
});
