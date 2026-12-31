import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/talisman/empowerTalisman.png';
import { getScaledStat } from '../../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Realm, realmToTier, realms } from '../../../types/realm';

const createBuff = (realm: Realm): Buff => ({
  name: `Empower Talisman (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.2),
      stat: undefined,
      scaling: 'stacks',
    },
  },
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

export const empowerTalismans: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuff(e),
      buffStacks: {
        value: 9,
        stat: undefined,
      },
    },
  ],
  name: `Empower Talisman (${realmToTier[e]})`,
  description:
    'A talisman that grants sustained strength, fading gradually over an extended duration.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const empowerTalismanMap: Record<Realm, TalismanItem> = empowerTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Empower Talisman+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.2),
      stat: undefined,
      scaling: 'stacks',
    },
  },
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

export const empowerTalismansPlus: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffPlus(e),
      buffStacks: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  name: `Empower Talisman+ (${realmToTier[e]})`,
  description:
    'A talisman that grants sustained strength, fading gradually over an extended duration.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const empowerTalismanPlusMap: Record<Realm, TalismanItem> = empowerTalismansPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffS = (realm: Realm): Buff => ({
  name: `Empower Talisman S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.2),
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'power',
    },
  },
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

export const empowerTalismansS: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffS(e),
      buffStacks: {
        value: 11,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: `Empower Talisman S (${realmToTier[e]})`,
  description:
    'A talisman that grants sustained strength, fading gradually over an extended duration.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    inscription: harmonyStacksStep('stacks', createBuffS(e).name, 4, {
        step: 2,
        tooltip: 'Increase stacks gained on combat start by <num>{change}</num>',
      }),
    resonance: harmonyStatUpgrade('power', 'Power', {
        percent: 10,
        tooltip: 'Increase <name>Power</name> gained per stack by <num>{change}%</num>',
      }),
  },
}));

export const empowerTalismanSMap: Record<Realm, TalismanItem> = empowerTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
