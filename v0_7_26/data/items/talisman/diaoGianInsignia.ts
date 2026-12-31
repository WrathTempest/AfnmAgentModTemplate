import { Realm, realms, realmToTier, TalismanItem } from '../../../types';
import { mistAspectName } from '../../techniques/cloud/cloud';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/diaoGianInsignia.png';

/** Sublime-only, matching the rest of the talisman line. */
const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
  inscription: harmonyStatUpgrade('power', 'Power', {
      threshold: 5,
      tooltip: `Increase <name>Power</name> per <name>${mistAspectName}</name> by <num>{change}%</num>`,
    }),
};

const makeBaseItem = (realm: Realm): TalismanItem => ({
  kind: 'talisman',
  combatStats: {
    cloudBoost: 10,
  },
  name: `Diao Gian Insignia (${realmToTier[realm]})`,
  description:
    'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Diao Gian Insignia (${realmToTier[realm]})`,
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            scaling: mistAspectName,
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
    cloudBoost: 20,
  },
  name: `Diao Gian Insignia+ (${realmToTier[realm]})`,
  description:
    'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Diao Gian Insignia+ (${realmToTier[realm]})`,
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            scaling: mistAspectName,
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
    cloudBoost: 30,
  },
  name: `Diao Gian Insignia S (${realmToTier[realm]})`,
  description:
    'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.',
  buffs: [
    {
      buff: {
        name: `Diao Gian Insignia S (${realmToTier[realm]})`,
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.01,
            stat: 'power',
            scaling: mistAspectName,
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

export const diaoGianInsignias: TalismanItem[] = realms.map(makeBaseItem);
export const diaoGianInsigniasPlus: TalismanItem[] = realms.map(makePerfectItem);
export const diaoGianInsigniasS: TalismanItem[] = realms.map(makeSublimeItem);

export const diaoGianInsigniasMap: Record<Realm, TalismanItem> = diaoGianInsignias.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const diaoGianInsigniasPlusMap: Record<Realm, TalismanItem> = diaoGianInsigniasPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const diaoGianInsigniasSMap: Record<Realm, TalismanItem> = diaoGianInsigniasS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const allDiaoGianInsignias = [
  ...diaoGianInsignias,
  ...diaoGianInsigniasPlus,
  ...diaoGianInsigniasS,
];
