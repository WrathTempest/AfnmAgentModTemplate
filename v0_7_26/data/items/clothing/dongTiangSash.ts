import { ClothingItem, Realm, realms, realmToTier } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/dongTiangSash.png';
import { fragrantBlossom, rot } from '../../techniques/blossom/blossom';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

/** Sublime-only, matching the rest of the clothing line. */
const sublimeHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
  alchemical: harmonyStacksStep('blossomStacks', fragrantBlossom.name, 5, {
    tooltip: 'Increase <name>{buff}</name> gained each round by <num>{change}</num>',
  }),
};

const makeBaseItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.5),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    blossomBoost: 10,
  },
  name: `Dong Tiang Sash (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Dong Tiang Sash (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            amount: {
              value: realms.indexOf(realm) * 2,
              stat: undefined,
              upgradeKey: 'blossomStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: rot,
            amount: {
              value: Math.ceil(realms.indexOf(realm) / 2),
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: realm,
});

const makePerfectItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.7),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    blossomBoost: 20,
  },
  name: `Dong Tiang Sash+ (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Dong Tiang Sash+ (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            amount: {
              value: realms.indexOf(realm) * 2,
              stat: undefined,
              upgradeKey: 'blossomStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: rot,
            amount: {
              value: Math.ceil(realms.indexOf(realm) / 2),
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: realm,
});

const makeSublimeItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.9),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    blossomBoost: 30,
  },
  name: `Dong Tiang Sash S (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Dong Tiang Sash S (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: fragrantBlossom,
            amount: {
              value: realms.indexOf(realm) * 2,
              stat: undefined,
              upgradeKey: 'blossomStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: rot,
            amount: {
              value: Math.ceil(realms.indexOf(realm) / 2),
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: realm,
  upgradeHarmonies: sublimeHarmonies,
});

export const dongTiangSashes: ClothingItem[] = realms.map(makeBaseItem);
export const dongTiangSashesPlus: ClothingItem[] = realms.map(makePerfectItem);
export const dongTiangSashesS: ClothingItem[] = realms.map(makeSublimeItem);

export const dongTiangSashesMap: Record<Realm, ClothingItem> = dongTiangSashes.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const dongTiangSashesPlusMap: Record<Realm, ClothingItem> = dongTiangSashesPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const dongTiangSashesSMap: Record<Realm, ClothingItem> = dongTiangSashesS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const allDongTiangSashes = [...dongTiangSashes, ...dongTiangSashesPlus, ...dongTiangSashesS];
