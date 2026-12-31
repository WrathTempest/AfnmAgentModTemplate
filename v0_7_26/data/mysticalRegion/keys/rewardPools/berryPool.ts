import { RewardPool } from '../../../../types/item';
import {
  allFruitIII,
  allFruitIV,
  allFruitV,
  allFruitVI,
  fruitsIII,
  fruitsIV,
  fruitsV,
  fruitsVI,
} from '../../../items/fruit/fruits';

export const berryPoolIII: RewardPool = {
  rarity: 'mundane',
  name: 'Spirit Berries (III)',
  rewards: [
    ...fruitsIII.map((e) => ({
      rarity: e.rarity,
      item: { ...e, stacks: 2 },
    })),
    {
      rarity: 'resplendent',
      item: { ...allFruitIII, stacks: 1 },
    },
  ],
};

export const berryPoolIV: RewardPool = {
  rarity: 'mundane',
  name: 'Spirit Berries (IV)',
  rewards: [
    ...fruitsIV.map((e) => ({
      rarity: e.rarity,
      item: { ...e, stacks: 4 },
    })),
    {
      rarity: 'resplendent',
      item: { ...allFruitIV, stacks: 1 },
    },
  ],
};

export const berryPoolV: RewardPool = {
  rarity: 'mundane',
  name: 'Spirit Berries (V)',
  rewards: [
    ...fruitsV.map((e) => ({
      rarity: e.rarity,
      item: { ...e, stacks: 4 },
    })),
    {
      rarity: 'resplendent',
      item: { ...allFruitV, stacks: 1 },
    },
  ],
};

export const berryPoolVI: RewardPool = {
  rarity: 'mundane',
  name: 'Spirit Berries (VI)',
  rewards: [
    ...fruitsVI.map((e) => ({
      rarity: e.rarity,
      item: { ...e, stacks: 4 },
    })),
    {
      rarity: 'resplendent',
      item: { ...allFruitVI, stacks: 1 },
    },
  ],
};

export const berryPools: RewardPool[] = [berryPoolIII, berryPoolIV, berryPoolV, berryPoolVI];
