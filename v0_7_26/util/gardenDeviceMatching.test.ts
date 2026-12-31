import { describe, expect, it } from 'vitest';
import { gardenDevicesMatch } from './itemMatching';

describe('gardenDevicesMatch', () => {
  it('matches devices with the same quality across harmony types', () => {
    expect(
      gardenDevicesMatch(
        { name: 'Growth Totem (I)', harmonyAugment: { type: 'forge', quality: 3 } },
        { name: 'Growth Totem (I)', harmonyAugment: { type: 'alchemical', quality: 3 } },
      ),
    ).toBe(true);
  });

  it('keeps device type, tier, and quality in the match', () => {
    const device = {
      name: 'Growth Totem (I)',
      harmonyAugment: { type: 'forge' as const, quality: 3 },
    };

    expect(gardenDevicesMatch(device, { ...device, name: 'Growth Totem (II)' })).toBe(false);
    expect(
      gardenDevicesMatch(device, {
        ...device,
        harmonyAugment: { type: 'alchemical', quality: 4 },
      }),
    ).toBe(false);
  });
});
