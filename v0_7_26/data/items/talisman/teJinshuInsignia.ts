import { Rarity, Realm, realms, realmToTier, TalismanItem } from '../../../types';
import { metalShard } from '../../techniques/weapon/weapon';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/teJinshuInsignia.png';

const description =
  'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.';

/** Sublime-only, matching the rest of the talisman line. */
const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_weaponBoost', 'Weapon Boost'),
  forge: harmonyStatUpgrade('barrier', 'Barrier', {
      tooltip: `Increase the barrier gained per <name>${metalShard.name}</name> by <num>{change}%</num>`,
    }),
};

const makeItem = (realm: Realm, suffix: string, boost: number, rarity: Rarity): TalismanItem => {
  const name = `Te Jinshu Insignia${suffix} (${realmToTier[realm]})`;
  const barrierPerShard = 0.07 + realms.indexOf(realm) * 0.03;

  return {
    kind: 'talisman',
    combatStats: {
      weaponBoost: boost,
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
          tooltip: `Each time you consume a <name>${metalShard.name}</name>, gain {triggered.barrier.amount} barrier.`,
          triggeredBuffEffects: [
            {
              trigger: `consume.${metalShard.name}`,
              effects: [
                {
                  kind: 'barrier',
                  amount: {
                    value: barrierPerShard,
                    stat: 'power',
                    upgradeKey: 'barrier',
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

export const teJinshuInsignias: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '', 10, 'empowered'),
);
export const teJinshuInsigniasPlus: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '+', 20, 'resplendent'),
);
export const teJinshuInsigniasS: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, ' S', 30, 'incandescent'),
);

export const teJinshuInsigniasMap: Record<Realm, TalismanItem> = teJinshuInsignias.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const teJinshuInsigniasPlusMap: Record<Realm, TalismanItem> = teJinshuInsigniasPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const teJinshuInsigniasSMap: Record<Realm, TalismanItem> = teJinshuInsigniasS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const allTeJinshuInsignias = [
  ...teJinshuInsignias,
  ...teJinshuInsigniasPlus,
  ...teJinshuInsigniasS,
];
