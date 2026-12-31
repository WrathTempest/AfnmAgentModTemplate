import { CauldronItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/cauldron/ragingQiCauldron.png';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { CraftingBuff } from '../../../types';

const ragingQiBuff: CraftingBuff = {
  name: 'Raging Qi',
  icon: icon,
  canStack: false,
  stats: {
    control: {
      value: 0.2,
      stat: 'control',
      eqn: `(pool/maxpool)`,
      upgradeKey: 'buffControl',
    },
    intensity: {
      value: 0.2,
      stat: 'intensity',
      eqn: `(pool/maxpool)`,
      upgradeKey: 'buffIntensity',
    },
  },
  tooltip: `Bonus control and intensity max out with a full Qi Pool.`,
  effects: [],
  stacks: 1,
  displayLocation: 'avatar',
};

export const ragingQiCauldrons: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(e, 'Late', { pool: 1.1, control: 0, intensity: 0 }, 'cauldron'),
  name: `Raging Qi Cauldron (${realmToTier[e]})`,
  buffs: [
    {
      buff: ragingQiBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  description:
    "A cauldron that contains a number of qi storage chambers which can be used as stores of qi during the craft, or as fierce injection tanks to empower the user's technique.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const ragingQiCauldronMap: Record<Realm, CauldronItem> = ragingQiCauldrons.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);

export const ragingQiCauldronsPlus: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(e, 'Late', { pool: 1.3, control: 0, intensity: 0 }, 'cauldron'),
  name: `Raging Qi Cauldron+ (${realmToTier[e]})`,
  buffs: [
    {
      buff: ragingQiBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  description:
    "A cauldron that contains a number of qi storage chambers which can be used as stores of qi during the craft, or as fierce injection tanks to empower the user's technique.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ragingQiCauldronPlusMap: Record<Realm, CauldronItem> = ragingQiCauldronsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);

export const ragingQiCauldronsS: CauldronItem[] = realms.map((e) => ({
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(e, 'Late', { pool: 1.6, control: 0, intensity: 0 }, 'cauldron'),
  name: `Raging Qi Cauldron S (${realmToTier[e]})`,
  buffs: [
    {
      buff: ragingQiBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  description:
    "A cauldron that contains a number of qi storage chambers which can be used as stores of qi during the craft, or as fierce injection tanks to empower the user's technique.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('buffControl', 'Qi Control', {
        threshold: 13,
        percent: 100,
        tooltip: `Increase <name>${ragingQiBuff.name}</name>'s <name>Qi Control</name> by <num>{change}%</num>`,
      }),
    resonance: harmonyStatUpgrade('buffIntensity', 'Qi Intensity', {
        threshold: 13,
        percent: 100,
        tooltip: `Increase <name>${ragingQiBuff.name}</name>'s <name>Qi Intensity</name> by <num>{change}%</num>`,
      }),
    forge: harmonyStatUpgrade('stats_maxpool', 'Max Qi Pool'),
  },
}));

export const ragingQiCauldronSMap: Record<Realm, CauldronItem> = ragingQiCauldronsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CauldronItem>,
);

export const ragingQiCauldronss = [
  ...ragingQiCauldrons,
  ...ragingQiCauldronsPlus,
  ...ragingQiCauldronsS,
];
