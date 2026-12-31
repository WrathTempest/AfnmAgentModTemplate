import { redirectLeft } from '../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { separatorLeft } from '../items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../items/pillarShards/pc/channelling/jadeMine/separatorRight';
import type { ShopItem } from '../../types/location';
import type { Realm } from '../../types/realm';
import { strongholdWorkshopTier } from './demonicStrongholdFlags';
import { splitLeft } from '../items/pillarShards/pc/channelling/jadeMine/splitLeft';
import { splitRight } from '../items/pillarShards/pc/channelling/jadeMine/splitRight';
import { tSplitter } from '../items/pillarShards/pc/channelling/jadeMine/tSplitter';
import { mergeShard } from '../items/pillarShards/pc/channelling/jadeMine/mergeShard';
import { mergeAverage } from '../items/pillarShards/pc/channelling/craftable/mergeAverage';
import { greaterZhongLeftShard } from '../items/pillarShards/lf/channelling/jadeMine/greaterZhongLeftShard';
import { greaterZhongRightShard } from '../items/pillarShards/lf/channelling/jadeMine/greaterZhongRightShard';
import { shengshengShard } from '../items/pillarShards/lf/absorbers/jadeMine/shengshengShard';
import { qiyuanShard } from '../items/pillarShards/lf/absorbers/jadeMine/qiyuanShard';
import { pianfenLeftShard } from '../items/pillarShards/lf/channelling/jadeMine/pianfenLeftShard';
import { wanfuShard } from '../items/pillarShards/lf/absorbers/jadeMine/wanfuShard';

// Curated pools. Do not replace these with the complete realm shard lists.
export const strongholdPcShards = [
  splitLeft,
  splitRight,
  tSplitter,
  mergeShard,
  mergeAverage,
  redirectLeft,
  redirectRight,
  separatorLeft,
  separatorRight,
];
export const strongholdLfShards = [
  greaterZhongLeftShard,
  greaterZhongRightShard,
  shengshengShard,
  qiyuanShard,
  pianfenLeftShard,
  wanfuShard,
];

export const strongholdTreasuryStock = (realm: Realm): ShopItem[] => {
  if (realm !== 'pillarCreation' && realm !== 'lifeFlourishing') return [];
  const tier = realm === 'pillarCreation' ? 1 : 2;
  const shards = tier === 1 ? strongholdPcShards : strongholdLfShards;
  return shards.map((shard) => ({
    name: shard.name,
    stacks: shard.rarity === 'resplendent' ? 1 : 3,
    condition: `${strongholdWorkshopTier} >= ${tier}`,
  }));
};
