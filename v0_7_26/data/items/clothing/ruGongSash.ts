import { ClothingItem, Realm, realms, realmToTier } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { bloodReservoir } from '../../techniques/blood/blood';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

/** Sublime-only, matching the rest of the clothing line. */
const sublimeHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
  alchemical: harmonyStacksStep('reservoirStacks', bloodReservoir.name, 5, {
      step: 2,
      tooltip: 'Increase <name>{buff}</name> gained each round by <num>{change}</num>',
    }),
};

import icon from '../../../assets/item/clothing/ruGongSash.png';

const makeBaseItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.5),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    bloodBoost: 10,
  },
  name: `Ru Gong Sash (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ru Gong Sash (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReservoir,
            amount: {
              value: (realms.indexOf(realm) + 1) * 2,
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
    bloodBoost: 20,
  },
  name: `Ru Gong Sash+ (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ru Gong Sash+ (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReservoir,
            amount: {
              value: (realms.indexOf(realm) + 1) * 3,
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
    bloodBoost: 30,
  },
  name: `Ru Gong Sash S (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ru Gong Sash S (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: bloodReservoir,
            amount: {
              value: (realms.indexOf(realm) + 1) * 4,
              stat: undefined,
              upgradeKey: 'reservoirStacks',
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

export const ruGongSashes: ClothingItem[] = realms.map(makeBaseItem);
export const ruGongSashesPlus: ClothingItem[] = realms.map(makePerfectItem);
export const ruGongSashesS: ClothingItem[] = realms.map(makeSublimeItem);

export const ruGongSashesMap: Record<Realm, ClothingItem> = ruGongSashes.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const ruGongSashesPlusMap: Record<Realm, ClothingItem> = ruGongSashesPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const ruGongSashesSMap: Record<Realm, ClothingItem> = ruGongSashesS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const allRuGongSashes = [...ruGongSashes, ...ruGongSashesPlus, ...ruGongSashesS];
