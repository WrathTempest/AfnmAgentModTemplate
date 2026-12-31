import type { MysticalKeyItem, RewardPool } from '../types/item';
import { rewardPoolMap } from '../data/mysticalRegion/keys/rewardPools/rewardsPools';
import { createAttunementPool } from '../data/mysticalRegion/keys/rewardPools/attunementPool';
import { getRelicAttunementCount } from './relics';
import { attunementReplicationComplete } from '../data/quests/questFlags';

export const getMysticalRegionRewardPools = (
  key: MysticalKeyItem,
  flags: Record<string, number>,
): RewardPool[] => {
  const pools = key.rewardPools
    .map((name) => rewardPoolMap[name])
    .filter((pool) => pool !== undefined);
  if (!flags[attunementReplicationComplete] || !key.rewardRarities.includes('transcendent'))
    return pools;
  if (key.realm === 'any') return pools;
  const realm = key.realm;
  if (pools.some((pool) => pool.name === `Attunement Gems (${realm})`)) return pools;
  return [...pools, createAttunementPool(realm, Math.max(1, getRelicAttunementCount(realm) - 2))];
};
