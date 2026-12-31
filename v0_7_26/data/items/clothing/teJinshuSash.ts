import { ClothingItem, Realm, realms, realmToTier } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/teJinshuSash.png';
import { metalFragment, metalShard } from '../../techniques/weapon/weapon';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

/** Sublime-only, matching the rest of the clothing line. */
const sublimeHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('stats_weaponBoost', 'Weapon Boost'),
};

const makeBaseItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.5),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    weaponBoost: 10,
  },
  name: `Te Jinshu Sash (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Te Jinshu Sash (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalFragment,
            amount: {
              value: 1,
              stat: undefined,
              scaling: metalShard.name,
              max: {
                value: 30 * realms.indexOf(realm),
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
    weaponBoost: 20,
  },
  name: `Te Jinshu Sash+ (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Te Jinshu Sash+ (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalFragment,
            amount: {
              value: 1,
              stat: undefined,
              scaling: metalShard.name,
              max: {
                value: 30 * realms.indexOf(realm),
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
    weaponBoost: 30,
  },
  name: `Te Jinshu Sash S (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Te Jinshu Sash S (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: metalFragment,
            amount: {
              value: 1,
              stat: undefined,
              scaling: metalShard.name,
              max: {
                value: 30 * realms.indexOf(realm),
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

export const teJinshuSashes: ClothingItem[] = realms.map(makeBaseItem);
export const teJinshuSashesPlus: ClothingItem[] = realms.map(makePerfectItem);
export const teJinshuSashesS: ClothingItem[] = realms.map(makeSublimeItem);

export const teJinshuSashesMap: Record<Realm, ClothingItem> = teJinshuSashes.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const teJinshuSashesPlusMap: Record<Realm, ClothingItem> = teJinshuSashesPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const teJinshuSashesSMap: Record<Realm, ClothingItem> = teJinshuSashesS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const allTeJinshuSashes = [...teJinshuSashes, ...teJinshuSashesPlus, ...teJinshuSashesS];
