import { expect, it } from 'vitest';
import { forgedStats } from '../thresholdEffects/forgedStats';
import { getMinorRewardValue, getThresholds } from '../../types/forgeThreshold';

it.each([
  [85, -80],
  [95, -90],
  [105, -90],
  [1_000_051, -90],
])('caps only Numinous Muscles penalties at %i Muscles', (muscles, expected) => {
  const path = forgedStats.muscles.paths['Numinous Muscles'];
  const tiers = getThresholds(muscles).currentMinor + 1;
  const values = (reward: typeof path.combatMinor | typeof path.craftingMinor) =>
    [reward, ...(reward.additional ?? [])].map((extra) => getMinorRewardValue(extra, tiers));
  const bonus = 20 * tiers;
  expect(values(path.combatMinor)).toEqual([bonus, bonus, bonus, expected]);
  expect(values(path.craftingMinor)).toEqual([bonus, bonus, expected]);
});
