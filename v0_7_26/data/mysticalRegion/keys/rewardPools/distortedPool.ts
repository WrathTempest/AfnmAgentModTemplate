import { RewardPool } from '../../../../types/item';
import { mysticalSecretionsElixirMap } from '../../../items/elixir/mysticalSecretions';
import {
  chromaticShardIV,
  chromaticShardV,
  chromaticShardVI,
} from '../../../items/technique/shard';
import {
  inheritanceChunk,
  inheritanceFragment,
  inheritanceShard,
} from '../../../items/treasure/inheritanceShard';

export const distortedPoolIV: RewardPool = {
  rarity: 'mundane',
  name: '%&$^^" (--£ (IV)',
  displayName: '<glitch>%&$^^"</glitch> <glitch>(--£</glitch> (IV)',
  rewards: [
    {
      rarity: 'qitouched',
      item: { name: chromaticShardIV.name, stacks: 1 },
    },
    {
      rarity: 'qitouched',
      item: { name: mysticalSecretionsElixirMap.coreFormation.name, stacks: 1 },
    },
    {
      rarity: 'empowered',
      item: { name: chromaticShardIV.name, stacks: 2 },
    },
    {
      rarity: 'resplendent',
      item: { name: chromaticShardIV.name, stacks: 4 },
    },
    {
      rarity: 'resplendent',
      item: { name: mysticalSecretionsElixirMap.coreFormation.name, stacks: 3 },
    },
    {
      rarity: 'incandescent',
      item: { name: inheritanceShard.name, stacks: 1 },
    },
  ],
};

export const distortedPoolV: RewardPool = {
  rarity: 'mundane',
  name: '%&$^^" (--£ (V)',
  displayName: '<glitch>%&$^^"</glitch> <glitch>(--£</glitch> (V)',
  rewards: [
    {
      rarity: 'qitouched',
      item: { name: chromaticShardV.name, stacks: 1 },
    },
    {
      rarity: 'qitouched',
      item: { name: mysticalSecretionsElixirMap.pillarCreation.name, stacks: 1 },
    },
    {
      rarity: 'empowered',
      item: { name: chromaticShardV.name, stacks: 2 },
    },
    {
      rarity: 'resplendent',
      item: { name: chromaticShardV.name, stacks: 4 },
    },
    {
      rarity: 'resplendent',
      item: { name: mysticalSecretionsElixirMap.pillarCreation.name, stacks: 3 },
    },
    {
      rarity: 'incandescent',
      item: { name: inheritanceFragment.name, stacks: 1 },
    },
  ],
};

export const distortedPoolVI: RewardPool = {
  rarity: 'mundane',
  name: '%&$^^" (--£ (VI)',
  displayName: '<glitch>%&$^^"</glitch> <glitch>(--£</glitch> (VI)',
  rewards: [
    {
      rarity: 'qitouched',
      item: { name: chromaticShardVI.name, stacks: 1 },
    },
    {
      rarity: 'qitouched',
      item: { name: mysticalSecretionsElixirMap.lifeFlourishing.name, stacks: 1 },
    },
    {
      rarity: 'empowered',
      item: { name: chromaticShardVI.name, stacks: 2 },
    },
    {
      rarity: 'resplendent',
      item: { name: chromaticShardVI.name, stacks: 4 },
    },
    {
      rarity: 'resplendent',
      item: { name: mysticalSecretionsElixirMap.lifeFlourishing.name, stacks: 3 },
    },
    {
      rarity: 'incandescent',
      item: { name: inheritanceChunk.name, stacks: 1 },
    },
  ],
};

export const distortedPools = [distortedPoolIV, distortedPoolV, distortedPoolVI];
