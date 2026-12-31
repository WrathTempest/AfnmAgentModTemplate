import { MineChamber } from '../../../types/mine';
import { Rarity } from '../../../types/rarity';

import qiIcon from '../../../assets/screens/mine/jadeQiPool.png';
import shardMineIcon from '../../../assets/screens/mine/jadeShardMine.png';
import spiritStoneMineIcon from '../../../assets/screens/mine/jadeGoldMine.png';
import { jadeVeinIcons } from './jadeVeinIcons';
import yuMaiJadeIcon from '../../../assets/item/ore/YuMaiJadeDeposit.png';
import pillCacheIcon from '../../../assets/screens/mine/jadePillCache.png';
import furyLairIcon from '../../../assets/screens/mine/jadeBossLair.png';

import { getRealmQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { uncutYuMaiShard } from '../../items/tokens/uncutYuMaiShard';
import { bloomPhoenixPillVI } from '../../items/pills/combatPills/bloomPhoenixPill';
import { bloomedCirculationPillMap } from '../../items/pills/combatPills/circulationPill';
import { bloomedJadeBodyPillMap } from '../../items/pills/combatPills/jadeBodyPill';
import { shardsVI } from '../../items/technique/shard';
import { bloomstoneColossus } from '../../monsters/yuMai/bloomstoneColossus';
import { bloomTouchedSporeVI } from '../../items/artefacts/bloomTouchedSpore';
import { jadeBloomtongueVI } from '../../items/artefacts/jadeBloomtongue';
import { bloomveinCarapaceVI } from '../../items/clothing/bloomveinCarapace';
import { jadewaveCuirassVI } from '../../items/clothing/jadewaveCuirass';
import { jadeshellTortoiseVI } from '../../items/mount/jadeshellTortoise';
import { hollowJadeHeartVI } from '../../items/talisman/hollowJadeHeart';
import { jadesparkSealVI } from '../../items/talisman/jadesparkSeal';

const jadeDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    ...Object.values(uncutYuMaiShard.lifeFlourishing).map((e) => ({
      item: e.name,
      rarity: e.rarity,
    })),
    // Double the weight of the empowered shard so it drops more often than
    // the higher-rarity uncut shards; the empowered tier holds the Fenge and
    // Zhong channelling shards needed to craft Fenli and Tiaofen.
    {
      item: uncutYuMaiShard.lifeFlourishing.empowered.name,
      rarity: uncutYuMaiShard.lifeFlourishing.empowered.rarity,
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

const shardDepositVI: MineChamber = {
  kind: 'ore',
  ores: shardsVI.map((e) => ({ item: e.name, rarity: 'mundane' as Rarity })),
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
    { item: { name: bloomedCirculationPillMap.lifeFlourishing.name }, rarity: 'mundane' },
    { item: { name: bloomedJadeBodyPillMap.lifeFlourishing.name }, rarity: 'mundane' },
    { item: { name: bloomPhoenixPillVI.name }, rarity: 'mundane' },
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

const bloomstoneSanctum: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'The tunnel breaks open into a wide chamber, the floor strewn with broken jade slabs and the air dry with stone-dust. A slow pulse runs through the rock beneath your feet, timed to a green glow at the far wall. What you took for fallen rubble there shifts and rises, jade slabs grinding into place along its back. A faceless giant of bloom-shot stone.',
    },
    {
      kind: 'combat',
      enemies: [bloomstoneColossus],
      victory: [
        {
          kind: 'text',
          text: "A final blow and the giant's chest splits, the bloom-shine at its core guttering out. The stone-body folds in on itself, the rubble that was its shape scattering in a long avalanche across the floor. You pick through the slumped wreckage and lift what is still whole from the dust.",
        },
        {
          kind: 'dropItem',
          items: [
            {
              item: {
                name: bloomTouchedSporeVI.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: jadeBloomtongueVI.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: bloomveinCarapaceVI.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: jadewaveCuirassVI.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: jadeshellTortoiseVI.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: hollowJadeHeartVI.name,
                hiddenPotential: 1,
              },
              amount: '1',
            },
            {
              item: {
                name: jadesparkSealVI.name,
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
          text: "A jade slab catches you across the chest and folds you to the floor. You drag yourself back along the chamber floor and out through the tunnel mouth before the giant's next step lands, stone-dust thick in your lungs.",
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairIcon,
  name: 'Bloomstone Sanctum',
  description: 'A rubble-strewn chamber housing a bloom-cored stone giant.',
  rarity: 'resplendent',
  condition: '1',
};

export const yuMaiVIEarly: MineChamber[] = [
  jadeDeposit,
  { ...shardDepositVI, rarity: 'empowered' },
  createQiPool('' + Math.floor(getRealmQi('lifeFlourishing', 'Early') * 0.6 * 2), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(48000, 'lifeFlourishing', 'Early'), 'empowered'),
];

export const yuMaiVIMid: MineChamber[] = [
  { ...jadeDeposit, realmProgress: 'Middle' },
  { ...shardDepositVI, rarity: 'empowered', realmProgress: 'Middle' },
  { ...pillCache, realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('lifeFlourishing', 'Middle') * 0.6 * 2.5), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(55000, 'lifeFlourishing', 'Middle'), 'empowered'),
];

export const yuMaiVILate: MineChamber[] = [
  { ...jadeDeposit, realmProgress: 'Late' },
  { ...shardDepositVI, rarity: 'incandescent', realmProgress: 'Late' },
  { ...pillCache, realmProgress: 'Late' },
  createQiPool('' + Math.floor(getRealmQi('lifeFlourishing', 'Late') * 0.6 * 3), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(62000, 'lifeFlourishing', 'Late'), 'empowered'),
  { ...bloomstoneSanctum, realmProgress: 'Late' },
];
