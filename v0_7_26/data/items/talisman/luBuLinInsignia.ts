import { Rarity, Realm, realms, realmToTier, TalismanItem } from '../../../types';
import { Buff } from '../../../types/buff';
import { celestialRotation } from '../../techniques/celestial/celestial';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/luBuLinInsignia.png';

const description =
  'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.';

const makeCycleBuff = (realm: Realm): Buff => ({
  name: `Ascending Cycle (${realmToTier[realm]})`,
  icon: iconAsset,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      upgradeKey: 'power',
      max: {
        value: 0.5 * realms.indexOf(realm),
        stat: 'power',
      },
    },
  },
  stacks: 1,
});

/** Sublime-only, matching the rest of the talisman line. */
const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
  inscription: harmonyStatUpgrade('power', 'Power', {
      threshold: 5,
      tooltip:
        'Increase <name>Power</name> per <name>Ascending Cycle</name> by <num>{change}%</num>',
    }),
  alchemical: harmonyStacksStep('cycleStacks', 'Ascending Cycle', 5, {
      tooltip: 'Increase <name>{buff}</name> gained on each conversion by <num>{change}</num>',
    }),
};

const makeItem = (realm: Realm, suffix: string, boost: number, rarity: Rarity): TalismanItem => {
  const cycleBuff = makeCycleBuff(realm);
  const name = `Lu Bu Lin Insignia${suffix} (${realmToTier[realm]})`;

  return {
    kind: 'talisman',
    combatStats: {
      celestialBoost: boost,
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
          tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {triggered.buffSelf.amount} of <name>${cycleBuff.name}</name>.`,
          triggeredBuffEffects: [
            {
              trigger: celestialRotation,
              effects: [
                {
                  kind: 'buffSelf',
                  buff: cycleBuff,
                  amount: {
                    value: 1,
                    stat: undefined,
                    upgradeKey: 'cycleStacks',
                  },
                },
              ],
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

export const luBuLinInsignias: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '', 10, 'empowered'),
);
export const luBuLinInsigniasPlus: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '+', 20, 'resplendent'),
);
export const luBuLinInsigniasS: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, ' S', 30, 'incandescent'),
);

export const luBuLinInsigniasMap: Record<Realm, TalismanItem> = luBuLinInsignias.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const luBuLinInsigniasPlusMap: Record<Realm, TalismanItem> = luBuLinInsigniasPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const luBuLinInsigniasSMap: Record<Realm, TalismanItem> = luBuLinInsigniasS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const allLuBuLinInsignias = [
  ...luBuLinInsignias,
  ...luBuLinInsigniasPlus,
  ...luBuLinInsigniasS,
];
