import { Rarity, Realm, realms, realmToTier, TalismanItem } from '../../../types';
import { rot } from '../../techniques/blossom/blossom';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/dongTiangInsignia.png';

const description =
  'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.';

/** Sublime-only, matching the rest of the talisman line. */
const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
  alchemical: harmonyStacksStep('rotStacks', rot.name, 5, {
      tooltip: 'Increase <name>{buff}</name> gained each round by <num>{change}</num>',
    }),
};

const makeItem = (realm: Realm, suffix: string, boost: number, rarity: Rarity): TalismanItem => {
  const name = `Dong Tiang Insignia${suffix} (${realmToTier[realm]})`;

  return {
    kind: 'talisman',
    combatStats: {
      blossomBoost: boost,
    },
    name: name,
    description: description,
    buffs: [
      {
        buff: {
          name: name,
          icon: iconAsset,
          canStack: false,
          stats: undefined,
          onRoundStartEffects: [
            {
              kind: 'buffSelf',
              buff: rot,
              amount: {
                value: realms.indexOf(realm) + 1,
                stat: undefined,
                upgradeKey: 'rotStacks',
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
    icon: iconAsset,
    stacks: 1,
    rarity: rarity,
    realm: realm,
    ...(rarity === 'incandescent' ? { upgradeHarmonies: sublimeHarmonies } : {}),
  };
};

export const dongTiangInsignias: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '', 10, 'empowered'),
);
export const dongTiangInsigniasPlus: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '+', 20, 'resplendent'),
);
export const dongTiangInsigniasS: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, ' S', 30, 'incandescent'),
);

export const dongTiangInsigniasMap: Record<Realm, TalismanItem> = dongTiangInsignias.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const dongTiangInsigniasPlusMap: Record<Realm, TalismanItem> = dongTiangInsigniasPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const dongTiangInsigniasSMap: Record<Realm, TalismanItem> = dongTiangInsigniasS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const allDongTiangInsignias = [
  ...dongTiangInsignias,
  ...dongTiangInsigniasPlus,
  ...dongTiangInsigniasS,
];
