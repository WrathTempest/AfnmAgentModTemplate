import { MineChamber } from '../../types/mine';
import { tr } from '../../util/translation';
import { coldIron, ironOre } from '../items/material/iron';
import { netherJade } from '../items/material/jade';
import { oceanNephrite } from '../items/material/nephrite';

import ironMineIcon from '../../assets/screens/mine/ironMine.png';
import coldIronMineIcon from '../../assets/screens/mine/coldIronMine.png';
import jadeMineIcon from '../../assets/screens/mine/jadeMine.png';
import oceanNephriteMineIcon from '../../assets/screens/mine/oceanNephriteMine.png';
import qiIcon from '../../assets/screens/mine/qiPool.png';
import shardMineIcon from '../../assets/screens/mine/shardMine.png';
import resonatingSilverMineIcon from '../../assets/screens/mine/resonatingSilverMine.png';
import pillCacheIcon from '../../assets/screens/mine/pillCache.png';
import equipmentCacheIcon from '../../assets/screens/mine/equipmentCache.png';
import resonatingSilverTroveIcon from '../../assets/screens/mine/resonatingSilverTrove.png';
import goldwalkerLairIcon from '../../assets/screens/mine/goldwalkerLair.png';
import goldwalkerAlphaLairIcon from '../../assets/screens/mine/goldwalkerAlphaLair.png';

import fistShadowInfestedIcon from '../../assets/screens/mine/fistShadowInfested.png';
import blossomShadowInfestedIcon from '../../assets/screens/mine/blossomShadowInfested.png';
import cloudShadowInfestedIcon from '../../assets/screens/mine/cloudShadowInfested.png';
import weaponShadowInfestedIcon from '../../assets/screens/mine/weaponShadowInfested.png';
import bloodShadowInfestedIcon from '../../assets/screens/mine/bloodShadowInfested.png';
import celestialShadowInfestedIcon from '../../assets/screens/mine/celestialShadowInfested.png';

import { shardsII } from '../items/technique/shard';
import { milkNephrite, mortalJade } from '../items/treasure/mine';
import { fistShadowInfestedII } from '../monsters/mine/fistShadowInfested';
import { RealmProgress } from '../../types/realm';
import { EnemyEntity } from '../../types/entity';
import { Rarity } from '../../types/rarity';
import { blossomShadowInfestedII } from '../monsters/mine/blossomShadowInfested';
import { cloudShadowInfestedII } from '../monsters/mine/cloudShadowInfested';
import { weaponShadowInfestedII } from '../monsters/mine/weaponShadowInfested';
import { bloodShadowInfestedII } from '../monsters/mine/bloodShadowInfested';
import { celestialShadowInfestedII } from '../monsters/mine/celestialShadowInfested';
import { resonatingSilver } from '../items/material/resonatingSilver';
import { ancientArmourShardII, ancientArtefactShardII } from '../items/material/ancientShard';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { ancientHealingPillMap } from '../items/pills/combatPills/healingPill';
import { ancientRegenPillMap } from '../items/pills/combatPills/regenPill';
import { getRealmQi } from '../../util/getMaxQi';
import { resonatingSilverNugget } from '../items/trophies/resonatingSilverNugget';
import { yinyingGoldwalker } from '../monsters/mine/yinyingGoldwalker';
import { alphaPlus } from '../../util/alphaBuff';
import { goldspikeTrophy } from '../items/trophies/goldspikeTrophy';
import { meridianGoldshard } from '../items/material/meridianGoldshard';

const ironDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: ironOre.name, rarity: 'mundane' },
    { item: coldIron.name, rarity: 'qitouched' },
  ],
  quantity: 4,
  icon: ironMineIcon,
  name: 'Iron Deposit',
  description: 'Contains mineable veins of Iron',
  rarity: 'mundane',
  condition: '1',
};

const coldIronDeposit: MineChamber = {
  kind: 'ore',
  ores: [{ item: coldIron.name, rarity: 'mundane' }],
  quantity: 4,
  icon: coldIronMineIcon,
  name: 'Cold Iron Deposit',
  description: 'Contains mineable veins of Cold Iron',
  rarity: 'empowered',
  condition: '1',
};

const jadeDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: netherJade.name, rarity: 'qitouched' },
    { item: mortalJade.name, rarity: 'mundane' },
  ],
  quantity: 4,
  icon: jadeMineIcon,
  name: 'Nether Jade Deposit',
  description: 'Contains mineable veins of Nether Jade',
  rarity: 'qitouched',
  condition: '1',
};

const nephriteDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: oceanNephrite.name, rarity: 'qitouched' },
    { item: milkNephrite.name, rarity: 'mundane' },
  ],
  quantity: 4,
  icon: oceanNephriteMineIcon,
  name: 'Nephrite Deposit',
  description: 'Contains mineable veins of Ocean Nephrite',
  rarity: 'incandescent',
  condition: '1',
};

const shardDeposit: MineChamber = {
  kind: 'ore',
  ores: shardsII.map((e) => ({ item: e.name, rarity: 'mundane' })),
  quantity: 10,
  icon: shardMineIcon,
  name: 'Technique Shard Deposit',
  description: 'Contains mineable veins of assorted Technique Shards',
  rarity: 'empowered',
  condition: '1',
};

const resonatingSilverDeposit: MineChamber = {
  kind: 'ore',
  ores: [{ item: resonatingSilver.name, rarity: 'mundane' }],
  quantity: 4,
  icon: resonatingSilverMineIcon,
  name: 'Resonating Silver Deposit',
  description: 'Contains mineable veins of Resonating Silver',
  rarity: 'qitouched',
  condition: '1',
};

const resonatingSilverTrove: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: "Eventually, the corridor opens out to a small cavern, glittering veins of ore twisting along its shadowed walls. There's no sign of any threats, but you know that will not last. With a sense of urgency, you set about harvesting what you can from the walls.",
    },
    {
      kind: 'addMultipleItem',
      items: [
        {
          item: {
            name: resonatingSilver.name,
          },
          amount: '20',
        },
        {
          item: {
            name: resonatingSilverNugget.name,
          },
          amount: '1',
        },
      ],
    },
    {
      kind: 'text',
      text: 'When the last vein is finally depleted, you leave the cavern behind.',
    },
  ],
  icon: resonatingSilverTroveIcon,
  name: 'Resonating Silver Trove',
  description: 'Contains a large number of mineable veins of Resonating Silver',
  rarity: 'incandescent',
  condition: '1',
};

const createQiPool = (qi: string, rarity: Rarity): MineChamber => {
  return {
    kind: 'event',
    event: [
      {
        kind: 'text',
        text: 'A shimmering pool of raw qi greets you in the small cavern at the end of the tunnels. Energy pulses off it in intoxicating waves, drawing you in to sit by its side. Crossing your legs, you breath deep and begin drawing the qi into your dantian.',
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

const shadowInfested: { element: string; enemy: EnemyEntity; icon: string }[] = [
  { element: 'Fist', enemy: fistShadowInfestedII, icon: fistShadowInfestedIcon },
  { element: 'Blossom', enemy: blossomShadowInfestedII, icon: blossomShadowInfestedIcon },
  { element: 'Cloud', enemy: cloudShadowInfestedII, icon: cloudShadowInfestedIcon },
  { element: 'Weapon', enemy: weaponShadowInfestedII, icon: weaponShadowInfestedIcon },
  { element: 'Blood', enemy: bloodShadowInfestedII, icon: bloodShadowInfestedIcon },
  { element: 'Celestial', enemy: celestialShadowInfestedII, icon: celestialShadowInfestedIcon },
];
const createShadowCombats = (tier: RealmProgress, rarity: Rarity): MineChamber[] => {
  return shadowInfested.map((e) => {
    let dropChance = 1;
    switch (tier) {
      case 'Early':
        dropChance = 0.3;
        break;
      case 'Middle':
        dropChance = 0.6;
        break;
      case 'Late':
        dropChance = 0.9;
        break;
    }

    const enemy = { ...e.enemy };
    enemy.realmProgress = tier;
    enemy.drops = enemy.drops.map((e) => ({ ...e }));
    for (let i = 1; i < enemy.drops.length; i++) {
      enemy.drops[i].chance = dropChance;
    }

    const chamber: MineChamber = {
      kind: 'event',
      event: [
        {
          kind: 'text',
          text: tr(
            '{element} aspected qi roils out from within the cavern ahead, boiling off the body of the twisted figure waiting at its center. The once-disciple is shrouded by the shadows that infest the mine, tendrils of the strangely conscious matter spinning off to lick over the walls. There is something... sad about the sight, and you resolve to put the figure out of its misery.',
            { element: e.element },
          ),
        },
        {
          kind: 'combat',
          enemies: [enemy],
          victory: [
            {
              kind: 'text',
              text: 'Finally the figure falls before you, its body crumbling into dust as the shadow animating it dissipates. You offer a quick prayer over its remains, before leaving the cavern behind.',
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
      icon: e.icon,
      name: `Shadow Infested (${e.element})`,
      displayName: tr('Shadow Infested ({element})', { element: e.element }),
      description: 'The shadow infested remains of a former cultivator lurks here',
      rarity: rarity,
      condition: '1',
    };
    return chamber;
  });
};

const pillCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: ancientFlaringPillMap.meridianOpening.name }, rarity: 'mundane' },
    { item: { name: ancientHealingPillMap.meridianOpening.name }, rarity: 'mundane' },
    { item: { name: ancientRegenPillMap.meridianOpening.name }, rarity: 'mundane' },
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of an array of alchemy apparatus. Dust lies thick over it, and the long centuries of abandonment have reduced most of it to unusable rubble. You do however manage to recover a few pills from a storage chest, and tuck them away.',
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
    { item: { name: ancientArtefactShardII.name }, rarity: 'mundane' },
    { item: { name: ancientArmourShardII.name }, rarity: 'mundane' },
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of an array of armour. Dust lies thick over it, and the long centuries of abandonment have reduced most of it to unusable rubble. You do however manage to recover a piece of equipment from a storage chest, still thrumming with barely contained power, and tuck it away.',
  outro: 'With the cache empty, you leave the chamber behind.',
  quantity: 1,
  icon: equipmentCacheIcon,
  name: 'Equipment Cache',
  description: 'A long abandoned cache of equipment',
  rarity: 'incandescent',
  condition: '1',
};

const goldwalkerLair: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: `Shimmering gold replaces the drab grey of the walls of the mine as you enter the lair of the Goldwalker. As you creep carefully forward you pass the shattered and petrified remains of a dozen men and women, cultivators who failed to escape the touch of the deadly beast. Then, the hulking figure of the beast itself stands before you.`,
    },
    {
      kind: 'combat',
      enemies: [yinyingGoldwalker],
      victory: [
        {
          kind: 'text',
          text: 'Finally the Goldwalker falls before your might, collapsing down into smoke and golden dust. Immediately, the gold lining the walls around you begins to crumble with it, and you just barely manage to escape from being buried.',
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
  icon: goldwalkerLairIcon,
  name: `Goldwalker Lair`,
  description:
    'The lair of a Yinying Goldwalker, filled with the petrified remains of those that ventured blindly into its reach',
  rarity: 'empowered',
  bellSignal: 'goldwalker',
  condition: '1',
};

const alphaPlusGoldwalker = alphaPlus(yinyingGoldwalker);
alphaPlusGoldwalker.drops = [
  { item: meridianGoldshard, chance: 1, amount: 1 },
  { item: goldspikeTrophy, chance: 1, amount: 1 },
];
const goldwalkerAlphaLair: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: `Shimmering gold replaces the drab grey of the walls of the mine as you enter the lair of the Goldwalker. As you creep carefully forward you pass the shattered and petrified remains of a dozen men and women, cultivators who failed to escape the touch of the deadly beast. Then, the hulking figure of the beast itself stands before you, blazing with a deadly power.`,
    },
    {
      kind: 'combat',
      enemies: [alphaPlusGoldwalker],
      victory: [
        {
          kind: 'text',
          text: 'Finally the Goldwalker falls before your might, collapsing down into smoke and golden dust. Immediately, the gold lining the walls around you begins to crumble with it, and you just barely manage to escape from being buried.',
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
  icon: goldwalkerAlphaLairIcon,
  name: `Goldwalker Alpha+ Lair`,
  description:
    'The lair of a greatly empowered Yinying Goldwalker, filled with the petrified remains of those that ventured blindly into its reach',
  rarity: 'incandescent',
  bellSignal: 'goldwalker',
  condition: '1',
};

export const iiEarly: MineChamber[] = [
  { ...ironDeposit, rarity: 'mundane' },
  { ...coldIronDeposit, rarity: 'qitouched' },
  { ...jadeDeposit, rarity: 'qitouched' },
  { ...nephriteDeposit, rarity: 'incandescent' },
  { ...shardDeposit, rarity: 'empowered' },
  createQiPool('' + Math.floor(getRealmQi('meridianOpening', 'Early') * 0.6), 'empowered'),
];

export const iiMid: MineChamber[] = [
  { ...ironDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...coldIronDeposit, rarity: 'mundane', realmProgress: 'Middle' },
  { ...jadeDeposit, rarity: 'mundane', realmProgress: 'Middle' },
  { ...nephriteDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('meridianOpening', 'Middle') * 0.6), 'qitouched'),
  { ...pillCache, rarity: 'incandescent' },
  { ...equipmentCache, rarity: 'incandescent' },

  // duplicate
  { ...ironDeposit, rarity: 'qitouched', realmProgress: 'Middle' },
  { ...coldIronDeposit, rarity: 'mundane', realmProgress: 'Middle' },
  { ...jadeDeposit, rarity: 'mundane', realmProgress: 'Middle' },
  { ...nephriteDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('meridianOpening', 'Middle') * 0.6), 'qitouched'),
  { ...pillCache, rarity: 'incandescent' },
  { ...equipmentCache, rarity: 'incandescent' },

  ...createShadowCombats('Middle', 'incandescent'),
];

export const iiLate: MineChamber[] = [
  { ...coldIronDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...jadeDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...nephriteDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...resonatingSilverDeposit, rarity: 'mundane', realmProgress: 'Late' },
  createQiPool('' + Math.floor(getRealmQi('meridianOpening', 'Late') * 0.6), 'empowered'),
  { ...pillCache, rarity: 'empowered' },
  { ...equipmentCache, rarity: 'empowered' },
  { ...goldwalkerLair },
  // duplicate
  { ...resonatingSilverDeposit, rarity: 'mundane', realmProgress: 'Late' },
  { ...resonatingSilverDeposit, rarity: 'mundane', realmProgress: 'Late' },
  { ...resonatingSilverDeposit, rarity: 'mundane', realmProgress: 'Late' },

  { ...coldIronDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Late' },
  { ...resonatingSilverDeposit, rarity: 'mundane', realmProgress: 'Late' },
  { ...goldwalkerLair },
  createQiPool('' + Math.floor(getRealmQi('meridianOpening', 'Late') * 0.6), 'empowered'),
  { ...pillCache, rarity: 'empowered' },
  { ...equipmentCache, rarity: 'empowered' },
  { ...equipmentCache, rarity: 'empowered' },

  ...createShadowCombats('Late', 'resplendent'),

  { ...goldwalkerAlphaLair },
  { ...resonatingSilverTrove, rarity: 'incandescent' },
];
