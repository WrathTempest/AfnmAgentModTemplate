import { Buff, Rarity, Realm, realms, realmToTier, TalismanItem } from '../../../types';
import {
  bloodCorruption,
  bloodReinforcement,
  bloodReservoir,
} from '../../techniques/blood/blood';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { flag } from '../../../util/flag';
import iconAsset from '../../../assets/item/talisman/ruGongInsignia.png';

const description =
  'A insignia engraved with a depiction of the life of a progenitor from the distant past. Behind the details, it contains formations that provide the wearer with an enhanced affinity with the school the progenitor once pioneered.';

const reservoirPerCorruption = 1;

/** Sublime-only, matching the rest of the talisman line. */
const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
  alchemical: harmonyStacksStep('reservoirStacks', bloodReservoir.name, 13, {
      tooltip: `Increase <name>{buff}</name> gained per stack of <name>${bloodCorruption.name}</name> by <num>{change}</num>`,
    }),
};

const makeSanguineMomentum = (realm: Realm): Buff => ({
  name: `Sanguine Momentum (${realmToTier[realm]})`,
  icon: iconAsset,
  canStack: true,
  stats: {
    bloodBoost: {
      value: 2 + realms.indexOf(realm) * 2,
      stat: undefined,
      upgradeKey: 'momentumBloodBoost',
    },
  },
  tooltip: 'At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
});

const makeItem = (realm: Realm, suffix: string, boost: number, rarity: Rarity): TalismanItem => {
  const name = `Ru Gong Insignia${suffix} (${realmToTier[realm]})`;
  const sanguineMomentum = makeSanguineMomentum(realm);

  return {
    kind: 'talisman',
    combatStats: {
      bloodBoost: boost,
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
          tooltip: `When <name>${bloodCorruption.name}</name> deals damage, gain {triggered.[0].amount} of <name>${bloodReservoir.name}</name> per stack of <name>${bloodCorruption.name}</name>. If it damages you, also gain {triggered.[1].buff} until the end of the following round.`,
          triggeredBuffEffects: [
            {
              trigger: 'bloodCorruptionTick',
              effects: [
                {
                  kind: 'buffSelf',
                  buff: bloodReservoir,
                  amount: {
                    value: reservoirPerCorruption,
                    stat: undefined,
                    scaling: bloodCorruption.name,
                    upgradeKey: 'reservoirStacks',
                  },
                },
                {
                  kind: 'buffSelf',
                  condition: {
                    kind: 'condition',
                    condition: `${flag(bloodCorruption.name)} - ${flag(bloodReinforcement.name)} - floor(${flag(bloodReservoir.name)} / 5) > 0`,
                  },
                  buff: sanguineMomentum,
                  amount: {
                    value: 1,
                    stat: undefined,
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

export const ruGongInsignias: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '', 10, 'empowered'),
);
export const ruGongInsigniasPlus: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, '+', 20, 'resplendent'),
);
export const ruGongInsigniasS: TalismanItem[] = realms.map((realm) =>
  makeItem(realm, ' S', 30, 'incandescent'),
);

export const ruGongInsigniasMap: Record<Realm, TalismanItem> = ruGongInsignias.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const ruGongInsigniasPlusMap: Record<Realm, TalismanItem> = ruGongInsigniasPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
export const ruGongInsigniasSMap: Record<Realm, TalismanItem> = ruGongInsigniasS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const allRuGongInsignias = [...ruGongInsignias, ...ruGongInsigniasPlus, ...ruGongInsigniasS];
