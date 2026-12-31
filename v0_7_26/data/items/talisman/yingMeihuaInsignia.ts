import { Realm, realms, realmToTier, TalismanItem } from '../../../types';
import iconAsset from '../../../assets/item/talisman/yingMeihuaInsignia.png';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

/** Sublime-only, matching the rest of the talisman line. */
const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
  inscription: harmonyStatUpgrade('power', 'Power', {
      threshold: 5,
      tooltip: `Increase <name>Power</name> per <name>${deadlyFocus.name}</name> by <num>{change}%</num>`,
    }),
};

const makeBaseItem = (realm: Realm): TalismanItem => ({
  kind: 'talisman',
  combatStats: {
    fistBoost: 10,
  },
  name: `Ying Meihua Insignia (${realmToTier[realm]})`,
  description:
    'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ying Meihua Insignia (${realmToTier[realm]})`,
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            scaling: deadlyFocus.name,
            max: {
              value: 0.5 * realms.indexOf(realm),
              stat: 'power',
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: realm,
});

const makePerfectItem = (realm: Realm): TalismanItem => ({
  kind: 'talisman',
  combatStats: {
    fistBoost: 20,
  },
  name: `Ying Meihua Insignia+ (${realmToTier[realm]})`,
  description:
    'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ying Meihua Insignia+ (${realmToTier[realm]})`,
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            scaling: deadlyFocus.name,
            max: {
              value: 0.5 * realms.indexOf(realm),
              stat: 'power',
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: realm,
});

const makeSublimeItem = (realm: Realm): TalismanItem => ({
  kind: 'talisman',
  combatStats: {
    fistBoost: 30,
  },
  name: `Ying Meihua Insignia S (${realmToTier[realm]})`,
  description:
    'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Ying Meihua Insignia S (${realmToTier[realm]})`,
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            scaling: deadlyFocus.name,
            upgradeKey: 'power',
            max: {
              value: 0.5 * realms.indexOf(realm),
              stat: 'power',
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: realm,
  upgradeHarmonies: sublimeHarmonies,
});

export const yingMeihuaInsignias: TalismanItem[] = realms.map(makeBaseItem);
export const yingMeihuaInsigniasPlus: TalismanItem[] = realms.map(makePerfectItem);
export const yingMeihuaInsigniasS: TalismanItem[] = realms.map(makeSublimeItem);

export const yingMeihuaInsigniasMap: Record<Realm, TalismanItem> = yingMeihuaInsignias.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const yingMeihuaInsigniasPlusMap: Record<Realm, TalismanItem> =
  yingMeihuaInsigniasPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, TalismanItem>,
  );
export const yingMeihuaInsigniasSMap: Record<Realm, TalismanItem> = yingMeihuaInsigniasS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const allYingMeihuaInsignias = [
  ...yingMeihuaInsignias,
  ...yingMeihuaInsigniasPlus,
  ...yingMeihuaInsigniasS,
];
