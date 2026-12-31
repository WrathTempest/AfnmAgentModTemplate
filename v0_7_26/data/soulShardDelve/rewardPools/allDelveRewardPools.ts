import { DelveDropPool } from '../../../types/soulShardDelve';
import { essencePoolMap } from './essencePools';
import { soulShardMaterialPools } from './soulShardMaterialPools';
import { shardPools } from './shardPools';
import { techniqueShardPool } from './techniqueShardPool';

const allPools: DelveDropPool[] = [
  ...Object.values(essencePoolMap),
  ...Object.values(soulShardMaterialPools),
  ...Object.values(shardPools),
  techniqueShardPool,
];

export const allDelveRewardPools: Record<string, DelveDropPool> = allPools.reduce(
  (acc, pool) => {
    acc[pool.id] = pool;
    return acc;
  },
  {} as Record<string, DelveDropPool>,
);

export function getDelveRewardPool(poolId: string): DelveDropPool | undefined {
  return allDelveRewardPools[poolId];
}
