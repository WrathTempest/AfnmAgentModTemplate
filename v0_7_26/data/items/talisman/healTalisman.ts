import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/talisman/healTalisman.png';

import { TalismanItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Realm, realmToTier, realms } from '../../../types/realm';

const createBuff = (realm: Realm): Buff => ({
  name: `Heal Talisman (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  tooltip: 'After <num>3</num> rounds heal for {heal.amount}.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
      amount: {
        value: getFlatHealth(realm, 'Early') * 0.6,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
});

export const healTalismans: TalismanItem[] = realms.map((e) => ({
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
  name: `Heal Talisman (${realmToTier[e]})`,
  description: 'A talisman that builds qi to unleash a burst of healing.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const healTalismanMap: Record<Realm, TalismanItem> = healTalismans.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffPlus = (realm: Realm): Buff => ({
  name: `Heal Talisman+ (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  tooltip: 'After <num>3</num> rounds heal for {heal.amount}.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
      amount: {
        value: getFlatHealth(realm, 'Early') * 0.7,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
});

export const healTalismansPlus: TalismanItem[] = realms.map((e) => ({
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
  name: `Heal Talisman+ (${realmToTier[e]})`,
  description: 'A talisman that builds qi to unleash a burst of healing.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const healTalismanPlusMap: Record<Realm, TalismanItem> = healTalismansPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);

const createBuffS = (realm: Realm): Buff => ({
  name: `Heal Talisman S (${realmToTier[realm]})`,
  icon: icon,
  canStack: true,
  stats: undefined,
  tooltip: 'After <num>3</num> rounds heal for {heal.amount}.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
      amount: {
        value: getFlatHealth(realm, 'Early') * 0.8,
        stat: undefined,
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
});

export const healTalismansS: TalismanItem[] = realms.map((e) => ({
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
  name: `Heal Talisman S (${realmToTier[e]})`,
  description: 'A talisman that builds qi to unleash a burst of healing.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('heal', 'Healing', { percent: 10 }),
  },
}));

export const healTalismanSMap: Record<Realm, TalismanItem> = healTalismansS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, TalismanItem>,
);
