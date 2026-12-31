import { DelveDropPool } from '../../../types';
import { Rarity } from '../../../types/rarity';
import { tr } from '../../../util/translation';
import { lfDelveAbsorbers } from '../../items/pillarShards/lf/absorbers/delve/delve';
import { lfDelveChannelling } from '../../items/pillarShards/lf/channelling/delve/delve';
import { ABSORBER_SHARD_POOL_ID, CHANNELLING_SHARD_POOL_ID } from './shardPoolIds';

// Higher-rarity bulk variants for every shard in the channelling/absorber pools.
// The reward system rolls from `pool.items` filtered to the rarity range
// `getDelveRewardRarity(threshold)` produces (see `rollChestItems` in
// `DelveCompletionStep`). Once a shard crosses the threshold that pushes its
// base rarity above an entry's tier, the entry stops being eligible and players
// lose access to that shard for the rest of the run lifetime, with no way to
// derank a shard (issue #8821). Each shard therefore carries its natural entry
// plus bulk entries at every tier from `empowered` up to `transcendent`, so
// every rarity band the delve can roll into carries the shard and the item
// stays in the pool up to the delve's maximum cap. The larger stacks compensate
// for the higher rarity tier the entry now lives at (mirrors the existing
// `lowRarityBulkTiers` fix in `soulShardMaterialPools.ts` for issue #6726).
// The natural entry is at stacks=1, so each subsequent tier adds one stack.
const shardBulkTiers: { stacks: number; rarity: Rarity }[] = [
  { stacks: 2, rarity: 'empowered' },
  { stacks: 3, rarity: 'resplendent' },
  { stacks: 4, rarity: 'incandescent' },
  { stacks: 5, rarity: 'transcendent' },
];

export const channellingShardPool: DelveDropPool = {
  id: CHANNELLING_SHARD_POOL_ID,
  displayName: tr('Channelling Shard'),
  items: lfDelveChannelling.flatMap((e) => [
    { name: e.name, stacks: 1, rarity: e.rarity },
    ...shardBulkTiers.map((t) => ({ name: e.name, ...t })),
  ]),
};

export const absorberShardPool: DelveDropPool = {
  id: ABSORBER_SHARD_POOL_ID,
  displayName: tr('Absorber Shard'),
  items: lfDelveAbsorbers.flatMap((e) => [
    { name: e.name, stacks: 1, rarity: e.rarity },
    ...shardBulkTiers.map((t) => ({ name: e.name, ...t })),
  ]),
};

export const shardPools = {
  channellingShard: channellingShardPool,
  absorberShard: absorberShardPool,
};
