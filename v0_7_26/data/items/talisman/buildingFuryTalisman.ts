import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/talisman/buildingFuryTalisman.png';
import { getScaledStat } from '../../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { TalismanItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Realm, realmToTier, realms } from '../../../types/realm';

const createBuff = (realm: Realm): Buff => ({
  name: `Building Fury (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.3),
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip:
    'At the end of each round gain a stack until <num>9</num> stacks are reached, then remove it.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 9,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
});

export const buildingFuryTalismans: TalismanItem[] = realms.map((e) => ({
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
  name: `Building Fury Talisman (${realmToTier[e]})`,
  description:
    "A talisman infused with power to increase the bearer's strength, rising to a furious peak before abruptly ending.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const buildingFuryTalismanMap: Record<Realm, TalismanItem> = buildingFuryTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Building Fury+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.3),
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip:
    'At the end of each round gain a stack until <num>10</num> stacks are reached, then remove it.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 10,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
});

export const buildingFuryTalismansPlus: TalismanItem[] = realms.map((e) => ({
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
  name: `Building Fury Talisman+ (${realmToTier[e]})`,
  description:
    "A talisman infused with power to increase the bearer's strength, rising to a furious peak before abruptly ending.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const buildingFuryTalismanPlusMap: Record<Realm, TalismanItem> =
  buildingFuryTalismansPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, TalismanItem>,
  );

const createBuffS = (realm: Realm): Buff => ({
  name: `Building Fury S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.3),
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'power',
    },
  },
  tooltip:
    'At the end of each round gain a stack until <num>11</num> stacks are reached, then remove it.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 11,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
});

export const buildingFuryTalismansS: TalismanItem[] = realms.map((e) => ({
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
  name: `Building Fury Talisman S (${realmToTier[e]})`,
  description:
    "A talisman infused with power to increase the bearer's strength, rising to a furious peak before abruptly ending.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('power', 'Power', {
        threshold: 5,
        percent: 20,
        tooltip: 'Increase <name>Power</name> per stack by <num>{change}%</num>',
      }),
  },
}));

export const buildingFuryTalismanSMap: Record<Realm, TalismanItem> = buildingFuryTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
