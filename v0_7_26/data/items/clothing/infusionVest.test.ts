import { describe, expect, it } from 'vitest';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { infusionVest, infusionVestPlus, infusionVestS } from './infusionVest';

// Regression for #10549: Infusion Vest was building Power from getFlatHealth
// instead of the per-muscle expectedPowerPerMuscle curve (see gildedCarapace).
const getBuffPowerValue = (item: typeof infusionVest): number | undefined => {
  const stat = item.buffs?.[0]?.buff?.stats?.power as
    | { value?: number }
    | undefined;
  return stat?.value;
};

describe('Infusion Vest Power uses the per-muscle scale (#10549)', () => {
  it('Infusion Vest S buff power matches the per-muscle 1.6x target', () => {
    const value = getBuffPowerValue(infusionVestS);
    expect(value).toBeDefined();

    const expectedBase = getScaledStat(
      'lifeFlourishing',
      'Early',
      expectedPowerPerMuscle,
    ) * 1.6;
    expect(value!).toBeCloseTo(expectedBase, -2);
  });

  it('Infusion Vest+ buff power matches the per-muscle 1.2x target', () => {
    const value = getBuffPowerValue(infusionVestPlus);
    expect(value).toBeDefined();

    const expectedBase = getScaledStat(
      'lifeFlourishing',
      'Early',
      expectedPowerPerMuscle,
    ) * 1.2;
    expect(value!).toBeCloseTo(expectedBase, -2);
  });

  it('Infusion Vest buff power matches the per-muscle 0.6x target', () => {
    const value = getBuffPowerValue(infusionVest);
    expect(value).toBeDefined();

    const expectedBase = getScaledStat(
      'lifeFlourishing',
      'Early',
      expectedPowerPerMuscle,
    ) * 0.6;
    expect(value!).toBeCloseTo(expectedBase, -2);
  });
});