import { RewardPool } from '../../../../types';
import { attunementPools } from './attunementPool';
import { artefactPoolMap } from './artefactPool';
import { berryPools } from './berryPool';
import { cauldronPoolMap } from './cauldronPool';
import { clothingPoolMap } from './clothingPool';
import { condensationArtPoolMap } from './condensationArtPool';
import { corruptKeyPools } from './corruptKeyPool';
import { decreeKeyPools } from './decreePool';
import { distortedPools } from './distortedPool';
import { mergedKeyPools } from './mergedKeyPool';
import { mountPoolMap } from './mountPool';
import { pillPools } from './pillPool';
import { talismanPoolMap } from './talismanPool';

export const allRewardPools = [
  ...attunementPools,
  ...Object.values(artefactPoolMap),
  ...berryPools,
  ...Object.values(cauldronPoolMap),
  ...Object.values(clothingPoolMap),
  ...Object.values(condensationArtPoolMap),
  ...corruptKeyPools,
  ...distortedPools,
  ...Object.values(mountPoolMap),
  ...pillPools,
  ...Object.values(talismanPoolMap),
  ...mergedKeyPools,
  ...decreeKeyPools,
];

export const rewardPoolMap: Record<string, RewardPool> = allRewardPools.reduce((acc, pool) => {
  acc[pool.name] = pool;
  return acc;
}, {});
