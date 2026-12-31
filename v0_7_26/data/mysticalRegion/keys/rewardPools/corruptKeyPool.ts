import { RewardPool } from '../../../../types/item';
import {
  chaoxiKeyIVCorrupt,
  destructionCycleKeyVCorrupt,
  directiveKeyCorrupt,
  edictKeyCorrupt,
  gangtieKeyIVCorrupt,
  huoKeyIIICorrupt,
  jinKeyIIICorrupt,
  muKeyIIICorrupt,
  protectionCycleKeyVCorrupt,
  riZhuKeyIVCorrupt,
  shuiKeyIIICorrupt,
  tuKeyIIICorrupt,
} from '../corruptKey';
import {
  corruptKeyPoolIIIName,
  corruptKeyPoolIVName,
  corruptKeyPoolVIName,
  corruptKeyPoolVName,
} from './corruptKeyPoolName';

export const corruptKeyPoolIII: RewardPool = {
  rarity: 'empowered',
  name: corruptKeyPoolIIIName,
  rewards: [
    {
      rarity: 'mundane',
      item: huoKeyIIICorrupt,
    },
    {
      rarity: 'mundane',
      item: jinKeyIIICorrupt,
    },
    {
      rarity: 'mundane',
      item: muKeyIIICorrupt,
    },
    {
      rarity: 'mundane',
      item: shuiKeyIIICorrupt,
    },
    {
      rarity: 'mundane',
      item: tuKeyIIICorrupt,
    },
  ],
};

export const corruptKeyPoolIV: RewardPool = {
  rarity: 'empowered',
  name: corruptKeyPoolIVName,
  rewards: [
    {
      rarity: 'mundane',
      item: gangtieKeyIVCorrupt,
    },
    {
      rarity: 'mundane',
      item: chaoxiKeyIVCorrupt,
    },
    {
      rarity: 'mundane',
      item: riZhuKeyIVCorrupt,
    },
  ],
};

export const corruptKeyPoolV: RewardPool = {
  rarity: 'empowered',
  name: corruptKeyPoolVName,
  rewards: [
    {
      rarity: 'mundane',
      item: protectionCycleKeyVCorrupt,
    },
    {
      rarity: 'mundane',
      item: destructionCycleKeyVCorrupt,
    },
  ],
};

export const corruptKeyPoolVI: RewardPool = {
  rarity: 'empowered',
  name: corruptKeyPoolVIName,
  rewards: [
    {
      rarity: 'mundane',
      item: edictKeyCorrupt,
    },
    {
      rarity: 'mundane',
      item: directiveKeyCorrupt,
    },
  ],
};

export const corruptKeyPools: RewardPool[] = [
  corruptKeyPoolIII,
  corruptKeyPoolIV,
  corruptKeyPoolV,
  corruptKeyPoolVI,
];
