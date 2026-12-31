import { ClothingItem, Realm, realms, realmToTier } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';

import icon from '../../../assets/item/clothing/luBuLinSash.png';
import {
  sunlight,
  moonlight,
  solarAttunement,
  lunarAttunement,
} from '../../techniques/celestial/celestial';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

const getAttunementStacksPerRound = (realm: Realm): number =>
  Math.max(1, realms.indexOf(realm) - realms.indexOf('bodyForging') + 1);

/** Sublime-only, matching the rest of the clothing line. */
const sublimeHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_defense', 'Armour'),
  resonance: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
  alchemical: harmonyStacksStep('attunementStacks', solarAttunement.name, 5, {
      tooltip: `Increase <name>${solarAttunement.name}</name> and <name>${lunarAttunement.name}</name> gained each round by <num>{change}</num>`,
    }),
};

const makeBaseItem = (realm: Realm): ClothingItem => ({
  kind: 'clothing',
  charisma: getClothingCharisma(realm, 1.5),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    celestialBoost: 10,
  },
  name: `Lu Bu Lin Sash (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Lu Bu Lin Sash (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain {roundStart.[0].amount} <name>Solar Attunement</name>, if you have <name>Moonlight</name> gain {roundStart.[1].amount} <name>Lunar Attunement</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: solarAttunement,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: getAttunementStacksPerRound(realm),
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: lunarAttunement,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: getAttunementStacksPerRound(realm),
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
    celestialBoost: 20,
  },
  name: `Lu Bu Lin Sash+ (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Lu Bu Lin Sash+ (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain {roundStart.[0].amount} <name>Solar Attunement</name>, if you have <name>Moonlight</name> gain {roundStart.[1].amount} <name>Lunar Attunement</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: solarAttunement,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: getAttunementStacksPerRound(realm),
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: lunarAttunement,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: getAttunementStacksPerRound(realm),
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
    celestialBoost: 30,
  },
  name: `Lu Bu Lin Sash S (${realmToTier[realm]})`,
  description:
    'A sash embroidered with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Lu Bu Lin Sash S (${realmToTier[realm]})`,
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'At the start of each round if you have <name>Sunlight</name> gain {roundStart.[0].amount} <name>Solar Attunement</name>, if you have <name>Moonlight</name> gain {roundStart.[1].amount} <name>Lunar Attunement</name>.',
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: solarAttunement,
            condition: {
              kind: 'buff',
              buff: sunlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: getAttunementStacksPerRound(realm),
              stat: undefined,
              upgradeKey: 'attunementStacks',
            },
          },
          {
            kind: 'buffSelf',
            buff: lunarAttunement,
            condition: {
              kind: 'buff',
              buff: moonlight,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: getAttunementStacksPerRound(realm),
              stat: undefined,
              upgradeKey: 'attunementStacks',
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

export const luBuLinSashes: ClothingItem[] = realms.map(makeBaseItem);
export const luBuLinSashesPlus: ClothingItem[] = realms.map(makePerfectItem);
export const luBuLinSashesS: ClothingItem[] = realms.map(makeSublimeItem);

export const luBuLinSashesMap: Record<Realm, ClothingItem> = luBuLinSashes.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const luBuLinSashesPlusMap: Record<Realm, ClothingItem> = luBuLinSashesPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);
export const luBuLinSashesSMap: Record<Realm, ClothingItem> = luBuLinSashesS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ClothingItem>,
);

export const allLuBuLinSashes = [...luBuLinSashes, ...luBuLinSashesPlus, ...luBuLinSashesS];
