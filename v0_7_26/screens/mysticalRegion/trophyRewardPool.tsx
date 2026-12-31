import { vesselTrophy } from '../../data/items/trophies/vesselTrophy';
import { RewardPool } from '../../types';

export const trophyRewardPool: RewardPool = {
  rarity: 'incandescent',
  name: vesselTrophy.name,
  rewards: [
    {
      rarity: 'incandescent',
      item: {
        name: vesselTrophy.name,
      },
    },
  ],
};
