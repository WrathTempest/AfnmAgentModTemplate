import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/talisman/critSurgeTalisman.png';
import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Realm, realmToTier, realms } from '../../../types/realm';

// Keep Crit Surge useful as soon as it appears, then grow it gently enough that
// later realms do not turn its opening stacks into automatic overcrit.
const realmCritChance = (realm: Realm, base: number, perRealm: number): number => {
  const realmIndex = realms.indexOf(realm);
  return realmIndex === 0 ? 0 : base + (realmIndex - 1) * perRealm;
};

const createBuff = (realm: Realm): Buff => ({
  name: `Crit Surge (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    critchance: {
      value: realmCritChance(realm, 10, 2),
      stat: undefined,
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

export const critSurgeTalismans: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuff(e),
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: `Crit Surge Talisman (${realmToTier[e]})`,
  description:
    "A talisman that enhances the bearer's ability to land precision attacks, for a limited period of time.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const critSurgeTalismanMap: Record<Realm, TalismanItem> = critSurgeTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Crit Surge+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    critchance: {
      value: realmCritChance(realm, 12, 2.5),
      stat: undefined,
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

export const critSurgeTalismansPlus: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffPlus(e),
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: `Crit Surge Talisman+ (${realmToTier[e]})`,
  description:
    "A talisman that enhances the bearer's ability to land precision attacks, for a limited period of time.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const critSurgeTalismanPlusMap: Record<Realm, TalismanItem> = critSurgeTalismansPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffS = (realm: Realm): Buff => ({
  name: `Crit Surge S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: {
    critchance: {
      value: realmCritChance(realm, 15, 3),
      stat: undefined,
      upgradeKey: 'crit',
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

export const critSurgeTalismansS: TalismanItem[] = realms.map((e) => ({
  kind: 'talisman',
  buffs: [
    {
      buff: createBuffS(e),
      buffStacks: {
        value: 6,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  name: `Crit Surge Talisman S (${realmToTier[e]})`,
  description:
    "A talisman that enhances the bearer's ability to land precision attacks, for a limited period of time.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    alchemical: harmonyStacksStep('stacks', createBuffS(e).name, 6, {
      step: 2,
      tooltip: 'Increase stacks gained on combat start by <num>{change}</num>',
    }),
    resonance: harmonyStatUpgrade('crit', 'Crit Chance', {
      percent: 10,
      tooltip: 'Increase the <name>Crit Chance</name> gained per stack by <num>{change}%</num>',
    }),
  },
}));

export const critSurgeTalismanSMap: Record<Realm, TalismanItem> = critSurgeTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
