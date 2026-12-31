import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/shieldTalisman.png';
import { Buff } from '../../../types/buff';
import { Realm, realmToTier, realms } from '../../../types/realm';

const getHealingAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(getFlatHealth(realm, 'Early') * multiplier);
};

const createBuff = (realm: Realm): Buff => ({
  name: `Shield (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: getHealingAmount(realm, 0.3),
        stat: undefined,
      },
    },
  ],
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

export const shieldTalismans: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuff(e),
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: `Shield Talisman (${realmToTier[e]})`,
  description:
    'A talisman infused with protective energies. Helps protect the wearer from damage, but then needs a while to recharge.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const shieldTalismanMap: Record<Realm, TalismanItem> = shieldTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Shield+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: getHealingAmount(realm, 0.5),
        stat: undefined,
      },
    },
  ],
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

export const shieldTalismansPlus: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffPlus(e),
      buffStacks: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  name: `Shield Talisman+ (${realmToTier[e]})`,
  description:
    'A talisman infused with protective energies. Helps protect the wearer from damage, but then needs a while to recharge.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const shieldTalismanPlusMap: Record<Realm, TalismanItem> = shieldTalismansPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffS = (realm: Realm): Buff => ({
  name: `Shield S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: getHealingAmount(realm, 0.7),
        stat: undefined,
        upgradeKey: 'barrier',
      },
    },
  ],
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

export const shieldTalismansS: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffS(e),
      buffStacks: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: `Shield Talisman S (${realmToTier[e]})`,
  description:
    'A talisman infused with protective energies. Helps protect the wearer from damage, but then needs a while to recharge.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('barrier', 'Barrier', {
        threshold: 4,
        percent: 10,
        tooltip:
          'Increase <name>Barrier</name> gained before each technique by <num>{change}%</num>',
      }),
    resonance: harmonyStacksStep('stacks', createBuffS(e).name, 8, {
        step: 1,
        tooltip: 'Increase stacks gained on combat start by <num>{change}</num>',
      }),
  },
}));

export const shieldTalismanSMap: Record<Realm, TalismanItem> = shieldTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
