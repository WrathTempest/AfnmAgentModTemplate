import { ClothingItem, Realm, realms, realmToTier } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/yingMeihuaSash.png';
import { flow } from '../../techniques/fist/flow';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';

/** Sublime-only, matching the rest of the clothing line. */
const sublimeHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
};

const makeBaseItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.5),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    fistBoost: 10,
  },
  name: `Ying Meihua Sash (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ying Meihua Sash (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain {[0].amount} of {[0].buff}. Then, gain <num>1</num> stack of {[1].buff} for each <num>5</num> {[0].buff} (Maximum of {[1].max})',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: deadlyFocus,
            amount: {
              value: realms.indexOf(realm),
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 0.2,
              stat: undefined,
              scaling: deadlyFocus.name,
              max: {
                value: 5 * realms.indexOf(realm),
                stat: undefined,
              },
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
    fistBoost: 20,
  },
  name: `Ying Meihua Sash+ (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ying Meihua Sash+ (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain {[0].amount} of {[0].buff}. Then, gain <num>1</num> stack of {[1].buff} for each <num>5</num> {[0].buff} (Maximum of {[1].max})',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: deadlyFocus,
            amount: {
              value: realms.indexOf(realm),
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 0.2,
              stat: undefined,
              scaling: deadlyFocus.name,
              max: {
                value: 5 * realms.indexOf(realm),
                stat: undefined,
              },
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
    fistBoost: 30,
  },
  name: `Ying Meihua Sash S (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ying Meihua Sash S (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round, gain {[0].amount} of {[0].buff}. Then, gain <num>1</num> stack of {[1].buff} for each <num>5</num> {[0].buff} (Maximum of {[1].max})',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: deadlyFocus,
            amount: {
              value: realms.indexOf(realm),
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: flow,
            amount: {
              value: 0.2,
              stat: undefined,
              scaling: deadlyFocus.name,
              max: {
                value: 5 * realms.indexOf(realm),
                stat: undefined,
              },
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

export const yingMeihuaSashes: ClothingItem[] = realms.map(makeBaseItem);
export const yingMeihuaSashesPlus: ClothingItem[] = realms.map(makePerfectItem);
export const yingMeihuaSashesS: ClothingItem[] = realms.map(makeSublimeItem);

export const yingMeihuaSashesMap: Record<Realm, ClothingItem> = yingMeihuaSashes.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const yingMeihuaSashesPlusMap: Record<Realm, ClothingItem> = yingMeihuaSashesPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const yingMeihuaSashesSMap: Record<Realm, ClothingItem> = yingMeihuaSashesS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const allYingMeihuaSashes = [
  ...yingMeihuaSashes,
  ...yingMeihuaSashesPlus,
  ...yingMeihuaSashesS,
];
