import { DelveDropPool } from '../../../types';
import { tr } from '../../../util/translation';
import { delveCrystalVI } from '../../items/technique/crystal';
import { delveShardVI } from '../../items/technique/shard';
import { TECHNIQUE_SHARD_POOL_ID } from './shardPoolIds';

// Higher-rarity bulk entry for `delveShardVI`. The reward system rolls from
// `pool.items` filtered to the rarity range `getDelveRewardRarity(threshold)`
// produces (see `rollChestItems` in `DelveCompletionStep`). At the delve's
// maximum threshold (`thresholdIndex=4`) the base sits at incandescent and the
// cap at transcendent, so the qitouched/empowered/resplendent entries stop
// being eligible and the shard is otherwise permanently pinned to the
// incandescent(7) entry with no way to drop a higher stack (issue #8821).
// Adding a transcendent(9) entry keeps `delveShardVI` in `withinCap` for the
// max cap and gives the pool a higher-stack option once the threshold climbs;
// the larger stack size compensates for the higher tier the entry now lives at
// (continues the resplendent(5) -> incandescent(7) -> transcendent(9) +2
// progression already used in `essencePools.ts` and
// `soulShardMaterialPools.ts`). `delveCrystalVI` already spans the
// [incandescent..transcendent] cap so it does not need to be extended.
//
// The maintainer's required behaviour: lower-tier rewards stay in the pool
// (at higher stacks) at higher rarities, with nothing removed entirely.
export const techniqueShardPool: DelveDropPool = {
  id: TECHNIQUE_SHARD_POOL_ID,
  displayName: tr('Technique Shard'),
  items: [
    {
      name: delveShardVI.name,
      stacks: 1,
      rarity: 'qitouched',
    },
    {
      name: delveShardVI.name,
      stacks: 2,
      rarity: 'empowered',
    },
    {
      name: delveShardVI.name,
      stacks: 5,
      rarity: 'resplendent',
    },
    {
      name: delveShardVI.name,
      stacks: 7,
      rarity: 'incandescent',
    },
    {
      name: delveShardVI.name,
      stacks: 9,
      rarity: 'transcendent',
    },
    {
      name: delveCrystalVI.name,
      stacks: 1,
      rarity: 'incandescent',
    },
    {
      name: delveCrystalVI.name,
      stacks: 2,
      rarity: 'transcendent',
    },
  ],
};
