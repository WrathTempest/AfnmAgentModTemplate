import { MineChamber } from '../../types/mine';
import { bloodIron } from '../items/material/iron';
import { pureDragonJade } from '../items/material/jade';

import ironMineIcon from '../../assets/screens/mine/ironMine.png';
import goldMineIcon from '../../assets/screens/mine/goldMine.png';
import copperMineIcon from '../../assets/screens/mine/copperMine.png';
import jadeMineIcon from '../../assets/screens/mine/jadeMine.png';
import qiIcon from '../../assets/screens/mine/qiPool.png';
import shardMineIcon from '../../assets/screens/mine/shardMine.png';
import pillCacheIcon from '../../assets/screens/mine/pillCache.png';
import equipmentCacheIcon from '../../assets/screens/mine/equipmentCache.png';
import furyLairIcon from '../../assets/screens/mine/furyLair.png';
import furyLairPlusIcon from '../../assets/screens/mine/furyLairPlus.png';

import { shardsIII } from '../items/technique/shard';
import { cloudyDragonJade } from '../items/treasure/mine';
import { Rarity } from '../../types/rarity';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { ancientHealingPillMap } from '../items/pills/combatPills/healingPill';
import { ancientRegenPillMap } from '../items/pills/combatPills/regenPill';
import { dragoneyeGold, goldsand } from '../items/material/gold';
import { ancientPulseHealPillMap } from '../items/pills/combatPills/pulseHealPill';
import { getRealmQi } from '../../util/getMaxQi';
import { deepCopper, shimmeringCopperite } from '../items/material/copper';
import { ancientArtefactShardIII, ancientArmourShardIII } from '../items/material/ancientShard';
import { yinyingFury } from '../monsters/mine/yinyingFury';
import { alphaPlus } from '../../util/alphaBuff';
import { bulgingShadowCore } from '../items/trophies/bulgingShadowCore';
import { ancientBarrierPillMap } from '../items/pills/combatPills/barrierPill';

const ironDeposit: MineChamber = {
  kind: 'ore',
  ores: [{ item: bloodIron.name, rarity: 'mundane' }],
  quantity: 4,
  icon: ironMineIcon,
  name: 'Blood Iron Deposit',
  description: 'Contains mineable veins of Blood Iron',
  rarity: 'mundane',
  condition: '1',
};

const goldDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: dragoneyeGold.name, rarity: 'empowered' },
    { item: goldsand.name, rarity: 'mundane' },
  ],
  quantity: 4,
  icon: goldMineIcon,
  name: 'Dragoneye Gold Deposit',
  description: 'Contains mineable veins of Dragoneye Gold',
  rarity: 'qitouched',
  condition: '1',
};

const copperDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: shimmeringCopperite.name, rarity: 'empowered' },
    { item: deepCopper.name, rarity: 'mundane' },
  ],
  quantity: 4,
  icon: copperMineIcon,
  name: 'Deep Copper Deposit',
  description: 'Contains mineable veins of Deep Copper',
  rarity: 'qitouched',
  condition: '1',
};

const jadeDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: pureDragonJade.name, rarity: 'empowered' },
    { item: cloudyDragonJade.name, rarity: 'mundane' },
  ],
  quantity: 4,
  icon: jadeMineIcon,
  name: 'Dragon Jade Deposit',
  description: 'Contains mineable veins of Dragon Jade',
  rarity: 'qitouched',
  condition: '1',
};

const shardDeposit: MineChamber = {
  kind: 'ore',
  ores: shardsIII.map((e) => ({ item: e.name, rarity: 'mundane' })),
  quantity: 10,
  icon: shardMineIcon,
  name: 'Technique Shard Deposit',
  description: 'Contains mineable veins of assorted Technique Shards',
  rarity: 'empowered',
  condition: '1',
};

const createQiPool = (qi: string, rarity: Rarity): MineChamber => {
  return {
    kind: 'event',
    event: [
      {
        kind: 'text',
        text: 'A shimmering pool of raw qi greets you in the small cavern at the end of the tunnels. Energy pulses off it in intoxicating waves, drawing you in to sit by its side. Crossing your legs, you breathe deep and begin drawing the qi into your dantian.',
      },
      {
        kind: 'qi',
        amount: qi,
      },
      {
        kind: 'text',
        text: 'When the pool is finally depleted, you leave the barren chamber behind.',
      },
    ],
    icon: qiIcon,
    name: 'Unrefined Qi Pool',
    description: 'A pool of raw Qi that can be absorbed',
    rarity: rarity,
    condition: '1',
  };
};

const pillCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: ancientFlaringPillMap.qiCondensation.name }, rarity: 'mundane' },
    { item: { name: ancientHealingPillMap.qiCondensation.name }, rarity: 'mundane' },
    { item: { name: ancientRegenPillMap.qiCondensation.name }, rarity: 'mundane' },
    { item: { name: ancientPulseHealPillMap.qiCondensation.name }, rarity: 'mundane' },
    { item: { name: ancientBarrierPillMap.qiCondensation.name }, rarity: 'mundane' },
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of an array of alchemy apparatus. Dust lies thick over it, and centuries of abandonment have reduced most of it to unusable rubble. You do however manage to recover a few pills from a storage chest, and tuck them away.',
  outro: 'With the cache empty, you leave the chamber behind.',
  quantity: 2,
  icon: pillCacheIcon,
  name: 'Pill Cache',
  description: 'A long abandoned cache of alchemical pills',
  rarity: 'incandescent',
  condition: '1',
};

const equipmentCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: ancientArtefactShardIII.name }, rarity: 'mundane' },
    { item: { name: ancientArmourShardIII.name }, rarity: 'mundane' },
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of armour stands and weapon racks. Dust lies thick over everything, and centuries of abandonment have reduced most of it to unusable rubble. You do however manage to recover a piece of equipment from a storage chest, still thrumming with barely contained power, and tuck it away.',
  outro: 'With the cache empty, you leave the chamber behind.',
  quantity: 1,
  icon: equipmentCacheIcon,
  name: 'Equipment Cache',
  description: 'A long abandoned cache of equipment',
  rarity: 'incandescent',
  condition: '1',
};

const furyLair: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: `The shadows grow thicker and thicker as you approach the lair, until they almost seem to push back against you, tingling against your skin and sapping your strength. Then, you enter the chamber itself. At its heart lurks the fury, held up by a churning cloud of shadow. A malevolence emanates from it, starkly noticeable in the otherwise featureless expanses of rock. This thing hates you, hates everything alive, and will stop at nothing until all lie dead.`,
    },
    {
      kind: 'combat',
      enemies: [yinyingFury],
      victory: [
        {
          kind: 'text',
          text: 'Finally the Fury collapses into the smoke-shadows it came from, leaving behind nothing but the hardened orb that made up its core. As you collect it, the shadows around you fade a little, the weight in the air lifting to something merely uncomfortable.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The creature proves too strong for you, and you are forced to flee.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairIcon,
  name: `Fury Lair`,
  description:
    'The lair of a Yinying Fury, one of the many sources of the shadows that fill the mine',
  rarity: 'resplendent',
  condition: '1',
};

const furyAlpha = alphaPlus(yinyingFury);
furyAlpha.drops = [...furyAlpha.drops, { item: bulgingShadowCore, chance: 1, amount: 1 }];

const furyLairPlus: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: `The shadows grow thicker and thicker as you approach the lair, until they almost seem to push back against you, tingling against your skin and sapping your strength. Then, you enter the chamber itself. At its heart lurks the fury, held up by a churning cloud of shadow. A malevolence emanates from it, starkly noticeable in the otherwise featureless expanses of rock. This thing hates you, hates everything alive, and will stop at nothing until all lie dead.`,
    },
    {
      kind: 'combat',
      enemies: [furyAlpha],
      victory: [
        {
          kind: 'text',
          text: 'Finally the Fury collapses into the smoke-shadows it came from, leaving behind nothing but the hardened orb that made up its core. As you collect it, the shadows around you fade a little, the weight in the air lifting to something merely uncomfortable.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The creature proves too strong for you, and you are forced to flee.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairPlusIcon,
  name: `Fury+ Lair`,
  description:
    'The lair of a Yinying Fury Alpha+, one of the many sources of the shadows that fill the mine',
  rarity: 'incandescent',
  condition: '1',
};

export const iiiEarly: MineChamber[] = [
  { ...ironDeposit, rarity: 'mundane' },
  { ...goldDeposit, rarity: 'qitouched' },
  { ...jadeDeposit, rarity: 'qitouched' },
  { ...copperDeposit, rarity: 'qitouched' },
  { ...shardDeposit, rarity: 'empowered' },
  createQiPool('' + Math.floor(getRealmQi('qiCondensation', 'Early') * 0.6), 'empowered'),
];

export const iiiMid: MineChamber[] = [
  { ...ironDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...goldDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...copperDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...jadeDeposit, rarity: 'mundane', realmProgress: 'Middle' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('qiCondensation', 'Middle') * 0.6), 'qitouched'),
  { ...pillCache, rarity: 'incandescent' },
  { ...equipmentCache, rarity: 'incandescent' },

  // duplicate
  { ...ironDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...goldDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...copperDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...jadeDeposit, rarity: 'mundane', realmProgress: 'Middle' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('qiCondensation', 'Middle') * 0.6), 'qitouched'),
  { ...pillCache, rarity: 'incandescent' },
  { ...equipmentCache, rarity: 'incandescent' },

  { ...furyLair, rarity: 'incandescent' },
];

export const iiiLate: MineChamber[] = [
  { ...ironDeposit, rarity: 'qitouched', realmProgress: 'Late' },
  { ...goldDeposit, rarity: 'qitouched', realmProgress: 'Late' },
  { ...copperDeposit, rarity: 'qitouched', realmProgress: 'Late' },
  { ...jadeDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Late' },
  createQiPool('' + Math.floor(getRealmQi('qiCondensation', 'Late') * 0.6), 'qitouched'),
  { ...pillCache, rarity: 'empowered' },
  { ...equipmentCache, rarity: 'empowered' },

  // duplicate
  { ...ironDeposit, rarity: 'qitouched', realmProgress: 'Late' },
  { ...goldDeposit, rarity: 'qitouched', realmProgress: 'Late' },
  { ...copperDeposit, rarity: 'qitouched', realmProgress: 'Late' },
  { ...jadeDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Late' },
  createQiPool('' + Math.floor(getRealmQi('qiCondensation', 'Late') * 0.6), 'qitouched'),
  { ...pillCache, rarity: 'empowered' },
  { ...equipmentCache, rarity: 'empowered' },

  { ...furyLair, rarity: 'incandescent' },
  { ...furyLairPlus, rarity: 'incandescent' },
];
