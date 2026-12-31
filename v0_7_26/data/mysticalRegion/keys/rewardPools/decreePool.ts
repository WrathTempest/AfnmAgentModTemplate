import { RewardPool } from '../../../../types';
import { decreeKey } from '../decreeKey';

export const decreeKeyPool: RewardPool = {
  rarity: 'resplendent',
  name: 'Decree Key (VI)',
  rewards: [
    {
      rarity: 'mundane',
      item: decreeKey,
    },
  ],
};

export const decreeKeyPools = [decreeKeyPool];
