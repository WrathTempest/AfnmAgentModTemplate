import { MineChamber } from '../../../types/mine';
import { Rarity } from '../../../types/rarity';

import qiIcon from '../../../assets/screens/mine/jadeQiPool.png';
import shardMineIcon from '../../../assets/screens/mine/jadeShardMine.png';
import spiritStoneMineIcon from '../../../assets/screens/mine/jadeGoldMine.png';

import { getRealmQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { shardsV } from '../../items/technique/shard';

import { jadeVeinIcons } from './jadeVeinIcons';
import yuMaiJadeIcon from '../../../assets/item/ore/YuMaiJadeDeposit.png';
import pillCacheIcon from '../../../assets/screens/mine/jadePillCache.png';
import { uncutYuMaiShard } from '../../items/tokens/uncutYuMaiShard';
import { bloomedCirculationPillMap } from '../../items/pills/combatPills/circulationPill';
import { bloomedJadeBodyPillMap } from '../../items/pills/combatPills/jadeBodyPill';
import { bloomPhoenixPillV } from '../../items/pills/combatPills/bloomPhoenixPill';

import furyLairIcon from '../../../assets/screens/mine/jadeBossLair.png';
import { jadewombMatron } from '../../monsters/yuMai/jadewombMatron';
import { bloomTouchedSporeV } from '../../items/artefacts/bloomTouchedSpore';
import { jadewaveCuirassV } from '../../items/clothing/jadewaveCuirass';
import { jadeshellTortoiseV } from '../../items/mount/jadeshellTortoise';
import { hollowJadeHeartV } from '../../items/talisman/hollowJadeHeart';

const jadeDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    ...Object.values(uncutYuMaiShard.pillarCreation).map((e) => ({
      item: e.name,
      rarity: e.rarity,
    })),
    // Double the weight of the empowered shard so it drops more often than
    // the higher-rarity uncut shards; the empowered tier holds the Fenge and
    // Zhong channelling shards needed to craft Fenli and Tiaofen.
    {
      item: uncutYuMaiShard.pillarCreation.empowered.name,
      rarity: uncutYuMaiShard.pillarCreation.empowered.rarity,
    },
  ],
  quantity: 3,
  icon: yuMaiJadeIcon,
  veinIcons: jadeVeinIcons,
  name: 'Yu Mai Jade Deposit',
  description: 'Contains mineable veins of Yu Mai Jade',
  rarity: 'mundane',
  condition: '1',
};

const shardDepositV: MineChamber = {
  kind: 'ore',
  ores: shardsV.map((e) => ({ item: e.name, rarity: 'mundane' as Rarity })),
  quantity: 10,
  icon: shardMineIcon,
  name: 'Technique Shard Deposit',
  description: 'A pocket of assorted Technique Shards, half-swallowed by the bloom.',
  rarity: 'empowered',
  condition: '1',
};

const createQiPool = (qi: string, rarity: Rarity): MineChamber => ({
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'The corridor opens into a small grotto, where a still pool of qi sits between the jade-laced walls. A faint floral scent drifts off it, sweet and heady. You sit at its edge, cross your legs, and begin to draw the qi into your dantian.',
    },
    { kind: 'qi', amount: qi },
    {
      kind: 'text',
      text: 'When the pool is empty, you rise and leave the grotto behind.',
    },
  ],
  icon: qiIcon,
  name: 'Bloom-Touched Qi Pool',
  description: 'A still pool of qi, its surface dusted with jade pollen.',
  rarity,
  condition: '1',
});

const createSpiritStoneDeposit = (amount: string, rarity: Rarity): MineChamber => ({
  kind: 'spiritStone',
  amount,
  icon: spiritStoneMineIcon,
  name: 'Unrefined Spirit Stone Deposit',
  description: 'A vein of unrefined Spirit Stones running through the jade.',
  rarity,
  condition: '1',
});

const pillCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: bloomedCirculationPillMap.pillarCreation.name }, rarity: 'mundane' },
    { item: { name: bloomedJadeBodyPillMap.pillarCreation.name }, rarity: 'mundane' },
    { item: { name: bloomPhoenixPillV.name }, rarity: 'mundane' },
  ],
  intro:
    'Behind an ancient, sealed door lies a cache of bloom-infused pills, left untouched for centuries.',
  outro: 'With the cache emptied, you leave the chamber behind.',
  quantity: 3,
  icon: pillCacheIcon,
  name: 'Bloomed Pill Cache',
  description: 'An ancient cache of bloom-infused pills',
  rarity: 'resplendent',
  condition: '1',
};

const jadewombSanctum: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'The tunnel widens into a chamber so saturated with bloom that the air sits heavy in your lungs. Pale green jade-dust drifts through the lamp-glow and settles on your sleeves, mixing with your sweat to become sticky against your skin. It is nothing, however, before the sight at the heart of the chamber. A bloated, loathsome beast.',
    },
    {
      kind: 'combat',
      enemies: [jadewombMatron],
      victory: [
        {
          kind: 'text',
          text: 'A final blow and the beast shatters against the wall. Flesh and jade alike split apart, and from within tumble a cascade of half-digested remains. Little remains intact, but you do manage to salvage a single piece from the disgusting heap.',
        },
        {
          kind: 'dropItem',
          items: [
            {
              item: {
                name: bloomTouchedSporeV.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: jadewaveCuirassV.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: jadeshellTortoiseV.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: hollowJadeHeartV.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
          ],
          count: '1',
        },
        {
          kind: 'text',
          text: 'Placing your salvaged item in your bag, you make your way out of the chamber, the taste of bitter green resin coating your tongue.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: "Your knees go out beneath you. You drag yourself back along the chamber floor and out through the tunnel mouth before the beast's next breath comes, the taste of bitter green resin coating your tongue.",
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairIcon,
  name: 'Jadewomb Sanctum',
  description: 'A chamber thick with the bloom, and home to a loathesome beast.',
  rarity: 'resplendent',
  condition: '1',
};

export const yuMaiVEarly: MineChamber[] = [
  jadeDeposit,
  { ...shardDepositV, rarity: 'empowered' },
  createQiPool('' + Math.floor(getRealmQi('pillarCreation', 'Early') * 0.6 * 2), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(40000, 'pillarCreation', 'Early'), 'empowered'),
];

export const yuMaiVMid: MineChamber[] = [
  { ...jadeDeposit, realmProgress: 'Middle' },
  { ...shardDepositV, rarity: 'empowered', realmProgress: 'Middle' },
  { ...pillCache, realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('pillarCreation', 'Middle') * 0.6 * 2.5), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(45000, 'pillarCreation', 'Middle'), 'empowered'),
];

export const yuMaiVLate: MineChamber[] = [
  { ...jadeDeposit, realmProgress: 'Late' },
  { ...shardDepositV, rarity: 'incandescent', realmProgress: 'Late' },
  { ...pillCache, realmProgress: 'Late' },
  createQiPool('' + Math.floor(getRealmQi('pillarCreation', 'Late') * 0.6 * 3), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(50000, 'pillarCreation', 'Late'), 'empowered'),
  { ...jadewombSanctum, realmProgress: 'Late' },
];
