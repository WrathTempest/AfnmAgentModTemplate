import { Buff } from '../../../types/buff';
import { TalismanItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Realm, realmToTier, realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';

import icon from '../../../assets/item/talisman/powerTalisman.png';

const createBuff = (realm: Realm): Buff => ({
  name: `Greater Power Talisman (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.25),
      stat: undefined,
    },
  },
  stacks: 1,
});

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Greater Power Talisman+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Late', expectedPowerPerMuscle) * 0.3),
      stat: undefined,
    },
  },
  stacks: 1,
});

const createBuffS = (realm: Realm): Buff => ({
  name: `Greater Power Talisman S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Late', expectedPowerPerMuscle) * 0.35),
      stat: undefined,
      upgradeKey: 'power',
    },
  },
  stacks: 1,
});

export const greaterPowerTalismans: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuff(e),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Greater Power Talisman (${realmToTier[e]})`,
  description:
    "A talisman that increases the bearer's strength, cycling qi in an intricate way so the empowerment can last indefinitely.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const greaterPowerTalismansPlus: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffPlus(e),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Greater Power Talisman+ (${realmToTier[e]})`,
  description:
    "A talisman that increases the bearer's strength, cycling qi in an intricate way so the empowerment can last indefinitely.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const greaterPowerTalismansS: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffS(e),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Greater Power Talisman S (${realmToTier[e]})`,
  description:
    "A talisman that increases the bearer's strength, cycling qi in an intricate way so the empowerment can last indefinitely.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('power', 'Power', {
        percent: 20,
        tooltip: 'Increase the <name>Power</name> granted by <num>{change}%</num>',
      }),
  },
}));

export const greaterPowerTalismanMap: Record<Realm, TalismanItem> = greaterPowerTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const greaterPowerTalismanPlusMap: Record<Realm, TalismanItem> =
  greaterPowerTalismansPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, TalismanItem>,
  );

export const greaterPowerTalismanSMap: Record<Realm, TalismanItem> = greaterPowerTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

export const powerTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: `Power Talisman (${realmToTier.bodyForging})`,
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: Math.floor(getScaledStat('bodyForging', 'Early', expectedPowerPerMuscle) * 0.2),
            stat: undefined,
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
  name: `Power Talisman (${realmToTier.bodyForging})`,
  description:
    "A talisman that increases the bearer's strength, cycling qi in an intricate way so the empowerment can last indefinitely.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};
