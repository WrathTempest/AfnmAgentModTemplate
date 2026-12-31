import { RewardPool } from '../../../../types';
import { fireWaterCycleKey } from '../fireWaterCycleKey';

export const mergedKeyPoolV: RewardPool = {
  rarity: 'resplendent',
  name: 'Merged Key (V)',
  rewards: [
    {
      rarity: 'mundane',
      item: fireWaterCycleKey,
    },
  ],
};

export const mergedKeyPools = [mergedKeyPoolV];
